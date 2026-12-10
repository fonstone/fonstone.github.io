import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, Hash, Newspaper } from "lucide-react";
import {
  AI_DAILY_CATEGORIES,
  type AiDailyCategory,
} from "@/lib/generated/ai-daily";
import { CATEGORY_STYLES } from "./categoryStyles";
import {
  itemHref,
  readingMinutes,
  topicHref,
  type AiDailyEntry,
} from "@/lib/aiDaily";

function CategoryBadge({ category }: { category: AiDailyCategory }) {
  const meta = AI_DAILY_CATEGORIES[category];
  const style = CATEGORY_STYLES[category];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${style.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {meta.label}
    </span>
  );
}

export default function AiDailyTopicPage({
  tag,
  page,
  totalPages,
  entries,
  totalItems,
}: {
  tag: string;
  page: number;
  totalPages: number;
  entries: AiDailyEntry[];
  totalItems: number;
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 md:px-6">
      <header className="rounded-3xl border border-slate-200 bg-white/70 p-6 md:p-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <Hash className="h-3.5 w-3.5" />
          主题
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          #{tag}
        </h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          共 {totalItems} 条日报条目，按日期倒序。第 {page} / {totalPages} 页。
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
          <Link href="/ai-daily" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-sky-400">
            <ArrowLeft className="h-4 w-4" />
            返回最新一期
          </Link>
          <Link href="/ai-daily/topics" className="text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400">
            全部主题
          </Link>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-3">
        {entries.map(({ edition, item }) => (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={item.category} />
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                <Clock3 className="h-3 w-3" />
                {readingMinutes(item)} 分钟
              </span>
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                <Newspaper className="h-3 w-3" />
                {item.sourceName} · {edition.date}
              </span>
            </div>
            <h2 className="mt-2 text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
              <Link href={itemHref(item.id)} className="hover:text-blue-700 dark:hover:text-sky-300">
                {item.title}
              </Link>
            </h2>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {item.summary}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px]">
              <Link
                href={itemHref(item.id)}
                className="font-medium text-blue-600 hover:underline dark:text-sky-400"
              >
                阅读全文
              </Link>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-sky-400"
              >
                读原文
              </a>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 text-sm dark:border-slate-800">
          {page > 1 ? (
            <Link
              href={topicHref(tag, page - 1)}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              上一页
            </Link>
          ) : (
            <span className="text-slate-300 dark:text-slate-600">没有上一页</span>
          )}
          <span className="text-xs text-slate-400 dark:text-slate-500">
            第 {page} / {totalPages} 页
          </span>
          {page < totalPages ? (
            <Link
              href={topicHref(tag, page + 1)}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400"
            >
              下一页
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="text-slate-300 dark:text-slate-600">没有下一页</span>
          )}
        </nav>
      )}
    </main>
  );
}
