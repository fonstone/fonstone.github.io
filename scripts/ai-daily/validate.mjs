import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { SOURCES } from "./sources.mjs";

const CATEGORIES = new Set(["hardtech", "production", "infra-agent", "microarchitecture"]);
const EVIDENCE = new Set([
  "产线内嵌",
  "生产系统",
  "客户案例",
  "厂商发布",
  "论文预印本",
  "独立分析",
]);
const PROOF = new Set(["一手披露", "厂商自述", "第三方验证", "论文实验", "未披露"]);

const CATEGORY_EVIDENCE = {
  hardtech: new Set(["产线内嵌", "厂商发布", "论文预印本", "独立分析"]),
  production: new Set(["生产系统", "客户案例", "厂商发布", "独立分析"]),
  "infra-agent": new Set(["论文预印本", "独立分析", "厂商发布", "客户案例"]),
  microarchitecture: new Set(["论文预印本", "独立分析", "厂商发布"]),
};

const HARD_JARGON = [
  "赋能",
  "抓手",
  "商业闭环",
  "能力沉淀",
  "拉通",
  "底层逻辑",
  "顶层设计",
  "认知跃迁",
  "价值释放",
  "降本增效",
  "全链路",
  "组合拳",
  "打开想象空间",
  "结构性机会",
  "关键命题",
  "深层逻辑",
  "技术底座",
  "公共底座",
  "技术主权",
  "单点风险",
  "主脊柱",
  "材料锚点",
  "认知增量",
  "迭代闭环",
];

const ROAD_SIGNS = [
  "值得注意的是",
  "需要指出的是",
  "从某种意义上说",
  "说白了",
  "说穿了",
  "先说结论",
];

const PIVOT_PATTERNS = [
  /(?:并)?不是[^。！？\n]{0,90}而是/,
  /并非[^。！？\n]{0,90}而是/,
  /不在于[^。！？\n]{0,90}而在于/,
  /看似[^。！？\n]{0,90}(?:其实|实际|实则)/,
  /与其说[^。！？\n]{0,90}(?:不如|毋宁|倒不如)/,
];

const NUMBER_PATTERN =
  /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*(%|亿|万|billion|million|nm|纳米|GB|TB|MB|ms|秒|倍|×|tokens\/s|requests per second|x)?/gi;

function countChars(value) {
  return [...String(value ?? "")].length;
}

export function checkCopy(text) {
  const messages = [];
  if (typeof text !== "string" || !text) return messages;

  for (const char of ["：", ":", "—", "–"]) {
    if (text.includes(char)) messages.push(`禁用标点 ${char}`);
  }
  for (const word of HARD_JARGON) {
    if (text.includes(word)) messages.push(`硬黑话 ${word}`);
  }
  for (const word of ROAD_SIGNS) {
    if (text.includes(word)) messages.push(`路标 ${word}`);
  }
  for (const pattern of PIVOT_PATTERNS) {
    if (pattern.test(text)) messages.push("翻案句");
  }
  return messages;
}

export function extractNumberTokens(text) {
  const tokens = [];
  const input = String(text ?? "");
  for (const match of input.matchAll(NUMBER_PATTERN)) {
    const raw = match[0].trim();
    const value = Number(match[1].replace(/,/g, ""));
    if (!Number.isFinite(value)) continue;
    const unitRaw = (match[2] ?? "").toLowerCase();
    let unit = unitRaw;
    let normalized = value;

    if (unitRaw === "%") {
      unit = "percent";
    } else if (unitRaw === "billion") {
      unit = "count";
      normalized = value * 1e9;
    } else if (unitRaw === "million") {
      unit = "count";
      normalized = value * 1e6;
    } else if (unitRaw === "亿") {
      unit = "count";
      normalized = value * 1e8;
    } else if (unitRaw === "万") {
      unit = "count";
      normalized = value * 1e4;
    } else if (unitRaw === "纳米") {
      unit = "nm";
    } else if (unitRaw === "gb") {
      unit = "byte";
      normalized = value * 1e9;
    } else if (unitRaw === "tb") {
      unit = "byte";
      normalized = value * 1e12;
    } else if (unitRaw === "mb") {
      unit = "byte";
      normalized = value * 1e6;
    } else if (unitRaw === "秒") {
      unit = "ms";
      normalized = value * 1000;
    } else if (unitRaw === "倍" || unitRaw === "×" || unitRaw === "x") {
      unit = "x";
    } else if (unitRaw === "tokens/s" || unitRaw === "requests per second") {
      unit = "rate";
    }

    if (!unit && value >= 2000 && value <= 2099) continue;
    tokens.push({ value: normalized, unit, raw });
  }
  return tokens;
}

function nearlyEqual(a, b) {
  const diff = Math.abs(a - b);
  const scale = Math.max(1, Math.abs(a), Math.abs(b));
  return diff / scale <= 0.01;
}

export function candidateContainsNumbers(candidateText, generatedText) {
  const candidateTokens = extractNumberTokens(candidateText);
  const generatedTokens = extractNumberTokens(generatedText);
  const missing = [];

  for (const token of generatedTokens) {
    if (!token.unit) continue;
    const found = candidateTokens.some(
      (candidate) => candidate.unit === token.unit && nearlyEqual(candidate.value, token.value)
    );
    if (!found) missing.push(token.raw);
  }

  return { ok: missing.length === 0, missing };
}

function isHttpUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

export function validateBatchItems(items, { candidates } = {}) {
  const errors = [];
  const seen = new Set();

  for (const item of items ?? []) {
    if (!item || typeof item !== "object") {
      errors.push("item 不是对象");
      continue;
    }
    const label = item.candidateId || item.title || "unknown";
    for (const field of [
      "candidateId",
      "category",
      "title",
      "summary",
      "why",
      "company",
      "scenario",
      "deployment",
      "evidence",
      "proof",
      "keyFacts",
      "tags",
    ]) {
      if (item[field] === undefined || item[field] === null) errors.push(`${label} 缺少 ${field}`);
    }

    if (!isString(item.candidateId)) {
      errors.push(`${label} candidateId 非法`);
      continue;
    }
    if (seen.has(item.candidateId)) errors.push(`${label} candidateId 重复`);
    seen.add(item.candidateId);

    const candidate = candidates?.get(item.candidateId);
    if (!candidate) {
      errors.push(`${label} candidateId 不存在`);
      continue;
    }
    if (!candidate.categories.includes(item.category)) {
      errors.push(`${label} category 不在候选栏目范围`);
    }
    if (!EVIDENCE.has(item.evidence)) errors.push(`${label} evidence 非法`);
    if (!PROOF.has(item.proof)) errors.push(`${label} proof 非法`);
    if (CATEGORIES.has(item.category) && !CATEGORY_EVIDENCE[item.category]?.has(item.evidence)) {
      errors.push(`${label} evidence 与栏目不匹配`);
    }

    const titleLength = countChars(item.title);
    const summaryLength = countChars(item.summary);
    const whyLength = countChars(item.why);
    if (titleLength < 8 || titleLength > 80) errors.push(`${label} title 长度 ${titleLength}`);
    if (summaryLength < 80 || summaryLength > 600) errors.push(`${label} summary 长度 ${summaryLength}`);
    if (whyLength < 10 || whyLength > 100) errors.push(`${label} why 长度 ${whyLength}`);

    for (const text of [item.title, item.summary, item.why, item.company, item.scenario, item.deployment]) {
      errors.push(...checkCopy(text).map((message) => `${label} ${message}`));
    }

    if (!Array.isArray(item.keyFacts) || item.keyFacts.length < 1 || item.keyFacts.length > 3) {
      errors.push(`${label} keyFacts 必须是 1 到 3 条`);
    } else {
      for (const fact of item.keyFacts) {
        if (!isString(fact?.label) || !isString(fact?.value)) {
          errors.push(`${label} keyFacts 有空字段`);
          continue;
        }
        errors.push(...checkCopy(fact.label).map((message) => `${label} keyFact.label ${message}`));
        errors.push(...checkCopy(fact.value).map((message) => `${label} keyFact.value ${message}`));
      }
    }

    if (!Array.isArray(item.tags) || item.tags.length < 1 || item.tags.length > 4) {
      errors.push(`${label} tags 必须是 1 到 4 条`);
    } else {
      for (const tag of item.tags) {
        if (!isString(tag)) errors.push(`${label} tag 为空`);
        else errors.push(...checkCopy(tag).map((message) => `${label} tag ${message}`));
      }
    }

    const generatedText = [
      item.title,
      item.summary,
      item.why,
      ...(item.keyFacts ?? []).map((fact) => `${fact.label} ${fact.value}`),
    ].join(" ");
    const candidateText = `${candidate.title} ${candidate.excerpt} ${candidate.content}`;
    const numberCheck = candidateContainsNumbers(candidateText, generatedText);
    if (!numberCheck.ok) errors.push(`${label} 数字无法回查 ${numberCheck.missing.join(", ")}`);

    const companyBase = String(item.company ?? "").split(/[（(]/)[0].trim();
    if (
      companyBase &&
      companyBase !== "未披露" &&
      /^[\x00-\x7F]+$/.test(companyBase) &&
      !candidateText.toLowerCase().includes(companyBase.toLowerCase())
    ) {
      errors.push(`${label} company 无法回查 ${companyBase}`);
    }
  }

  return { ok: errors.length === 0, errors };
}

function isString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateEdition(edition, options = {}) {
  const { candidates, requireCandidates = true, requireSourceCoverage = true } = options;
  const errors = [];
  const warnings = [];

  if (!edition || typeof edition !== "object") {
    return { ok: false, errors: ["edition 不是对象"], warnings };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(edition.date ?? ""))) {
    errors.push("date 格式错误");
  }
  for (const field of ["generatedAt", "windowStart", "windowEnd"]) {
    if (Number.isNaN(Date.parse(String(edition[field] ?? "")))) {
      errors.push(`${field} 不是合法时间`);
    }
  }
  if (!["ok", "thin"].includes(edition.status)) errors.push("status 只能是 ok 或 thin");
  if (edition.mode !== "model") errors.push("mode 只能是 model");
  if (typeof edition.notes !== "string") errors.push("notes 必须是字符串");
  else errors.push(...checkCopy(edition.notes).map((message) => `notes ${message}`));

  if (!edition.brief || typeof edition.brief !== "object") {
    errors.push("brief 缺失");
  } else {
    if (typeof edition.brief.intro !== "string") errors.push("brief.intro 必须是字符串");
    else errors.push(...checkCopy(edition.brief.intro).map((message) => `brief.intro ${message}`));
    if (!Array.isArray(edition.brief.itemIds)) errors.push("brief.itemIds 必须是数组");
  }

  if (!Array.isArray(edition.items)) {
    errors.push("items 必须是数组");
  }

  const items = Array.isArray(edition.items) ? edition.items : [];
  const itemIds = new Set();
  const candidateIds = new Set();
  const sourceUrls = new Set();
  const categoryCounts = new Map();
  const briefCategories = new Set();

  if (edition.status === "ok") {
    if (items.length < 4 || items.length > 12) errors.push("status=ok 时 items 必须是 4 到 12 条");
    const briefIds = edition.brief?.itemIds ?? [];
    if (briefIds.length < 3 || briefIds.length > 5) errors.push("brief.itemIds 必须是 3 到 5 条");
  } else if (edition.status === "thin") {
    if (items.length !== 0) errors.push("status=thin 时 items 必须为空");
    if ((edition.brief?.itemIds ?? []).length !== 0) errors.push("status=thin 时 brief.itemIds 必须为空");
  }

  for (const item of items) {
    if (!item || typeof item !== "object") {
      errors.push("item 不是对象");
      continue;
    }
    const label = item.id || item.title || "unknown";
    const required = [
      "id",
      "category",
      "title",
      "summary",
      "why",
      "company",
      "scenario",
      "deployment",
      "evidence",
      "proof",
      "keyFacts",
      "tags",
      "sourceName",
      "sourceUrl",
      "publishedAt",
      "related",
      "score",
    ];
    for (const field of required) {
      if (item[field] === undefined || item[field] === null) errors.push(`${label} 缺少 ${field}`);
    }

    if (!CATEGORIES.has(item.category)) errors.push(`${label} category 非法`);
    if (!EVIDENCE.has(item.evidence)) errors.push(`${label} evidence 非法`);
    if (!PROOF.has(item.proof)) errors.push(`${label} proof 非法`);
    if (CATEGORIES.has(item.category) && !CATEGORY_EVIDENCE[item.category]?.has(item.evidence)) {
      errors.push(`${label} evidence 与栏目不匹配`);
    }
    if (!/^[a-z0-9-]+$/.test(String(item.id ?? ""))) errors.push(`${label} id 格式非法`);
    if (itemIds.has(item.id)) errors.push(`${label} id 重复`);
    itemIds.add(item.id);

    const titleLength = countChars(item.title);
    const summaryLength = countChars(item.summary);
    const whyLength = countChars(item.why);
    if (titleLength < 8 || titleLength > 80) errors.push(`${label} title 长度 ${titleLength}`);
    if (summaryLength < 80 || summaryLength > 600) errors.push(`${label} summary 长度 ${summaryLength}`);
    if (whyLength < 10 || whyLength > 100) errors.push(`${label} why 长度 ${whyLength}`);

    for (const text of [item.title, item.summary, item.why, item.company, item.scenario, item.deployment]) {
      errors.push(...checkCopy(text).map((message) => `${label} ${message}`));
    }

    if (!Array.isArray(item.keyFacts) || item.keyFacts.length < 1 || item.keyFacts.length > 3) {
      errors.push(`${label} keyFacts 必须是 1 到 3 条`);
    } else {
      for (const fact of item.keyFacts) {
        if (!isString(fact?.label) || !isString(fact?.value)) {
          errors.push(`${label} keyFacts 有空字段`);
          continue;
        }
        errors.push(...checkCopy(fact.label).map((message) => `${label} keyFact.label ${message}`));
        errors.push(...checkCopy(fact.value).map((message) => `${label} keyFact.value ${message}`));
      }
    }

    if (!Array.isArray(item.tags) || item.tags.length < 1 || item.tags.length > 4) {
      errors.push(`${label} tags 必须是 1 到 4 条`);
    } else {
      for (const tag of item.tags) {
        if (!isString(tag)) errors.push(`${label} tag 为空`);
        else errors.push(...checkCopy(tag).map((message) => `${label} tag ${message}`));
      }
    }

    if (!Array.isArray(item.related) || item.related.length > 2) {
      errors.push(`${label} related 最多 2 条`);
    } else {
      for (const related of item.related) {
        if (!isString(related?.name) || !isHttpUrl(related?.url)) {
          errors.push(`${label} related 字段非法`);
        }
      }
    }

    if (!isHttpUrl(item.sourceUrl)) errors.push(`${label} sourceUrl 非法`);
    if (sourceUrls.has(item.sourceUrl)) errors.push(`${label} sourceUrl 重复`);
    sourceUrls.add(item.sourceUrl);

    if (!Number.isFinite(item.score) || item.score < 0 || item.score > 100) {
      errors.push(`${label} score 非法`);
    }

    categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);

    if (requireCandidates !== false) {
      if (!isString(item.candidateId)) {
        errors.push(`${label} 缺少 candidateId`);
      } else if (!candidates?.has(item.candidateId)) {
        errors.push(`${label} candidateId 不存在`);
      } else if (candidateIds.has(item.candidateId)) {
        errors.push(`${label} candidateId 重复`);
      } else {
        candidateIds.add(item.candidateId);
        const candidate = candidates.get(item.candidateId);
        if (item.sourceUrl !== candidate.url) errors.push(`${label} sourceUrl 与候选不一致`);
        if (item.sourceName !== candidate.sourceName) errors.push(`${label} sourceName 与候选不一致`);
        if (item.publishedAt !== candidate.publishedAt) errors.push(`${label} publishedAt 与候选不一致`);
        const generatedText = [
          item.title,
          item.summary,
          item.why,
          ...(item.keyFacts ?? []).map((fact) => `${fact.label} ${fact.value}`),
        ].join(" ");
        const candidateText = `${candidate.title} ${candidate.excerpt} ${candidate.content}`;
        const numberCheck = candidateContainsNumbers(candidateText, generatedText);
        if (!numberCheck.ok) {
          errors.push(`${label} 数字无法回查 ${numberCheck.missing.join(", ")}`);
        }

        const companyBase = String(item.company ?? "").split(/[（(]/)[0].trim();
        if (
          companyBase &&
          companyBase !== "未披露" &&
          /^[\x00-\x7F]+$/.test(companyBase) &&
          !candidateText.toLowerCase().includes(companyBase.toLowerCase())
        ) {
          errors.push(`${label} company 无法回查 ${companyBase}`);
        }
      }
    }
  }

  if (edition.status === "ok") {
    if (categoryCounts.size < 2) errors.push("items 至少覆盖两个栏目");
    for (const [category, count] of categoryCounts) {
      if (count > 4) errors.push(`栏目 ${category} 超过 4 条`);
    }

    const byId = new Map(items.map((item) => [item.id, item]));
    for (const id of edition.brief?.itemIds ?? []) {
      const item = byId.get(id);
      if (!item) errors.push(`brief.itemIds 找不到 ${id}`);
      else briefCategories.add(item.category);
    }
    if (briefCategories.size < 2) errors.push("brief 至少覆盖两个栏目");
  }

  if (edition.quick !== undefined) {
    if (!Array.isArray(edition.quick)) {
      errors.push("quick 必须是数组");
    } else {
      const quickIds = new Set();
      for (const quick of edition.quick) {
        const label = quick?.id || quick?.text || "quick";
        if (!isString(quick?.id) || !/^[a-z0-9-]+$/.test(quick.id)) {
          errors.push(`${label} id 非法`);
        } else if (quickIds.has(quick.id)) {
          errors.push(`${label} id 重复`);
        } else {
          quickIds.add(quick.id);
        }
        if (!CATEGORIES.has(quick?.category)) errors.push(`${label} category 非法`);
        const length = countChars(quick?.text);
        if (length < 10 || length > 120) errors.push(`${label} text 长度 ${length}`);
        errors.push(...checkCopy(quick?.text).map((message) => `${label} ${message}`));
        if (!isString(quick?.sourceName)) errors.push(`${label} sourceName 非法`);
        if (!isHttpUrl(quick?.sourceUrl)) errors.push(`${label} sourceUrl 非法`);
        if (Number.isNaN(Date.parse(String(quick?.publishedAt ?? "")))) {
          errors.push(`${label} publishedAt 非法`);
        }
      }
    }
  }

  if (!Array.isArray(edition.sourceHealth)) {
    errors.push("sourceHealth 必须是数组");
  } else {
    const known = new Set(SOURCES.map((source) => source.id));
    const seen = new Set();
    for (const health of edition.sourceHealth) {
      if (!isString(health?.id)) errors.push("sourceHealth.id 非法");
      else if (!known.has(health.id)) errors.push(`sourceHealth 未知来源 ${health.id}`);
      if (typeof health?.ok !== "boolean") errors.push(`sourceHealth ${health?.id} ok 非法`);
      if (!Number.isFinite(health?.count)) errors.push(`sourceHealth ${health?.id} count 非法`);
      if (typeof health?.error !== "string") errors.push(`sourceHealth ${health?.id} error 非法`);
      seen.add(health?.id);
    }
    if (requireSourceCoverage !== false) {
      for (const source of SOURCES) {
        if (!seen.has(source.id)) errors.push(`sourceHealth 缺少 ${source.id}`);
      }
    }
  }

  if (!edition.stats || typeof edition.stats !== "object") {
    errors.push("stats 缺失");
  }

  return { ok: errors.length === 0, errors, warnings };
}

export async function main(argv = process.argv.slice(2)) {
  const root = process.cwd();
  const editionsDir = path.join(root, "data", "ai-daily", "editions");
  let files = [];

  if (argv.includes("--all")) {
    try {
      const entries = await fs.readdir(editionsDir);
      files = entries.filter((name) => name.endsWith(".json")).map((name) => path.join(editionsDir, name));
    } catch {
      files = [];
    }
  } else {
    const file = argv.find((arg) => !arg.startsWith("--"));
    if (file) files = [path.resolve(root, file)];
  }

  if (files.length === 0) {
    console.log("没有可校验的日报文件");
    return 0;
  }

  let failed = 0;
  for (const file of files) {
    const edition = JSON.parse(await fs.readFile(file, "utf8"));
    const result = validateEdition(edition, {
      requireCandidates: false,
      requireSourceCoverage: false,
    });
    if (!result.ok) {
      failed++;
      console.error(`${path.basename(file)} 校验失败`);
      for (const error of result.errors) console.error(`  - ${error}`);
    } else {
      console.log(`${path.basename(file)} 通过`);
    }
  }

  return failed === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((code) => {
    process.exitCode = code;
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
