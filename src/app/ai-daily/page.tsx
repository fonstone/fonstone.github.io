import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import AiDailyEdition from "@/components/ai-daily/AiDailyEdition";
import {
  AI_DAILY_EDITIONS,
  LATEST_AI_DAILY_EDITION,
} from "@/lib/generated/ai-daily";

export const metadata: Metadata = {
  title: "AI 落地与系统研究日报",
  description:
    "按日整理 AI 在硬科技与生产系统中的落地证据，以及 AI Infra、Agent 和 CPU/GPU 微架构的最新研究与实践。",
  alternates: {
    canonical: "/ai-daily",
    types: {
      "application/rss+xml": "/ai-daily/rss.xml",
    },
  },
};

export default function AiDailyPage() {
  const latest = LATEST_AI_DAILY_EDITION;

  if (!latest) {
    return (
      <main className="mx-auto max-w-4xl px-4 pb-20 md:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white/70 p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <Newspaper className="mx-auto h-8 w-8 text-slate-400" />
          <h1 className="mt-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            还没有生成过日报
          </h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            在项目根目录运行下面的命令生成第一期。
          </p>
          <code className="mt-4 inline-block rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            pnpm ai:daily
          </code>
          <div className="mt-6">
            <Link href="/" className="text-sm text-blue-600 hover:underline dark:text-sky-400">
              返回首页
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
      <AiDailyEdition
        edition={latest}
        previous={AI_DAILY_EDITIONS[1] ?? null}
        next={null}
        editions={AI_DAILY_EDITIONS}
      />
    </main>
  );
}
