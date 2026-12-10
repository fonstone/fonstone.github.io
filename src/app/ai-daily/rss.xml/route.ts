import {
  AI_DAILY_CATEGORIES,
  AI_DAILY_EDITIONS,
  type AiDailyItem,
} from "@/lib/generated/ai-daily";
import { absoluteUrl } from "@/lib/constants/site";
import { itemHref } from "@/lib/aiDaily";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function itemHtml(editionDate: string, item: AiDailyItem) {
  const facts = item.keyFacts
    .map((fact) => `<li><strong>${escapeXml(fact.label)}：</strong>${escapeXml(fact.value)}</li>`)
    .join("");
  return [
    `<p>${escapeXml(item.summary)}</p>`,
    `<h2>为什么今天看</h2><p>${escapeXml(item.why)}</p>`,
    facts ? `<h2>落地要点</h2><ul>${facts}</ul>` : "",
    `<p>一手来源：<a href="${escapeXml(item.sourceUrl)}">${escapeXml(item.sourceName)}</a> · ${escapeXml(editionDate)}</p>`,
    `<p>证据等级：${escapeXml(item.evidence)} · ${escapeXml(item.proof)}</p>`,
  ].join("");
}

export async function GET() {
  const entries = AI_DAILY_EDITIONS.flatMap((edition) =>
    edition.items.map((item) => ({ edition, item }))
  ).slice(0, 60);

  const lastBuildDate = new Date(
    AI_DAILY_EDITIONS[0]?.generatedAt ?? Date.now()
  ).toUTCString();

  const items = entries
    .map(({ edition, item }) => {
      const url = absoluteUrl(itemHref(item.id));
      const pubDate = new Date(`${edition.date}T00:00:00+08:00`).toUTCString();
      const category = AI_DAILY_CATEGORIES[item.category]?.label ?? item.category;
      const tags = [...new Set([category, ...item.tags])];
      return [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <description>${escapeXml(item.why || item.summary.slice(0, 160))}</description>`,
        `      <pubDate>${pubDate}</pubDate>`,
        ...tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
        `      <content:encoded>${escapeXml(itemHtml(edition.date, item))}</content:encoded>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>StoneFon · AI 落地与系统研究日报</title>",
    `    <link>${escapeXml(absoluteUrl("/ai-daily"))}</link>`,
    "    <description>AI 在硬科技与生产系统中的落地证据，以及 AI Infra、Agent 和 CPU/GPU 微架构的最新研究与实践。</description>",
    "    <language>zh-CN</language>",
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(absoluteUrl("/ai-daily/rss.xml"))}" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800",
    },
  });
}
