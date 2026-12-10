import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AiDailyTopicPage from "@/components/ai-daily/AiDailyTopicPage";
import {
  allTopicTags,
  resolveTopicTag,
  topicHref,
  topicItems,
} from "@/lib/aiDaily";

export const dynamicParams = false;

export function generateStaticParams() {
  return allTopicTags().map((tag) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const resolved = resolveTopicTag(tag);
  if (!resolved) return { title: "主题不存在" };
  return {
    title: `#${resolved} · AI 日报`,
    description: `AI 日报中标签为 #${resolved} 的条目，按日期倒序。`,
    alternates: { canonical: topicHref(resolved) },
  };
}

export default async function AiDailyTopicIndexPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const resolved = resolveTopicTag(tag);
  if (!resolved) notFound();

  const items = topicItems(resolved);

  return (
    <AiDailyTopicPage
      tag={resolved}
      page={1}
      totalPages={1}
      entries={items}
      totalItems={items.length}
    />
  );
}
