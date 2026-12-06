import test from "node:test";
import assert from "node:assert/strict";
import { AI_DAILY_CATEGORIES, SOURCES, SOURCE_BY_ID } from "./sources.mjs";

test("four categories are defined", () => {
  assert.deepEqual(Object.keys(AI_DAILY_CATEGORIES).sort(), [
    "hardtech",
    "infra-agent",
    "microarchitecture",
    "production",
  ]);
});

test("source ids are unique and categories are valid", () => {
  const ids = new Set();
  for (const source of SOURCES) {
    assert.ok(!ids.has(source.id), `duplicate source id: ${source.id}`);
    ids.add(source.id);
    assert.equal(SOURCE_BY_ID.get(source.id), source);
    assert.ok(source.categories.length > 0);
    for (const category of source.categories) {
      assert.ok(AI_DAILY_CATEGORIES[category], `${source.id} has unknown category ${category}`);
    }
    assert.ok(["rss", "anthropic-news", "hf-papers", "arxiv", "hn", "github-releases"].includes(source.type));
    assert.match(source.url, /^https:\/\//);
  }
});

test("every category has at least one source", () => {
  for (const category of Object.keys(AI_DAILY_CATEGORIES)) {
    assert.ok(SOURCES.some((source) => source.categories.includes(category)), category);
  }
});
