---
title: "课程总纲：AI Infra：从算账到 vLLM 调优"
description: "《AI Infra：从算账到 vLLM 调优》13 章的路线图、前置要求与配套阅读索引。"
date: "2026-12-01"
order: 0
tags: ["课程总纲", "AI Infra"]
est_time: "10 分钟"
generated: "course-index"
---

# AI Infra：从算账到 vLLM 调优

这门课从一次生成、一步训练、一条请求的容量与时间下界出发，先建立算账方法，再沿芯片、算子、超节点、网络、推理、训练、调度、端边云逐层推导设计，最后在 vLLM 上把账算回参数。前 3 章是底座，4-7 章讲资源，8-12 章讲系统，13 章是实战。

## 课程信息

- 难度：进阶
- 章节数：13 章
- 前置要求：会写 Python，能读懂并修改 30 行左右的脚本；了解矩阵乘法、浮点数与单位换算；用过 Linux 命令行；调用过至少一种大模型 API
- 学完能拿到：能根据模型配置和加速卡规格，算出权重、KV Cache 与训练状态的显存占用，判断单卡或多卡能否放下；能算出一步训练、一次 prefill、一次 decode 的时间下界，指出瓶颈在算力、带宽还是依赖等待；能在 vLLM 上部署 Qwen3-8B，用压测数据解释并调整 max-model-len、gpu-memory-utilization、max-num-seqs 等参数
- 课程首页（含学习进度）：[/projects/ai-infra](/projects/ai-infra)
- 全站阅读路线图：[/start](/start)

## 章节路线

| # | 章节 | 要点 | 预计 |
| --- | --- | --- | --- |
| 01 | [一次生成要花多少](/projects/ai-infra/01-one-generation-cost) | 从容量、算力、带宽和延迟四个量出发，算清 70B 模型生成一个 token 的时间下界，再用 Qwen3-8B 的实测校验模型。 | 70 分钟 |
| 02 | [模型架构如何变成资源账本](/projects/ai-infra/02-model-architecture-resource-ledger) | 把 Transformer 拆成矩阵、注意力和状态，算清权重、KV Cache、专家各占多少，并用五个模型对照容量与计算量。 | 80 分钟 |
| 03 | [请求、排队与训练负载](/projects/ai-infra/03-request-load-queue) | 平均 QPS 只能估容量，到达顺序、等待位置和完成标准才决定资源。用队列、状态占用面积和成功任务成本算清一条请求的真实代价。 | 70 分钟 |
| 04 | [加速器架构](/projects/ai-infra/04-accelerator-architecture) | 从算术强度和 Roofline 出发，拆开加速器的计算单元、存储层次和数据搬移，判断一个算子是算力受限还是带宽受限。 | 80 分钟 |
| 05 | [算子与运行时](/projects/ai-infra/05-operator-runtime) | 同一个矩阵乘，分块、融合、编译和运行时不同，读写量可能差几倍。用分块账本、占用率和在线 Softmax 算清算子内部的搬运。 | 80 分钟 |
| 06 | [超节点](/projects/ai-infra/06-supernode) | 模型放不进一张卡时，沿哪个维度切、切完交换什么、交换要多久。用容量、TP 时间模型和集合通信算清超节点的规模。 | 90 分钟 |
| 07 | [数据中心网络](/projects/ai-infra/07-datacenter-network) | 跨服务器通信的耗时由链路、字节分布和启动轮次决定。用割集、三种归约和在途请求算清一次梯度同步的代价。 | 80 分钟 |
| 08 | [推理优化](/projects/ai-infra/08-inference-optimization) | 同样的卡，怎么塞下更多请求。用 batch 摊薄权重、用分页和前缀缓存省 KV、用连续批处理和推测解码减少轮数。 | 90 分钟 |
| 09 | [分布式推理](/projects/ai-infra/09-distributed-inference) | 计算和状态放在哪里。用 PD 分离、AF 分离、专家并行和 KV 路由，算清一次交接的收益与代价，以及扩缩容和故障恢复。 | 80 分钟 |
| 10 | [训练系统](/projects/ai-infra/10-training-system) | 训练能否按期完成，由显存、每步关键路径和长期恢复三个约束决定。用 ZeRO、重计算、流水和 checkpoint 算清 100B token 的 30 天预算。 | 90 分钟 |
| 11 | [资源调度与运行环境](/projects/ai-infra/11-resource-scheduling) | 一个任务流能否按期交付，取决于哪种资源先越过容量线。用占用面积、环境生命周期和重试树算清代码修复平台的资源账。 | 70 分钟 |
| 12 | [端边云协同](/projects/ai-infra/12-edge-cloud) | 模型放本地还是云端，要把计算、传输、传播、排队和恢复放进同一条时间线。用图片、音频和截图 Agent 算清三档部署的取舍。 | 70 分钟 |
| 13 | [vLLM 部署与调优](/projects/ai-infra/13-vllm-tuning) | 把前十二章的账算回 vLLM 0.34.0 的参数。跑通基线、读启动日志、做单变量压测，交一份六表调优报告。 | 120 分钟 |

## 配套阅读

知识空间里对应的技术长文，讲这一层为什么要这么设计。

- [AI Infra 全栈架构（2026）深度解析](/knowledge/ai/ai-infra-fullstack-architecture-2026)
- [DSpark 深度解析：DeepSeek 半自回归投机解码框架](/knowledge/ai/dspark-speculative-decoding-deep-dive)
- [Kimi K3 架构深度解析：KDA、AttnRes 与 Stable LatentMoE 的三维创新](/knowledge/ai/kimi-k3-architecture-deep-dive)
- [嵌入式 AI 部署的工程账：内存带宽、硬件亲和与低比特精度](/knowledge/ai/edge-ai-deployment-challenges)
- [XPU 精细化调度与抢占，时间片、三级模型与微秒级拆核](/knowledge/os/xpu-preemptive-scheduling)
- [AI 时代异构操作系统的新接口，四篇 2026 年 arXiv 论文拆解](/knowledge/os/ai-era-heterogeneous-os-new-interfaces-2026)

## 怎么读

建议按序读，第 1-3 章不要跳，后面的公式都从这里来。每章先自己做一遍算例，再看解答；有 GPU 的读者从第 13 章反向选读，没有 GPU 也能用标准库脚本复算全部数字。

## 来源与许可

本课程基于《深入理解 AI Infra：量化分析与系统设计》（李博杰著，v1.0，2026-11-27，Apache-2.0，https://github.com/bojieli/ai-infra-book）改写。书中的数字、算例与图表版权归原作者，引用处标章节与页码；本站重绘的图、新增文字和脚本按站点许可发布。

## 更新记录

- 2026-12-01 按《深入理解 AI Infra》重构为 13 章，新增算例、Mermaid 图和 vLLM 0.34 实战

> 本页由 `scripts/generate-course-indexes.mjs` 从 `courses.ts` 与章节 frontmatter 生成，章节标题与链接随内容自动更新。
