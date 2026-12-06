import test from "node:test";
import assert from "node:assert/strict";
import { buildPrompt, extractJson, parseOpenCodeEvents, composeEdition } from "./compose.mjs";

const candidates = [
  { id: "kla-1", sourceName: "KLA", categories: ["hardtech"], title: "KLA AI", url: "https://example.com/kla", publishedAt: "2026-12-05T00:00:00.000Z", excerpt: "AI in inspection equipment." },
];

test("buildPrompt includes candidate ids and category names", () => {
  const prompt = buildPrompt({ date: "2026-12-07", candidates });
  assert.match(prompt, /kla-1/);
  assert.match(prompt, /硬科技落地/);
  assert.match(prompt, /candidateId/);
});

test("extractJson handles fenced and prose-wrapped JSON", () => {
  assert.deepEqual(extractJson("```json\n{\"ok\":true}\n```"), { ok: true });
  assert.deepEqual(extractJson("here is the result {\"ok\":true} done"), { ok: true });
});

test("parseOpenCodeEvents concatenates text parts", () => {
  const stdout = [
    JSON.stringify({ type: "text", part: { text: "{\"ok\":" } }),
    JSON.stringify({ type: "text", part: { text: "true}" } }),
  ].join("\n");
  assert.equal(parseOpenCodeEvents(stdout), "{\"ok\":true}");
});

test("composeEdition retries once on invalid output", async () => {
  let calls = 0;
  const runModel = async () => {
    calls++;
    return calls === 1 ? "not json" : JSON.stringify({ date: "2026-12-07", status: "thin", items: [], brief: { intro: "", itemIds: [] }, notes: "no items" });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates, runModel });
  assert.equal(calls, 2);
  assert.equal(result.edition.status, "thin");
});
