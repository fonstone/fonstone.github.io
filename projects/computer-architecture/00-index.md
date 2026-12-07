---
title: "课程总纲：计算机体系结构：从程序到芯片"
description: "《计算机体系结构：从程序到芯片》32 章正文加 1 章原书地图的路线图、前置要求与配套阅读，其中第 16 到 29 章是 CPU 微架构深入系列。"
date: "2026-12-07"
order: 0
tags: ["课程总纲", "计算机体系结构", "CPU 微架构", "性能", "RISC-V", "GPU"]
est_time: "10 分钟"
---

# 计算机体系结构：从程序到芯片

这门课从一行 C 代码出发，先建立性能、指令集、流水线和缓存的坐标系，再进入并行与系统，最后用四个专题深入 RISC-V、CPU 微架构、缓存与多核、GPU 微架构。每一章先给一个具体的慢，再解释机制，用 Mermaid 画出结构和时序，最后用一个能跑的实验验证。

第 16 到 29 章是完整的 **CPU 微架构深入系列**，按一条主类比贯穿到底，把 CPU 想成一家餐厅。前端是备菜切配，后端是炒菜出餐，存储是食材仓库。这 14 章从三层供给链的全景出发，依次拆开流水线冒险、分支预测、取指译码与融合、重命名、调度发射、前递网络、乱序访存、ROB、SIMD、存储层次、多核一致性、自顶向下优化，最后收成一张因果表。其中 9 个关键机制配了可操作的交互图，点选场景、逐拍播放、拖动参数就能看到机制如何运转。第 32 章把四条实验线合成一份 CPU/GPU 性能报告，第 33 章给原书阅读地图。

## 课程信息

- 难度：入门到进阶（第 16 到 29 章的 CPU 微架构系列为深入级）
- 章节数：32 章正文加 1 章原书地图，其中 14 章是 CPU 微架构深入系列
- 前置要求：会写 C 或 Python 任一语言，能读懂循环、数组和函数；了解二进制、字节和基本逻辑运算；用过 Linux 或 WSL2 命令行。CPU 微架构系列建议先读完第 4 到 6 章
- 学完能拿到：能用 CPU 时间公式和 Amdahl 定律判断程序瓶颈；能画出一条指令在五级流水线中的时序，解释冒险与转发；能写出缓存模拟器，用 AMAT 解释程序快慢；能写一个 RV32I 子集模拟器，读懂陷阱和页表；能沿指令流动方向解释前端、重命名、调度、ROB、访存和缓存如何共同决定 IPC，并用 9 组交互图复现关键机制；能解释 MESI/MOESI、NUMA 和 GPU warp 调度对性能的影响；能完成一份基于 `perf stat` 与 Roofline 的 CPU/GPU 性能报告
- 课程首页（含学习进度）：[/projects/computer-architecture](/projects/computer-architecture)
- 全站阅读路线图：[/start](/start)

## 章节路线

| 阶段 | # | 章节 | 要点 | 预计 |
| --- | --- | --- | --- | --- |
| 入门 | 01 | [从一行 C 代码到晶体管](01-from-program-to-transistor) | 应用、编译器、ISA、微架构、电路五层，同一段代码为什么在不同机器上差几倍。 | 60 分钟 |
| | 02 | [性能、功耗与成本](02-performance-power-cost) | CPU 时间公式、Amdahl 定律、功耗墙、芯片成本与基准测试口径。 | 70 分钟 |
| | 03 | [指令集是软硬件的合同](03-instruction-set-contract) | RISC-V 的寄存器、寻址、六种指令格式，RISC 与 CISC 的取舍。 | 70 分钟 |
| | 04 | [一条指令的五段旅程](04-five-stage-pipeline) | 五级流水线、三类冒险、转发、load-use 停顿和分支冲刷。 | 80 分钟 |
| 进阶 | 05 | [让 CPU 不等](05-branch-prediction-dynamic-scheduling) | 两位预测器、相关预测、BTB、记分牌与 Tomasulo 动态调度。 | 80 分钟 |
| | 06 | [乱序执行的收益与边界](06-speculation-multiple-issue) | 超标量、推测执行、ROB、寄存器重命名、SMT 与 ILP 墙。 | 80 分钟 |
| | 07 | [缓存如何把慢内存变快](07-memory-hierarchy-cache) | 局部性、组相联、LRU、写策略、3C 缺失与 AMAT。 | 80 分钟 |
| | 08 | [三条缓存优化路线](08-cache-optimization) | 命中时间、缺失率、缺失代价三条路，预取、分块与非阻塞缓存。 | 80 分钟 |
| | 09 | [地址空间、保护与隔离](09-virtual-memory-vm) | 页表、TLB、页错误、大页、VMM 与硬件虚拟化。 | 70 分钟 |
| 并行与系统 | 10 | [向量、SIMD 与 GPU](10-data-level-parallelism) | 向量长度、lane、SIMT、warp、内存合并与 Roofline。 | 80 分钟 |
| | 11 | [多核、缓存一致性与内存模型](11-thread-level-parallelism) | MESI、目录协议、伪共享、锁、内存屏障与释放一致性。 | 90 分钟 |
| | 12 | [从一台服务器到一个数据中心](12-warehouse-scale-computer) | 请求级并行、PUE、TCO、排队论与尾延迟。 | 70 分钟 |
| | 13 | [TPU、Catapult 与 Pixel](13-domain-specific-architecture) | DSA 设计准则、DNN、脉动阵列、FPGA 加速与图像处理单元。 | 80 分钟 |
| | 14 | [数据搬运的最后几层](14-storage-io-interconnect) | RAID、磁盘与 SSD、PCIe、DMA、互连拓扑、路由与仲裁。 | 70 分钟 |
| 专题深入 | 15 | [RISC-V 深入：特权级、异常与扩展](15-riscv-deep-dive) | M/S/U 特权级、CSR、陷阱、Sv39 页表、压缩指令和 RV32I 模拟器。 | 90 分钟 |
| CPU 微架构系列 | 16 | [CPU 微架构全景](16-cpu-microarchitecture-landscape) | ISA 契约、三大并行、三层供给链、性能公式与 PPA 三角。 | 90 分钟 |
| | 17 | [流水线三大冒险](17-pipeline-hazards-forwarding) | 结构/数据/控制冒险、RAW/WAR/WAW、前递与时空图（交互图）。 | 85 分钟 |
| | 18 | [分支预测体系](18-branch-prediction) | BTB/RAS/间接预测、1 位到 TAGE 再到感知机、检查点回滚（交互图）。 | 95 分钟 |
| | 19 | [取指、译码与融合](19-fetch-decode-fusion) | I-Cache 瓶颈、CISC/RISC 译码、宏/微融合、uop 缓存、Spectre（交互图）。 | 85 分钟 |
| | 20 | [寄存器重命名](20-register-renaming) | RAT/Freelist、假依赖消除、旧寄存器回收、快照与增量回滚（交互图）。 | 90 分钟 |
| | 21 | [调度与发射](21-scheduling-issue) | 集中式与分布式、唤醒加选择关键路径、推测唤醒（交互图）。 | 90 分钟 |
| | 22 | [执行单元与前递网络](22-bypass-network) | 端口仲裁、旁路网络组合爆炸、全连接与分组执行（交互图）。 | 80 分钟 |
| | 23 | [乱序访存](23-memory-dependence) | LSQ、Store-to-Load 前递、别名预测、TSO 与弱内存序、MLP。 | 90 分钟 |
| | 24 | [ROB 与精确异常](24-rob-exception) | 按序提交、队首阻塞、乱序窗口收益、ROB/PRF 架构、反压（交互图）。 | 90 分钟 |
| | 25 | [SIMD 与数据级并行](25-simd-dlp) | SIMD 原理、SSE/AVX/Neon/SVE/RVV、对齐/掩码/搬运三痛点。 | 80 分钟 |
| | 26 | [存储层次与 Cache](26-memory-hierarchy) | 金字塔与局部性、映射/写策略/替换/包含性、AMAT。 | 90 分钟 |
| | 27 | [TLB、伪共享与多核一致性](27-tlb-multicore) | TLB 大页、Store Buffer、伪共享、SMT、MESI/MOESI、互联与功耗。 | 95 分钟 |
| | 28 | [性能优化方法论](28-topdown-optimization) | Top-down 四象限、perf 诊断、软件/硬件两侧清单、Roofline（交互图）。 | 100 分钟 |
| | 29 | [微架构全局总结](29-microarchitecture-summary) | 瓶颈演进阶梯、因果表、判断尺子与全局框架。 | 60 分钟 |
| 专题深入 | 30 | [缓存与多核深入：一致性、NUMA 与性能](30-cache-multicore-deep-dive) | 目录协议、MOESI、内存模型、NUMA、缓存行乒乓和 MESI 模拟器。 | 90 分钟 |
| | 31 | [GPU 微结构深入：SM、Warp 与 Tensor Core](31-gpu-microarchitecture-deep-dive) | GPC/SM、warp 调度、占用率、合并访问、bank 冲突和 Tensor Core。 | 90 分钟 |
| 综合实践 | 32 | [综合实践：CPU/GPU 性能实验室](32-performance-lab) | 四条实验线，用 `perf`、模拟器和 Roofline 完成一份 CPU/GPU 性能报告。 | 180 分钟 |
| 附录 | 33 | [原书内容地图](33-book-map) | 七章正文与十三个附录的内容、阅读时机和三条路线。 | 30 分钟 |

## 配套阅读

知识空间里对应的技术长文，讲这一层在真实系统里怎么出现。

- [现代 CPU 性能分析](/knowledge/os/modern-cpu-performance-analysis)：把 IPC、缓存缺失和分支误预测放回一次真实的性能分析。
- [延迟敏感代码的缓存优化](/knowledge/os/latency-critical-code-cache-optimization)：从数据布局和缓存行看第 7、8、17 章的优化为什么有效。
- [内存模型、Store Buffer 与 Invalidate Queue](/knowledge/os/memory-models-store-buffer-invalidate-queue)：第 11、17 章的一致性协议在真实多核上的表现。
- [AI 时代的异构操作系统](/knowledge/os/ai-era-heterogeneous-os)：第 10、18 章的 GPU、NPU 与异构拓扑往上走到操作系统层。
- [AI Infra 全栈架构（2026）](/knowledge/ai/ai-infra-fullstack-architecture-2026)：把第 12 到 14 章的数据中心、网络和存储放回 AI 系统。

## 怎么读

课程分五段。第 1 到 4 章建立单核坐标系，第 5 到 9 章进入 ILP 和存储，第 10 到 14 章进入并行、系统和专用架构，第 15 到 31 章做四个专题深入（其中第 16 到 29 章是 CPU 微架构系列），第 32 章综合实践，第 33 章是附录。

第 1 到 14 章建议按序读。第 5、6、11 章第一次读可以只看场景、图和取舍表，实验做完再回看机制，不要在第一遍死磕 Tomasulo 和 MESI 的每个状态。第 10、11 章是理解现代 CPU 和 GPU 的最低要求。

四个专题可以按兴趣选读，但推荐顺序是 15、CPU 微架构系列、30、31。**CPU 微架构系列（16 到 29 章）是一条完整的链，必须按序读**。第 16 章依赖第 4 到 6 章的流水线和乱序；第 17 到 24 章沿指令流动方向依次推进，前一座的「新瓶颈」正是后一章的起点；第 25 到 27 章进入数据级并行与存储多核；第 28、29 章收束成方法论和判断尺子。这一系列有 9 组交互图，读的时候动手点选场景、逐拍播放，比只读文字更容易看出机制。第 30 章依赖第 7 到 11 章的缓存和多核，第 31 章依赖第 10 章的 SIMT 和 Roofline。第 32 章至少做实验 A 加另外两条线，第 33 章准备继续读原书时再翻。

每章的 Python 实验在 Windows、macOS 和 Linux 都能跑。涉及 `perf stat`、`pthread` 和 `gcc` 的实验标了 Linux 或 WSL2 前提，没有环境的读者用课程里的模拟器复算，不影响理解机制。CPU 微架构系列里的交互图在浏览器里直接操作，无需额外环境。

## 来源与许可

本课程基于《Computer Architecture: A Quantitative Approach, Sixth Edition》（John L. Hennessy、David A. Patterson，Morgan Kaufmann，2019，ISBN 978-0-12-811905-1）的阅读和重新组织。课程不复制原书正文、图表或习题，引用观点处标「对应原书第 X 章」。

CPU 微架构系列（第 16 到 29 章）的知识框架参考《CPU微架构知识体系全解：原理、痛点与性能优化》，按其「前端流水线 → 乱序执行后端 → 存储层次与多核系统 → 性能优化方法论」的链路重新组织，生活化类比与代码为本站改写。9 组交互组件由本站原创实现，柱高与周期数等示意值在图中标明为简化模型，不代表实测数据。课程中的 Mermaid 图、Python 脚本、C 示例和文字为本站原创，按站点许可发布。原书版权归 Elsevier Inc. 所有，本站不提供原书 PDF 下载。

## 更新记录

- 2026-12-02 建立课程，完成 15 章正文、原书地图、课程元数据和配套阅读
- 2026-12-03 增加 RISC-V、CPU 微结构、缓存与多核、GPU 微结构四个专题，把性能体检扩成 CPU/GPU 综合实验室
- 2026-12-07 把原第 16 章 CPU 微结构深入重构为第 16 到 29 章的 CPU 微架构系列，覆盖前端、后端、存储多核与优化方法论全部要点，新增 9 组可交互演示；原第 17 到 20 章顺延为第 30 到 33 章，总章数增至 32 章正文加 1 章原书地图
