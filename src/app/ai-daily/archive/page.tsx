import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Archive, Newspaper } from "lucide-react";
import { AI_DAILY_EDITIONS } from "@/lib/generated/ai-daily";

export const metadata: Metadata = {
  title: "AI 日报归档",
  description: "按月份归档的 AI 落地与系统研究日报，包含硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。",
  alternates: { canonical: "/ai-daily/archive" },
};

function monthLabel(month: string) {
  const [year, value] = month.split("-");
  return `${year} 年 ${Number(value)} 月`;
}

export default function AiDailyArchivePage() {
  const groups = new Map<string, typeof AI_DAILY_EDITIONS>();
  for (const edition of AI_DAILY_EDITIONS) {
    const month = edition.date.slice(0, 7);
    const list = groups.get(month) ?? [];
    list.push(edition);
    groups.set(month, list);
  }

  const months = [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 md:px-6">
      <header className="rounded-3xl border border-slate-200 bg-white/70 p-6 md:p-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 dark:bg-blue-500/10 dark:text-sky-400">
          <Archive className="h-3.5 w-3.5" />
          往期归档
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          AI 日报归档
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          共 {AI_DAILY_EDITIONS.length} 期。按月份倒序排列，点日期回到当期。
        </p>
        <div className="mt-5">
          <Link
            href="/ai-daily"
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline dark:text-sky-400"
          >
            <ArrowLeft className="h-4 w-4" />
            返回最新一期
          </Link>
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-8">
        {months.map(([month, editions]) => (
          <section key={month}>
            <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {monthLabel(month)}
            </h2>
            <div className="flex flex-col gap-2">
              {editions.map((edition) => {
                const firstItem = edition.brief.itemIds
                  .map((id) => edition.items.find((item) => item.id === id))
                  .find(Boolean);
                return (
                  <Link
                    key={edition.date}
                    href={`/ai-daily/${edition.date}`}
                    className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/60 px-4 py-3.5 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-sky-500/50"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                      <Newspaper className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-sky-300">
                          {edition.date}
                        </span>
                        <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] text-slate-400 dark:border-slate-700 dark:text-slate-500">
                          {edition.status === "thin" ? "无达标条目" : `${edition.items.length} 条`}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-xs text-slate-500 dark:text-slate-400">
                        {firstItem?.title ?? edition.notes ?? "本期没有达到门槛的条目"}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
