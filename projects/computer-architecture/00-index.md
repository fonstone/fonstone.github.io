---
title: "课程总纲：计算机体系结构：从程序到芯片"
description: "《计算机体系结构：从程序到芯片》19 章正文加 1 章原书地图的路线图、前置要求与配套阅读。"
date: "2026-12-03"
order: 0
tags: ["课程总纲", "计算机体系结构", "性能", "RISC-V", "GPU"]
est_time: "10 分钟"
---

# 计算机体系结构：从程序到芯片

这门课从一行 C 代码出发，先建立性能、指令集、流水线和缓存的坐标系，再进入并行与系统，最后用四个专题深入 RISC-V、CPU 微结构、缓存与多核、GPU 微结构。每一章先给一个具体的慢，再解释机制，用 Mermaid 画出结构和时序，最后用一个能跑的实验验证。第 19 章把四条实验线合成一份 CPU/GPU 性能报告，第 20 章给原书阅读地图。

## 课程信息

- 难度：入门到进阶
- 章节数：19 章正文加 1 章原书地图
- 前置要求：会写 C 或 Python 任一语言，能读懂循环、数组和函数；了解二进制、字节和基本逻辑运算；用过 Linux 或 WSL2 命令行
- 学完能拿到：能用 CPU 时间公式和 Amdahl 定律判断程序瓶颈；能画出一条指令在五级流水线中的时序，解释冒险与转发；能写出缓存模拟器，用 AMAT 解释程序快慢；能写一个 RV32I 子集模拟器，读懂陷阱和页表；能解释乱序 CPU 的前端、ROB、发射队列和访存队列；能解释 MESI/MOESI、NUMA 和 GPU warp 调度对性能的影响；能完成一份基于 `perf stat` 与 Roofline 的 CPU/GPU 性能报告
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
| | 16 | [CPU 微结构深入：前端、后端与访存](16-cpu-microarchitecture-deep-dive) | 取指、TAGE、重命名、发射队列、ROB、LSQ、预取和窗口模型。 | 90 分钟 |
| | 17 | [缓存与多核深入：一致性、NUMA 与性能](17-cache-multicore-deep-dive) | 目录协议、MOESI、内存模型、NUMA、缓存行乒乓和 MESI 模拟器。 | 90 分钟 |
| | 18 | [GPU 微结构深入：SM、Warp 与 Tensor Core](18-gpu-microarchitecture-deep-dive) | GPC/SM、warp 调度、占用率、合并访问、bank 冲突和 Tensor Core。 | 90 分钟 |
| 综合实践 | 19 | [综合实践：CPU/GPU 性能实验室](19-performance-lab) | 四条实验线，用 `perf`、模拟器和 Roofline 完成一份 CPU/GPU 性能报告。 | 180 分钟 |
| 附录 | 20 | [原书内容地图](20-book-map) | 七章正文与十三个附录的内容、阅读时机和三条路线。 | 30 分钟 |

## 配套阅读

知识空间里对应的技术长文，讲这一层在真实系统里怎么出现。

- [现代 CPU 性能分析](/knowledge/os/modern-cpu-performance-analysis)：把 IPC、缓存缺失和分支误预测放回一次真实的性能分析。
- [延迟敏感代码的缓存优化](/knowledge/os/latency-critical-code-cache-optimization)：从数据布局和缓存行看第 7、8、17 章的优化为什么有效。
- [内存模型、Store Buffer 与 Invalidate Queue](/knowledge/os/memory-models-store-buffer-invalidate-queue)：第 11、17 章的一致性协议在真实多核上的表现。
- [AI 时代的异构操作系统](/knowledge/os/ai-era-heterogeneous-os)：第 10、18 章的 GPU、NPU 与异构拓扑往上走到操作系统层。
- [AI Infra 全栈架构（2026）](/knowledge/ai/ai-infra-fullstack-architecture-2026)：把第 12 到 14 章的数据中心、网络和存储放回 AI 系统。

## 怎么读

课程分五段。第 1 到 4 章建立单核坐标系，第 5 到 9 章进入 ILP 和存储，第 10 到 14 章进入并行、系统和专用架构，第 15 到 18 章做四个专题深入，第 19 章综合实践，第 20 章是附录。

第 1 到 14 章建议按序读。第 5、6、11 章第一次读可以只看场景、图和取舍表，实验做完再回看机制，不要在第一遍死磕 Tomasulo 和 MESI 的每个状态。第 10、11 章是理解现代 CPU 和 GPU 的最低要求。

四个专题可以按兴趣选读，但推荐顺序是 15、16、17、18。第 15 章依赖第 3 章的指令编码；第 16 章依赖第 4 到 6 章的流水线和乱序；第 17 章依赖第 7 到 11 章的缓存和多核；第 18 章依赖第 10 章的 SIMT 和 Roofline。第 19 章至少做实验 A 加另外两条线，第 20 章准备继续读原书时再翻。

每章的 Python 实验在 Windows、macOS 和 Linux 都能跑。涉及 `perf stat`、`pthread` 和 `gcc` 的实验标了 Linux 或 WSL2 前提，没有环境的读者用课程里的模拟器复算，不影响理解机制。

## 来源与许可

本课程基于《Computer Architecture: A Quantitative Approach, Sixth Edition》（John L. Hennessy、David A. Patterson，Morgan Kaufmann，2019，ISBN 978-0-12-811905-1）的阅读和重新组织。课程不复制原书正文、图表或习题，引用观点处标「对应原书第 X 章」。课程中的 Mermaid 图、Python 脚本、C 示例和文字为本站原创，按站点许可发布。原书版权归 Elsevier Inc. 所有，本站不提供原书 PDF 下载。

## 更新记录

- 2026-12-02 建立课程，完成 15 章正文、原书地图、课程元数据和配套阅读
- 2026-12-03 增加 RISC-V、CPU 微结构、缓存与多核、GPU 微结构四个专题，把性能体检扩成 CPU/GPU 综合实验室
