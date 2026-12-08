import { normalizeUrl } from "./normalize.mjs";

const HARD_TECH_TERMS = [
  "fab",
  "yield",
  "defect",
  "metrology",
  "inspection",
  "wafer",
  "hbm",
  "packaging",
  "chiplet",
  "robot",
  "robotics",
  "autonomous",
  "vehicle",
  "edge",
  "sensor",
  "plc",
  "digital twin",
  "predictive maintenance",
  "manufacturing",
  "semiconductor",
];

const PRODUCTION_TERMS = [
  "production",
  "deployed",
  "deployment",
  "serving",
  "latency",
  "throughput",
  "p99",
  "cost",
  "tokens/s",
  "requests per second",
  "uptime",
  "migration",
  "rollout",
  "customer",
  "case study",
  "cluster",
  "inference",
];

const INFRA_TERMS = [
  "kv cache",
  "scheduling",
  "scheduler",
  "parallelism",
  "quantization",
  "speculative decoding",
  "agent",
  "tool use",
  "tool calling",
  "multi-agent",
  "memory",
  "eval",
  "benchmark",
  "training",
  "serving",
  "vllm",
  "sglang",
  "tensorrt",
  "triton",
  "distributed",
  "system",
];

const DEEP_TERMS = [
  "attention",
  "kv cache",
  "cache",
  "pipeline",
  "scheduler",
  "roofline",
  "arithmetic intensity",
  "latency",
  "throughput",
  "bandwidth",
  "memory",
  "flops",
  "quantization",
  "speculative",
  "prefill",
  "decode",
  "microarchitecture",
  "interconnect",
  "hbm",
  "chiplet",
  "agent",
  "tool use",
  "eval",
  "architecture",
  "mechanism",
  "tradeoff",
  "long context",
  "infrastructure",
  "offloading",
  "superchip",
  "write-out",
  "read-back",
  "self-improvement",
  "recursive",
  "kernel",
  "gpu",
  "cpu",
  "operator",
  "verifiable",
  "compression",
  "matrix multiplication",
  "长上下文",
  "显存",
  "带宽",
  "算力",
  "注意力",
  "量化",
  "调度",
  "推理",
  "架构",
  "取舍",
  "瓶颈",
  "基础设施",
  "卸载",
  "算子",
  "压缩",
  "矩阵乘",
];

const MICRO_TERMS = [
  "microarchitecture",
  "cache",
  "prefetch",
  "branch predictor",
  "out-of-order",
  "smt",
  "chiplet",
  "interconnect",
  "hbm",
  "gddr",
  "tlb",
  "isa",
  "risc-v",
  "arm",
  "x86",
  "simt",
  "tensor core",
  "occupancy",
  "memory bandwidth",
  "pcie",
  "cxl",
  "ucie",
  "power",
  "thermal",
];

const DEPLOYMENT_TERMS = [
  "production",
  "deployed",
  "deployment",
  "serving",
  "customer",
  "case study",
  "yield",
  "latency",
  "throughput",
  "p99",
  "tokens/s",
  "requests per second",
];

const NOISE_TERMS = [
  "funding",
  "raises",
  "raised",
  "valuation",
  "hiring",
  "lawsuit",
  "opinion",
  "policy",
];

const ANNOUNCEMENT_TERMS = ["announces", "announced", "unveils", "partnership"];

function countHits(haystack, terms) {
  let hits = 0;
  for (const term of terms) {
    if (haystack.includes(term)) hits++;
  }
  return Math.min(hits * 2, 10);
}

export function normalizeTitle(title) {
  return String(title ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(title) {
  const normalized = normalizeTitle(title);
  if (!normalized) return new Set();
  if (/[\u4e00-\u9fff]/.test(normalized)) {
    const compact = normalized.replace(/\s+/g, "");
    const tokens = new Set();
    for (let i = 0; i < compact.length - 1; i++) tokens.add(compact.slice(i, i + 2));
    return tokens;
  }
  return new Set(normalized.split(" ").filter((word) => word.length > 1));
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) if (b.has(token)) intersection++;
  return intersection / (a.size + b.size - intersection);
}

function keepValue(item) {
  return (
    (item.content?.length ?? 0) * 0.01 +
    (item.weight ?? 0) * 2 +
    Date.parse(item.publishedAt || "") / 1e13
  );
}

export function dedupeItems(items) {
  const kept = [];
  const keptTokens = [];
  const relatedById = new Map();

  for (const item of items) {
    const url = normalizeUrl(item.url);
    const tokens = tokenize(item.title);
    let matchIndex = -1;
    let bestSimilarity = 0;

    for (let i = 0; i < kept.length; i++) {
      const sameUrl = normalizeUrl(kept[i].url) === url;
      const similarity = jaccard(keptTokens[i], tokens);
      if (sameUrl || similarity > 0.62) {
        if (sameUrl || similarity > bestSimilarity) {
          matchIndex = i;
          bestSimilarity = similarity;
        }
        if (sameUrl) break;
      }
    }

    if (matchIndex === -1) {
      kept.push(item);
      keptTokens.push(tokens);
      continue;
    }

    const current = kept[matchIndex];
    const related = relatedById.get(current.id) ?? [];
    if (item.url && item.id !== current.id && !related.some((entry) => entry.url === item.url)) {
      related.push({ name: item.sourceName, url: item.url });
      relatedById.set(current.id, related.slice(0, 4));
    }
    if (keepValue(item) > keepValue(current)) {
      kept[matchIndex] = item;
      keptTokens[matchIndex] = tokens;
    }
  }

  return { items: kept, relatedById };
}

export function filterItemsByWindow(items, { windowStart, windowEnd }) {
  const startMs = Date.parse(windowStart);
  const endMs = Date.parse(windowEnd);
  return items.filter((item) => {
    const published = Date.parse(item.publishedAt || "");
    // 没有合法发布时间的条目无法判断是否属于本期，直接排除。
    if (Number.isNaN(published)) return false;
    if (!Number.isNaN(startMs) && published < startMs) return false;
    if (!Number.isNaN(endMs) && published > endMs) return false;
    return true;
  });
}

export function isDeepCandidate(item) {
  const text = `${item.title ?? ""} ${item.excerpt ?? ""} ${item.content ?? ""}`.toLowerCase();
  const hits = DEEP_TERMS.filter((term) => text.includes(term)).length;
  const contentLength = item.content?.length ?? 0;
  const excerptLength = item.excerpt?.length ?? 0;
  const longForm = contentLength >= 3000 || excerptLength >= 1200;
  const releaseTitle =
    /\b(v?\d+\.\d+(?:\.\d+)?|release[sd]?|changelog|now available|announces?|launch(?:es|ed)?)\b/i.test(
      item.title ?? ""
    ) || /发布\s*v?\d|上线|更新日志|版本更新/.test(item.title ?? "");

  if (releaseTitle) return false;
  return (longForm && hits >= 4) || hits >= 8;
}

export function scoreItem(item, { now, windowStart }) {
  const haystack = `${item.title} ${item.excerpt} ${item.content}`.toLowerCase();
  let score = (item.weight ?? 0) * 2;
  score += countHits(haystack, HARD_TECH_TERMS);
  score += countHits(haystack, PRODUCTION_TERMS);
  score += countHits(haystack, INFRA_TERMS);
  score += countHits(haystack, MICRO_TERMS);
  if (item.categories?.includes("infra-agent") && isDeepCandidate(item)) score += 8;

  const published = Date.parse(item.publishedAt || "");
  if (!Number.isNaN(published)) {
    const daysSince = Math.max(0, (now.getTime() - published) / (24 * 60 * 60 * 1000));
    score += Math.max(0, 10 - daysSince * 0.8);
    if (published < windowStart.getTime() - 14 * 24 * 60 * 60 * 1000) score -= 8;
  }

  if (DEPLOYMENT_TERMS.some((term) => haystack.includes(term))) score += 5;
  if (NOISE_TERMS.some((term) => haystack.includes(term))) score -= 6;
  if (
    ANNOUNCEMENT_TERMS.some((term) => haystack.includes(term)) &&
    !DEPLOYMENT_TERMS.some((term) => haystack.includes(term))
  ) {
    score -= 3;
  }

  return Math.max(0, Math.min(100, score));
}

export function selectCandidates(items, options = {}) {
  const limit = options.limit ?? 24;
  const perCategory = options.perCategory ?? 6;
  const now = options.now ?? new Date();
  const windowStart =
    options.windowStart ?? new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const scored = items
    .map((item) => ({
      item,
      score: Number.isFinite(item.score)
        ? item.score
        : scoreItem(item, { now, windowStart }),
    }))
    .sort((a, b) => b.score - a.score);

  const selected = [];
  const selectedIds = new Set();
  const counts = new Map();

  const add = (entry) => {
    if (selected.length >= limit || selectedIds.has(entry.item.id)) return;
    selected.push(entry.item);
    selectedIds.add(entry.item.id);
    const category = entry.item.categories?.[0] ?? "unknown";
    counts.set(category, (counts.get(category) ?? 0) + 1);
  };

  for (const category of ["hardtech", "production", "infra-agent", "microarchitecture"]) {
    const first = scored.find(
      (entry) =>
        !selectedIds.has(entry.item.id) && entry.item.categories?.includes(category)
    );
    if (first) add(first);
  }

  for (const entry of scored) {
    if (selected.length >= limit) break;
    const category = entry.item.categories?.[0] ?? "unknown";
    if ((counts.get(category) ?? 0) >= perCategory) continue;
    add(entry);
  }

  if (selected.length < limit) {
    for (const entry of scored) {
      if (selected.length >= limit) break;
      add(entry);
    }
  }

  return selected;
}
