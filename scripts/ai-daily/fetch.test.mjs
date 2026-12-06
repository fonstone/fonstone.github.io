import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  fetchSource,
  parseRss,
  parseArxiv,
  parseHfPapers,
  parseHackerNews,
  parseGithubReleases,
  parseAnthropicNews,
} from "./fetch.mjs";
import { SOURCE_BY_ID } from "./sources.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (name) => fs.readFileSync(path.join(dir, "__fixtures__", name), "utf8");

test("parseRss keeps CDATA content and fills missing excerpt", () => {
  const items = parseRss(read("rss.xml"), SOURCE_BY_ID.get("kla"));
  assert.equal(items.length, 2);
  assert.equal(items[0].title, "KLA puts AI into metrology tools");
  assert.equal(items[0].url, "https://example.com/kla-ai?utm_source=rss");
  assert.match(items[0].content, /embedded in inspection/);
  assert.equal(items[1].excerpt, "");
});

test("parseArxiv extracts entry fields", () => {
  const items = parseArxiv(read("arxiv.xml"), SOURCE_BY_ID.get("arxiv-infra"));
  assert.equal(items.length, 1);
  assert.match(items[0].title, /KV cache/);
  assert.match(items[0].url, /arxiv\.org\/abs/);
});

test("parseHfPapers maps upvotes and paper URL", () => {
  const items = parseHfPapers(JSON.parse(read("hf-papers.json")), SOURCE_BY_ID.get("hf-papers"));
  assert.equal(items[0].url, "https://huggingface.co/papers/2612.04936");
  assert.equal(items[0].excerpt, "We build a production research agent.");
});

test("parseHackerNews falls back to the item URL", () => {
  const items = parseHackerNews(JSON.parse(read("hn.json")), SOURCE_BY_ID.get("hn"));
  assert.equal(items[0].url, "https://example.com/inference");
  assert.match(items[0].excerpt, /120 points/);
});

test("parseGithubReleases uses tag name and body", () => {
  const items = parseGithubReleases(JSON.parse(read("github-releases.json")), SOURCE_BY_ID.get("vllm-releases"));
  assert.equal(items[0].title, "v1.2.0");
  assert.match(items[0].content, /KV cache/);
});

test("parseAnthropicNews extracts time, link, title and summary", () => {
  const items = parseAnthropicNews(read("anthropic.html"), SOURCE_BY_ID.get("anthropic"));
  assert.equal(items.length, 1);
  assert.equal(items[0].url, "https://www.anthropic.com/news/example");
  assert.equal(items[0].publishedAt, "2026-12-05T00:00:00.000Z");
  assert.equal(items[0].excerpt, "Example summary.");
});

test("fetchSource reports an empty but successful feed as unhealthy", async () => {
  const source = {
    ...SOURCE_BY_ID.get("kla"),
    id: "empty-feed",
    url: "https://example.com/empty.xml",
    enrich: false,
  };
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    text: async () => "<rss><channel></channel></rss>",
  });
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ai-daily-fetch-"));
  const result = await fetchSource(source, { root, refresh: true, fetchImpl });
  assert.equal(result.items.length, 0);
  assert.match(result.error, /0 条/);
});

test("fetchSource keeps a feed with items but no keyword matches healthy", async () => {
  const source = {
    ...SOURCE_BY_ID.get("kla"),
    id: "filtered-feed",
    url: "https://example.com/filtered.xml",
    enrich: false,
    include: ["no-such-keyword"],
  };
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    text: async () => read("rss.xml"),
  });
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ai-daily-fetch-"));
  const result = await fetchSource(source, { root, refresh: true, fetchImpl });
  assert.equal(result.items.length, 0);
  assert.equal(result.error, "");
});
