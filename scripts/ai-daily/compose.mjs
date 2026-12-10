import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { AI_DAILY_CATEGORIES } from "./sources.mjs";
import { stableId } from "./normalize.mjs";
import { isDeepCandidate } from "./score.mjs";
import { checkCopy, validateBatchItems } from "./validate.mjs";

const EVIDENCE = [
  "产线内嵌",
  "生产系统",
  "客户案例",
  "厂商发布",
  "论文预印本",
  "独立分析",
];

const PROOF = ["一手披露", "厂商自述", "第三方验证", "论文实验", "未披露"];

function truncate(value, limit = 1200) {
  return String(value ?? "").slice(0, limit);
}

export function buildPrompt({ date, candidates }) {
  const categoryLines = Object.entries(AI_DAILY_CATEGORIES)
    .map(([key, value]) => `- ${key}：${value.label}。${value.description}`)
    .join("\n");

  const candidateBlocks = candidates
    .map((candidate) => {
      const categories = (candidate.categories ?? []).join(", ");
      return `<candidate id="${candidate.id}">
标题：${truncate(candidate.title, 300)}
来源：${candidate.sourceName}
日期：${candidate.publishedAt || "未披露"}
链接：${candidate.url}
栏目提示：${categories}
摘要：${truncate(candidate.excerpt || candidate.content, 800)}
</candidate>`;
    })
    .join("\n\n");

  return `你是中文技术日报编辑，负责把候选材料整理成今天的日报。只输出一个 JSON 对象，不要 Markdown 代码围栏，不要解释。

日期：${date}

四个栏目：
${categoryLines}

输出结构：
{
  "status": "ok" 或 "thin",
  "brief": {
    "intro": "一句话说明今天为什么看这几条，不写空话",
    "itemIds": ["对应条目的 candidateId"]
  },
  "items": [
    {
      "candidateId": "候选 id",
      "category": "hardtech | production | infra-agent | microarchitecture",
      "title": "中文标题，8 到 80 字，不用冒号和破折号",
      "summary": "150 到 450 字，先写谁把 AI 放进了什么链路，再写规模和指标，最后写限制",
      "why": "10 到 60 字，说明今天为什么值得看",
      "company": "公司或机构名，未知写未披露",
      "scenario": "业务或技术场景",
      "deployment": "部署位置或使用方式",
      "evidence": "产线内嵌 | 生产系统 | 客户案例 | 厂商发布 | 论文预印本 | 独立分析",
      "proof": "一手披露 | 厂商自述 | 第三方验证 | 论文实验 | 未披露",
      "keyFacts": [{ "label": "字段名", "value": "字段值" }],
      "tags": ["标签"]
    }
  ],
  "notes": "本期整体证据提醒，没有就写空字符串"
}

硬规则：
1. 只使用 candidate 里出现的事实。数字、公司名、产品名、规模、指标必须能在 candidate 文本里找到。
2. 不知道的字段写“未披露”，不要推断。
3. 厂商稿里的领先、闭环、革命性不进入摘要。区分厂商自述、客户案例、第三方验证和论文实验。
4. 中文正文不用中文冒号、英文冒号、破折号，不用“不是 A 而是 B”这类翻案句，不用赋能、抓手、闭环、降本增效、全链路、底层逻辑等词。
5. 每条 summary 150 到 450 字。研究类条目先写它改了什么设计取舍，再写实验条件和结果。
6. 简报 3 到 5 条，尽量覆盖不同栏目，至少两个栏目。brief.itemIds 填条目的 candidateId。
7. 四个栏目尽量均衡，单栏不超过 4 条。某栏没有达标内容就留空，不硬凑。
8. 如果达标条目少于 4 条，返回 status: "thin"、items: []、brief.itemIds: []，并在 notes 说明原因。
9. keyFacts 一到三条，值写具体事实，不写形容词。

候选材料：
${candidateBlocks}`;
}

export function buildBatchPrompt({ date, category, candidates }) {
  const meta = AI_DAILY_CATEGORIES[category];
  const candidateBlocks = candidates
    .map((candidate) => {
      return `<candidate id="${candidate.id}">
标题：${truncate(candidate.title, 300)}
来源：${candidate.sourceName}
日期：${candidate.publishedAt || "未披露"}
栏目提示：${(candidate.categories ?? []).join(", ")}
${category === "infra-agent" ? `深度提示：${isDeepCandidate(candidate) ? "是" : "否"}` : ""}
链接：${candidate.url}
摘要：${truncate(candidate.excerpt || candidate.content, 800)}
</candidate>`;
    })
    .join("\n\n");

  return `你是中文技术日报编辑。现在只处理一个栏目，只输出 JSON 对象，不要 Markdown 代码围栏，不要解释。

日期：${date}
栏目：${meta.label}（${category}）
栏目范围：${meta.description}

输出结构：
{
  "items": [
    {
      "candidateId": "候选 id",
      "category": "从该候选的栏目提示里选一个",
      "title": "中文标题，8 到 80 字，不用冒号和破折号",
      "summary": "150 到 450 字，先写谁把 AI 放进了什么链路，再写规模和指标，最后写限制",
      "why": "10 到 60 字，说明今天为什么值得看",
      "company": "公司或机构名，未知写未披露",
      "scenario": "业务或技术场景",
      "deployment": "部署位置或使用方式",
      "evidence": "产线内嵌 | 生产系统 | 客户案例 | 厂商发布 | 论文预印本 | 独立分析",
      "proof": "一手披露 | 厂商自述 | 第三方验证 | 论文实验 | 未披露",
      "keyFacts": [{ "label": "字段名", "value": "字段值" }],
      "tags": ["标签"]
    }
  ]
}

硬规则：
1. 只使用 candidate 里出现的事实。数字、公司名、产品名、规模、指标必须能在 candidate 文本里找到。
2. 不知道的字段写“未披露”，不要推断。
3. 厂商稿里的领先、闭环、革命性不进入摘要。区分厂商自述、客户案例、第三方验证和论文实验。
4. 中文正文不用中文冒号、英文冒号、破折号，不用“不是 A 而是 B”这类翻案句，不用赋能、抓手、闭环、降本增效、全链路、底层逻辑等词。
5. 只输出 ${meta.label} 栏目的条目，最多 3 条。没有达标内容就返回 { "items": [] }。
6. 每条 summary 150 到 450 字。研究类条目先写它改了什么设计取舍，再写实验条件和结果。
7. keyFacts 一到三条，值写具体事实，不写形容词。
${category === "infra-agent" ? `8. 深度候选优先。本批有深度候选时，至少选 1 条深度，其余名额再选短讯。深度条目 summary 写 400 到 600 字，按机制、数字、取舍三段组织；短讯 150 到 300 字。深度条目的 tags 第一个写“深度”。` : ""}

候选材料：
${candidateBlocks}`;
}

export function buildQuickPrompt({ date, candidates }) {
  const blocks = candidates
    .map(
      (candidate) => `<candidate id="${candidate.id}">
标题：${truncate(candidate.title, 300)}
来源：${candidate.sourceName}
日期：${candidate.publishedAt || "未披露"}
栏目提示：${(candidate.categories ?? []).join(", ")}
链接：${candidate.url}
摘要：${truncate(candidate.excerpt || candidate.content, 600)}
</candidate>`
    )
    .join("\n\n");

  return `你是中文技术快讯编辑。把下面候选压成最多 8 条一句话快讯，只输出 JSON 对象，不要解释。

日期：${date}

输出结构：
{
  "items": [
    {
      "candidateId": "候选 id",
      "category": "从该候选的栏目提示里选一个",
      "text": "30 到 70 字的中文快讯，只写原文出现过的事实，不用冒号和破折号"
    }
  ]
}

规则：
1. 每条只写一条事实，优先写谁做了什么、规模或指标；没有数字就不编。
2. 中文不用冒号、破折号，不用“不是 A 而是 B”这类翻案句，不用赋能、抓手、闭环、降本增效、全链路等词。
3. 最多 8 条，候选不够可以少写；没有合适内容返回 { "items": [] }。
4. 只使用 candidate 里出现的事实。

候选材料：
${blocks}`;
}

export function parseOpenCodeEvents(stdout) {
  let text = "";
  for (const line of String(stdout).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const event = JSON.parse(trimmed);
      if (event?.type === "text" && typeof event.part?.text === "string") {
        text += event.part.text;
      }
    } catch {
      // 忽略日志行和非 JSON 输出
    }
  }
  return text;
}

export function extractJson(text) {
  const input = String(text ?? "").trim();
  const fenced = input.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : input;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("无法解析模型输出");
  }
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch (error) {
    throw new Error(`无法解析模型输出 ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function runComposer({
  prompt,
  model,
  agent = "ai-daily-composer",
  timeoutMs = 600000,
}) {
  const root = process.cwd();
  const cacheDir = path.join(root, ".cache", "ai-daily");
  await fs.mkdir(cacheDir, { recursive: true });
  const promptPath = path.join(cacheDir, `prompt-${stableId(prompt)}.txt`);
  await fs.writeFile(promptPath, prompt, "utf8");
  // Windows shell 会把含空格的绝对路径拆开，--file 用工作目录下的相对路径。
  // 分隔符统一用正斜杠，避免 CLI 把反斜杠当转义符。
  const promptArg = path.relative(root, promptPath).split(path.sep).join("/");

  // --standalone 避免排进当前 OpenCode 共享服务的生成队列。
  const args = ["run", "--standalone", "--archived", "--format", "json"];
  const effectiveModel = model ?? process.env.AI_DAILY_MODEL;
  if (effectiveModel) args.push("--model", effectiveModel);
  args.push("--agent", agent, "--file", promptArg);
  args.push("Read the attached prompt, then return JSON.");

  return await new Promise((resolve, reject) => {
    const child = spawn("opencode", args, {
      cwd: root,
      shell: process.platform === "win32",
      windowsHide: true,
      env: process.env,
      // 不要给 CLI 留一个永不关闭的 stdin，否则 --standalone 会等输入。
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      reject(new Error(`模型调用超时（${timeoutMs}ms）`));
    }, timeoutMs);

    child.stdout?.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`opencode 退出码 ${code} ${stderr.slice(-2000)}`));
        return;
      }
      try {
        resolve(parseOpenCodeEvents(stdout));
      } catch (error) {
        reject(error);
      }
    });
  });
}

const CATEGORY_ORDER = ["hardtech", "production", "infra-agent", "microarchitecture"];

function groupByCategory(candidates) {
  const groups = new Map();
  for (const candidate of candidates) {
    const category = candidate.categories?.[0];
    if (!CATEGORY_ORDER.includes(category)) continue;
    const list = groups.get(category) ?? [];
    list.push(candidate);
    groups.set(category, list);
  }
  return groups;
}

async function composeBatch({ date, category, candidates, modelRunner }) {
  const prompt = buildBatchPrompt({ date, category, candidates });
  const allowed = new Map(candidates.map((candidate) => [candidate.id, candidate]));

  const parseAndValidate = (raw) => {
    const parsed = extractJson(raw);
    const items = Array.isArray(parsed) ? parsed : parsed?.items;
    if (!Array.isArray(items)) throw new Error(`${category} 批次没有返回 items 数组`);

    const normalized = items.map((item) => ({
      ...item,
      tags: Array.isArray(item?.tags) ? item.tags.slice(0, 4) : [],
      keyFacts: Array.isArray(item?.keyFacts) ? item.keyFacts.slice(0, 3) : [],
    }));

    const validation = validateBatchItems(normalized, { candidates: allowed });
    if (!validation.ok) {
      throw new Error(`批次校验失败\n${validation.errors.join("\n")}`);
    }
    return normalized;
  };

  const decorateDeep = (items) => {
    if (category !== "infra-agent") return items;
    for (const item of items) {
      const candidate = allowed.get(item.candidateId);
      if (!candidate || !isDeepCandidate(candidate)) continue;
      item.tags = ["深度", ...item.tags.filter((tag) => tag !== "深度")].slice(0, 4);
    }
    return items;
  };

  const hasDeepCandidate = category === "infra-agent" && candidates.some(isDeepCandidate);

  const firstRaw = await modelRunner(prompt);
  try {
    const firstItems = decorateDeep(parseAndValidate(firstRaw));
    if (!hasDeepCandidate || firstItems.some((item) => item.tags.includes("深度"))) {
      return { category, raw: firstRaw, items: firstItems };
    }

    const deepPrompt = `${prompt}

本批有深度候选，但上一次没有选出深度条目。请至少选一条带“深度提示：是”的候选，深度条目 tags 第一个写“深度”，summary 按机制、数字、取舍写 400 到 600 字。
上一次输出：
${String(firstRaw).slice(0, 6000)}

请只输出修正后的 JSON 对象。`;
    try {
      const secondRaw = await modelRunner(deepPrompt);
      return {
        category,
        raw: `${firstRaw}\n---\n${secondRaw}`,
        items: decorateDeep(parseAndValidate(secondRaw)),
      };
    } catch {
      // 深度重试失败时保留第一轮的短讯，不拖垮整期。
      return { category, raw: firstRaw, items: firstItems };
    }
  } catch (firstError) {
    const repairPrompt = `${prompt}

上一次输出没有通过解析或校验。错误：${firstError instanceof Error ? firstError.message : String(firstError)}
上一次输出：
${String(firstRaw).slice(0, 6000)}

请只输出修正后的 JSON 对象。`;
    const secondRaw = await modelRunner(repairPrompt);
    return {
      category,
      raw: `${firstRaw}\n---\n${secondRaw}`,
      items: decorateDeep(parseAndValidate(secondRaw)),
    };
  }
}

export async function composeEdition({ date, candidates, runModel }) {
  const modelRunner = runModel ?? ((prompt) => runComposer({ prompt }));
  const groups = groupByCategory(candidates);
  const batches = [];
  const failures = [];
  const items = [];
  const seen = new Set();

  for (const category of CATEGORY_ORDER) {
    const batchCandidates = groups.get(category) ?? [];
    for (let offset = 0; offset < batchCandidates.length; offset += 3) {
      const chunk = batchCandidates.slice(offset, offset + 3);
      let batch;
      try {
        batch = await composeBatch({
          date,
          category,
          candidates: chunk,
          modelRunner,
        });
      } catch (error) {
        failures.push({
          category,
          message: error instanceof Error ? error.message : String(error),
        });
        continue;
      }
      batches.push(batch);
      for (const item of batch.items) {
        if (seen.has(item.candidateId)) continue;
        const candidate = chunk.find((entry) => entry.id === item.candidateId);
        if (!candidate || !candidate.categories.includes(item.category)) continue;
        seen.add(item.candidateId);
        items.push(item);
      }
    }
  }

  items.sort((a, b) => {
    const categoryDiff =
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
    if (categoryDiff !== 0) return categoryDiff;
    const deepA = a.tags?.includes("深度") ? 1 : 0;
    const deepB = b.tags?.includes("深度") ? 1 : 0;
    return deepB - deepA;
  });

  const raw = batches
    .map((batch) => `## ${batch.category}\n${batch.raw}`)
    .join("\n\n");
  const failureLabels = [
    ...new Set(
      failures.map(
        (failure) => AI_DAILY_CATEGORIES[failure.category]?.label ?? failure.category
      )
    ),
  ];
  const failureNote =
    failureLabels.length > 0
      ? `${failureLabels.join("、")} 批次生成失败，相关栏目可能为空。`
      : "";

  if (items.length < 4) {
    return {
      edition: {
        status: "thin",
        brief: { intro: "", itemIds: [] },
        items: [],
        notes: `今天没有达到 4 条门槛的条目。${failureNote}`,
      },
      raw,
    };
  }

  const briefItems = [];
  for (const category of CATEGORY_ORDER) {
    const first = items.find((item) => item.category === category);
    if (first) briefItems.push(first);
  }
  for (const item of items) {
    if (briefItems.length >= 4) break;
    if (!briefItems.includes(item)) briefItems.push(item);
  }

  const labels = [
    ...new Set(briefItems.map((item) => AI_DAILY_CATEGORIES[item.category]?.label ?? item.category)),
  ];

  return {
    edition: {
      status: "ok",
      brief: {
        intro: `今天看 ${briefItems.length} 条，覆盖${labels.join("、")}。`,
        itemIds: briefItems.map((item) => item.candidateId),
      },
      items,
      notes: `本期条目来自公开来源，厂商自述、客户案例、论文预印本和独立分析已分别标注。${failureNote}`,
    },
    raw,
  };
}

export async function composeQuick({ date, candidates, runModel }) {
  if (!candidates.length) return { items: [], raw: "" };
  const prompt = buildQuickPrompt({ date, candidates });
  const modelRunner = runModel ?? ((nextPrompt) => runComposer({ prompt: nextPrompt }));

  let raw = await modelRunner(prompt);
  let parsed;
  try {
    parsed = extractJson(raw);
  } catch (firstError) {
    const repairPrompt = `${prompt}

上一次输出没有通过解析。错误：${firstError instanceof Error ? firstError.message : String(firstError)}
上一次输出：
${String(raw).slice(0, 4000)}

请只输出修正后的 JSON 对象。`;
    raw = await modelRunner(repairPrompt);
    parsed = extractJson(raw);
  }

  const items = Array.isArray(parsed) ? parsed : parsed?.items;
  if (!Array.isArray(items)) throw new Error("快讯批次没有返回 items 数组");

  const allowed = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  const seen = new Set();
  const quick = [];
  for (const item of items) {
    if (!item || typeof item.candidateId !== "string") continue;
    const candidate = allowed.get(item.candidateId);
    if (!candidate || seen.has(item.candidateId)) continue;
    if (!candidate.categories.includes(item.category)) continue;
    const text = String(item.text ?? "").trim();
    const length = [...text].length;
    if (length < 10 || length > 120) continue;
    if (checkCopy(text).length > 0) continue;
    seen.add(item.candidateId);
    quick.push({ candidateId: item.candidateId, category: item.category, text });
  }

  return { items: quick.slice(0, 8), raw };
}
