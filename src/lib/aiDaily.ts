import {
  AI_DAILY_EDITIONS,
  type AiDailyEdition,
  type AiDailyItem,
} from "@/lib/generated/ai-daily";

export const TOPIC_PAGE_SIZE = 20;
export const ARCHIVE_PAGE_SIZE = 10;

export type AiDailyEntry = {
  edition: AiDailyEdition;
  item: AiDailyItem;
};

export function itemHref(id: string) {
  return `/ai-daily/item/${id}`;
}

export function isDeepItem(item: AiDailyItem) {
  return item.tags.includes("深度");
}

export function topicHref(tag: string, page = 1) {
  const base = `/ai-daily/topic/${encodeURIComponent(tag)}`;
  return page <= 1 ? base : `${base}/p/${page}`;
}

export function archiveHref(page = 1) {
  return page <= 1 ? "/ai-daily/archive" : `/ai-daily/archive/p/${page}`;
}

export function allTopicTags() {
  return [
    ...new Set(
      AI_DAILY_EDITIONS.flatMap((edition) =>
        edition.items.flatMap((item) => item.tags.filter((tag) => tag !== "深度"))
      )
    ),
  ].sort((a, b) => a.localeCompare(b));
}

export function resolveTopicTag(value: string) {
  const tags = allTopicTags();
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // 保留原值
  }
  return tags.find((tag) => tag === value) ?? tags.find((tag) => tag === decoded) ?? null;
}

export function topicItems(tag: string): AiDailyEntry[] {
  return AI_DAILY_EDITIONS.flatMap((edition) =>
    edition.items
      .filter((item) => item.tags.includes(tag))
      .map((item) => ({ edition, item }))
  );
}

export function topicPageCount(tag: string) {
  return Math.max(1, Math.ceil(topicItems(tag).length / TOPIC_PAGE_SIZE));
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return {
    page: safePage,
    totalPages,
    items: items.slice((safePage - 1) * pageSize, safePage * pageSize),
  };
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
