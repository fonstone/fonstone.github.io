import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPrompt,
  buildBatchPrompt,
  buildQuickPrompt,
  extractJson,
  parseOpenCodeEvents,
  composeEdition,
  composeQuick,
} from "./compose.mjs";

const baseCandidate = {
  sourceName: "KLA",
  title: "KLA AI",
  url: "https://example.com/kla",
  publishedAt: "2026-12-05T00:00:00.000Z",
  excerpt: "AI in inspection equipment.",
};

const candidates = [
  { ...baseCandidate, id: "kla-1", categories: ["hardtech"] },
  { ...baseCandidate, id: "openai-1", categories: ["production"], sourceName: "OpenAI", title: "Sierra Codex" },
  { ...baseCandidate, id: "infra-1", categories: ["infra-agent"], sourceName: "arXiv", title: "KV cache scheduler" },
  { ...baseCandidate, id: "micro-1", categories: ["microarchitecture"], sourceName: "Chips and Cheese", title: "GPU cache" },
];

function fakeItem(candidateId, category) {
  return {
    candidateId,
    category,
    title: `${category} 的测试条目`,
    summary:
      "这是一段用于测试日报合成流程的摘要，长度足够通过校验。它只描述测试候选里的信息，不引入任何外部事实或数字。测试关注的是批次输出能否被合并、截断和校验，而不是摘要本身的内容质量。",
    why: "这是测试用的判断句，长度足够通过校验。",
    company: "未披露",
    scenario: "测试场景",
    deployment: "测试部署",
    evidence: category === "production" ? "客户案例" : "论文预印本",
    proof: "未披露",
    keyFacts: [{ label: "测试", value: "值" }],
    tags: ["测试"],
  };
}

test("buildPrompt includes candidate ids and category names", () => {
  const prompt = buildPrompt({ date: "2026-12-07", candidates });
  assert.match(prompt, /kla-1/);
  assert.match(prompt, /硬科技落地/);
  assert.match(prompt, /candidateId/);
});

test("buildBatchPrompt includes one category and only its candidates", () => {
  const prompt = buildBatchPrompt({
    date: "2026-12-07",
    category: "hardtech",
    candidates: [candidates[0]],
  });
  assert.match(prompt, /硬科技落地/);
  assert.match(prompt, /kla-1/);
  assert.doesNotMatch(prompt, /openai-1/);
  assert.match(prompt, /items/);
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

test("composeEdition batches by category and merges items", async () => {
  const calls = [];
  const runModel = async (prompt) => {
    const candidate = candidates.find((item) => prompt.includes(item.id));
    calls.push(candidate.id);
    return JSON.stringify({ items: [fakeItem(candidate.id, candidate.categories[0])] });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates, runModel });
  assert.equal(calls.length, 4);
  assert.equal(result.edition.status, "ok");
  assert.equal(result.edition.items.length, 4);
  assert.equal(result.edition.brief.itemIds.length, 4);
});

const deepCandidate = {
  ...baseCandidate,
  id: "deep-1",
  categories: ["infra-agent"],
  title: "Long context attention architecture and KV cache tradeoffs",
  content: "attention cache pipeline memory bandwidth latency throughput ".repeat(120),
};

const shortInfraCandidate = {
  ...baseCandidate,
  id: "short-1",
  categories: ["infra-agent"],
  title: "Framework update",
  excerpt: "A small framework update was released.",
};

test("buildBatchPrompt marks deep infra candidates and asks for priority", () => {
  const prompt = buildBatchPrompt({
    date: "2026-12-08",
    category: "infra-agent",
    candidates: [deepCandidate, shortInfraCandidate],
  });
  assert.match(prompt, /深度提示：是/);
  assert.match(prompt, /深度提示：否/);
  assert.match(prompt, /深度候选优先/);
});

test("composeEdition tags deep infra items and puts them first", async () => {
  const mixed = [candidates[0], candidates[1], deepCandidate, candidates[3]];
  const runModel = async (prompt) => {
    const candidate = mixed.find((item) => prompt.includes(item.id));
    return JSON.stringify({ items: [fakeItem(candidate.id, candidate.categories[0])] });
  };
  const result = await composeEdition({ date: "2026-12-08", candidates: mixed, runModel });
  const infraItems = result.edition.items.filter((item) => item.category === "infra-agent");
  assert.equal(infraItems[0].candidateId, "deep-1");
  assert.equal(infraItems[0].tags[0], "深度");
  assert.equal(result.edition.brief.itemIds.includes("deep-1"), true);
});

test("composeEdition does not tag non-infra items as deep", async () => {
  const deepHardtech = {
    ...deepCandidate,
    id: "deep-hardtech",
    categories: ["hardtech"],
    title: "Long context semiconductor architecture",
  };
  const mixed = [deepHardtech, candidates[1], candidates[2], candidates[3]];
  const runModel = async (prompt) => {
    const candidate = mixed.find((item) => prompt.includes(item.id));
    return JSON.stringify({ items: [fakeItem(candidate.id, candidate.categories[0])] });
  };
  const result = await composeEdition({ date: "2026-12-08", candidates: mixed, runModel });
  const hardtechItem = result.edition.items.find((item) => item.candidateId === "deep-hardtech");
  assert.equal(hardtechItem.tags.includes("深度"), false);
});

test("composeEdition retries when a deep candidate exists but none is selected", async () => {
  let calls = 0;
  const runModel = async () => {
    calls++;
    return JSON.stringify({ items: [fakeItem("short-1", "infra-agent")] });
  };
  const result = await composeEdition({
    date: "2026-12-08",
    candidates: [deepCandidate, shortInfraCandidate],
    runModel,
  });
  assert.equal(calls, 2);
  assert.equal(result.edition.status, "thin");
});

test("buildQuickPrompt includes candidate ids and quick rules", () => {
  const prompt = buildQuickPrompt({ date: "2026-12-08", candidates });
  assert.match(prompt, /kla-1/);
  assert.match(prompt, /30 到 70 字/);
  assert.match(prompt, /最多 8 条/);
});

test("composeQuick filters unknown ids and invalid copy", async () => {
  const runModel = async () =>
    JSON.stringify({
      items: [
        {
          candidateId: "kla-1",
          category: "hardtech",
          text: "KLA 把 AI 嵌进检测设备固件，面向 HBM 与先进封装。",
        },
        {
          candidateId: "missing",
          category: "hardtech",
          text: "这条候选不存在，应该被丢掉。",
        },
        {
          candidateId: "openai-1",
          category: "production",
          text: "标题：这条带冒号，应该被丢掉。",
        },
      ],
    });
  const result = await composeQuick({
    date: "2026-12-08",
    candidates,
    runModel,
  });
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].candidateId, "kla-1");
});

test("composeEdition chunks a category into batches of at most three", async () => {
  const hardtech = Array.from({ length: 4 }, (_, index) => ({
    ...baseCandidate,
    id: `h${index}`,
    categories: ["hardtech"],
    title: `Hardtech ${index}`,
  }));
  const calls = [];
  const runModel = async (prompt) => {
    const ids = hardtech.map((item) => item.id).filter((id) => prompt.includes(id));
    calls.push(ids);
    return JSON.stringify({ items: ids.map((id) => fakeItem(id, "hardtech")) });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates: hardtech, runModel });
  assert.deepEqual(calls.map((ids) => ids.length), [3, 1]);
  assert.equal(result.edition.items.length, 4);
});

test("composeEdition keeps a category allowed by the candidate", async () => {
  const mixed = [
    { ...baseCandidate, id: "mixed-1", categories: ["hardtech", "microarchitecture"], title: "Mixed story" },
    ...candidates.slice(1),
  ];
  const runModel = async (prompt) => {
    const candidate = mixed.find((item) => prompt.includes(item.id));
    const category = candidate.id === "mixed-1" ? "microarchitecture" : candidate.categories[0];
    return JSON.stringify({ items: [fakeItem(candidate.id, category)] });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates: mixed, runModel });
  assert.equal(result.edition.items.find((item) => item.candidateId === "mixed-1").category, "microarchitecture");
});

test("composeEdition trims extra tags and keyFacts", async () => {
  const runModel = async (prompt) => {
    const candidate = candidates.find((item) => prompt.includes(item.id));
    return JSON.stringify({
      items: [{
        ...fakeItem(candidate.id, candidate.categories[0]),
        tags: ["a", "b", "c", "d", "e"],
        keyFacts: [
          { label: "a", value: "1" },
          { label: "b", value: "2" },
          { label: "c", value: "3" },
          { label: "d", value: "4" },
        ],
      }],
    });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates, runModel });
  assert.equal(result.edition.items.length, 4);
  assert.equal(result.edition.items[0].tags.length, 4);
  assert.equal(result.edition.items[0].keyFacts.length, 3);
});

test("composeEdition retries a batch on invalid JSON", async () => {
  let calls = 0;
  const runModel = async (prompt) => {
    calls++;
    if (calls === 1) return "not json";
    const candidate = candidates.find((item) => prompt.includes(item.id));
    return JSON.stringify({ items: [fakeItem(candidate.id, candidate.categories[0])] });
  };
  const result = await composeEdition({
    date: "2026-12-07",
    candidates,
    runModel,
  });
  assert.equal(calls, 5);
  assert.equal(result.edition.items.length, 4);
});

test("composeEdition retries a batch on validation errors", async () => {
  let calls = 0;
  const runModel = async (prompt) => {
    calls++;
    const candidate = candidates.find((item) => prompt.includes(item.id));
    if (calls === 1) {
      return JSON.stringify({
        items: [{ ...fakeItem(candidate.id, candidate.categories[0]), title: "标题：带冒号" }],
      });
    }
    return JSON.stringify({ items: [fakeItem(candidate.id, candidate.categories[0])] });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates, runModel });
  assert.equal(calls, 5);
  assert.equal(result.edition.items.length, 4);
});

test("composeEdition skips batches with an unknown candidateId after retry", async () => {
  let calls = 0;
  const runModel = async () => {
    calls++;
    return JSON.stringify({
      items: [{ ...fakeItem("missing", "hardtech") }],
    });
  };
  const result = await composeEdition({ date: "2026-12-07", candidates, runModel });
  assert.equal(calls, 8);
  assert.equal(result.edition.status, "thin");
  assert.match(result.edition.notes, /批次生成失败/);
});

test("composeEdition skips a failed category and keeps the others", async () => {
  const runModel = async (prompt) => {
    if (prompt.includes("kla-1")) throw new Error("模型进程失败");
    const candidate = candidates.find((item) => prompt.includes(item.id));
    return JSON.stringify({ items: [fakeItem(candidate.id, candidate.categories[0])] });
  };
  const result = await composeEdition({ date: "2026-12-08", candidates, runModel });
  assert.equal(result.edition.status, "thin");
  assert.match(result.edition.notes, /硬科技落地.*批次生成失败/);
});

test("composeEdition skips a batch on a model process error", async () => {
  let calls = 0;
  const runModel = async () => {
    calls++;
    throw new Error("模型调用超时");
  };
  const result = await composeEdition({
    date: "2026-12-07",
    candidates: [candidates[0]],
    runModel,
  });
  assert.equal(calls, 1);
  assert.equal(result.edition.status, "thin");
  assert.match(result.edition.notes, /批次生成失败/);
});
