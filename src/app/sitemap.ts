import type { MetadataRoute } from "next";
import {
  categoryToSlug,
  getAllKnowledgePosts,
} from "@/lib/knowledge/knowledge";
import {
  getAllProjectPosts,
  projectToSlug,
} from "@/lib/projects/projects";
import { absoluteUrl, toValidDate } from "@/lib/constants/site";
import { COURSES, COURSE_HUBS } from "@/lib/constants/courses";
import { AI_DAILY_EDITIONS } from "@/lib/generated/ai-daily";
import {
  ARCHIVE_PAGE_SIZE,
  allTopicTags,
  archiveHref,
  topicHref,
} from "@/lib/aiDaily";

export const dynamic = "force-static";

/** 课程与 hub 的 URL 全部从 courses.ts 派生，不再扫描 page.tsx 目录 */
function getStaticProjectPages(): string[] {
  return [
    ...COURSE_HUBS.map((h) => `/projects/${h.slug}`),
    ...COURSES.map((c) => `/projects/${c.slug}`),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [knowledgePosts, projectPosts] = await Promise.all([
    getAllKnowledgePosts(),
    getAllProjectPosts(),
  ]);
  const staticProjectPages = getStaticProjectPages();

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/start"), changeFrequency: "monthly", priority: 0.95 },
    { url: absoluteUrl("/knowledge"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/projects"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/search"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/papers"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/progress"), changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/ai-daily"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/ai-daily/archive"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/ai-daily/topics"), changeFrequency: "weekly", priority: 0.6 },
  ];

  const categorySlugs = new Set<string>();
  for (const post of knowledgePosts) {
    const catSlug = categoryToSlug(post.category);
    categorySlugs.add(catSlug);
    entries.push({
      url: absoluteUrl(`/knowledge/${catSlug}/${post.slug}`),
      lastModified: toValidDate(post.date),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const catSlug of categorySlugs) {
    entries.push({
      url: absoluteUrl(`/knowledge/${catSlug}`),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const page of staticProjectPages) {
    entries.push({
      url: absoluteUrl(page),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const post of projectPosts) {
    entries.push({
      url: absoluteUrl(`/projects/${projectToSlug(post.project)}/${post.slug}`),
      lastModified: toValidDate(post.date),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const edition of AI_DAILY_EDITIONS) {
    entries.push({
      url: absoluteUrl(`/ai-daily/${edition.date}`),
      lastModified: toValidDate(edition.generatedAt),
      changeFrequency: "daily",
      priority: 0.6,
    });
    for (const item of edition.items) {
      entries.push({
        url: absoluteUrl(`/ai-daily/item/${item.id}`),
        lastModified: toValidDate(edition.generatedAt),
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  const latestGeneratedAt = toValidDate(AI_DAILY_EDITIONS[0]?.generatedAt);
  const archiveTotalPages = Math.max(
    1,
    Math.ceil(AI_DAILY_EDITIONS.length / ARCHIVE_PAGE_SIZE)
  );
  for (let page = 2; page <= archiveTotalPages; page++) {
    entries.push({
      url: absoluteUrl(archiveHref(page)),
      lastModified: latestGeneratedAt,
      changeFrequency: "weekly",
      priority: 0.4,
    });
  }

  for (const tag of allTopicTags()) {
    entries.push({
      url: absoluteUrl(topicHref(tag)),
      lastModified: latestGeneratedAt,
      changeFrequency: "weekly",
      priority: 0.5,
    });
  }

  return entries;
}
