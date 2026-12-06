import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeHtmlEntities,
  htmlToText,
  normalizeUrl,
  parseDate,
  formatShanghaiDate,
  formatShanghaiIso,
  computeWindow,
  stableId,
} from "./normalize.mjs";

test("decodeHtmlEntities handles named and numeric entities", () => {
  assert.equal(decodeHtmlEntities("A &amp; B &#39;C&#x27;D"), "A & B 'C'D");
});

test("htmlToText strips scripts, styles and tags", () => {
  const html = "<script>bad()</script><style>.x{}</style><p>Hello <b>world</b></p>";
  assert.equal(htmlToText(html), "Hello world");
});

test("normalizeUrl removes tracking params and trailing slash", () => {
  assert.equal(
    normalizeUrl("https://Example.com/a/?utm_source=x&ref=y&fbclid=z#part"),
    "https://example.com/a"
  );
});

test("parseDate handles RFC 822, ISO and English month dates", () => {
  assert.equal(parseDate("Sun, 06 Dec 2026 00:00:00 GMT"), "2026-12-06T00:00:00.000Z");
  assert.equal(parseDate("2026-12-05T10:00:00+08:00"), "2026-12-05T02:00:00.000Z");
  assert.equal(parseDate("Dec 5, 2026"), "2026-12-05T00:00:00.000Z");
  assert.equal(parseDate("not a date"), "");
});

test("Shanghai formatting keeps the local date across UTC midnight", () => {
  const date = new Date("2026-12-06T18:30:00.000Z");
  assert.equal(formatShanghaiDate(date), "2026-12-07");
  assert.equal(formatShanghaiIso(date), "2026-12-07T02:30:00+08:00");
});

test("computeWindow uses now for today and end of day for backfill", () => {
  const now = new Date("2026-12-07T10:00:00+08:00");
  const today = computeWindow({ date: "2026-12-07", now });
  assert.equal(today.windowEnd, "2026-12-07T10:00:00+08:00");
  assert.equal(today.windowStart, "2026-11-30T10:00:00+08:00");

  const past = computeWindow({
    date: "2026-12-05",
    now,
    previousEdition: { windowEnd: "2026-12-04T07:00:00+08:00" },
  });
  assert.equal(past.windowEnd, "2026-12-05T23:59:00+08:00");
  assert.equal(past.windowStart, "2026-12-04T01:00:00+08:00");
});

test("stableId is deterministic and short", () => {
  assert.equal(stableId("a", "b"), stableId("a", "b"));
  assert.match(stableId("a", "b"), /^[a-f0-9]{10}$/);
});
