import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  ExternalLink,
  Link2,
  Newspaper,
  Tag,
} from "lucide-react";
import {
  AI_DAILY_BY_ITEM,
  AI_DAILY_CATEGORIES,
  AI_DAILY_EDITIONS,
  type AiDailyCategory,
} from "@/lib/generated/ai-daily";
import { CATEGORY_STYLES } from "@/components/ai-daily/categoryStyles";
import { isDeepItem, readingMinutes, topicHref } from "@/lib/aiDaily";
import { absoluteUrl } from "@/lib/constants/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return AI_DAILY_EDITIONS.flatMap((edition) =>
    edition.items.map((item) => ({ id: item.id }))
  );
}

function findItem(id: string) {
  const edition = AI_DAILY_BY_ITEM[id];
  if (!edition) return null;
  const item = edition.items.find((entry) => entry.id === id);
  return item ? { edition, item } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = findItem(id);
  if (!data) return { title: "日报条目不存在" };
  const { edition, item } = data;
  const pathname = `/ai-daily/item/${item.id}`;

  return {
    title: item.title,
    description: item.summary.slice(0, 160),
    keywords: item.tags,
    alternates: { canonical: pathname },
    openGraph: {
      type: "article",
      title: item.title,
      description: item.summary.slice(0, 160),
      url: absoluteUrl(pathname),
      publishedTime: new Date(`${edition.date}T00:00:00+08:00`).toISOString(),
      tags: item.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.summary.slice(0, 160),
    },
  };
}

function CategoryBadge({ category }: { category: AiDailyCategory }) {
  const meta = AI_DAILY_CATEGORIES[category];
  const style = CATEGORY_STYLES[category];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {meta.label}
    </span>
  );
}

export default async function AiDailyItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = findItem(id);
  if (!data) notFound();
  const { edition, item } = data;

  const index = edition.items.findIndex((entry) => entry.id === item.id);
  const previous = index > 0 ? edition.items[index - 1] : null;
  const next = index >= 0 && index < edition.items.length - 1 ? edition.items[index + 1] : null;
  const minutes = readingMinutes(item);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: item.title,
    description: item.summary,
    datePublished: new Date(`${edition.date}T00:00:00+08:00`).toISOString(),
    dateModified: new Date(edition.generatedAt).toISOString(),
    articleSection: AI_DAILY_CATEGORIES[item.category]?.label ?? item.category,
    keywords: item.tags.join(", "),
    isBasedOn: item.sourceUrl,
    author: { "@type": "Person", name: "StoneFon", url: "https://fonstone.github.io" },
    publisher: { "@type": "Person", name: "StoneFon", url: "https://fonstone.github.io" },
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(`/ai-daily/item/${item.id}`) },
  };

  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
        <Link href="/ai-daily" className="hover:text-blue-600 dark:hover:text-sky-400">
          AI 日报
        </Link>
        <span>/</span>
        <Link
          href={`/ai-daily/${edition.date}`}
          className="hover:text-blue-600 dark:hover:text-sky-400"
        >
          {edition.date}
        </Link>
        <span>/</span>
        <span className="text-slate-500 dark:text-slate-400">
          {AI_DAILY_CATEGORIES[item.category]?.label ?? item.category}
        </span>
      </nav>

      <article className="rounded-3xl border border-slate-200 bg-white/70 p-6 md:p-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={item.category} />
          {isDeepItem(item) && (
            <span className="rounded-full bg-indigo-600 px-2.5 py-1 text-[11px] font-medium text-white dark:bg-indigo-500">
              深度
            </span>
          )}
          <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {item.evidence}
          </span>
          <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-400 dark:border-slate-700 dark:text-slate-500">
            {item.proof}
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-semibold leading-snug tracking-tight text-slate-900 md:text-3xl dark:text-slate-100">
          {item.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 dark:text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {edition.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" />
            预计 {minutes} 分钟
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Newspaper className="h-3.5 w-3.5" />
            {item.sourceName}
          </span>
        </div>

        <p className="mt-6 text-sm leading-7 text-slate-600 dark:text-slate-300">
          {item.summary}
        </p>

        <p className="mt-5 border-l-2 border-blue-300 pl-4 text-sm leading-relaxed text-slate-500 dark:border-sky-500/50 dark:text-slate-400">
          {item.why}
        </p>

        <h2 className="mt-8 text-sm font-semibold text-slate-800 dark:text-slate-100">
          落地要点
        </h2>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          {item.keyFacts.map((fact) => (
            <div
              key={`${fact.label}-${fact.value}`}
              className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/30"
            >
              <dt className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                {fact.label}
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/30">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Link2 className="h-3.5 w-3.5" />
            一手来源
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-slate-800 dark:text-slate-100">
              {item.sourceName}
            </span>
            <span className="text-slate-400 dark:text-slate-500">
              {item.publishedAt.slice(0, 10)}
            </span>
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-sky-400"
            >
              查看原文
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          {item.related.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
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
        </section>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Tag className="h-3.5 w-3.5 text-slate-400" />
          {item.tags.filter((tag) => tag !== "深度").map((tag) => (
            <Link
              key={tag}
              href={topicHref(tag)}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-blue-500/10 dark:hover:text-sky-400"
            >
              {tag}
            </Link>
          ))}
        </div>
      </article>

      <nav className="mt-6 flex flex-wrap items-stretch justify-between gap-3">
        {previous ? (
          <Link
            href={`/ai-daily/item/${previous.id}`}
            className="group flex max-w-[48%] flex-col gap-1 rounded-2xl border border-slate-200 bg-white/60 px-4 py-3 text-xs text-slate-500 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-sky-500/50"
          >
            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
              <ArrowLeft className="h-3.5 w-3.5" />
              上一条
            </span>
            <span className="line-clamp-2 font-medium text-slate-700 group-hover:text-blue-600 dark:text-slate-200 dark:group-hover:text-sky-400">
              {previous.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/ai-daily/item/${next.id}`}
            className="group flex max-w-[48%] flex-col items-end gap-1 rounded-2xl border border-slate-200 bg-white/60 px-4 py-3 text-right text-xs text-slate-500 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-sky-500/50"
          >
            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
              下一条
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="line-clamp-2 font-medium text-slate-700 group-hover:text-blue-600 dark:text-slate-200 dark:group-hover:text-sky-400">
              {next.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
        <Link
          href={`/ai-daily/${edition.date}`}
          className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-4 w-4" />
          返回本期
        </Link>
        <Link
          href="/ai-daily/archive"
          className="text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400"
        >
          全部往期
        </Link>
      </div>
    </main>
  );
}
