import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SOURCES } from "./sources.mjs";
import { computeWindow, formatShanghaiDate, formatShanghaiIso, stableId } from "./normalize.mjs";
import { fetchAllSources } from "./fetch.mjs";
import { dedupeItems, filterItemsByWindow, scoreItem, selectCandidates } from "./score.mjs";
import { composeEdition, composeQuick } from "./compose.mjs";
import { validateEdition } from "./validate.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = path.join(__dirname, "__fixtures__");

function usage() {
  return `用法：node scripts/ai-daily/run.mjs [options]

  --date YYYY-MM-DD   指定日期，默认今天（Asia/Shanghai）
  --force             覆盖当天已有的一期
  --publish           生成后提交并推送
  --build             生成后跑一次 pnpm build
  --refresh           忽略抓取缓存
  --fixture           使用本地夹具，不联网、不调模型
  --limit N           候选上限，默认 24
  --help              显示帮助`;
}

export function parseArgs(argv) {
  const options = {
    force: false,
    publish: false,
    build: false,
    refresh: false,
    fixture: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--date") {
      const value = argv[++i];
      if (!value) throw new Error("--date 需要 YYYY-MM-DD");
      options.date = value;
    } else if (arg === "--force") {
      options.force = true;
    } else if (arg === "--publish") {
      options.publish = true;
    } else if (arg === "--build") {
      options.build = true;
    } else if (arg === "--refresh") {
      options.refresh = true;
    } else if (arg === "--fixture") {
      options.fixture = true;
    } else if (arg === "--limit") {
      const value = Number(argv[++i]);
      if (!Number.isInteger(value) || value <= 0) throw new Error("--limit 需要正整数");
      options.limit = value;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else {
      throw new Error(`未知参数 ${arg}`);
    }
  }

  return options;
}

async function loadEditions(root) {
  const dir = path.join(root, "data", "ai-daily", "editions");
  let files = [];
  try {
    files = (await fs.readdir(dir)).filter((name) => name.endsWith(".json"));
  } catch {
    return [];
  }
  const editions = [];
  for (const file of files) {
    try {
      editions.push(JSON.parse(await fs.readFile(path.join(dir, file), "utf8")));
    } catch {
      // 坏文件留给 validate --all 报错，这里先跳过
    }
  }
  return editions.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

async function readFixture(name) {
  return JSON.parse(await fs.readFile(path.join(FIXTURES_DIR, name), "utf8"));
}

function runCommand(command, args, cwd, shell = process.platform === "win32") {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell,
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} 退出码 ${result.status}`);
  }
}

function mapEdition({ date, now, window, modelEdition, selected, relatedById, sourceHealth }) {
  const candidateMap = new Map(selected.map((candidate) => [candidate.id, candidate]));
  const idMap = new Map();
  const windowStart = new Date(window.windowStart);

  const items = (modelEdition.items ?? []).map((item) => {
    const candidate = candidateMap.get(item.candidateId);
    if (!candidate) throw new Error(`模型返回未知 candidateId ${item.candidateId}`);
    const id = `${date}-${stableId(date, candidate.id)}`;
    idMap.set(item.candidateId, id);
    return {
      ...item,
      id,
      sourceName: candidate.sourceName,
      sourceUrl: candidate.url,
      publishedAt: candidate.publishedAt,
      related: (relatedById.get(candidate.id) ?? []).slice(0, 2),
      score: Math.round(scoreItem(candidate, { now, windowStart })),
    };
  });

  const brief = {
    ...(modelEdition.brief ?? {}),
    itemIds: (modelEdition.brief?.itemIds ?? []).map((id) => idMap.get(id) ?? id),
  };

  return {
    date,
    generatedAt: formatShanghaiIso(now),
    windowStart: window.windowStart,
    windowEnd: window.windowEnd,
    status: modelEdition.status,
    mode: "model",
    brief,
    items,
    stats: {
      candidates: selected.length,
      selected: items.length,
      sourcesOk: sourceHealth.filter((health) => health.ok).length,
      sourcesTotal: sourceHealth.length,
    },
    sourceHealth,
    notes: modelEdition.notes ?? "",
  };
}

export async function runAiDaily(options = {}) {
  const root = options.root ?? process.cwd();
  const now = new Date();
  const date = options.date ?? formatShanghaiDate(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期必须是 YYYY-MM-DD");

  const editions = await loadEditions(root);
  const previousEdition = editions.find((edition) => edition.date < date);
  const window = computeWindow({ date, previousEdition, now });

  let rawItems;
  let health;
  if (options.fixture) {
    rawItems = await readFixture("candidates.json");
    health = null;
  } else {
    const fetched = await fetchAllSources(SOURCES, {
      root,
      date,
      refresh: Boolean(options.refresh),
    });
    rawItems = fetched.items;
    health = fetched.health;
  }

  const windowedItems = filterItemsByWindow(rawItems, window);
  const deduped = dedupeItems(windowedItems);
  const selected = selectCandidates(deduped.items, {
    limit: options.limit ?? 10,
    perCategory: 3,
    now,
    windowStart: new Date(window.windowStart),
  });
  const selectedIds = new Set(selected.map((candidate) => candidate.id));
  const quickCandidates = selectCandidates(
    deduped.items.filter((candidate) => !selectedIds.has(candidate.id)),
    {
      limit: 8,
      perCategory: 2,
      now,
      windowStart: new Date(window.windowStart),
    }
  );

  const cacheDir = path.join(root, ".cache", "ai-daily");
  await fs.mkdir(cacheDir, { recursive: true });
  const candidatesPath = path.join(cacheDir, `candidates-${date}.json`);
  await fs.writeFile(
    candidatesPath,
    `${JSON.stringify({ date, window, health, candidates: selected }, null, 2)}\n`,
    "utf8"
  );

  let modelEdition;
  if (options.fixture) {
    modelEdition = await readFixture("edition.json");
    modelEdition = { ...modelEdition, date };
  } else {
    const composed = await composeEdition({ date, candidates: selected });
    modelEdition = composed.edition;
    await fs.writeFile(path.join(cacheDir, "last-output.txt"), composed.raw, "utf8");
  }

  let quickItems = [];
  if (!options.fixture && quickCandidates.length > 0) {
    try {
      const quick = await composeQuick({ date, candidates: quickCandidates });
      const quickMap = new Map(quickCandidates.map((candidate) => [candidate.id, candidate]));
      quickItems = quick.items
        .map((item) => {
          const candidate = quickMap.get(item.candidateId);
          if (!candidate) return null;
          return {
            id: `${date}-quick-${stableId(date, candidate.id).slice(0, 8)}`,
            text: item.text,
            category: item.category,
            sourceName: candidate.sourceName,
            sourceUrl: candidate.url,
            publishedAt: candidate.publishedAt,
          };
        })
        .filter(Boolean);
    } catch {
      // 快讯是附加内容，生成失败不影响主期。
      quickItems = [];
    }
  }

  const sourceHealth =
    modelEdition.sourceHealth ??
    health ??
    SOURCES.map((source) => ({ id: source.id, ok: true, count: 0, error: "" }));

  const edition = {
    ...mapEdition({
      date,
      now,
      window,
      modelEdition,
      selected,
      relatedById: deduped.relatedById,
      sourceHealth,
    }),
    quick: quickItems,
  };

  const candidateMap = new Map(selected.map((candidate) => [candidate.id, candidate]));
  const validation = validateEdition(edition, { candidates: candidateMap });
  if (!validation.ok) {
    throw new Error(
      `日报校验失败\n${validation.errors.join("\n")}\n候选文件: ${candidatesPath}`
    );
  }

  const finalEdition = {
    ...edition,
    items: edition.items.map(({ candidateId, ...rest }) => rest),
  };

  const editionsDir = path.join(root, "data", "ai-daily", "editions");
  const editionPath = path.join(editionsDir, `${date}.json`);
  await fs.mkdir(editionsDir, { recursive: true });

  let exists = false;
  try {
    await fs.access(editionPath);
    exists = true;
  } catch {
    exists = false;
  }

  if (exists && !options.force) {
    throw new Error(`${editionPath} 已存在，加 --force 才覆盖`);
  }
  if (exists) {
    const backupDir = path.join(cacheDir, "backup");
    await fs.mkdir(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await fs.copyFile(editionPath, path.join(backupDir, `${date}-${stamp}.json`));
  }

  await fs.writeFile(editionPath, `${JSON.stringify(finalEdition, null, 2)}\n`, "utf8");

  if (!options.skipIndex) {
    runCommand(
      process.execPath,
      [path.join(root, "scripts", "build-indexes.mjs")],
      root,
      false
    );
  }

  if (options.build) {
    runCommand("pnpm", ["build"], root);
  }

  if (options.publish) {
    const files = [
      "data/ai-daily/editions",
      "src/lib/generated/ai-daily.ts",
      "public/search-index.json",
    ];
    runCommand("git", ["add", ...files], root);
    runCommand("git", ["commit", "-m", `content(ai-daily): add ${date}`], root);
    runCommand("git", ["push"], root);
  }

  return { editionPath, edition: finalEdition };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(usage());
    return 0;
  }
  const result = await runAiDaily(options);
  console.log(`日报已写入 ${result.editionPath}`);
  console.log(
    `条目 ${result.edition.items.length} 条，候选 ${result.edition.stats.candidates} 条，来源 ${result.edition.stats.sourcesOk}/${result.edition.stats.sourcesTotal} 正常`
  );
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
