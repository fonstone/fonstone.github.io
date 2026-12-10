import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AiDailyArchive from "@/components/ai-daily/AiDailyArchive";
import { AI_DAILY_EDITIONS } from "@/lib/generated/ai-daily";
import { ARCHIVE_PAGE_SIZE, archiveHref, paginate } from "@/lib/aiDaily";

export const dynamicParams = false;

export function generateStaticParams() {
  const totalPages = Math.max(1, Math.ceil(AI_DAILY_EDITIONS.length / ARCHIVE_PAGE_SIZE));
  // 静态导出要求动态路由至少有一个参数；当前期数不足 11 时生成一个占位第 2 页。
  const maxPage = Math.max(2, totalPages);
  return Array.from({ length: maxPage - 1 }, (_, index) => ({
    page: String(index + 2),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  return {
    title: `AI 日报归档 · 第 ${page} 页`,
    description: "按月份归档的 AI 落地与系统研究日报。",
    alternates: { canonical: archiveHref(Number(page)) },
  };
}

export default async function AiDailyArchivePagedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNumber = Number(page);
  if (!Number.isInteger(pageNumber)) notFound();

  const paginated = paginate(AI_DAILY_EDITIONS, pageNumber, ARCHIVE_PAGE_SIZE);
  if (pageNumber < 2) notFound();

  if (pageNumber > paginated.totalPages) {
    return (
      <main className="mx-auto max-w-2xl px-4 pb-20 md:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white/70 p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            归档还没有第 {pageNumber} 页
          </h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            当前共 {AI_DAILY_EDITIONS.length} 期，先回到最新归档。
          </p>
          <Link
            href={archiveHref(1)}
            className="mt-5 inline-block text-sm text-blue-600 hover:underline dark:text-sky-400"
          >
            返回归档
          </Link>
        </div>
      </main>
    );
  }

  return (
    <AiDailyArchive
      editions={paginated.items}
      page={pageNumber}
      totalPages={paginated.totalPages}
      totalEditions={AI_DAILY_EDITIONS.length}
    />
  );
}
