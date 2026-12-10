import type { AiDailyItem } from "@/lib/generated/ai-daily";

export function itemHref(id: string) {
  return `/ai-daily/item/${id}`;
}

export function isDeepItem(item: AiDailyItem) {
  return item.tags.includes("深度");
}

export function readingMinutes(item: AiDailyItem) {
  const text = [
    item.summary,
    item.why,
    ...item.keyFacts.map((fact) => `${fact.label} ${fact.value}`),
  ].join(" ");
  const length = [...text].length;
  return Math.max(1, Math.min(6, Math.ceil(length / 350)));
}
