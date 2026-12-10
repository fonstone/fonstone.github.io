import { AI_DAILY_CATEGORIES } from "./sources.mjs";

const EVIDENCE = [
  "产线内嵌",
  "生产系统",
  "客户案例",
  "厂商发布",
  "论文预印本",
  "独立分析",
];

const PROOF = ["一手披露", "厂商自述", "第三方验证", "论文实验", "未披露"];

const CATEGORY_UNION = '"hardtech" | "production" | "infra-agent" | "microarchitecture"';
const EVIDENCE_UNION = EVIDENCE.map((value) => JSON.stringify(value)).join(" | ");
const PROOF_UNION = PROOF.map((value) => JSON.stringify(value)).join(" | ");

export function editionToSearchEntries(edition) {
  if (!edition || edition.status !== "ok") return [];
  return (edition.items ?? []).map((item) => {
    const category = AI_DAILY_CATEGORIES[item.category]?.label ?? item.category;
    return {
      id: `daily:${edition.date}:${item.id}`,
      type: "daily",
      title: item.title,
      href: `/ai-daily/item/${item.id}`,
      category,
      date: edition.date,
      description: item.why,
      tags: item.tags,
      body: `${item.summary} ${(item.keyFacts ?? []).map((fact) => `${fact.label} ${fact.value}`).join(" ")}`,
    };
  });
}

export function renderAiDailyModule(editions) {
  const sorted = [...editions].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const categories = JSON.stringify(AI_DAILY_CATEGORIES, null, 2);
  const editionsJson = JSON.stringify(sorted, null, 2);

  return `/**
 * 自动生成，请勿手工编辑。运行 \`node scripts/build-indexes.mjs\` 重新生成。
 * 数据来源：data/ai-daily/editions/*.json
 */

export type AiDailyCategory = ${CATEGORY_UNION};
export type AiDailyEvidence = ${EVIDENCE_UNION};
export type AiDailyProof = ${PROOF_UNION};

export type AiDailyKeyFact = {
  label: string;
  value: string;
};

export type AiDailyRelated = {
  name: string;
  url: string;
};

export type AiDailySourceHealth = {
  id: string;
  ok: boolean;
  count: number;
  error: string;
};

export type AiDailyItem = {
  id: string;
  category: AiDailyCategory;
  title: string;
  summary: string;
  why: string;
  company: string;
  scenario: string;
  deployment: string;
  evidence: AiDailyEvidence;
  proof: AiDailyProof;
  keyFacts: AiDailyKeyFact[];
  tags: string[];
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  related: AiDailyRelated[];
  score: number;
};

export type AiDailyQuick = {
  id: string;
  text: string;
  category: AiDailyCategory;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
};

export type AiDailyEdition = {
  date: string;
  generatedAt: string;
  windowStart: string;
  windowEnd: string;
  status: "ok" | "thin";
  mode: "model";
  brief: {
    intro: string;
    itemIds: string[];
  };
  items: AiDailyItem[];
  quick?: AiDailyQuick[];
  stats: {
    candidates: number;
    selected: number;
    sourcesOk: number;
    sourcesTotal: number;
  };
  sourceHealth: AiDailySourceHealth[];
  notes: string;
};

export const AI_DAILY_CATEGORIES: Record<
  AiDailyCategory,
  { label: string; description: string; accent: string }
> = ${categories};

export const AI_DAILY_EVIDENCE: AiDailyEvidence[] = ${JSON.stringify(EVIDENCE)};

export const AI_DAILY_PROOF: AiDailyProof[] = ${JSON.stringify(PROOF)};

export const AI_DAILY_EDITIONS: AiDailyEdition[] = ${editionsJson};

export const LATEST_AI_DAILY_EDITION: AiDailyEdition | null =
  AI_DAILY_EDITIONS[0] ?? null;

export const AI_DAILY_BY_DATE: Record<string, AiDailyEdition> = Object.fromEntries(
  AI_DAILY_EDITIONS.map((edition) => [edition.date, edition])
);

export const AI_DAILY_BY_ITEM: Record<string, AiDailyEdition> = Object.fromEntries(
  AI_DAILY_EDITIONS.flatMap((edition) =>
    edition.items.map((item) => [item.id, edition])
  )
);
`;
}
