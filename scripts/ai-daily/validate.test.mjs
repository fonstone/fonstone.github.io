import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateEdition, checkCopy, candidateContainsNumbers } from "./validate.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(dir, "__fixtures__", name), "utf8"));
const candidates = new Map(readJson("candidates.json").map((item) => [item.id, item]));

test("valid edition passes", () => {
  const result = validateEdition(readJson("edition.ok.json"), { candidates });
  assert.equal(result.ok, true, result.errors.join("\n"));
});

test("thin edition passes with no items", () => {
  const result = validateEdition(readJson("edition.thin.json"), { candidates });
  assert.equal(result.ok, true, result.errors.join("\n"));
});

test("Chinese colon and dash are rejected", () => {
  assert.ok(checkCopy("标题：这里有问题").length > 0);
  assert.ok(checkCopy("标题—这里有问题").length > 0);
});

test("bad copy edition fails", () => {
  const result = validateEdition(readJson("edition.bad-copy.json"), { candidates });
  assert.equal(result.ok, false);
});

test("unit-aware numbers match across languages", () => {
  assert.equal(candidateContainsNumbers("Revenue reached $1.2 billion.", "收入达到 12 亿美元").ok, true);
  assert.equal(candidateContainsNumbers("The node is 3nm.", "工艺是 3 纳米").ok, true);
  assert.equal(candidateContainsNumbers("Up to 1.95× decode speedup.", "解码最高 1.95 倍").ok, true);
  assert.equal(candidateContainsNumbers("Memory is 1,200 GB.", "显存 1200 GB").ok, true);
  assert.equal(candidateContainsNumbers("Memory is 1,200 GB.", "显存 2200 GB").ok, false);
  assert.equal(candidateContainsNumbers("Accuracy is 45%.", "准确率是 54%").ok, false);
});

test("bad number edition fails", () => {
  const result = validateEdition(readJson("edition.bad-number.json"), { candidates });
  assert.equal(result.ok, false);
});

test("quick items validate and reject bad copy", () => {
  const edition = readJson("edition.ok.json");
  edition.quick = [
    {
      id: "2026-12-07-quick-1",
      text: "KLA 把 AI 嵌进检测设备，面向 HBM 与先进封装。",
      category: "hardtech",
      sourceName: "KLA",
      sourceUrl: "https://example.com/kla",
      publishedAt: "2026-12-05T00:00:00.000Z",
    },
  ];
  assert.equal(validateEdition(edition, { candidates }).ok, true);
  edition.quick[0].text = "标题：带冒号";
  assert.equal(validateEdition(edition, { candidates }).ok, false);
});

test("evidence must match the category", () => {
  const edition = readJson("edition.ok.json");
  edition.items[1].evidence = "产线内嵌";
  const result = validateEdition(edition, { candidates });
  assert.equal(result.ok, false);
});

test("fabricated company fails", () => {
  const edition = readJson("edition.ok.json");
  edition.items[0].company = "FakeCorp";
  const result = validateEdition(edition, { candidates });
  assert.equal(result.ok, false);
});

test("missing candidate id fails", () => {
  const edition = readJson("edition.ok.json");
  edition.items[0].candidateId = "missing";
  const result = validateEdition(edition, { candidates });
  assert.equal(result.ok, false);
});
