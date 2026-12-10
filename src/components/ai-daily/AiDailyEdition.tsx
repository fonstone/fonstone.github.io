import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Info,
  Newspaper,
  Rss,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  AI_DAILY_CATEGORIES,
  type AiDailyCategory,
  type AiDailyEdition as Edition,
  type AiDailyItem,
} from "@/lib/generated/ai-daily";
import AiDailyBrowser from "./AiDailyBrowser";
import { CATEGORY_STYLES } from "./categoryStyles";
import { readingMinutes } from "@/lib/aiDaily";

function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

function todayShanghai() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function CategoryBadge({ category }: { category: AiDailyCategory }) {
  const meta = AI_DAILY_CATEGORIES[category];
  const style = CATEGORY_STYLES[category];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${style.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {meta.label}
    </span>
  );
}

export default function AiDailyEdition({
  edition,
  previous,
  next,
  editions,
}: {
  edition: Edition;
  previous: Edition | null;
  next: Edition | null;
  editions: Edition[];
}) {
  const isToday = edition.date === todayShanghai();
  const briefItems = edition.brief.itemIds
    .map((id) => edition.items.find((item) => item.id === id))
    .filter((item): item is AiDailyItem => Boolean(item));
  const failedSources = edition.sourceHealth.filter((source) => !source.ok);
  const sourceCounts = new Map<string, number>();
  for (const item of edition.items) {
    sourceCounts.set(item.sourceName, (sourceCounts.get(item.sourceName) ?? 0) + 1);
  }
  const topSources = [...sourceCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);
  const quick = edition.quick ?? [];

  return (
    <div>
      <header className="rounded-3xl border border-slate-200 bg-white/70 p-6 md:p-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 dark:bg-blue-500/10 dark:text-sky-400">
            <Newspaper className="h-3.5 w-3.5" />
            AI 落地与系统研究
          </span>
          {!isToday && (
            <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
              最近一期
            </span>
          )}
          {edition.status === "thin" && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              本期条目偏少
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/ai-daily/topics"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-500 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky-500/50 dark:hover:text-sky-400"
            >
              主题
            </Link>
            <a
              href="/ai-daily/rss.xml"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-500 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky-500/50 dark:hover:text-sky-400"
            >
              <Rss className="h-3 w-3" />
              RSS 订阅
            </a>
          </div>
        </div>

        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl dark:text-slate-100">
          {formatDate(edition.date)}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {edition.status === "thin"
            ? edition.notes || "这一期没有达到证据门槛的条目。"
            : `本期 ${edition.items.length} 条，覆盖 ${new Set(edition.items.map((item) => item.category)).size} 个栏目。先看简报，再按栏目和证据强度筛选。`}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            更新于 {new Date(edition.generatedAt).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            来源 {edition.stats.sourcesOk}/{edition.stats.sourcesTotal} 正常
          </span>
          <span>候选 {edition.stats.candidates} 条，入选 {edition.stats.selected} 条</span>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          {edition.status === "ok" && briefItems.length > 0 && (
            <section className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-5 md:p-6 dark:border-blue-500/20 dark:from-blue-500/10 dark:via-slate-900 dark:to-cyan-500/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  今日简报
                </h2>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  {briefItems.length} 条
                </span>
              </div>
              {edition.brief.intro && (
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {edition.brief.intro}
                </p>
              )}
              <ol className="mt-4 flex flex-col gap-2.5">
                {briefItems.map((item, index) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="group flex items-start gap-3 rounded-2xl border border-white/70 bg-white/70 px-3.5 py-3 transition-colors hover:border-blue-300 hover:bg-white dark:border-slate-700/60 dark:bg-slate-950/30 dark:hover:border-sky-500/50"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-semibold text-white">
                        {index + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <CategoryBadge category={item.category} />
                          {item.tags.includes("深度") && (
                            <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-medium text-white dark:bg-indigo-500">
                              深度
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
                            <Clock3 className="h-3 w-3" />
                            {readingMinutes(item)} 分钟
                          </span>
                        </span>
                        <span className="mt-1.5 block text-sm font-medium text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-sky-300">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {item.why}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {edition.status === "thin" && (
            <section className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 dark:border-amber-500/30 dark:bg-amber-500/10">
              <h2 className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                本期没有达到门槛的条目
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-amber-700/80 dark:text-amber-200/80">
                {edition.notes || "来源不足或证据不够，今天不凑版面。"}
              </p>
              {previous && (
                <Link
                  href={`/ai-daily/${previous.date}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-amber-800 hover:underline dark:text-amber-200"
                >
                  看上一期 {previous.date}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </section>
          )}

          {edition.status === "ok" && (
            <div className="mt-6">
              <AiDailyBrowser items={edition.items} notes={edition.notes} />
            </div>
          )}

          {edition.status === "ok" && quick.length > 0 && (
            <section className="mt-6 rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  快讯
                </h2>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  {quick.length} 条
                </span>
              </div>
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {quick.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl px-3 py-2 text-xs leading-relaxed text-slate-600 transition-colors hover:bg-white/70 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-900/40 dark:hover:text-sky-300"
                    >
                      {item.text}
                      <span className="mt-1 block text-[10px] text-slate-400 dark:text-slate-500">
                        {item.sourceName} · {item.publishedAt.slice(0, 10)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-2xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              本期数据
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-slate-400 dark:text-slate-500">候选</dt>
                <dd className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {edition.stats.candidates}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 dark:text-slate-500">入选</dt>
                <dd className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {edition.stats.selected}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400 dark:text-slate-500">收录窗口</dt>
                <dd className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {edition.windowStart.slice(0, 10)} 至 {edition.windowEnd.slice(0, 10)}
                </dd>
              </div>
            </dl>
          </section>

          {topSources.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                来源分布
              </h2>
              <ul className="mt-3 space-y-1.5">
                {topSources.map(([name, count]) => (
                  <li key={name} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-slate-600 dark:text-slate-300">{name}</span>
                    <span className="shrink-0 tabular-nums text-slate-400 dark:text-slate-500">
                      {count} 条
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              来源状态
            </h2>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              {edition.stats.sourcesOk}/{edition.stats.sourcesTotal} 正常
              {failedSources.length === 0 ? "，全部抓取成功。" : `，${failedSources.length} 个源失败。`}
            </p>
            {failedSources.length > 0 && (
              <details className="group mt-2">
                <summary className="flex cursor-pointer list-none items-center gap-1 text-[11px] text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-sky-400">
                  查看失败源
                  <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
                </summary>
                <ul className="mt-2 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {failedSources.map((source) => (
                    <li key={source.id}>
                      {source.id} · {source.error || "未知错误"}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                往期
              </h2>
              <Link href="/ai-daily/archive" className="text-[11px] text-blue-600 hover:underline dark:text-sky-400">
                全部
              </Link>
            </div>
            <ul className="mt-3 space-y-1.5">
              {editions.slice(0, 8).map((item) => (
                <li key={item.date}>
                  <Link
                    href={`/ai-daily/${item.date}`}
                    className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors ${
                      item.date === edition.date
                        ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-sky-300"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    }`}
                  >
                    <span>{item.date}</span>
                    <span className="text-[10px] text-slate-400">
                      {item.status === "thin" ? "无达标" : `${item.items.length} 条`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white/60 p-4 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
            <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
              <Info className="h-3.5 w-3.5" />
              说明
            </div>
            <p className="mt-2">
              内容由脚本抓取、模型整理，事实和数字以原文为准。厂商自述与第三方验证分开标注，不把愿景写成结论。
            </p>
          </section>
        </aside>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-sm dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          {previous ? (
            <Link href={`/ai-daily/${previous.date}`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400">
              <ArrowLeft className="h-4 w-4" />
              上一期 {previous.date}
            </Link>
          ) : (
            <span className="text-slate-300 dark:text-slate-600">没有更早的一期</span>
          )}
          {next && (
            <Link href={`/ai-daily/${next.date}`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400">
              下一期 {next.date}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <Link href="/ai-daily/archive" className="text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400">
          全部往期 →
        </Link>
      </footer>
    </div>
  );
}
