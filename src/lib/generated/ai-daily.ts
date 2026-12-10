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

export type AiDailyQuick = {
  id: string;
  text: string;
  category: AiDailyCategory;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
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
  quick?: AiDailyQuick[];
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
    "date": "2026-12-11",
    "generatedAt": "2026-12-11T00:54:01+08:00",
    "windowStart": "2026-12-08T17:34:24+08:00",
    "windowEnd": "2026-12-11T00:54:01+08:00",
    "status": "ok",
    "mode": "model",
    "brief": {
      "intro": "今天看 4 条，覆盖硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。",
      "itemIds": [
        "2026-12-11-3f0d216f78",
        "2026-12-11-24d4abc897",
        "2026-12-11-c3d9c53815",
        "2026-12-11-e731a47c94"
      ]
    },
    "items": [
      {
        "category": "hardtech",
        "title": "HBM 下一代架构沿四条路线演进",
        "summary": "Semiconductor Engineering 在一篇架构分析里指出，agentic AI 工作负载为了支撑长上下文和 KV cache，对内存带宽和容量的消耗持续上升，这改变了高带宽内存过去十年依靠堆叠更多 DRAM 颗粒、加宽接口、提高数据速率、按代际更新的既有套路。文章提出，新一代 HBM 要回答的问题除了速度，还包括内存放在哪、下层的逻辑由谁设计、用什么方式封装。文中给出四个方向，分别为 cHBM、SPHBM、zHBM 和 ZAM，它们对上述问题给出不同答案，共同勾画未来十年的内存架构。文章还提到，今天的 HBM 通过硅中介层放在处理器旁边，带宽可观，但每个数据位仍要跨过这段距离。作为行业趋势分析，文中未给出具体指标、量产时间或厂商承诺，四个方向的可行性仍待后续验证。",
        "why": "agentic AI 把 HBM 架构推向重新选位，四条路线值得跟进",
        "company": "未披露",
        "scenario": "AI 加速器内存架构演进",
        "deployment": "未披露",
        "evidence": "独立分析",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "新兴方向",
            "value": "cHBM、SPHBM、zHBM、ZAM 四条 HBM 演进路线"
          },
          {
            "label": "现状位置",
            "value": "当前 HBM 通过硅中介层放在处理器旁"
          },
          {
            "label": "需求驱动",
            "value": "agentic AI 的长上下文和 KV cache 推高带宽与容量需求"
          }
        ],
        "tags": [
          "HBM",
          "先进封装",
          "内存架构"
        ],
        "id": "2026-12-11-3f0d216f78",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/the-future-of-memory-where-hbm-goes-next/",
        "publishedAt": "2026-12-10T08:08:02.000Z",
        "related": [],
        "score": 53
      },
      {
        "category": "hardtech",
        "title": "内存供应吃紧推动芯片设计转向省内存",
        "summary": "Semiconductor Engineering 在另一篇分析里指出，AI 把内存需求推到高位，内存供应随之受限，硬件开发者不得不在架构层面重新做取舍，这些决定可能影响产品未来的成败。文章认为，影响架构决策的因素很多，彼此互为权衡，当其中一个因素剧烈变化时会产生连锁反应。短期看，开发者必须做出艰难决定，重新考虑在处理近旁放多少内存；长期看，行业方向可以通过标准来施加影响。文章提到，过去当内存便宜且供应充足时，把更多内存放在处理近旁通常是好的设计选择，而当前的内存价格已经改变硬件开发者对这一问题的思路。该文属于行业趋势分析，材料中未披露具体公司、产品、指标和价格数字，结论的落地效果有待后续验证。",
        "why": "内存涨价改变芯片架构取舍，短期决策与长期标准都受影响",
        "company": "未披露",
        "scenario": "AI 硬件内存架构设计",
        "deployment": "未披露",
        "evidence": "独立分析",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "供应状况",
            "value": "AI 拉高内存需求，供应受限"
          },
          {
            "label": "短期影响",
            "value": "开发者被迫在架构上做艰难取舍"
          },
          {
            "label": "长期影响",
            "value": "行业方向可能通过标准受到影响"
          }
        ],
        "tags": [
          "内存",
          "芯片设计",
          "AI 硬件"
        ],
        "id": "2026-12-11-e0d772b876",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/designing-for-less-memory/",
        "publishedAt": "2026-12-10T08:01:25.000Z",
        "related": [],
        "score": 43
      },
      {
        "category": "production",
        "title": "Meta 与 NVIDIA 用 TorchTitan 把 Muse Spark Open 预训练工作负载提速 4 倍",
        "summary": "Meta 的 PyTorch 团队与 NVIDIA 把开源训练平台 TorchTitan 用于模拟 Muse Spark Open 预训练的工作负载，在 NVIDIA Vera Rubin NVL72 上取得相对初始 GB300 NVL72 基线 4 倍的加速。机架级的 NVL72 为混合专家模型的训练与部署设计，双方工程师针对这一预训练工作负载共同优化了 TorchTitan 以充分利用其架构。结果在 Meta 正在搭建的早期访问 Vera Rubin NVL72 系统上测得。本次披露属于厂商自述的基准对比，尚未见第三方验证，测得环境为早期访问系统，数据不等于完整生产训练的实测表现。",
        "why": "开源训练栈在新一代机架级硬件上的实测加速数据今天可查",
        "company": "Meta 与 NVIDIA",
        "scenario": "Muse Spark Open 预训练工作负载",
        "deployment": "Meta 正在搭建的早期访问 Vera Rubin NVL72 系统，使用开源 TorchTitan 平台",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "加速倍数",
            "value": "相对 GB300 NVL72 初始基线提速 4 倍"
          },
          {
            "label": "硬件",
            "value": "NVIDIA Vera Rubin NVL72，为混合专家模型训练与部署设计"
          },
          {
            "label": "训练平台",
            "value": "TorchTitan，PyTorch 原生开源训练平台"
          }
        ],
        "tags": [
          "预训练",
          "TorchTitan",
          "Vera Rubin NVL72",
          "混合专家模型"
        ],
        "id": "2026-12-11-24d4abc897",
        "sourceName": "PyTorch",
        "sourceUrl": "https://pytorch.org/blog/meta-and-nvidia-accelerate-a-muse-spark-open-pretraining-workload-4x-on-vera-rubin-nvl72-with-torchtitan/",
        "publishedAt": "2026-12-10T16:52:32.000Z",
        "related": [],
        "score": 51
      },
      {
        "category": "production",
        "title": "PyTorch 性能剖析器开放注册接口，Spyre 加速器用 7 行代码接入",
        "summary": "PyTorch 推出 REGISTER_PRIVATEUSE1_PROFILER 宏，让任何树外加速器后端只需约 7 行代码即可向 Kineto 注册性能剖析器，把加速器相关代码从 PyTorch 依赖树中移出，使加速器开发与 Kineto 解耦。此前后端必须把各自的剖析代码提交进 PyTorch Kineto 才能得到支持。Spyre 数据流加速器是首个实现并使用该宏的设备，现在可以用与 CUDA 相同的 torch.profiler.profile() 调用来剖析 Spyre 模型，分析模型的时间和内存开销。该文为厂商发布的工程更新，未给出生产部署规模或第三方评测数据。",
        "why": "树外加速器接入 PyTorch 剖析器的门槛降到约 7 行代码",
        "company": "未披露",
        "scenario": "模型性能剖析，定位训练或推理的时间和内存开销",
        "deployment": "树外加速器后端通过宏注册到 PyTorch Kineto，Spyre 数据流加速器已接入",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "接入代码量",
            "value": "约 7 行代码完成 Kineto 剖析器注册"
          },
          {
            "label": "首个采用设备",
            "value": "Spyre 数据流加速器"
          },
          {
            "label": "统一接口",
            "value": "与 CUDA 相同的 torch.profiler.profile() 调用"
          }
        ],
        "tags": [
          "PyTorch",
          "性能剖析",
          "Kineto",
          "Spyre"
        ],
        "id": "2026-12-11-cdbc988496",
        "sourceName": "PyTorch",
        "sourceUrl": "https://pytorch.org/blog/pytorch-profiler-integration-with-spyre/",
        "publishedAt": "2026-12-10T13:50:28.000Z",
        "related": [],
        "score": 45
      },
      {
        "category": "production",
        "title": "Odyssey 在 EC2 P6-B200 上推进世界模型实时推理",
        "summary": "生成式 AI 公司 Odyssey 在 AWS EC2 P6-B200 实例上把世界模型推理推进到实时水平，服务机器人控制和生成式游戏等交互应用，这类场景中低延迟是产品要求而非性能目标。其世界模型持续生成物理与时间上连贯的视觉体验，并以用户或智能体的动作为条件。文章由 Odyssey 的 Fabian Güra 和 Jeff Hawke 参与撰写，指出直接平移迁移到新硬件往往拿不到预期性能提升，弥补差距需要针对性的性能优化。文中未披露具体延迟数字、优化方法细节和部署规模，结论属厂商自述。",
        "why": "世界模型上云的实测经验，直接换硬件拿不到预期性能",
        "company": "Odyssey",
        "scenario": "机器人控制与生成式游戏等实时交互应用中的世界模型推理",
        "deployment": "Amazon EC2 P6-B200 云实例",
        "evidence": "客户案例",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "硬件",
            "value": "Amazon EC2 P6-B200 实例"
          },
          {
            "label": "应用场景",
            "value": "机器人控制与生成式游戏，低延迟为产品要求"
          },
          {
            "label": "关键判断",
            "value": "直接平移迁移往往达不到预期性能提升，需要专门优化"
          }
        ],
        "tags": [
          "世界模型",
          "实时推理",
          "AWS",
          "EC2 P6-B200"
        ],
        "id": "2026-12-11-4fdb89da0b",
        "sourceName": "AWS Machine Learning",
        "sourceUrl": "https://aws.amazon.com/blogs/machine-learning/odysseys-path-to-real-time-world-model-inference-on-amazon-ec2-p6-b200/",
        "publishedAt": "2026-12-08T21:36:23.000Z",
        "related": [],
        "score": 44
      },
      {
        "category": "infra-agent",
        "title": "DModel 统一调度混合并行训练中的通信与显存搬运",
        "summary": "arXiv 上一篇分布式训练论文把通信与显存搬运的调度问题放进了混合并行训练链路。作者指出新一代基座模型混合了 MoE 层、多种注意力机制、多模态编码器和百万 token 上下文，训练时既要快速做结构迭代，又要守住集群吞吐，而暴露在外的通信会让计算停等，被重叠起来的集合通信又会和计算抢 SM 资源。DModel 的做法是把数据并行、专家并行、上下文并行三条并行轴下的通信和显存搬运放进同一个调度器，具体由几块组成，FSDP2 配合预取式、不占 SM 的 all-gather 和低 SM 占用的多缓冲 reduce-scatter，两者架在统一显存池上；专家并行走流水线和 megakernel 路径；上下文并行按依赖关系做异步；再配一层竞争感知的 offload 和选择性激活检查点。取舍在于这套方案把通信、显存、检查点揉在一起统一调度，收益来自减少 SM 争用和计算停等，代价是训练栈要整体改造，工程复杂度高于逐项单独优化。摘要没有给出具体加速比或实测吞吐数字，效果需要在论文正文里核对，方案组合较重，落地前要评估改造成本。",
        "why": "混合并行训练里通信重叠的 SM 争用有了统一调度解法",
        "company": "未披露",
        "scenario": "大模型混合并行训练",
        "deployment": "作为分布式训练框架在训练集群使用",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "并行轴",
            "value": "数据、专家、上下文三轴的通信与显存搬运统一调度"
          },
          {
            "label": "通信实现",
            "value": "FSDP2 配预取 SM-free all-gather 与低 SM 多缓冲 reduce-scatter，统一显存池"
          },
          {
            "label": "上下文规模",
            "value": "覆盖百万 token 上下文训练场景"
          }
        ],
        "tags": [
          "深度",
          "训练系统",
          "混合并行",
          "通信优化"
        ],
        "id": "2026-12-11-c3d9c53815",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.15224v1",
        "publishedAt": "2026-12-09T16:13:15.000Z",
        "related": [],
        "score": 48
      },
      {
        "category": "infra-agent",
        "title": "CotCache 物化并复用反向状态加速循环语言模型批量微分",
        "summary": "模型分析类工作流经常要在一次前向执行上评估成千上万个向量雅可比积，标准反向模式自动微分在这个规模下扩展性差。论文给出的基线是，在 27B 参数的循环语言模型上拟合 Jacobian lens，每 prompt 要 336 seconds，时间主要耗在反复重建循环层的反向状态上。CotCache 的机制是显式物化并复用低秩更新循环层的固定主元 pullback，把每个循环核心编译成结构化算子并通过批量 GEMM 施加，再用无图、按层为主的扫描方式一次传播 512 个余切向量，运行时只保留一个块边界的活跃状态，省掉了为每个余切重跑一遍反向的开销。取舍在于它把每次重算的反向状态换成一次性物化加复用，用额外的显存和编译开销换分析吞吐，适合对同一份前向做大批量微分查询的可解释性和模型分析场景。适用范围上，它面向一次前向配大量微分查询的负载，普通一次性的训练或推理流程用不到这种缓存。摘要中的实测结果被截断，完整加速比和内存占用数字需要在论文正文里核对。",
        "why": "27B 模型每 prompt 336 seconds 的微分基线说明痛点真实，缓存复用路线值得关注",
        "company": "未披露",
        "scenario": "循环语言模型分析与可解释性",
        "deployment": "作为微分执行引擎使用",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "基线耗时",
            "value": "27B 循环语言模型拟合 Jacobian lens 每 prompt 336 seconds"
          },
          {
            "label": "并行传播",
            "value": "一次传播 512 个余切向量，仅保留一个块边界活跃状态"
          },
          {
            "label": "实现方式",
            "value": "循环核心编译为结构化算子，经批量 GEMM 施加"
          }
        ],
        "tags": [
          "深度",
          "自动微分",
          "模型分析",
          "循环模型"
        ],
        "id": "2026-12-11-a873a7bafa",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.15311v1",
        "publishedAt": "2026-12-09T17:04:53.000Z",
        "related": [],
        "score": 44
      },
      {
        "category": "infra-agent",
        "title": "在读取不可信内容之前的干净模型状态上授权智能体工具调用",
        "summary": "LLM 智能体会读第三方写的邮件、文档和网页，再带着用户权限调用发邮件、转账这类工具，藏在内容里的间接提示注入可能把工具调用转向攻击者的目标。论文分析了框架内建防御的三种困境，要么第一次读到不可信内容后就拦截合法调用，要么每个调用都问一次用户，要么让模型在攻击者可控的文本上判断每次调用，而且这些防御把框架本身加进了可信计算基。作者提出把工具调用的授权放在会话读到任何不可信数据之前的模型状态上，不可信内容可以影响智能体何时行动和写什么，但调用的目标参数取自干净状态。摘要被截断，完整机制和评估结果需要在论文正文里核对。",
        "why": "间接提示注入防御换了一条授权时点路线，智能体安全值得跟进",
        "company": "未披露",
        "scenario": "智能体工具调用安全",
        "deployment": "在智能体框架的工具调用授权环节使用",
        "evidence": "论文预印本",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "攻击类型",
            "value": "藏在第三方内容里的间接提示注入"
          },
          {
            "label": "授权时点",
            "value": "会话读取任何不可信数据之前的模型状态"
          },
          {
            "label": "既有困境",
            "value": "首次不可信读后拦截、逐调用询问、模型在攻击者可控文本上判断"
          }
        ],
        "tags": [
          "深度",
          "智能体安全",
          "提示注入",
          "工具调用"
        ],
        "id": "2026-12-11-1e47472748",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.15274v1",
        "publishedAt": "2026-12-09T16:39:27.000Z",
        "related": [],
        "score": 44
      },
      {
        "category": "microarchitecture",
        "title": "KFC 编译器在混合 HBM 与 HBF 的 GPU 上重叠计算和 I/O",
        "summary": "这篇论文改变了 HBM 与封装内闪存的分工取舍。High Bandwidth Flash 在 GPU 封装内加入 TB 级 3D NAND，峰值读带宽达到 HBM 量级，让 LLM 服务可以把权重和溢出的 KV 缓存放在封装内、超出 HBM 容量。但当两者共用同一组闪存 bank 时，一次 KV 写入可能让整个权重扫描停顿数毫秒。论文提出 KFC 编译器和调度器，把算子的逻辑 I/O 调度与 GPU 缓冲以及闪存 bank 摆放解耦。服务运行时知道一次写入会锁住哪个 bank，内核知道还缺哪些分块、哪些可以提前读，两者配合把计算和 I/O 重叠起来。论文还指出 GPU 编译器沿用 HBM 调优的流水线，深度预取会耗尽 GPU 的缺失跟踪，独立消费方还会重复读取同一页。结果来自论文预印本实验，尚未有产线或客户部署披露。",
        "why": "闪存进入 GPU 封装后出现新的读写冲突，编译层给出了调度解法",
        "company": "未披露",
        "scenario": "LLM 服务的权重与 KV 缓存存储分层",
        "deployment": "未披露",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "封装内闪存",
            "value": "TB 级 3D NAND，峰值读带宽达到 HBM 量级"
          },
          {
            "label": "读写冲突",
            "value": "共用闪存 bank 时一次 KV 写入可让权重扫描停顿数毫秒"
          },
          {
            "label": "解法",
            "value": "把算子逻辑 I/O 调度与 GPU 缓冲和闪存 bank 摆放解耦"
          }
        ],
        "tags": [
          "HBF",
          "GPU 存储",
          "编译器",
          "KV 缓存"
        ],
        "id": "2026-12-11-e731a47c94",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.15049v1",
        "publishedAt": "2026-12-09T14:21:07.000Z",
        "related": [],
        "score": 44
      },
      {
        "category": "microarchitecture",
        "title": "BiTonic 让 NVFP4 KV 缓存解码跑在 Hopper 的 FP8 张量核上",
        "summary": "这篇论文改了 KV 缓存低比特量化的执行侧取舍，让 4 位 NVFP4 缓存直接在 FP8 张量核上解码。低比特 KV 缓存能缓解长上下文 LLM 服务的存储压力，NVFP4 用 4 位载荷配分层缩放，但在 Hopper 上反量化开销会抵消带宽收益。论文提出 BiTonic，一条面向 Hopper 的 FP8 执行流水线，协同设计固定缩放的数值准备、在线分页打包和寄存器直读的 K 重建。平滑处理重建范围约束，按布局匹配的更新生成操作数，使协同反量化与注意力计算无需重排已有缓存条目。实验在 NVIDIA H100 上覆盖 2K 到 128K 上下文，相对 BF16、FP8、INT4 和 NVFP4 四类 KV 基线，解码加速的几何均值（倍）依次为 2.60、2.01、2.29 和 2.54。结果来自论文预印本实验，尚无生产部署披露。",
        "why": "4 位 KV 缓存在 Hopper 上的执行开销有了流水线级解法并附实测加速",
        "company": "未披露",
        "scenario": "长上下文 LLM 解码中的 KV 缓存量化",
        "deployment": "论文实验在 NVIDIA H100 上进行",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "测试硬件",
            "value": "NVIDIA H100，上下文范围 2K 到 128K"
          },
          {
            "label": "解码加速",
            "value": "相对 BF16、FP8、INT4、NVFP4 KV 基线的几何均值（倍）为 2.60、2.01、2.29、2.54"
          },
          {
            "label": "技术路线",
            "value": "FP8 执行流水线，协同反量化与注意力计算无需重排已有缓存条目"
          }
        ],
        "tags": [
          "KV 缓存",
          "量化",
          "FP8",
          "Hopper"
        ],
        "id": "2026-12-11-2b4736b001",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.13790v1",
        "publishedAt": "2026-12-08T11:47:30.000Z",
        "related": [],
        "score": 41
      }
    ],
    "stats": {
      "candidates": 10,
      "selected": 10,
      "sourcesOk": 24,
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
        "ok": false,
        "count": 0,
        "error": "This operation was aborted"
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
    "notes": "本期条目来自公开来源，厂商自述、客户案例、论文预印本和独立分析已分别标注。",
    "quick": [
      {
        "id": "2026-12-11-quick-b70b13f7",
        "text": "业界正为 10 到 50 米的 AI 数据中心短距互联准备多种新方案，涵盖铜缆、光纤以及一种介于两者之间的介质，铜与光的边界正在变得模糊。",
        "category": "hardtech",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/scaling-data-centers-exposes-an-interconnect-gap/",
        "publishedAt": "2026-12-10T08:02:49.000Z"
      },
      {
        "id": "2026-12-11-quick-af78361e",
        "text": "Cloudflare 三个月内将 Git 规模扩展到 4000 万个仓库，平台和智能体按需为每个项目、每个会话和每个任务创建新仓库，而不是集中到一个巨型代码库。",
        "category": "production",
        "sourceName": "Cloudflare",
        "sourceUrl": "https://blog.cloudflare.com/scaling-artifacts-to-40-million-repos/",
        "publishedAt": "2026-12-10T14:02:57.000Z"
      },
      {
        "id": "2026-12-11-quick-26b9a609",
        "text": "vLLM 发布 v0.35.0，包含来自 571 位贡献者的 1709 个提交，其中 193 人为新贡献者，新增 Kimi K3.1 Pro 和腾讯 HY4 等模型支持。",
        "category": "infra-agent",
        "sourceName": "vLLM Releases",
        "sourceUrl": "https://github.com/vllm-project/vllm/releases/tag/v0.35.0",
        "publishedAt": "2026-12-08T11:07:57.000Z"
      },
      {
        "id": "2026-12-11-quick-5a34c638",
        "text": "Perplexity Computer 基于 NVIDIA 加速计算和 Nemotron 开源模型，把智能体从云端延伸到用户本地设备，并在 NVIDIA 内部推动数千名员工注册使用。",
        "category": "hardtech",
        "sourceName": "NVIDIA Blog",
        "sourceUrl": "https://blogs.nvidia.com/blog/perplexity-computer-accelerated-computing-productivity/",
        "publishedAt": "2026-12-08T16:12:03.000Z"
      },
      {
        "id": "2026-12-11-quick-37ad512a",
        "text": "一项研究提出 ASU 存储单元及其配套运行时，借助稀疏注意力把长上下文 KV 缓存下沉到 SSD 层，面向数据中心规模的长文本解码服务。",
        "category": "microarchitecture",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.14543v1",
        "publishedAt": "2026-12-09T08:16:04.000Z"
      },
      {
        "id": "2026-12-11-quick-8dd14d8d",
        "text": "研究团队用 4B 模型和低秩适配器在单张消费级 GPU 上复现递归集体智能训练链路，在两条独立谱系中各跑了四代，观察多智能体群体学到了什么。",
        "category": "infra-agent",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.15369v1",
        "publishedAt": "2026-12-09T17:46:54.000Z"
      },
      {
        "id": "2026-12-11-quick-fc69ecf4",
        "text": "一项研究用 SmartNIC 把网络层的对象请求直接翻译成 NVMe SSD 操作，减少主机侧 CPU 参与，面向体视频流和 MoE 推理等分布式存储场景。",
        "category": "microarchitecture",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.14951v1",
        "publishedAt": "2026-12-09T13:16:26.000Z"
      },
      {
        "id": "2026-12-11-quick-fc00fe7d",
        "text": "CentralSquare 工程团队把 AI 引入开发和测试流程，帮助开发者从截图或残缺工单快速定位需求、代码路径和测试，服务地方政府依赖的代码库。",
        "category": "production",
        "sourceName": "AWS Machine Learning",
        "sourceUrl": "https://aws.amazon.com/blogs/machine-learning/how-centralsquare-builds-and-tests-software-with-ai-driven-development/",
        "publishedAt": "2026-12-08T19:52:51.000Z"
      }
    ]
  },
  {
    "date": "2026-12-08",
    "generatedAt": "2026-12-08T23:34:24+08:00",
    "windowStart": "2026-12-06T21:01:50+08:00",
    "windowEnd": "2026-12-08T23:34:24+08:00",
    "status": "ok",
    "mode": "model",
    "brief": {
      "intro": "今天看 4 条，覆盖硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。",
      "itemIds": [
        "2026-12-08-69f31ef03c",
        "2026-12-08-d5879008f1",
        "2026-12-08-e8e859422a",
        "2026-12-08-3f708a7f27"
      ]
    },
    "items": [
      {
        "category": "hardtech",
        "title": "PDF Solutions 发布 Exensio Aurora 重构半导体分析平台架构",
        "summary": "PDF Solutions 在 CONNECT 2026 大会上发布新一代分析平台 Exensio Aurora，把 AI 引入半导体制造数据分析链路。执行副总裁兼联合创始人 Kimon Michaels 介绍，平台从数据层开始重新设计，向上经过分布式计算层和 agentic AI 层，延伸到部署在产线工具所在边缘侧。公司把这次发布同时当作向客户征集意见的请求，希望客户指出哪些设计做对了、哪些需要改进。客户部署规模、性能指标和实际案例目前尚未披露，公司提到 AI agent 在产线上运行还缺少护栏，这是平台架构需要解决的问题。",
        "why": "agentic AI 层进入产线分析工具值得跟踪",
        "company": "PDF Solutions",
        "scenario": "半导体制造数据分析与缺陷检测",
        "deployment": "部署在半导体制造数据分析链路，包括产线工具侧边缘部署",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "发布场合",
            "value": "PDF Solutions CONNECT 2026 大会"
          },
          {
            "label": "平台架构",
            "value": "数据层、分布式计算层、agentic AI 层到边缘部署"
          },
          {
            "label": "发言人",
            "value": "执行副总裁兼联合创始人 Kimon Michaels"
          }
        ],
        "tags": [
          "半导体制造",
          "分析平台",
          "agentic AI"
        ],
        "id": "2026-12-08-69f31ef03c",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/re-architecting-analytics-around-workflows-semiconductor-specific-compute-engine/",
        "publishedAt": "2026-12-08T08:02:23.000Z",
        "related": [],
        "score": 51
      },
      {
        "category": "hardtech",
        "title": "多模态机器学习捕捉半导体器件边缘失效模式",
        "summary": "半导体制造中的离群检测正在从单参数统计转向多参数联合分析。文章指出，最关键的离群项来自多个参数之间的细微相互作用，传统部件平均测试和统计过程控制难以覆盖。多变量机器学习能识别这类方法漏掉的边缘器件和新出现失效模式，深表示学习和变分自编码器可以在不依赖人工标注数据集的情况下发现时序数据中的隐藏异常。这类方法要扩大规模，需要把制造、检测、电测和现场可靠性数据整合起来，并保持元数据一致，同时保留人工监督。文章没有给出具体厂商、产线部署规模或量化指标，结论属于行业分析，实际落地效果有待验证。",
        "why": "多参数联合检测补上传统统计方法的盲区",
        "company": "未披露",
        "scenario": "半导体离群检测与可靠性筛选",
        "deployment": "未披露",
        "evidence": "独立分析",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "方法能力",
            "value": "多变量机器学习识别部件平均测试和统计过程控制漏掉的边缘器件"
          },
          {
            "label": "数据要求",
            "value": "整合制造、检测、电测与现场可靠性数据并保持元数据一致"
          },
          {
            "label": "标注需求",
            "value": "变分自编码器无需人工标注数据集"
          }
        ],
        "tags": [
          "离群检测",
          "机器学习",
          "半导体可靠性"
        ],
        "id": "2026-12-08-5cd7e94eb8",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/new-frontiers-in-multimodal-analytics/",
        "publishedAt": "2026-12-08T08:02:25.000Z",
        "related": [],
        "score": 49
      },
      {
        "category": "hardtech",
        "title": "先进检测与量测向前段工艺控制延伸",
        "summary": "前段工艺控制的目标是在晶圆进入后续工序之前发现缺陷、非均匀性和工艺漂移，避免在制品价值累积后扩大良率风险。文章指出，背后的缺陷和工艺变异正变得更小、更多样、更难解读，行业处在转折点。AI 需求正在加快 gate-all-around 逻辑和先进存储尤其是高带宽存储器的制造技术路线图，检测与量测因此需要向前段控制延伸，让制造商在晶圆流转到更多工序前完成调查。文章没有给出具体公司、部署案例或量化指标，属于行业趋势分析，相关技术在 AI 芯片量产中的实际效果尚无独立验证。",
        "why": "AI 芯片路线图加压前段检测环节",
        "company": "未披露",
        "scenario": "前段工艺控制中的缺陷检测与量测",
        "deployment": "未披露",
        "evidence": "独立分析",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "驱动因素",
            "value": "AI 需求加快 gate-all-around 逻辑和高带宽存储器制造路线图"
          },
          {
            "label": "风险点",
            "value": "缺陷和工艺变异更小更多样更难解读"
          }
        ],
        "tags": [
          "工艺控制",
          "检测量测",
          "先进制程"
        ],
        "id": "2026-12-08-1622c8b0b5",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/extending-advanced-inspection-and-metrology-into-front-end-process-control/",
        "publishedAt": "2026-12-08T08:06:41.000Z",
        "related": [],
        "score": 45
      },
      {
        "category": "production",
        "title": "AWS 在 SageMaker AI 上开放大模型提示前缀缓存用法",
        "summary": "AWS 在 Amazon SageMaker AI 上演示如何为大模型推理启用提示缓存。做法是推理引擎把提示前缀算出的 KV 中间状态保存下来，后续以相同前缀开头的请求直接复用，命中缓存就跳过这段前缀的 prefill 计算，从而降低 TTFT 并腾出 GPU 算力处理更多请求。文章强调前缀缓存是推理引擎自身的属性，并非托管模型 API 独有，当提示共享较长的系统指令、工具 schema 或 few-shot 片段时，没有前缀缓存的引擎每次请求都要对同样几千个 token 重跑 prefill，重复支付 GPU 时间。文中给出了在 SageMaker 上结合其 SGL 推理引擎的具体用法。限制在于该摘要未披露任何量化指标，例如 TTFT 降幅、缓存命中率或成本变化，实际收益取决于业务提示中可共享前缀的长度和占比，需要读者自行实测。",
        "why": "把前缀缓存从托管 API 专属的认知拉回推理引擎层面，自建推理服务同样适用",
        "company": "AWS",
        "scenario": "LLM 推理服务优化",
        "deployment": "Amazon SageMaker AI 托管推理环境",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "缓存机制",
            "value": "复用提示前缀的 KV 状态，命中后跳过该前缀的 prefill 计算"
          },
          {
            "label": "收益点",
            "value": "降低 TTFT 并释放 GPU 算力承接更多请求"
          },
          {
            "label": "落地平台",
            "value": "Amazon SageMaker AI，结合其 SGL 推理引擎"
          }
        ],
        "tags": [
          "LLM 推理",
          "提示缓存",
          "SageMaker"
        ],
        "id": "2026-12-08-d5879008f1",
        "sourceName": "AWS Machine Learning",
        "sourceUrl": "https://aws.amazon.com/blogs/machine-learning/how-to-use-prompt-caching-for-llms-on-amazon-sagemaker-ai/",
        "publishedAt": "2026-12-07T16:19:03.000Z",
        "related": [],
        "score": 48
      },
      {
        "category": "production",
        "title": "SageMaker HyperPod EKS 把训练部署和监控整合进 Studio",
        "summary": "AWS 为 SageMaker HyperPod 的 EKS 编排模式补齐了一套开发者体验能力，把训练作业提交、模型部署和可观测性直接放进 SageMaker Studio 这一网页版机器学习 IDE。HyperPod 面向生成式 AI 模型开发，覆盖训练、微调和推理，可在数千个 AI 加速器上扩展，同时支持 Amazon EKS 和 Slurm 两种编排方式，并持续监控集群健康状态、自动替换故障节点让负载恢复。这次更新把训练提交、部署和观测三个环节整合进同一个网页界面。限制在于这是厂商功能发布公告，摘要未披露任何性能基准或客户采用数据，训练提交和部署的实际体验仍需使用者自行验证。",
        "why": "HyperPod 用户可在 Studio 内一站式提交训练、部署模型和查看监控",
        "company": "AWS",
        "scenario": "大规模模型训练与部署的平台工程",
        "deployment": "Amazon SageMaker HyperPod 配合 Amazon EKS 编排，通过 SageMaker Studio 使用",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "新增能力",
            "value": "训练作业提交、模型部署和可观测性进入 SageMaker Studio"
          },
          {
            "label": "编排支持",
            "value": "Amazon EKS 与 Slurm 两种方式"
          },
          {
            "label": "扩展规模",
            "value": "面向数千个 AI 加速器，自动替换故障节点"
          }
        ],
        "tags": [
          "MLOps",
          "SageMaker",
          "模型训练"
        ],
        "id": "2026-12-08-82090ae505",
        "sourceName": "AWS Machine Learning",
        "sourceUrl": "https://aws.amazon.com/blogs/machine-learning/introducing-training-model-deployment-and-observability-capabilities-for-sagemaker-hyperpod-eks-in-sagemaker-studio/",
        "publishedAt": "2026-12-07T21:20:42.000Z",
        "related": [],
        "score": 40
      },
      {
        "category": "production",
        "title": "CNX 基于Amazon Bedrock 搭建受治理的企业 AI 助手 Dwight",
        "summary": "美国天然气生产商 CNX Resources 在 AWS 合作伙伴 Pariveda 协助下，基于 Amazon Bedrock 搭建了受治理的企业 AI，首个落地应用是名为 Dwight 的 AI 助手。此前约 800 名员工和顾问要在多 TB 规模的 Snowflake 数据湖和约 76 TB 文档里找信息，文档超过 100 种类型，散落在约 15 个部门的上百个文档管理站点，缺一套受治理的方式把 AI 架上去，最快的找资料方式是问记得的人，人员离职就带走一块知识。2026 年 8 月 CNX 把共享 AI 基础设施投入生产，Dwight 目前有 160 名活跃用户，CNX 估算每位试点用户每年省约 99 小时。限制在于 99 小时是 CNX 自估数字，未经第三方验证，文中也未披露治理机制的具体实现和上线后的检索准确率。",
        "why": "能源企业把 AI 铺在文档湖上的真实用户数和省时估算，规模细节完整",
        "company": "CNX Resources",
        "scenario": "企业知识助手与文档检索",
        "deployment": "Amazon Bedrock，2026 年 8 月进入生产环境",
        "evidence": "客户案例",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "活跃用户",
            "value": "160 名"
          },
          {
            "label": "节省时长",
            "value": "每位试点用户每年约 99 小时，CNX 自估"
          },
          {
            "label": "数据规模",
            "value": "多 TB Snowflake 数据湖加约 76 TB 文档，100 多种类型，分布在约 15 个部门"
          }
        ],
        "tags": [
          "企业 AI",
          "Amazon Bedrock",
          "知识管理",
          "客户案例"
        ],
        "id": "2026-12-08-6782ac7f82",
        "sourceName": "AWS Machine Learning",
        "sourceUrl": "https://aws.amazon.com/blogs/machine-learning/governed-ai-at-scale-how-cnx-built-dwight-on-amazon-bedrock/",
        "publishedAt": "2026-12-07T16:20:15.000Z",
        "related": [],
        "score": 42
      },
      {
        "category": "infra-agent",
        "title": "Armil 用独立验证守住模型自我改进的推理栈",
        "summary": "arXiv 上的这篇系统论文把大模型优化器放进了它自己运行和继承的那套推理基础设施，提出可验证递归自我改进系统 Armil。它改的设计取舍在于采纳门槛，此前让模型优化执行自己的内核和运行时，只用聚合指标决定是否晋升，会让静默的数值错误混进基线版本，基线一旦被污染，后续轮次的修复也会被锁死。Armil 把采纳拆成两道关卡，每次升级先由独立组件 Aritheia 做算子级验证，再由 Armil 的自动控制器批准晋升，只有通过的版本才被继承为下一轮自我改进的起点。数字方面，在服务场景里 DeepSeek V4.1 Flash 运行在八 GPU 的自托管栈上并自主改进这套栈，跨 11 个被晋升的版本持续推进，全程保住 1M token 上下文。取舍是每轮晋升都要额外付出算子验证和控制器的审批开销，换来基线不被污染和改进持续累积，摘要提到吞吐但未给出具体数值，验证开销也没有披露。结论来自论文预印本实验，尚未有第三方复现。",
        "why": "模型改自己的推理栈会引入静默数值错误，独立加验证这个设计值得看",
        "company": "未披露",
        "scenario": "推理服务系统自我优化",
        "deployment": "自托管八 GPU 推理栈，论文实验",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "运行模型",
            "value": "DeepSeek V4.1 Flash"
          },
          {
            "label": "自主改进版本数",
            "value": "11 个被晋升版本"
          },
          {
            "label": "上下文长度",
            "value": "1M token"
          }
        ],
        "tags": [
          "深度",
          "推理系统",
          "自我改进",
          "arXiv"
        ],
        "id": "2026-12-08-e8e859422a",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.11567v1",
        "publishedAt": "2026-12-07T17:48:31.000Z",
        "related": [],
        "score": 46
      },
      {
        "category": "infra-agent",
        "title": "StayPut 算清超级芯片激活卸载的三条物理极限",
        "summary": "这篇系统论文把激活卸载放进 GH200 和 GB200 这类 CPU 与 GPU 超级芯片的训练链路里重新核算。直觉上这类芯片用 NVLink-C2C 以每方向 450 GB/s 的带宽把 GPU 连到最高 480 GB 的 LPDDR5X，把激活换出到主机内存看起来几乎没有代价。作者的取舍是把这笔账算细，用解析的事件驱动模型在四个平台上模拟三个 Transformer、每个微批次 8K 到 128K token 的负载，找出三条极限。数字上，设备到主机的传输引擎必须在前向传播期间把激活写回，长序列下 GH200 即便在四卡节点里每卡摊到 170 GB/s 的拷贝引擎也能及时释放全部激活，GB200 的 GPU 共享链路，只能释放 0.38 到 1.00 的激活，表现接近走 PCIe 的 H100。第三条是模型状态卸载后 CPU 的 Adam 步进卡在上一步最后一个梯度和下一步第一个前向算子之间，半个 Grace 跑 Llama-13B 需要 2.08 s。结论是超级芯片上卸载激活要同时受写回、CPU 步进和回读三条限制，容量规划不能只看互连带宽标称值。数据来自解析模型推算，摘要未给出真实集群实测和回读极限的完整数值。",
        "why": "超级芯片卸载激活的带宽账被算细，三条极限改写容量规划预期",
        "company": "未披露",
        "scenario": "训练中的激活卸载",
        "deployment": "解析模型覆盖四个平台，含 GH200 与 GB200",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "互连带宽",
            "value": "NVLink-C2C 每方向 450 GB/s"
          },
          {
            "label": "主机内存",
            "value": "最高 480 GB LPDDR5X"
          },
          {
            "label": "Adam 步进耗时",
            "value": "半个 Grace 跑 Llama-13B 需 2.08 s"
          }
        ],
        "tags": [
          "深度",
          "训练系统",
          "显存卸载",
          "arXiv"
        ],
        "id": "2026-12-08-a475578871",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.11707v1",
        "publishedAt": "2026-12-07T18:58:57.000Z",
        "related": [],
        "score": 44
      },
      {
        "category": "infra-agent",
        "title": "SamePath 让推理结果跨 GPU 世代与厂商位级一致",
        "summary": "这篇论文把确定性放进了大模型推理服务的整条栈。位级一致指同一模型检查点、同一提示和同一随机种子在多次运行中产出完全相同的 token 和对数概率，这个属性支撑稳定的同策略强化学习、可复现的评测和可验证的服务。取舍上它挑战的现状是确定性在实践中很脆，调度、投机解码和并行策略在运行时层，内核和编译器在软件层，指令集和张量核心在硬件层，任何一处变化都会破坏一致，导致运行时特性、模型家族、GPU 世代或硬件厂商一换就失效。SamePath 的做法是把确定性做成跨运行时和跨硬件的全栈属性，作者称其为首个在 GPU 世代和厂商之间都保持位级一致的推理服务系统。对强化学习训练和推理验证这类场景，跨硬件一致意味着结果可以在不同机器上对齐核对。摘要没有给出性能开销、支持的硬件范围和具体模型规模，这些工程代价需要读原文确认。证据等级为论文预印本实验，结论未经第三方复现。",
        "why": "跨硬件位级一致是强化学习训练和可验证服务的地基，这篇给出全栈路径",
        "company": "未披露",
        "scenario": "大模型推理服务",
        "deployment": "论文实验，跨 GPU 世代与厂商",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "一致级别",
            "value": "token 和对数概率位级一致"
          },
          {
            "label": "覆盖层",
            "value": "调度、投机解码、并行、内核、编译器、指令集与张量核心"
          }
        ],
        "tags": [
          "深度",
          "推理系统",
          "确定性",
          "arXiv"
        ],
        "id": "2026-12-08-1eba4d4817",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.11575v1",
        "publishedAt": "2026-12-07T17:53:07.000Z",
        "related": [],
        "score": 44
      },
      {
        "category": "microarchitecture",
        "title": "跨层解析模型把大模型推理的每 token 成本拆到架构系统与硬件三层",
        "summary": "这项研究改变了推理基础设施成本核算的设计取舍，把过去分散在不同层的架构、系统和硬件参数统一到一套步长时间、吞吐量和成本方程中，从摊销资本支出、运营支出和利用率直接推出每 token 成本，可以评估 GPU、光学互连和 CXL 内存等不同基础设施下的 token 定价底线。实验条件是基于 DeepSeek 公开数据构建模型。结果显示，模型复现 DeepSeek-V3/R1 生产部署的每 GPU 吞吐量和每 token 成本，误差约 7%；与另外十篇论文的十四项结果对比，模型较接近地复现了 KV 量化、MLA 等结果。限制在于候选摘要截断，未披露光学和 CXL 链路的具体数值结果，也未披露模型实现是否开源，且复现精度建立在 DeepSeek 公开数据这一单一基准上。",
        "why": "每 token 成本模型对上 DeepSeek 生产数据，误差约 7%，算账有依据",
        "company": "未披露",
        "scenario": "大模型推理基础设施成本核算与硬件选型",
        "deployment": "分析模型，用于对比 GPU、光学互连和 CXL 内存基础设施的 token 成本",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "验证基准",
            "value": "DeepSeek-V3/R1 生产部署"
          },
          {
            "label": "复现误差",
            "value": "约 7%"
          },
          {
            "label": "对比范围",
            "value": "十篇论文的十四项结果"
          }
        ],
        "tags": [
          "LLM推理",
          "成本模型",
          "CXL"
        ],
        "id": "2026-12-08-3f708a7f27",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.10291v1",
        "publishedAt": "2026-12-07T04:01:27.000Z",
        "related": [],
        "score": 46
      },
      {
        "category": "microarchitecture",
        "title": "Accordion 页表架构利用小段连续物理内存提升地址翻译局部性",
        "summary": "这项研究改变了虚拟内存优化的设计取舍。已有方案普遍依赖物理连续性，靠大页或哈希页表等连续页表结构降低翻译开销，但大块连续内存区域在生产服务器上稀缺，这些颠覆性方案也因此在真实处理器中难以落地。论文提出 Accordion 页表架构，把优化对象对准几十 KB 量级的小段连续内存，这类小段连续性在生产服务器中可靠地大量存在，以此增强基数页表的地址翻译局部性，覆盖数据中心内存容量增长和内存密集型负载带来的翻译成本压力。限制是候选摘要截断，未披露具体实验平台、页表遍历延迟、TLB 命中率等量化结果，也未披露该设计进入真实处理器的路径和代价。",
        "why": "页表优化换到生产服务器真实存在的小段连续内存，落地性变强",
        "company": "未披露",
        "scenario": "数据中心虚拟内存地址翻译",
        "deployment": "虚拟内存子系统的页表结构，横跨操作系统与硬件",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "利用对象",
            "value": "几十 KB 量级的小段物理连续内存"
          },
          {
            "label": "设计动机",
            "value": "生产服务器中大块连续内存区域稀缺"
          },
          {
            "label": "方案名称",
            "value": "Accordion 页表架构"
          }
        ],
        "tags": [
          "虚拟内存",
          "页表",
          "TLB"
        ],
        "id": "2026-12-08-ee7777fd55",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.10432v1",
        "publishedAt": "2026-12-07T06:37:45.000Z",
        "related": [],
        "score": 36
      },
      {
        "category": "microarchitecture",
        "title": "列配对公共子表达式量化让常量矩阵乘的压缩比可以调节",
        "summary": "这项研究改变了训练后量化的设计取舍。常规做法是先选定目标数据类型，再把参数量化到该类型的取值范围，压缩比由所选类型决定，选定后无法调节。论文针对模型的矩阵乘层提出基于公共子表达式消除的码本式量化方法，通过量化常量矩阵来增加公共子表达式的数量，从而提高压缩比，码本式设计让压缩比可以通过两个参数调节，量化形式的数据类型选择也保持灵活，可以覆盖非常规和常规类型。限制是候选摘要截断，未披露目标模型、压缩比数值、精度损失和延迟改善等实验结果，也未披露面向的硬件平台。",
        "why": "量化压缩比从固定变为可调，常量矩阵乘硬件实现有新取舍",
        "company": "未披露",
        "scenario": "AI 推理模型压缩与矩阵乘加速",
        "deployment": "面向推理模型矩阵乘层的量化方法",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "作用范围",
            "value": "模型矩阵乘层的常量矩阵"
          },
          {
            "label": "压缩比调节",
            "value": "通过两个参数调节"
          },
          {
            "label": "方法基础",
            "value": "公共子表达式消除"
          }
        ],
        "tags": [
          "训练后量化",
          "矩阵乘",
          "模型压缩"
        ],
        "id": "2026-12-08-0971db0dbe",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.10603v1",
        "publishedAt": "2026-12-07T08:32:53.000Z",
        "related": [],
        "score": 34
      }
    ],
    "stats": {
      "candidates": 12,
      "selected": 12,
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
  },
  {
    "date": "2026-12-07",
    "generatedAt": "2026-12-07T03:01:50+08:00",
    "windowStart": "2026-11-30T03:01:50+08:00",
    "windowEnd": "2026-12-07T03:01:50+08:00",
    "status": "ok",
    "mode": "model",
    "brief": {
      "intro": "今天看 4 条，覆盖硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。",
      "itemIds": [
        "2026-12-07-c6dbf20809",
        "2026-12-07-a9182ac713",
        "2026-12-07-6b6c19c063",
        "2026-12-07-2ab979b245"
      ]
    },
    "items": [
      {
        "category": "hardtech",
        "title": "TÜV莱茵认证NVIDIA IGX Thor芯片 机器人安全平台进入工厂和农田",
        "summary": "NVIDIA把AI能力放进工业机器人的开发与部署链路。公司推出Halos安全平台，包含IGX Thor工业级边缘AI平台、安全软件和系统检查，并支持第三方认证流程。IGX Thor片上系统已通过TÜV Rheinland的IEC 61508符合性认证，为机器人公司和开发者提供经过验证的构建基础。材料称其应用方向是帮助机器人承担工厂和农业中的重体力与危险作业。限制在于这是厂商发布，未披露具体部署数量、客户名单和量产规模，也未给出安全性能的量化数据，认证范围限于片上系统的功能安全符合性。",
        "why": "工业级边缘AI平台通过功能安全认证，机器人落地多了可核验的基础。",
        "company": "NVIDIA",
        "scenario": "机器人开发与部署安全",
        "deployment": "IGX Thor工业级边缘AI平台用于机器人构建、验证和部署",
        "evidence": "厂商发布",
        "proof": "第三方验证",
        "keyFacts": [
          {
            "label": "认证",
            "value": "IGX Thor片上系统通过TÜV Rheinland的IEC 61508符合性认证"
          },
          {
            "label": "平台组成",
            "value": "Halos包含IGX Thor平台、安全软件和系统检查，支持第三方认证"
          },
          {
            "label": "应用方向",
            "value": "工厂与农业中的重体力和危险作业"
          }
        ],
        "tags": [
          "机器人",
          "边缘AI",
          "功能安全",
          "IEC 61508"
        ],
        "id": "2026-12-07-c6dbf20809",
        "sourceName": "NVIDIA Blog",
        "sourceUrl": "https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/",
        "publishedAt": "2026-12-01T10:00:08.000Z",
        "related": [],
        "score": 55
      },
      {
        "category": "hardtech",
        "title": "NVIDIA开源Aerial Sense 用5G信号实现无雷达硬件的物体感知",
        "summary": "NVIDIA把AI感知能力放进5G无线网络链路。新开源项目Aerial Sense从5G信号中提取信息，用于检测、跟踪和定位物体，无需专用雷达硬件，未来扩展到6G。项目包含软件、开发者工具、数据集和示例应用，帮助开发者构建和评估感知服务。其中Neural MTI等AI技术用于辅助移动目标的检测与跟踪，NVIDIA估算检测精度最高比结合感知与通信的非加速方法提升1.4倍。限制在于1.4倍是厂商估算，材料未披露实测环境和第三方验证结果，6G支持仍属于未来计划，网络同时维持通信能力的方法待进一步说明。",
        "why": "5G信号变感知通道，无雷达方案给出具体精度估算。",
        "company": "NVIDIA",
        "scenario": "基于蜂窝信号的物体检测跟踪与定位",
        "deployment": "开源软件组合，含开发者工具、数据集和示例应用",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "精度估算",
            "value": "NVIDIA估算Neural MTI检测精度最高达非加速方法的1.4倍"
          },
          {
            "label": "技术路线",
            "value": "复用5G信号感知，无需专用雷达硬件，未来扩展6G"
          },
          {
            "label": "开源内容",
            "value": "包含软件、开发者工具、数据集和示例应用"
          }
        ],
        "tags": [
          "5G感知",
          "无线网络",
          "开源",
          "物理AI"
        ],
        "id": "2026-12-07-b72aa3e117",
        "sourceName": "NVIDIA Blog",
        "sourceUrl": "https://blogs.nvidia.com/blog/wireless-networks-physical-ai/",
        "publishedAt": "2026-12-01T10:00:52.000Z",
        "related": [],
        "score": 49
      },
      {
        "category": "production",
        "title": "Meta 用长记忆检索扩展广告推荐的历史上下文",
        "summary": "Meta 把大语言模型中的检索增强生成方法搬进了 Facebook 和 Reels 的信息流广告推荐链路，方案名为 Meta Long Memory Search Modeling。它把用户的长期互动历史当作一组可索引的文档，在广告推荐时只取一小段相关上下文，让推荐在近期行为之外还能参考长期偏好。Meta 披露该方案已在生产环境带来 Facebook Feed 和 Reels 上 1% 的点击率提升和 1.2% 的转化率提升，计算效率比线性扩展历史上下文的方式高 5 到 10 倍。限制在于这些数字来自 Meta 自家工程博客，未经过第三方验证，覆盖的广告位范围、历史索引的具体存储规模和离线对比细节在摘要中没有披露。",
        "why": "广告推荐把 LLM 检索思路用进产线并给出实测提升",
        "company": "Meta",
        "scenario": "Facebook Feed 和 Reels 的广告推荐",
        "deployment": "Meta 内部广告推荐生产系统",
        "evidence": "生产系统",
        "proof": "一手披露",
        "keyFacts": [
          {
            "label": "点击率提升",
            "value": "Facebook Feed 和 Reels 上提升 1%"
          },
          {
            "label": "转化率提升",
            "value": "提升 1.2%"
          },
          {
            "label": "计算效率",
            "value": "比线性历史扩展高 5 到 10 倍"
          }
        ],
        "tags": [
          "广告推荐",
          "推荐系统",
          "RAG"
        ],
        "id": "2026-12-07-a9182ac713",
        "sourceName": "Meta Engineering",
        "sourceUrl": "https://engineering.fb.com/2026/12/04/ml-applications/meta-long-memory-search/",
        "publishedAt": "2026-12-04T18:56:54.000Z",
        "related": [],
        "score": 39
      },
      {
        "category": "production",
        "title": "KubeCon 2026 显示推理流量八个月增长四倍",
        "summary": "PyTorch 基金会在盐湖城举办的 KubeCon 加 CloudNativeCon 北美 2026 大会上，展示了旗下项目在 Kubernetes 云原生栈上的生产使用情况。PyTorch 和 DeepSpeed 参与 Kubeflow 毕业，Ray 通过 KubeRay 走向 CNCF，vLLM 与 llm-d 一起支撑 Kubernetes 上的生产推理和多智能体负载。大会开场给出行业数据，过去八个月全行业推理流量增长到原来的 4 倍，智能体现在占全部推理流量的 70% 以上。CNCF 执行总监 Jonathan Bryce 称推理已经是云原生生产负载。限制在于这些数字是大会转述的行业口径，缺乏单一企业层面的部署规模和负载细节，项目在 CNCF 的具体进展阶段需查各项目自己的发布说明。",
        "why": "给出行业推理流量和智能体占比的最新口径",
        "company": "CNCF 与 PyTorch 基金会",
        "scenario": "Kubernetes 上的生产推理和多智能体负载",
        "deployment": "Kubernetes 云原生基础设施",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "推理流量增速",
            "value": "过去八个月增长到原来的 4 倍"
          },
          {
            "label": "智能体占比",
            "value": "占全部推理流量 70% 以上"
          },
          {
            "label": "项目进展",
            "value": "PyTorch 和 DeepSpeed 参与 Kubeflow 毕业，Ray 经 KubeRay 进入 CNCF"
          }
        ],
        "tags": [
          "Kubernetes",
          "推理服务",
          "多智能体"
        ],
        "id": "2026-12-07-558e17594e",
        "sourceName": "PyTorch",
        "sourceUrl": "https://pytorch.org/blog/pytorch-foundation-projects-featured-in-the-cloud-native-ai-stack-at-kubecon-cloudnativecon-north-america-2026/",
        "publishedAt": "2026-12-03T17:00:20.000Z",
        "related": [],
        "score": 41
      },
      {
        "category": "production",
        "title": "PyTorch 基金会季度进展覆盖训练到推理的多项目升级",
        "summary": "PyTorch 基金会发布季度进展报告，把基金会定位成支撑开源智能基础设施的多项目之家，项目覆盖训练、优化、服务化和在任意芯片与云上运行模型，成员包括 PyTorch、vLLM、DeepSpeed、Ray、Helion 和 Safetensors。基金会称第三季度在这些项目上完成了面向真实生产环境的基础升级，让团队训练、优化和服务化模型的流程更顺畅，目标是用共享基础设施支撑开发者、研究人员和系统架构者的协作。限制在于摘要没有给出具体的性能数字、版本号或上线规模，各项升级的实际效果需要看各项目自己的发布说明才能核验。",
        "why": "多个产线常用开源项目同季度集中升级",
        "company": "PyTorch 基金会",
        "scenario": "覆盖训练优化和服务化的开源模型基础设施",
        "deployment": "开源软件项目，供团队在生产环境自行部署",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "覆盖项目",
            "value": "PyTorch、vLLM、DeepSpeed、Ray、Helion、Safetensors"
          },
          {
            "label": "季度进展",
            "value": "第三季度完成面向生产环境的基础升级"
          }
        ],
        "tags": [
          "开源基础设施",
          "PyTorch",
          "vLLM"
        ],
        "id": "2026-12-07-250ebff388",
        "sourceName": "PyTorch",
        "sourceUrl": "https://pytorch.org/blog/building-the-open-intelligence-layer-quarterly-progress-across-pytorch-foundation-projects/",
        "publishedAt": "2026-12-04T16:45:45.000Z",
        "related": [],
        "score": 45
      },
      {
        "category": "infra-agent",
        "title": "扩散模型改用自身距离函数做奖励微调以提升创造力",
        "summary": "研究团队把扩散生成模型放进了自监督的创造力微调链路。设计上的取舍是放弃外部奖励函数，改用由模型自身导出的距离函数，奖励生成结果在感知上远离原始输出分布，同时用 KL 惩罚把微调后的分布约束在预训练分布附近，避免输出崩坏。实验条件是图像扩散模型微调，全程不使用外部监督或奖励函数，结果是模型能生成超出初始输出分布的图像样本，并保留了预训练模型的图像质量。候选材料在质量保持的结论处被截断，创造力提升的量化指标、所用模型规格和数据规模未披露，结果以论文实验为准，尚无第三方复现。",
        "why": "给扩散模型创造力微调提供了一条不用外部奖励函数的路线",
        "company": "未披露",
        "scenario": "图像扩散生成与模型微调",
        "deployment": "未披露",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "微调机制",
            "value": "用模型自身导出的距离函数奖励偏离原始输出，配合 KL 惩罚约束分布"
          },
          {
            "label": "监督来源",
            "value": "未使用外部监督或奖励函数"
          },
          {
            "label": "质量表现",
            "value": "保留预训练模型的图像质量"
          }
        ],
        "tags": [
          "扩散模型",
          "创造力",
          "微调",
          "论文预印本"
        ],
        "id": "2026-12-07-6b6c19c063",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.06302v1",
        "publishedAt": "2026-12-03T18:58:47.000Z",
        "related": [],
        "score": 31
      },
      {
        "category": "infra-agent",
        "title": "Pegasus 用隔离服务基准推算服务组合性能边界",
        "summary": "Pegasus 把概率性能保障放进了按需服务组合的部署链路。设计取舍是放弃让服务商把整个应用铺到各种配置下做大量基准测试，改为只用各服务的隔离基准数据，对每个服务的执行时间拟合高斯过程，按缺失证据提取保守的排队上界，再与到达过程以闭式解组合，得到服务组合的端到端性能边界，用于约束尾延迟低于阈值概率这类指标。实验条件针对智能体环境下按需生成、组合和配置服务的场景，该场景的组合空间大到经验基准测试无法覆盖。候选材料在闭式解组合处被截断，具体实验基准、误差范围和对比方法未披露，结果以论文实验为准。",
        "why": "智能体按需生成服务让经验基准失效，性能保障换了一条路",
        "company": "未披露",
        "scenario": "智能体环境下按需服务组合与性能保障",
        "deployment": "未披露",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "方法",
            "value": "高斯过程拟合服务执行时间，加保守排队上界，再闭式解组合"
          },
          {
            "label": "输入数据",
            "value": "仅使用各服务的隔离基准数据"
          },
          {
            "label": "目标指标",
            "value": "尾延迟低于阈值的概率等端到端性能边界"
          }
        ],
        "tags": [
          "性能保障",
          "服务组合",
          "高斯过程",
          "论文预印本"
        ],
        "id": "2026-12-07-657f95156d",
        "sourceName": "arXiv cs.DC / cs.LG",
        "sourceUrl": "https://arxiv.org/abs/2612.06197v1",
        "publishedAt": "2026-12-03T18:16:02.000Z",
        "related": [],
        "score": 29
      },
      {
        "category": "infra-agent",
        "title": "FrontierCS 2 要求智能体写回论文代码并全面跑赢原作者",
        "summary": "加州大学伯克利分校 BAIR 把智能体评测放进了复现并超越已发表论文的链路。FrontierCS 2 包含 48 个开放式研发任务，覆盖机器学习系统、高性能计算、数据库、密码学、安全和机器人等 13 个计算机科学领域。每个任务从一篇已发表论文构建，做法是删除论文关键贡献对应的仓库代码，让智能体在五小时内写回，期间评委在开发负载上对补丁打分，最后单次提交到隐藏测试集，要求在每项指标和每个保留负载上都超过作者自己的代码。主办方共评测 20 个模型，文中提到 Claude Opus 5.5 的表现但候选材料在此处截断。完整榜单、通过率和各模型成绩未披露，结果由主办方一手披露。",
        "why": "评测标准要求智能体代码全面超过论文作者，比常规基准更严",
        "company": "加州大学伯克利分校 BAIR",
        "scenario": "智能体编程与研发能力评测",
        "deployment": "公开 48 个任务配合隐藏测试集评测",
        "evidence": "厂商发布",
        "proof": "一手披露",
        "keyFacts": [
          {
            "label": "任务规模",
            "value": "48 个开放式研发任务，覆盖 13 个领域"
          },
          {
            "label": "评测方式",
            "value": "每任务限时五小时，开发负载打分加隐藏测试集单次提交"
          },
          {
            "label": "被评模型",
            "value": "共评测 20 个模型"
          }
        ],
        "tags": [
          "智能体评测",
          "基准",
          "代码生成",
          "MLSys"
        ],
        "id": "2026-12-07-27398d4a9f",
        "sourceName": "BAIR Blog",
        "sourceUrl": "https://bair.berkeley.edu/blog/2026/12/03/fcs2/",
        "publishedAt": "2026-12-03T09:00:00.000Z",
        "related": [],
        "score": 28
      },
      {
        "category": "microarchitecture",
        "title": "UCIe 4.0扩展chiplet互连规范 新增安全管理和内存专用协议",
        "summary": "Semiconductor Engineering分析了UCIe 4.0对chiplet互连规范的更新，改变的是chiplet系统设计中对互连和管理方案的选择空间。该标准自2022年起为从单体裸片转向分片封装的互连提供统一基础，让系统架构师能在单一系统级封装内组合可互操作的专用功能。4.0版本为高性能计算和AI应用的专用组件引入更多构建模块，覆盖组件的初始化、管理、安全和恢复以及应用数据的高效搬运，并加入安全管理和面向内存chiplet的专用协议。限制在于材料未给出具体芯片、性能数字、时延或带宽数据，也未列出已采用该标准的厂商案例。",
        "why": "chiplet互连标准更新，影响AI芯片封装设计取舍。",
        "company": "未披露",
        "scenario": "chiplet互连标准与封装设计",
        "deployment": "UCIe 4.0标准用于chiplet间互连的初始化、管理、安全与恢复",
        "evidence": "独立分析",
        "proof": "未披露",
        "keyFacts": [
          {
            "label": "版本",
            "value": "UCIe 4.0面向高性能计算和AI应用引入更多构建模块"
          },
          {
            "label": "新增能力",
            "value": "安全管理和面向内存chiplet的专用协议"
          },
          {
            "label": "时间线",
            "value": "UCIe标准自2022年起提供chiplet互连统一基础"
          }
        ],
        "tags": [
          "UCIe",
          "chiplet",
          "互连标准",
          "先进封装"
        ],
        "id": "2026-12-07-2ab979b245",
        "sourceName": "Semiconductor Engineering",
        "sourceUrl": "https://semiengineering.com/building-a-stronger-foundation-for-chiplet-innovation-with-ucie-4-0/",
        "publishedAt": "2026-12-03T08:04:06.000Z",
        "related": [],
        "score": 48
      },
      {
        "category": "microarchitecture",
        "title": "微软 Azure Cobalt 200 采用 Neoverse CSS V3 提升 agentic AI 吞吐",
        "summary": "Arm 在 2026 年 11 月的生态创新月报中把微软 Azure Cobalt 200 放进了云上 agentic AI 服务链路。Cobalt 200 基于 Arm Neoverse Compute Subsystems V3 构建。Signal65 的测试显示其单实例 agentic AI 函数调用吞吐接近上一代 Cobalt 100 的两倍，微软自测的芯片设计仿真吞吐提升超过五倍。月报还把该月 Arm 生态在云计算、卫星通信、端侧 AI、移动游戏图形和肯尼亚野生动物保护等方向的进展做了选编。限制在于这些数据出自厂商博客引用的测试，具体实例配置、测试负载和对比条件未在候选材料中给出，Arm 月报本身也属于厂商视角的月度选编。",
        "why": "云上 agentic AI 性能出现了面向 Arm 自研云 CPU 的新基准数据",
        "company": "微软",
        "scenario": "云计算与 agentic AI 服务",
        "deployment": "Azure 云上的 Cobalt 200 实例",
        "evidence": "厂商发布",
        "proof": "厂商自述",
        "keyFacts": [
          {
            "label": "构建基础",
            "value": "基于 Arm Neoverse Compute Subsystems V3"
          },
          {
            "label": "agentic AI 吞吐",
            "value": "Signal65 测试单实例函数调用吞吐接近 Cobalt 100 的两倍"
          },
          {
            "label": "芯片设计仿真",
            "value": "微软自测吞吐提升超过五倍"
          }
        ],
        "tags": [
          "Arm",
          "Neoverse",
          "云计算",
          "agentic AI"
        ],
        "id": "2026-12-07-e4b694918e",
        "sourceName": "Arm Blueprint",
        "sourceUrl": "https://newsroom.arm.com/blog/top-arm-based-innovations-in-november-2026",
        "publishedAt": "2026-12-01T16:00:00.000Z",
        "related": [],
        "score": 45
      },
      {
        "category": "microarchitecture",
        "title": "高带宽闪存 HBF 在大模型推理服务中的成本收益获得跨层分析",
        "summary": "arXiv cs.AR 上一项研究把高带宽闪存 HBF 放进了大模型推理服务的存储链路。随着模型规模和上下文长度增长，HBF 在提供与 HBM 相当带宽的同时每比特成本更低，但存储成本优势能在多大程度上转化为推理成本节省此前并不清楚。该工作指出已有研究要么采用粗粒度的 HBF 抽象，要么依赖耗事件驱动的建模，且只覆盖孤立的架构或场景，这损害了公平比较，让多层设计空间未被充分探索。它提出对 HBF 在推理服务中的影响做跨层分析，以支撑准确的成本分析。候选摘要未给出具体实验条件和量化结果，结论需以论文全文为准。",
        "why": "HBM 之外另一种存储层次的经济性判断有了系统方法",
        "company": "未披露",
        "scenario": "大模型推理服务的存储层次与成本分析",
        "deployment": "未披露",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "定位",
            "value": "HBF 相对 HBM 提供相近带宽且每比特成本更低"
          },
          {
            "label": "方法",
            "value": "对 HBF 影响 LLM 推理服务做跨层分析"
          },
          {
            "label": "已有研究局限",
            "value": "采用粗粒度抽象或耗时的事件驱动模型，覆盖孤立场景"
          }
        ],
        "tags": [
          "HBF",
          "HBM",
          "LLM 推理",
          "成本分析"
        ],
        "id": "2026-12-07-28416f76bb",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.03685v1",
        "publishedAt": "2026-12-02T11:55:07.000Z",
        "related": [],
        "score": 42
      },
      {
        "category": "microarchitecture",
        "title": "MiniMesh 在七台 Apple M4 Mac mini 上拆解分布式推理三堵墙",
        "summary": "一篇 cs.AR 预印本把名为 MiniMesh 的方案放进了消费级 Apple Silicon 集群上的分布式大模型推理链路。实验集群为 7 台 16 GiB 的 Apple M4 Mac mini，承载 8 位 27B 稠密模型 27.48 GiB 与 4 位 MoE 模型 35B-A3B 19.03 GiB。研究指出数据中心并行方案在这类集群上撞上三堵墙。互连方面，macOS L3 转发使 11.01 Gbps 单跳链路坍缩 25.9 到 59.1 倍至 424 到 186 Mbps，慢于千兆以太网的 915 Mbps。调频方面，M4 GPU 两段式 DVFS 在流水线空闲 7 毫秒时频率从 1577 兆赫兹跌到 799 兆赫兹，空闲 850 毫秒退化达 5.39 倍，朴素张量并行因此退到流水线并行的 2.03 tok/s 之下。路由方面，MoE prefill 的 Top-16 专家仅覆盖每提示解码派发的 28.6%±4.5%，合并口径为 12.5%。候选摘要未给出 MiniMesh 自身的端到端最终指标。",
        "why": "消费级 Mac mini 集群跑大模型推理的瓶颈被拆到了具体数字",
        "company": "未披露",
        "scenario": "消费级 Apple Silicon 集群上的分布式 LLM 推理",
        "deployment": "7 台 16 GiB Apple M4 Mac mini 组成的本地集群",
        "evidence": "论文预印本",
        "proof": "论文实验",
        "keyFacts": [
          {
            "label": "集群规模",
            "value": "7 台 16 GiB Apple M4 Mac mini"
          },
          {
            "label": "互连坍缩",
            "value": "11.01 Gbps 单跳链路经 macOS L3 转发降至 424 到 186 Mbps"
          },
          {
            "label": "MoE 路由偏移",
            "value": "prefill Top-16 专家仅覆盖 28.6%±4.5% 的解码派发"
          }
        ],
        "tags": [
          "Apple Silicon",
          "互连",
          "DVFS",
          "MoE"
        ],
        "id": "2026-12-07-15bce337ea",
        "sourceName": "arXiv cs.AR",
        "sourceUrl": "https://arxiv.org/abs/2612.03838v2",
        "publishedAt": "2026-12-02T13:42:19.000Z",
        "related": [],
        "score": 40
      }
    ],
    "stats": {
      "candidates": 12,
      "selected": 12,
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

export const AI_DAILY_BY_ITEM: Record<string, AiDailyEdition> = Object.fromEntries(
  AI_DAILY_EDITIONS.flatMap((edition) =>
    edition.items.map((item) => [item.id, edition])
  )
);
