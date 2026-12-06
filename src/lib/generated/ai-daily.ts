/**
 * 自动生成，请勿手工编辑。运行 `node scripts/build-indexes.mjs` 重新生成。
 * 数据来源：data/ai-daily/editions/*.json
 */

export type AiDailyCategory = "hardtech" | "production" | "infra-agent" | "microarchitecture";
export type AiDailyEvidence = "产线内嵌" | "生产系统" | "客户案例" | "厂商发布" | "论文预印本" | "独立分析";
export type AiDailyProof = "一手披露" | "厂商自述" | "第三方验证" | "论文实验" | "未披露";

export type AiDailyKeyFact = {
  label: string;
  value: string;
};

export type AiDailyRelated = {
  name: string;
  url: string;
};

export type AiDailySourceHealth = {
  id: string;
  ok: boolean;
  count: number;
  error: string;
};

export type AiDailyItem = {
  id: string;
  category: AiDailyCategory;
  title: string;
  summary: string;
  why: string;
  company: string;
  scenario: string;
  deployment: string;
  evidence: AiDailyEvidence;
  proof: AiDailyProof;
  keyFacts: AiDailyKeyFact[];
  tags: string[];
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  related: AiDailyRelated[];
  score: number;
};

export type AiDailyEdition = {
  date: string;
  generatedAt: string;
  windowStart: string;
  windowEnd: string;
  status: "ok" | "thin";
  mode: "model";
  brief: {
    intro: string;
    itemIds: string[];
  };
  items: AiDailyItem[];
  stats: {
    candidates: number;
    selected: number;
    sourcesOk: number;
    sourcesTotal: number;
  };
  sourceHealth: AiDailySourceHealth[];
  notes: string;
};

export const AI_DAILY_CATEGORIES: Record<
  AiDailyCategory,
  { label: string; description: string; accent: string }
> = {
  "hardtech": {
    "label": "硬科技落地",
    "description": "半导体、制造、检测、汽车、机器人、边缘设备与工业控制。",
    "accent": "amber"
  },
  "production": {
    "label": "生产系统",
    "description": "云服务、企业软件、搜索推荐、风控、客服与代码助手。",
    "accent": "blue"
  },
  "infra-agent": {
    "label": "AI Infra 与 Agent",
    "description": "训练推理系统、调度、KV Cache、量化、智能体框架与评测。",
    "accent": "teal"
  },
  "microarchitecture": {
    "label": "芯片微架构",
    "description": "CPU 与 GPU 微架构、缓存、互连、chiplet、HBM、ISA 与加速器。",
    "accent": "rose"
  }
};

export const AI_DAILY_EVIDENCE: AiDailyEvidence[] = ["产线内嵌","生产系统","客户案例","厂商发布","论文预印本","独立分析"];

export const AI_DAILY_PROOF: AiDailyProof[] = ["一手披露","厂商自述","第三方验证","论文实验","未披露"];

export const AI_DAILY_EDITIONS: AiDailyEdition[] = [
  {
    "date": "2026-12-07",
    "generatedAt": "2026-12-07T00:48:18+08:00",
    "windowStart": "2026-11-30T00:48:18+08:00",
    "windowEnd": "2026-12-07T00:48:18+08:00",
    "status": "ok",
    "mode": "model",
    "brief": {
      "intro": "今天看四条，分别是设备内嵌、线上平台、推理调度和 GPU 缓存。",
      "itemIds": [
        "2026-12-07-61879e90fe",
        "2026-12-07-1a96593cae",
        "2026-12-07-d216e29844",
        "2026-12-07-abf4a5ba26"
      ]
    },
    "items": [
      {
        "id": "2026-12-07-61879e90fe",
        "category": "hardtech",
        "title": "KLA 把 AI 放进量测设备，瞄准 HBM 与先进封装",
        "summary": "KLA 把 AI 算法嵌进检测与量测设备固件，面向 HBM、多芯片堆叠、超大 die 和先进封装做纳米级缺陷与关键参数测量。设备端直接跑模型，省掉外挂分析平台的来回传输，但公开材料没有给出精度和节拍数据。",
        "why": "算法进设备固件，比外挂分析更接近真实产线节拍。",
        "company": "KLA",
        "scenario": "半导体量测与缺陷检测",
        "deployment": "设备固件内嵌",
        "evidence": "产线内嵌",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "部署位置",
            "value": "检测与量测设备固件"
          },
          {
            "label": "目标场景",
            "value": "HBM、多芯片堆叠、先进封装"
          },
          {
            "label": "指标",
            "value": "纳米级缺陷测量，具体数字未披露"
          }
        ],
        "tags": [
          "半导体",
          "量测",
          "缺陷检测"
        ],
        "sourceName": "KLA",
        "sourceUrl": "https://example.com/kla",
        "publishedAt": "2026-12-05T00:00:00.000Z",
        "related": [],
        "score": 31
      },
      {
        "id": "2026-12-07-1a96593cae",
        "category": "production",
        "title": "Sierra 用 Codex 把三个月平台工程压到两天",
        "summary": "OpenAI 的客户案例称，Sierra 用 Codex 搭建内部 AI 平台，把原本约三个月的工程压缩到两天，覆盖员工答疑、会议准备和代码交付。案例没有披露参与人数、代码规模和失败率，只能当作方向性证据。",
        "why": "内部平台的工程摩擦，正是代码智能体最容易量化的落点。",
        "company": "Sierra",
        "scenario": "内部 AI 平台",
        "deployment": "员工答疑、会议准备、代码交付",
        "evidence": "客户案例",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "场景",
            "value": "内部 AI 平台"
          },
          {
            "label": "规模",
            "value": "参与人数和代码规模未披露"
          },
          {
            "label": "效率",
            "value": "约三个月压缩到两天，厂商自述"
          }
        ],
        "tags": [
          "代码智能体",
          "内部平台"
        ],
        "sourceName": "OpenAI",
        "sourceUrl": "https://example.com/sierra",
        "publishedAt": "2026-12-05T00:00:00.000Z",
        "related": [],
        "score": 19
      },
      {
        "id": "2026-12-07-d216e29844",
        "category": "infra-agent",
        "title": "KV Cache 调度器瞄准多租户推理吞吐",
        "summary": "这篇论文把多租户推理的 KV Cache 调度做成缓存感知的调度器，目标是在长上下文和并发请求下提高服务吞吐。摘要强调调度器会按缓存状态分配请求，但没有给出跨模型家族的复现实验。",
        "why": "KV Cache 的分配策略直接决定长上下文服务的吞吐上限。",
        "company": "未披露",
        "scenario": "多租户 LLM 推理",
        "deployment": "缓存感知调度",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "问题",
            "value": "多租户推理的缓存争用"
          },
          {
            "label": "方法",
            "value": "缓存感知调度器"
          },
          {
            "label": "结果",
            "value": "摘要称提升吞吐，具体数字未披露"
          }
        ],
        "tags": [
          "推理",
          "KV Cache",
          "调度"
        ],
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.00001",
        "publishedAt": "2026-12-05T00:00:00.000Z",
        "related": [],
        "score": 38
      },
      {
        "id": "2026-12-07-abf4a5ba26",
        "category": "microarchitecture",
        "title": "Chips and Cheese 拆解新 GPU 缓存层次",
        "summary": "Chips and Cheese 对新 GPU 的缓存层次做了独立分析，认为 L2 容量扩大、内存子系统重新设计，会改变高并发推理和训练任务的带宽分布。文章给出的是架构层面的推断和微基准，不等于整机实测。",
        "why": "缓存和显存子系统变了，推理吞吐的瓶颈位置也会跟着变。",
        "company": "未披露",
        "scenario": "GPU 缓存与显存子系统",
        "deployment": "架构分析",
        "evidence": "独立分析",
        "proof": "第三方验证",
        "keyFacts": [
          {
            "label": "对象",
            "value": "新 GPU 的 L2 与显存子系统"
          },
          {
            "label": "方法",
            "value": "独立微基准与架构分析"
          },
          {
            "label": "结论",
            "value": "带宽分布改变，整机数据未披露"
          }
        ],
        "tags": [
          "GPU",
          "缓存",
          "微架构"
        ],
        "sourceName": "Chips and Cheese",
        "sourceUrl": "https://example.com/gpu-cache",
        "publishedAt": "2026-12-05T00:00:00.000Z",
        "related": [],
        "score": 25
      }
    ],
    "stats": {
      "candidates": 4,
      "selected": 4,
      "sourcesOk": 27,
      "sourcesTotal": 27
    },
    "sourceHealth": [
      {
        "id": "kla",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "semiengineering",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "ieee-spectrum-ai",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "nvidia",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "openai",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "anthropic",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "google-ai",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "deepmind",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "aws-ml",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "meta-engineering",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "netflix",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "cloudflare",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "databricks",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "hf-blog",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "pytorch",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "langchain",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "hf-papers",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "arxiv-infra",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "bair",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "together",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "vllm-releases",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "hn",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "chips-and-cheese",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "arxiv-arch",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "arm",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "servethehome",
        "ok": true,
        "count": 1,
        "error": ""
      },
      {
        "id": "phoronix",
        "ok": true,
        "count": 1,
        "error": ""
      }
    ],
    "notes": "KLA 与 Sierra 两条均为厂商自述，部署事实可核验，具体指标未披露。"
  }
];

export const LATEST_AI_DAILY_EDITION: AiDailyEdition | null =
  AI_DAILY_EDITIONS[0] ?? null;

export const AI_DAILY_BY_DATE: Record<string, AiDailyEdition> = Object.fromEntries(
  AI_DAILY_EDITIONS.map((edition) => [edition.date, edition])
);
