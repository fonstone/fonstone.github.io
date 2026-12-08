import test from "node:test";
import assert from "node:assert/strict";
import { dedupeItems, filterItemsByWindow, isDeepCandidate, scoreItem, selectCandidates } from "./score.mjs";

const make = (overrides) => ({
  id: "x",
  sourceId: "openai",
  sourceName: "OpenAI",
  sourceType: "rss",
  categories: ["production"],
  weight: 5,
  title: "A production deployment",
  url: "https://example.com/a",
  publishedAt: "2026-12-06T00:00:00.000Z",
  excerpt: "We deployed an LLM at 10k requests per second with p99 latency.",
  content: "",
  ...overrides,
});

test("dedupeItems merges the same URL with tracking params", () => {
  const a = make({ id: "a", url: "https://example.com/a?utm_source=x" });
  const b = make({ id: "b", url: "https://example.com/a" });
  const { items, relatedById } = dedupeItems([a, b]);
  assert.equal(items.length, 1);
  assert.equal(relatedById.get(items[0].id).length, 1);
});

test("dedupeItems merges near-identical titles", () => {
  const a = make({ id: "a", title: "KLA puts AI into metrology tools", url: "https://a.com/1" });
  const b = make({ id: "b", title: "KLA puts AI into metrology equipment", url: "https://b.com/2" });
  assert.equal(dedupeItems([a, b]).items.length, 1);
});

test("scoreItem ranks production evidence above funding news", () => {
  const now = new Date("2026-12-07T00:00:00.000Z");
  const windowStart = new Date("2026-11-30T00:00:00.000Z");
  const production = make({});
  const funding = make({ title: "AI startup raises $100M", excerpt: "Funding round announced.", url: "https://example.com/funding" });
  assert.ok(scoreItem(production, { now, windowStart }) > scoreItem(funding, { now, windowStart }));
});

test("isDeepCandidate separates mechanism articles from release notes", () => {
  const deep = make({
    title: "Long context attention architecture and KV cache tradeoffs",
    content: "attention cache pipeline memory bandwidth latency throughput ".repeat(120),
  });
  const release = make({
    title: "vLLM v0.34.0 release",
    content: "kv cache throughput latency attention ".repeat(120),
  });
  assert.equal(isDeepCandidate(deep), true);
  assert.equal(isDeepCandidate(release), false);
});

test("scoreItem prefers deep infra articles over short release notes", () => {
  const now = new Date("2026-12-08T00:00:00.000Z");
  const windowStart = new Date("2026-12-01T00:00:00.000Z");
  const deep = make({
    id: "deep",
    categories: ["infra-agent"],
    title: "Long context attention architecture",
    content: "attention cache pipeline memory bandwidth latency throughput ".repeat(120),
    url: "https://example.com/deep",
  });
  const release = make({
    id: "release",
    categories: ["infra-agent"],
    title: "vLLM v0.34.0 release",
    excerpt: "New release notes.",
    url: "https://example.com/release",
  });
  assert.ok(
    scoreItem(deep, { now, windowStart }) > scoreItem(release, { now, windowStart })
  );
});

test("filterItemsByWindow drops items outside the collection window", () => {
  const items = [
    make({ id: "old", publishedAt: "2026-11-01T00:00:00.000Z", url: "https://example.com/old" }),
    make({ id: "inside", publishedAt: "2026-12-05T00:00:00.000Z", url: "https://example.com/inside" }),
    make({ id: "future", publishedAt: "2026-12-10T00:00:00.000Z", url: "https://example.com/future" }),
    make({ id: "invalid-date", publishedAt: "", url: "https://example.com/invalid" }),
  ];
  const filtered = filterItemsByWindow(items, {
    windowStart: "2026-12-01T00:00:00+08:00",
    windowEnd: "2026-12-07T00:00:00+08:00",
  });
  assert.deepEqual(filtered.map((item) => item.id), ["inside"]);
});

test("selectCandidates fills the limit by redistributing unused category quota", () => {
  const items = [
    ...Array.from({ length: 10 }, (_, i) => make({ id: `h${i}`, categories: ["hardtech"], title: `Hardtech ${i}`, url: `https://h.com/${i}` })),
    ...Array.from({ length: 3 }, (_, i) => make({ id: `p${i}`, categories: ["production"], title: `Production ${i}`, url: `https://p.com/${i}` })),
  ];
  const selected = selectCandidates(items, { limit: 10, perCategory: 6 });
  assert.equal(selected.length, 10);
  assert.equal(selected.filter((item) => item.categories.includes("production")).length, 3);
  assert.equal(selected.filter((item) => item.categories.includes("hardtech")).length, 7);
});
