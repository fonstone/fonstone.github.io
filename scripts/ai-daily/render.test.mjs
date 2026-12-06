import test from "node:test";
import assert from "node:assert/strict";
import { renderAiDailyModule, editionToSearchEntries } from "./render.mjs";

const edition = {
  date: "2026-12-07",
  generatedAt: "2026-12-07T08:00:00+08:00",
  windowStart: "2026-12-01T00:00:00+08:00",
  windowEnd: "2026-12-07T08:00:00+08:00",
  status: "ok",
  mode: "model",
  brief: { intro: "今天看三条。", itemIds: ["a"] },
  items: [{
    id: "2026-12-07-a",
    category: "hardtech",
    title: "KLA 把 AI 放进量测设备",
    summary: "KLA 在检测设备里嵌入 AI，面向 HBM 与先进封装。",
    why: "设备内嵌比外挂分析更接近产线。",
    company: "KLA",
    scenario: "量测",
    deployment: "设备固件",
    evidence: "产线内嵌",
    proof: "厂商自述",
    keyFacts: [{ label: "场景", value: "HBM" }],
    tags: ["半导体"],
    sourceName: "KLA",
    sourceUrl: "https://example.com/kla",
    publishedAt: "2026-12-05",
    related: [],
    score: 88,
  }],
  stats: { candidates: 4, selected: 1, sourcesOk: 27, sourcesTotal: 27 },
  sourceHealth: [],
  notes: "",
};

test("renderAiDailyModule exports types and sorted editions", () => {
  const output = renderAiDailyModule([edition]);
  assert.match(output, /export type AiDailyCategory/);
  assert.match(output, /export const AI_DAILY_EDITIONS/);
  assert.match(output, /2026-12-07/);
});

test("editionToSearchEntries creates one entry per item", () => {
  const entries = editionToSearchEntries(edition);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].type, "daily");
  assert.equal(entries[0].href, "/ai-daily/2026-12-07#2026-12-07-a");
});
