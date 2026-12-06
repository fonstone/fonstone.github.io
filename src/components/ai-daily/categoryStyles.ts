import type { AiDailyCategory } from "@/lib/generated/ai-daily";

export const CATEGORY_STYLES: Record<
  AiDailyCategory,
  { badge: string; dot: string; panel: string }
> = {
  hardtech: {
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
    dot: "bg-amber-500",
    panel: "border-amber-200/70 bg-amber-50/40 dark:border-amber-500/20 dark:bg-amber-500/5",
  },
  production: {
    badge:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300",
    dot: "bg-blue-500",
    panel: "border-blue-200/70 bg-blue-50/40 dark:border-blue-500/20 dark:bg-blue-500/5",
  },
  "infra-agent": {
    badge:
      "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300",
    dot: "bg-teal-500",
    panel: "border-teal-200/70 bg-teal-50/40 dark:border-teal-500/20 dark:bg-teal-500/5",
  },
  microarchitecture: {
    badge:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
    dot: "bg-rose-500",
    panel: "border-rose-200/70 bg-rose-50/40 dark:border-rose-500/20 dark:bg-rose-500/5",
  },
};
