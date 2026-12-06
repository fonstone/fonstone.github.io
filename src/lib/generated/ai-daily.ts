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
    "generatedAt": "2026-12-07T02:47:07+08:00",
    "windowStart": "2026-11-30T02:47:07+08:00",
    "windowEnd": "2026-12-07T02:47:07+08:00",
    "status": "ok",
    "mode": "model",
    "brief": {
      "intro": "今天看 4 条，覆盖硬科技落地、生产系统、AI Infra 与 Agent。",
      "itemIds": [
        "2026-12-07-c6dbf20809",
        "2026-12-07-a9182ac713",
        "2026-12-07-cf76ba5119",
        "2026-12-07-b72aa3e117"
      ]
    },
    "items": [
      {
        "title": "NVIDIA 用通过 IEC 61508 认证的 IGX Thor 推进机器人安全部署",
        "summary": "NVIDIA 面向机器人开发者推出 Halos 安全平台，把工业级边缘 AI 芯片 IGX Thor 与安全软件和第三方认证放进机器人构建与部署链路。IGX Thor 片上系统已通过 TÜV Rheinland 的 IEC 61508 符合性认证，开发者可以在经过验证的平台上构建和扩展机器人方案，覆盖工厂搬运、农田作业等重体力和危险任务场景。这套平台面向物理 AI 开发者，用于构建、验证和安全部署机器人。限制在于信息来自厂商博客，认证针对的是芯片平台而非整机，具体落地案例和部署规模未见披露。",
        "why": "工业级边缘 AI 芯片拿到功能安全认证，机器人厂商可用的合规起点更明确",
        "company": "NVIDIA",
        "scenario": "机器人和物理 AI 开发，覆盖工厂与农业等重体力场景",
        "deployment": "IGX Thor 作为边缘 AI 片上系统嵌入机器人，配合 Halos 安全软件与第三方认证",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "认证",
            "value": "IGX Thor 片上系统通过 TÜV Rheinland 的 IEC 61508 符合性认证"
          },
          {
            "label": "平台定位",
            "value": "Halos 面向物理 AI 开发者，组合边缘 AI 芯片、安全软件和系统检验"
          },
          {
            "label": "发布时间",
            "value": "2026 年 12 月 1 日"
          }
        ],
        "tags": [
          "机器人",
          "边缘AI",
          "功能安全",
          "IEC 61508"
        ],
        "category": "hardtech",
        "id": "2026-12-07-c6dbf20809",
        "sourceName": "NVIDIA Blog",
        "sourceUrl": "https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/",
        "publishedAt": "2026-12-01T10:00:08.000Z",
        "related": [],
        "score": 55
      },
      {
        "title": "NVIDIA 开源 Aerial Sense 让 5G 信号承担感知任务",
        "summary": "NVIDIA 发布开源项目 Aerial Sense，把感知放进 5G 通信网络链路，让网络信号在连接设备之外承担目标检测、跟踪和定位，不需要专门的雷达硬件。项目包含软件、开发工具、数据集和示例应用，帮助开发者构建和评估感知服务。其中 Neural MTI 用 AI 方法辅助检测和跟踪移动目标，NVIDIA 估计检测精度最高比未加速的通信感知合并方法提升 1.4 倍。限制在于 1.4 倍是厂商估计值，未见第三方验证，6G 支持仍在规划层面，检测距离和适用场景未披露。",
        "why": "通信网络复用为感知手段，省掉专用雷达硬件是值得跟的新路径",
        "company": "NVIDIA",
        "scenario": "5G 网络感知，用于物体检测、跟踪和定位",
        "deployment": "以开源软件组合形式提供，包含开发工具、数据集和示例应用，运行在 5G 网络之上",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "性能估计",
            "value": "Neural MTI 检测精度最高比未加速的通信感知合并方法提升 1.4 倍"
          },
          {
            "label": "硬件前提",
            "value": "无需专用雷达硬件"
          },
          {
            "label": "组成",
            "value": "软件、开发工具、数据集和示例应用"
          }
        ],
        "tags": [
          "5G",
          "网络感知",
          "开源",
          "边缘设备"
        ],
        "category": "hardtech",
        "id": "2026-12-07-b72aa3e117",
        "sourceName": "NVIDIA Blog",
        "sourceUrl": "https://blogs.nvidia.com/blog/wireless-networks-physical-ai/",
        "publishedAt": "2026-12-01T10:00:52.000Z",
        "related": [],
        "score": 49
      },
      {
        "title": "UCIe 4.0 扩展芯粒互连标准面向高性能计算和 AI",
        "summary": "芯片互连标准 UCIe 推进到 4.0 版本，改动了芯粒系统的设计取舍，让系统架构师从单片芯片转向在单个系统封装内组合可互操作的专用功能芯粒。UCIe 自 2022 年起为芯粒连接提供标准化基础，4.0 版本面向高性能计算和 AI 应用增加专用组件的构建模块，覆盖安全管理、内存芯片专用协议，并给出可预测的初始化、管理、保护和恢复流程，让应用数据高效搬运。限制在于该文为技术分析，未给出采用标准的厂商名单、产品落地时间和实测数据。",
        "why": "芯粒互连标准升级到 4.0，安全管理和内存协议直接关系 AI 芯片封装路线",
        "company": "未披露",
        "scenario": "芯粒互连标准，用于高性能计算和 AI 应用",
        "deployment": "作为标准化互连规范，用于单个封装内芯粒之间的连接",
        "evidence": "独立分析",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "版本",
            "value": "UCIe 4.0，标准 2022 年起步"
          },
          {
            "label": "新增能力",
            "value": "安全管理、内存芯片专用协议、组件初始化管理和恢复"
          },
          {
            "label": "适用范围",
            "value": "高性能计算和 AI 应用的专用组件构建模块"
          }
        ],
        "tags": [
          "芯粒",
          "UCIe",
          "半导体封装",
          "互连标准"
        ],
        "category": "hardtech",
        "id": "2026-12-07-2ab979b245",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/building-a-stronger-foundation-for-chiplet-innovation-with-ucie-4-0/",
        "publishedAt": "2026-12-03T08:04:06.000Z",
        "related": [],
        "score": 48
      },
      {
        "title": "Meta 把大模型检索技术引入广告推荐以扩展用户长历史",
        "summary": "Meta 将大语言模型的检索增强生成技术改造后放进广告推荐链路，把用户互动历史当作可索引的文档集合，从中选取一小部分相关上下文，让推荐考虑长期偏好。这项技术名为 Meta Long Memory Search Modeling，在 Facebook Feed 和 Reels 上带来 1% 的点击率提升和 1.2% 的转化率提升，计算效率比线性历史扩展方式高 5 到 10 倍，解决了延长历史上下文带来的算力开销问题。材料来自 Meta 官方工程博客，数字属于厂商自述，文中未披露模型规模、覆盖的用户范围和上线时间等细节。",
        "why": "广告推荐里长期偏好与算力开销的取舍有了新做法和实测数字",
        "company": "Meta",
        "scenario": "广告推荐系统",
        "deployment": "Facebook Feed 和 Reels 的广告推荐链路",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "点击率提升",
            "value": "Facebook Feed 和 Reels 点击率提升 1%"
          },
          {
            "label": "转化率提升",
            "value": "转化率提升 1.2%"
          },
          {
            "label": "计算效率",
            "value": "比线性历史扩展高 5 到 10 倍"
          }
        ],
        "tags": [
          "广告推荐",
          "检索增强生成",
          "长上下文"
        ],
        "category": "production",
        "id": "2026-12-07-a9182ac713",
        "sourceName": "Meta Engineering",
        "sourceUrl": "https://engineering.fb.com/2026/12/04/ml-applications/meta-long-memory-search/",
        "publishedAt": "2026-12-04T18:56:54.000Z",
        "related": [],
        "score": 39
      },
      {
        "title": "KubeCon 大会给出的推理流量数字显示代理负载已成主力",
        "summary": "CNCF 和 PyTorch 基金会在盐湖城举行的 KubeCon 北美 2026 大会上把开源 AI 项目放进云原生基础设施的展示主线，PyTorch 和 DeepSpeed 参与了 Kubeflow 毕业，Ray 通过 KubeRay 进入 CNCF，vLLM 与 llm-d 支撑 Kubernetes 上的生产推理和多代理负载。大会开场给出行业规模数字，全行业推理流量在八个月里增长 4 倍，代理产生的流量占全部推理流量超过 70%，CNCF 执行总监 Jonathan Bryce 称推理已经是云原生生产负载。这些数字出自主题演讲转述，属于厂商口径，各企业具体部署细节未披露。",
        "why": "推理负载规模和代理占比的公开数字可用于容量规划参考",
        "company": "CNCF 与 PyTorch 基金会",
        "scenario": "云原生推理基础设施",
        "deployment": "Kubernetes 上的生产推理与多代理负载",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "推理流量增长",
            "value": "八个月增长 4 倍"
          },
          {
            "label": "代理流量占比",
            "value": "超过全部推理流量的 70%"
          },
          {
            "label": "支撑组件",
            "value": "vLLM 与 llm-d 运行在 Kubernetes 生产推理"
          }
        ],
        "tags": [
          "云原生",
          "推理服务",
          "Kubernetes"
        ],
        "category": "production",
        "id": "2026-12-07-558e17594e",
        "sourceName": "PyTorch",
        "sourceUrl": "https://pytorch.org/blog/pytorch-foundation-projects-featured-in-the-cloud-native-ai-stack-at-kubecon-cloudnativecon-north-america-2026/",
        "publishedAt": "2026-12-03T17:00:20.000Z",
        "related": [],
        "score": 41
      },
      {
        "title": "vLLM v0.34.0 发布，可扩展 KV Cache 默认开启并移除 Model Runner V1",
        "summary": "vLLM 项目发布 v0.34.0 推理引擎版本，包含来自 412 位贡献者的 1061 个提交，其中 120 位为新贡献者。版本新增 10 个模型支持，包括 Mistral Large 4、MiniMax-M3.1-Flash、Nemotron-3.5-Transcribe 等。可扩展 KV Cache 默认开启，引擎按 warmup 后实际空闲显存计算缓存大小，多数模型获得更大缓存和更高吞吐，多数配置可以移除 gpu_memory_utilization 参数。Model Runner V1 被移除，Model Runner V2 成为唯一 GPU runner。项目自述在 Blackwell 和 MI355X 上取得加速，GB200 上 Step5 decode 最高提升 1.95 倍，GLM-5.3-Flash 吞吐提升 1.6 倍，GLM-5.3 长 prompt TTFT 提速 1.24 到 1.40 倍，这些数字未附第三方验证，实际收益随模型和硬件而异。升级需注意默认 block size 变为 64，ROCm 7.2 镜像被移除，并要求 huggingface_hub 不低于 2.0.0。",
        "why": "KV Cache 按实际空闲显存自动扩容，多数配置可删参数，推理部署侧值得跟进",
        "company": "vLLM 项目",
        "scenario": "推理服务部署与吞吐优化",
        "deployment": "开源推理引擎，部署于 NVIDIA Blackwell、MI355X 等 GPU 环境",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "提交规模",
            "value": "1061 个提交来自 412 位贡献者，其中 120 位为新贡献者"
          },
          {
            "label": "自述加速",
            "value": "GB200 上 Step5 decode 最高提升 1.95 倍，GLM-5.3-Flash 吞吐提升 1.6 倍"
          },
          {
            "label": "KV Cache 变更",
            "value": "可扩展 KV Cache 默认开启，按 warmup 后实际空闲显存计算大小"
          }
        ],
        "tags": [
          "vLLM",
          "KV Cache",
          "推理引擎",
          "GPU"
        ],
        "category": "infra-agent",
        "id": "2026-12-07-cf76ba5119",
        "sourceName": "vLLM Releases",
        "sourceUrl": "https://github.com/vllm-project/vllm/releases/tag/v0.34.0",
        "publishedAt": "2026-11-16T23:22:00.000Z",
        "related": [],
        "score": 35
      },
      {
        "title": "vLLM v0.30.0 支持 DeepSeek-V4.1-Flash 并将 KV 全量存为 MXFP8",
        "summary": "vLLM 项目发布 v0.30.0，包含来自 315 位贡献者的 762 个提交，其中 104 位为新贡献者。版本新增 DeepSeek-V4.1-Flash 支持，其 KV 全量以 MXFP8 存储，并伴随 SM100 上的 FlashMLA V4.1 记录，同时引入 DeepGEMM Mega-mHC 和带 Engram DP 分片的异步 Engram 预取。其余新模型包括支持 ROCm 与 LoRA 的 DeepSeek-V4-Flash-Vision-Exp、带 EPLB 的 GLM-5.3-Flash、K2-Horizon、Cohere Compass、Bailing V3 VL 等，另有采用 AVX512/AMX sparse MLA 内核的 DeepSeek-V4 CPU 后端。Fast Start 特性引入常驻的每 GPU 权重缓存守护进程，将量化后的 TP 分片权重保留在 GPU 显存中，用于快速启动。这些描述来自项目发布说明，未附第三方验证。该版本发布于 2026 年 9 月 22 日，距今已一段时间，使用时应对照最新版本确认兼容性。",
        "why": "KV 全量存 MXFP8 和常驻权重缓存守护进程，量化与启动做法可参考",
        "company": "vLLM 项目",
        "scenario": "推理引擎模型支持与量化存储",
        "deployment": "开源推理引擎，支持 GPU 与 CPU 部署",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "提交规模",
            "value": "762 个提交来自 315 位贡献者，其中 104 位为新贡献者"
          },
          {
            "label": "KV 量化",
            "value": "DeepSeek-V4.1-Flash 的 KV 全量以 MXFP8 存储，使用 SM100 上的 FlashMLA V4.1"
          },
          {
            "label": "快速启动",
            "value": "常驻每 GPU 权重缓存守护进程将量化后 TP 分片权重保留在 GPU 显存"
          }
        ],
        "tags": [
          "vLLM",
          "量化",
          "KV Cache",
          "MXFP8"
        ],
        "category": "infra-agent",
        "id": "2026-12-07-e8e2dca21a",
        "sourceName": "vLLM Releases",
        "sourceUrl": "https://github.com/vllm-project/vllm/releases/tag/v0.30.0",
        "publishedAt": "2026-09-22T05:20:54.000Z",
        "related": [],
        "score": 29
      }
    ],
    "stats": {
      "candidates": 12,
      "selected": 7,
      "sourcesOk": 25,
      "sourcesTotal": 27
    },
    "sourceHealth": [
      {
        "id": "kla",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "semiengineering",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "ieee-spectrum-ai",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "nvidia",
        "ok": true,
        "count": 18,
        "error": ""
      },
      {
        "id": "openai",
        "ok": true,
        "count": 30,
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
        "count": 20,
        "error": ""
      },
      {
        "id": "deepmind",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "aws-ml",
        "ok": true,
        "count": 20,
        "error": ""
      },
      {
        "id": "meta-engineering",
        "ok": true,
        "count": 9,
        "error": ""
      },
      {
        "id": "netflix",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "cloudflare",
        "ok": true,
        "count": 20,
        "error": ""
      },
      {
        "id": "databricks",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "hf-blog",
        "ok": false,
        "count": 0,
        "error": "fetch failed"
      },
      {
        "id": "pytorch",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "langchain",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "hf-papers",
        "ok": false,
        "count": 0,
        "error": "fetch failed"
      },
      {
        "id": "arxiv-infra",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "bair",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "together",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "vllm-releases",
        "ok": true,
        "count": 10,
        "error": ""
      },
      {
        "id": "hn",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "chips-and-cheese",
        "ok": true,
        "count": 20,
        "error": ""
      },
      {
        "id": "arxiv-arch",
        "ok": true,
        "count": 30,
        "error": ""
      },
      {
        "id": "arm",
        "ok": true,
        "count": 6,
        "error": ""
      },
      {
        "id": "servethehome",
        "ok": true,
        "count": 6,
        "error": ""
      },
      {
        "id": "phoronix",
        "ok": true,
        "count": 30,
        "error": ""
      }
    ],
    "notes": "本期条目来自公开来源，厂商自述、客户案例、论文预印本和独立分析已分别标注。"
  }
];

export const LATEST_AI_DAILY_EDITION: AiDailyEdition | null =
  AI_DAILY_EDITIONS[0] ?? null;

export const AI_DAILY_BY_DATE: Record<string, AiDailyEdition> = Object.fromEntries(
  AI_DAILY_EDITIONS.map((edition) => [edition.date, edition])
);
