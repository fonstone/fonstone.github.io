import fs from "node:fs/promises";
import path from "node:path";
import { validateEdition } from "./validate.mjs";

export async function readEditions(root = process.cwd()) {
  const dir = path.join(root, "data", "ai-daily", "editions");
  let files = [];
  try {
    files = (await fs.readdir(dir)).filter((name) => name.endsWith(".json"));
  } catch {
    return [];
  }

  const editions = [];
  for (const file of files) {
    const edition = JSON.parse(await fs.readFile(path.join(dir, file), "utf8"));
    const result = validateEdition(edition, {
      requireCandidates: false,
      requireSourceCoverage: false,
    });
    if (!result.ok) {
      throw new Error(`${file} 校验失败\n${result.errors.join("\n")}`);
    }
    editions.push(edition);
  }

  return editions.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
