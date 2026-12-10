import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Hash } from "lucide-react";
import { allTopicTags, topicHref, topicItems } from "@/lib/aiDaily";

export const metadata: Metadata = {
  title: "AI 日报主题",
  description: "按主题浏览 AI 落地与系统研究日报，覆盖模型、推理、智能体、芯片微架构和工业落地。",
  alternates: { canonical: "/ai-daily/topics" },
};

export default function AiDailyTopicsPage() {
  const tags = allTopicTags()
    .map((tag) => ({ tag, count: topicItems(tag).length }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 md:px-6">
      <header className="rounded-3xl border border-slate-200 bg-white/70 p-6 md:p-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <Hash className="h-3.5 w-3.5" />
          主题索引
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          按主题翻日报
        </h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          共 {tags.length} 个主题。点主题看跨期条目，按日期倒序。
        </p>
        <div className="mt-5">
          <Link href="/ai-daily" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline dark:text-sky-400">
            <ArrowLeft className="h-4 w-4" />
            返回最新一期
          </Link>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {tags.map(({ tag, count }) => (
          <Link
            key={tag}
            href={topicHref(tag)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/60 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300 dark:hover:border-sky-500/50 dark:hover:text-sky-400"
          >
            #{tag}
            <span className="text-[10px] text-slate-400 dark:text-slate-500">{count}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
