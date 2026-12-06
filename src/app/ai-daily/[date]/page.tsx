import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AiDailyEdition from "@/components/ai-daily/AiDailyEdition";
import {
  AI_DAILY_BY_DATE,
  AI_DAILY_EDITIONS,
} from "@/lib/generated/ai-daily";

export const dynamicParams = false;

export function generateStaticParams() {
  return AI_DAILY_EDITIONS.map((edition) => ({ date: edition.date }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  const edition = AI_DAILY_BY_DATE[date];
  if (!edition) return { title: "日报不存在" };

  const description =
    edition.status === "thin"
      ? `AI 落地与系统研究日报 ${date}，本期没有达到证据门槛的条目。`
      : `AI 落地与系统研究日报 ${date}，${edition.items.length} 条，覆盖硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。`;

  return {
    title: `${date} 日报`,
    description,
    alternates: { canonical: `/ai-daily/${date}` },
  };
}

export default async function AiDailyDatePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const edition = AI_DAILY_BY_DATE[date];
  if (!edition) notFound();

  const index = AI_DAILY_EDITIONS.findIndex((item) => item.date === date);
  const next = index > 0 ? AI_DAILY_EDITIONS[index - 1] : null;
  const previous =
    index >= 0 && index < AI_DAILY_EDITIONS.length - 1
      ? AI_DAILY_EDITIONS[index + 1]
      : null;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
      <AiDailyEdition
        edition={edition}
        previous={previous}
        next={next}
        editions={AI_DAILY_EDITIONS}
      />
    </main>
  );
}
