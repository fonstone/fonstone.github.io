import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseArgs, runAiDaily } from "./run.mjs";

test("parseArgs reads flags", () => {
  const args = parseArgs(["--date", "2026-12-05", "--force", "--publish", "--limit", "18"]);
  assert.equal(args.date, "2026-12-05");
  assert.equal(args.force, true);
  assert.equal(args.publish, true);
  assert.equal(args.limit, 18);
});

test("fixture mode writes a validated edition", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "ai-daily-"));
  const result = await runAiDaily({ fixture: true, date: "2026-12-07", root: dir, force: true, skipIndex: true });
  const saved = JSON.parse(await fs.readFile(result.editionPath, "utf8"));
  assert.equal(saved.date, "2026-12-07");
  assert.ok(saved.items.length >= 4);
});

test("existing edition is not overwritten without force", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "ai-daily-"));
  await runAiDaily({ fixture: true, date: "2026-12-07", root: dir, force: true, skipIndex: true });
  await assert.rejects(() => runAiDaily({ fixture: true, date: "2026-12-07", root: dir, skipIndex: true }));
});
