import fs from "node:fs/promises";
import path from "node:path";
import {
  decodeHtmlEntities,
  formatShanghaiDate,
  htmlToText,
  parseDate,
  stableId,
} from "./normalize.mjs";

export const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

const CACHE_MAX_AGE_MS = 12 * 60 * 60 * 1000;

function stripCdata(value) {
  return String(value ?? "")
    .replace(/^\s*<!\[CDATA\[/i, "")
    .replace(/\]\]>\s*$/i, "");
}

function cleanText(value, limit = 6000) {
  return htmlToText(decodeHtmlEntities(stripCdata(value)), limit);
}

function firstMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1];
  }
  return "";
}

function makeItem(source, fields) {
  const url = decodeHtmlEntities(stripCdata(fields.url ?? "")).trim();
  if (!url) return null;
  const title = cleanText(fields.title ?? "", 300);
  if (!title) return null;
  const content = cleanText(fields.content ?? "", 6000);
  const excerpt = cleanText(fields.excerpt ?? content, 1200);
  return {
    id: stableId(source.id, url),
    sourceId: source.id,
    sourceName: source.name,
    sourceType: source.type,
    categories: [...source.categories],
    weight: source.weight,
    title,
    url,
    publishedAt: parseDate(fields.publishedAt ?? ""),
    excerpt,
    content,
  };
}

export function parseRss(xml, source) {
  const items = [];
  const blocks = [...String(xml).matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map((m) => m[0]);
  for (const block of blocks) {
    const title = firstMatch(block, [/<title[^>]*>([\s\S]*?)<\/title>/i]);
    const linkHref = firstMatch(block, [/<link[^>]*href="([^"]+)"/i]);
    const linkText = firstMatch(block, [/<link[^>]*>([\s\S]*?)<\/link>/i]);
    const atomId = firstMatch(block, [/<id[^>]*>([\s\S]*?)<\/id>/i]);
    const published = firstMatch(block, [
      /<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i,
      /<published[^>]*>([\s\S]*?)<\/published>/i,
      /<updated[^>]*>([\s\S]*?)<\/updated>/i,
      /<dc:date[^>]*>([\s\S]*?)<\/dc:date>/i,
    ]);
    const content = firstMatch(block, [
      /<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/i,
      /<content[^>]*>([\s\S]*?)<\/content>/i,
      /<description[^>]*>([\s\S]*?)<\/description>/i,
      /<summary[^>]*>([\s\S]*?)<\/summary>/i,
    ]);

    const url = linkHref || cleanText(linkText, 1000) || (/^https?:\/\//i.test(atomId) ? atomId : "");
    const item = makeItem(source, {
      title,
      url,
      publishedAt: published,
      content,
      excerpt: content,
    });
    if (item) items.push(item);
  }
  return items;
}

export function parseArxiv(xml, source) {
  const items = [];
  const blocks = [...String(xml).matchAll(/<entry\b[\s\S]*?<\/entry>/gi)].map((m) => m[0]);
  for (const block of blocks) {
    const url = firstMatch(block, [/<id[^>]*>([\s\S]*?)<\/id>/i]);
    const link = firstMatch(block, [/<link[^>]*href="([^"]+)"/i]);
    const title = firstMatch(block, [/<title[^>]*>([\s\S]*?)<\/title>/i]);
    const summary = firstMatch(block, [/<summary[^>]*>([\s\S]*?)<\/summary>/i]);
    const published = firstMatch(block, [/<published[^>]*>([\s\S]*?)<\/published>/i]);
    const item = makeItem(source, {
      title,
      url: link || url,
      publishedAt: published,
      content: summary,
      excerpt: summary,
    });
    if (item) items.push(item);
  }
  return items;
}

export function parseHfPapers(entries, source) {
  const items = [];
  for (const entry of entries ?? []) {
    const paper = entry?.paper;
    if (!paper?.id) continue;
    const item = makeItem(source, {
      title: paper.title,
      url: `https://huggingface.co/papers/${paper.id}`,
      publishedAt: paper.publishedAt,
      content: paper.summary,
      excerpt: paper.summary,
    });
    if (item) items.push({ ...item, upvotes: Number(paper.upvotes) || 0 });
  }
  return items;
}

export function parseHackerNews(payload, source) {
  const items = [];
  for (const hit of payload?.hits ?? []) {
    const points = Number(hit.points) || 0;
    if (points < 50) continue;
    const url =
      hit.url ||
      (hit.objectID ? `https://news.ycombinator.com/item?id=${hit.objectID}` : "");
    const excerpt = hit.story_text
      ? cleanText(hit.story_text, 1200)
      : `${points} points, ${Number(hit.num_comments) || 0} comments`;
    const item = makeItem(source, {
      title: hit.title,
      url,
      publishedAt: hit.created_at,
      content: excerpt,
      excerpt,
    });
    if (item) items.push(item);
  }
  return items;
}

export function parseGithubReleases(releases, source) {
  const items = [];
  for (const release of releases ?? []) {
    const item = makeItem(source, {
      title: release.name || release.tag_name,
      url: release.html_url,
      publishedAt: release.published_at,
      content: release.body,
      excerpt: release.body,
    });
    if (item) items.push(item);
  }
  return items;
}

export function parseAnthropicNews(html, source) {
  const items = [];
  const blocks = [...String(html).matchAll(/<article\b[\s\S]*?<\/article>/gi)].map((m) => m[0]);
  for (const block of blocks) {
    const time = firstMatch(block, [/<time[^>]*>([\s\S]*?)<\/time>/i]);
    const anchors = [...block.matchAll(/<a[^>]*href="(\/news\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
    const articleAnchor = anchors.find((anchor) => /<h3/i.test(anchor[2]));
    const href = articleAnchor?.[1] ?? "";
    const title = firstMatch(articleAnchor?.[2] ?? block, [/<h3[^>]*>([\s\S]*?)<\/h3>/i]);
    const summary = firstMatch(articleAnchor?.[2] ?? block, [
      /<p[^>]*data-component="Body"[^>]*>([\s\S]*?)<\/p>/i,
      /<p[^>]*class="[^"]*summary[^"]*"[^>]*>([\s\S]*?)<\/p>/i,
    ]);
    const item = makeItem(source, {
      title,
      url: href ? `https://www.anthropic.com${href}` : "",
      publishedAt: time,
      content: summary,
      excerpt: summary,
    });
    if (item) items.push(item);
  }
  return items;
}

async function requestText(url, { timeoutMs = 15000, headers = {}, fetchImpl = fetch } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "user-agent": BROWSER_UA,
        accept: "text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8",
        ...headers,
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

async function readCache(file) {
  try {
    const raw = await fs.readFile(file, "utf8");
    const cached = JSON.parse(raw);
    if (!cached?.body || !cached?.fetchedAt) return null;
    if (Date.now() - Number(cached.fetchedAt) > CACHE_MAX_AGE_MS) return null;
    return cached;
  } catch {
    return null;
  }
}

async function writeCache(file, url, body) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify({ fetchedAt: Date.now(), url, body }), "utf8");
}

function parseByType(source, body) {
  switch (source.type) {
    case "rss":
      return parseRss(body, source);
    case "anthropic-news":
      return parseAnthropicNews(body, source);
    case "hf-papers":
      return parseHfPapers(JSON.parse(body), source);
    case "arxiv":
      return parseArxiv(body, source);
    case "hn":
      return parseHackerNews(JSON.parse(body), source);
    case "github-releases":
      return parseGithubReleases(JSON.parse(body), source);
    default:
      throw new Error(`unknown source type: ${source.type}`);
  }
}

function filterItems(items, source) {
  const include = (source.include ?? []).map((word) => word.toLowerCase());
  const exclude = (source.exclude ?? []).map((word) => word.toLowerCase());
  return items.filter((item) => {
    const haystack = `${item.title} ${item.excerpt} ${item.content}`.toLowerCase();
    if (include.length > 0 && !include.some((word) => haystack.includes(word))) return false;
    if (exclude.length > 0 && exclude.some((word) => haystack.includes(word))) return false;
    return true;
  });
}

function sortAndCap(items, source) {
  return [...items]
    .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""))
    .slice(0, source.maxItems ?? 30);
}

async function enrichItems(source, items, fetchImpl = fetch) {
  if (!source.enrich) return items;
  const targets = items.filter((item) => item.excerpt.length < 40).slice(0, 10);
  let index = 0;
  const worker = async () => {
    while (index < targets.length) {
      const item = targets[index++];
      try {
        const html = await requestText(item.url, { fetchImpl });
        const content = htmlToText(html, 6000);
        if (content) {
          item.content = content;
          item.excerpt = content.slice(0, 1200);
        }
      } catch {
        // 正文抓取失败时保留 RSS 里的空摘要，由模型标“未披露”
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, targets.length) }, worker));
  return items;
}

export async function fetchSource(source, options = {}) {
  const {
    root = process.cwd(),
    date = formatShanghaiDate(new Date()),
    refresh = false,
    fetchImpl = fetch,
  } = options;
  const cacheFile = path.join(root, ".cache", "ai-daily", "raw", `${source.id}-${date}.json`);
  try {
    let body;
    if (!refresh) {
      const cached = await readCache(cacheFile);
      if (cached) body = cached.body;
    }
    if (body === undefined) {
      body = await requestText(source.url, { fetchImpl });
      await writeCache(cacheFile, source.url, body);
    }
    const parsed = parseByType(source, body);
    if (parsed.length === 0) {
      return { source, items: [], error: "解析到 0 条，源可能为空或改版" };
    }
    const filtered = filterItems(parsed, source);
    const capped = sortAndCap(filtered, source);
    const items = await enrichItems(source, capped, fetchImpl);
    return { source, items, error: "" };
  } catch (error) {
    return { source, items: [], error: error instanceof Error ? error.message : String(error) };
  }
}

export async function fetchAllSources(sources, options = {}) {
  const results = new Array(sources.length);
  let index = 0;
  const worker = async () => {
    while (index < sources.length) {
      const current = index++;
      results[current] = await fetchSource(sources[current], options);
    }
  };
  const concurrency = Math.min(6, sources.length);
  await Promise.all(Array.from({ length: concurrency }, worker));

  return {
    items: results.flatMap((result) => result.items),
    health: results.map((result) => ({
      id: result.source.id,
      ok: !result.error,
      count: result.items.length,
      error: result.error,
    })),
  };
}
