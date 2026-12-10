"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock3, ExternalLink, Search, X } from "lucide-react";
import {
  AI_DAILY_CATEGORIES,
  AI_DAILY_EVIDENCE,
  type AiDailyCategory,
  type AiDailyEvidence,
  type AiDailyItem,
} from "@/lib/generated/ai-daily";
import { CATEGORY_STYLES } from "./categoryStyles";
import { isDeepItem, itemHref, readingMinutes, topicHref } from "@/lib/aiDaily";

const CATEGORY_ORDER: AiDailyCategory[] = [
  "hardtech",
  "production",
  "infra-agent",
  "microarchitecture",
];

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

function ItemCard({ item }: { item: AiDailyItem }) {
  const minutes = readingMinutes(item);
  const tags = item.tags.filter((tag) => tag !== "深度");

  return (
    <article
      id={item.id}
      className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white/70 p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
    >
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge category={item.category} />
        {isDeepItem(item) && (
          <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-medium text-white dark:bg-indigo-500">
            深度
          </span>
        )}
        <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {item.evidence}
        </span>
        <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] text-slate-400 dark:border-slate-700 dark:text-slate-500">
          {item.proof}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
          <Clock3 className="h-3 w-3" />
          {minutes} 分钟 · {item.sourceName} · {item.publishedAt.slice(0, 10)}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
        <Link
          href={itemHref(item.id)}
          className="transition-colors hover:text-blue-700 dark:hover:text-sky-300"
        >
          {item.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {item.summary}
      </p>

      <p className="mt-3 border-l-2 border-blue-300 pl-3 text-xs leading-relaxed text-slate-500 dark:border-sky-500/50 dark:text-slate-400">
        {item.why}
      </p>

      {item.related.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
          <span>同一事件的其他报道</span>
          {item.related.map((related) => (
            <a
              key={related.url}
              href={related.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-slate-200 px-2 py-0.5 hover:text-blue-600 dark:border-slate-700 dark:hover:text-sky-400"
            >
              {related.name}
            </a>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        {tags.map((tag) => (
          <Link
            key={tag}
            href={topicHref(tag)}
            className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-blue-500/10 dark:hover:text-sky-400"
          >
            {tag}
          </Link>
        ))}
        <Link
          href={itemHref(item.id)}
          className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-sky-400"
        >
          阅读全文
        </Link>
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400"
        >
          读原文
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

export default function AiDailyBrowser({
  items,
  notes,
}: {
  items: AiDailyItem[];
  notes: string;
}) {
  const [category, setCategory] = useState<"all" | AiDailyCategory>("all");
  const [evidence, setEvidence] = useState<"all" | AiDailyEvidence>("all");
  const [source, setSource] = useState("all");
  const [deepOnly, setDeepOnly] = useState(false);
  const [query, setQuery] = useState("");

  const sources = useMemo(
    () =>
      [...new Set(items.map((item) => item.sourceName))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (evidence !== "all" && item.evidence !== evidence) return false;
      if (source !== "all" && item.sourceName !== source) return false;
      if (deepOnly && !isDeepItem(item)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.why.toLowerCase().includes(q) ||
        item.sourceName.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [items, category, evidence, source, deepOnly, query]);

  const groups = CATEGORY_ORDER.map((key) => ({
    key,
    items: filtered
      .filter((item) => item.category === key)
      .sort((a, b) => b.score - a.score),
  })).filter((group) => category === "all" || group.key === category);

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="在本期标题、摘要、来源和标签里过滤"
          aria-label="过滤本期日报"
          className="w-full rounded-2xl border border-slate-200 bg-white/80 py-3 pl-11 pr-11 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="清空过滤"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
            category === "all"
              ? "border-blue-400 bg-blue-50 font-medium text-blue-600 dark:border-blue-500 dark:bg-blue-500/10 dark:text-sky-400"
              : "border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-400"
          }`}
        >
          全部栏目
        </button>
        {CATEGORY_ORDER.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            aria-pressed={category === key}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              category === key
                ? "border-blue-400 bg-blue-50 font-medium text-blue-600 dark:border-blue-500 dark:bg-blue-500/10 dark:text-sky-400"
                : "border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-400"
            }`}
          >
            {AI_DAILY_CATEGORIES[key].label}
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-slate-400 dark:text-slate-500">证据</span>
        <button
          type="button"
          onClick={() => setEvidence("all")}
          aria-pressed={evidence === "all"}
          className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
            evidence === "all"
              ? "border-slate-400 bg-slate-100 font-medium text-slate-700 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-200"
              : "border-slate-200 text-slate-500 hover:border-slate-400 dark:border-slate-700 dark:text-slate-400"
          }`}
        >
          全部
        </button>
        {AI_DAILY_EVIDENCE.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setEvidence(value)}
            aria-pressed={evidence === value}
            className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
              evidence === value
                ? "border-slate-400 bg-slate-100 font-medium text-slate-700 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-200"
                : "border-slate-200 text-slate-500 hover:border-slate-400 dark:border-slate-700 dark:text-slate-400"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-slate-400 dark:text-slate-500">来源</span>
        <select
          value={source}
          onChange={(event) => setSource(event.target.value)}
          aria-label="按来源过滤"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <option value="all">全部来源</option>
          {sources.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setDeepOnly((value) => !value)}
          aria-pressed={deepOnly}
          className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
            deepOnly
              ? "border-indigo-400 bg-indigo-50 font-medium text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/10 dark:text-indigo-300"
              : "border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400"
          }`}
        >
          只看深度
        </button>
        <span className="ml-auto text-[11px] text-slate-400 dark:text-slate-500">
          {filtered.length} / {items.length} 条
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-6">
        {groups.map((group) => {
          const meta = AI_DAILY_CATEGORIES[group.key];
          const style = CATEGORY_STYLES[group.key];
          return (
            <section key={group.key}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {meta.label}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                    {meta.description}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] ${style.badge}`}>
                  {group.items.length} 条
                </span>
              </div>
              {group.items.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {group.items.map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <p className={`rounded-2xl border border-dashed px-4 py-5 text-xs text-slate-400 dark:text-slate-500 ${style.panel}`}>
                  本栏本期没有达标条目。
                </p>
              )}
            </section>
          );
        })}
      </div>

      {notes && (
        <p className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          {notes}
        </p>
      )}
    </div>
  );
}
