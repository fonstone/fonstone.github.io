import type { Metadata } from "next";
import AiDailyArchive from "@/components/ai-daily/AiDailyArchive";
import { AI_DAILY_EDITIONS } from "@/lib/generated/ai-daily";
import { ARCHIVE_PAGE_SIZE, paginate } from "@/lib/aiDaily";

export const metadata: Metadata = {
  title: "AI 日报归档",
  description: "按月份归档的 AI 落地与系统研究日报，包含硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。",
  alternates: { canonical: "/ai-daily/archive" },
};

export default function AiDailyArchivePage() {
  const paginated = paginate(AI_DAILY_EDITIONS, 1, ARCHIVE_PAGE_SIZE);
  return (
    <AiDailyArchive
      editions={paginated.items}
      page={1}
      totalPages={paginated.totalPages}
      totalEditions={AI_DAILY_EDITIONS.length}
    />
  );
}
