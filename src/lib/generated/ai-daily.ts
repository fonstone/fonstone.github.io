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
