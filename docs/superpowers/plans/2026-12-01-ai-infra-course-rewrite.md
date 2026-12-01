# AI Infra 课程重构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `projects/ai-infra/` 从 12 章概念清单重写为 13 章「从算账到 vLLM 调优」课程，每章有可复算算例、Mermaid 图和可验收练习。

**Architecture:** 先写一个纯标准库的计算脚本，固定全书数字口径；再按「模型与负载 → 芯片与系统 → 推理与训练系统 → vLLM 实战」四批替换章节；每批结束重新生成总纲并跑结构校验；最后统一改课程元数据、删旧文件、跑构建和产物检查。

**Tech Stack:** MDX、Mermaid 11、Python 3.10+ 标准库、Next.js 15、现有 `check_course.py` 与 `verify-build.mjs`。

**Spec:** `docs/superpowers/specs/2026-12-01-ai-infra-course-redesign.md`

## Global Constraints

- 13 章，文件名与 order 按设计文档 5.2 节，`est_time` 用「NN 分钟」。
- 每章 8k 到 12k 字符，2 到 3 张 Mermaid 图，1 个手算例题，1 个标准库脚本片段，3 道练习，1 张取舍表。
- 章节正文不用 LaTeX，公式写成反引号或 ```text 代码块。
- 数字标来源：书内页码 + 书稿版本 v1.0（2026-11-27）；自算数字给脚本和中间量；实测数字标硬件、模型、软件版本。
- 书稿以本地 PDF v1.0 为准；引用写「第 X 章第 Y 节，v1.0 书内 pN」，页码只作定位，节号为主。
- 书上的数字与脚本复算冲突时，以复算为准，脚注写清书值和假设；主算例优先选假设最少的一组。
- 不编造实测结果。书上数据标「书上实测」，自己的预期标「预期」，两者不混。
- 第 13 章钉住 vLLM 0.34.0；书里的 0.23 实测只作对照，不把 0.23 的参数语义套到 0.34 上。
- 第 13 章分两条路径：有 24 GB 以上显卡跑实测；没有显卡用书中记录做桌面分析。TP>1 只在有 2 张以上显卡时做。
- 旧章节文件在对应批次替换时删除，不留归档副本；`00-index.md` 只由生成脚本产生。
- 不在未确认的情况下提交 git；每个批次结束用 `git diff --stat` 做检查点。

## Review Focus

- **单位混用**：GB 与 GiB、TB/s 与 GB/s、ms 与 μs 在同一段混用会让读者算错一个数量级。每个算例在脚本里固定单位，正文标单位。
- **Mermaid 语法**：中文标签、括号、`<br/>` 和 `xychart-beta` 容易解析失败。每张图写入后用站点渲染检查，失败就退成表格或简化节点。
- **MDX 解析**：正文里的 `<`、`>`、`{}` 会被当成 JSX。公式和比较符放代码块或转义。
- **旧链接**：删旧章节后，总纲和搜索索引可能残留旧 slug。每批重新生成总纲并跑 `check_course.py`。
- **vLLM 参数漂移**：0.34.0 的参数名与默认值可能和书上 0.23 不同。命令逐条对照官方文档，章首写死版本。

---

### Task 1: 计算脚本与数字基线

**Files:**
- Create: `scripts/ai_infra_calc.py`
- Test: `python scripts/ai_infra_calc.py selftest`

**Interfaces:**
- Produces: `kv_bytes_per_token(layers, kv_heads, head_dim, dtype_bytes)`, `weights_gb(params, dtype_bytes)`, `decode_lower_bound(params, bytes_per_param, bandwidth_gbs, peak_tflops, batch)`, `capacity(card_gb, weights_gb, kv_gib, workspace_gb)`, `train_state_gb(params, bytes_per_param)`, `ring_time(size_gb, ranks, link_gbs, alpha_us)`, `hierarchical_time(...)`, `moe_read_gb(experts, topk, batch, expert_params, dtype_bytes)`.
- CLI: `kv`, `weights`, `decode`, `capacity`, `train`, `ring`, `hier`, `moe`, `selftest`.

- [x] **Step 1: Write the script with the functions and CLI**

只使用 `argparse`、`math`、`sys`。所有容量函数同时打印 GB（10^9）和 GiB（2^30）。`selftest` 断言以下已知值，误差小于 0.5%。

```text
Qwen3-8B KV/token = 147456 B = 144 KiB
Qwen3-8B 8K KV = 1.125 GiB
70B BF16 weights = 141.11 GB
70B 1 byte/param decode read = 20.90 ms at 3350 GB/s
70B 2N compute = 0.1415 ms at 989.4 TFLOP/s
70B B* = 147.7
Qwen3-8B 16 bytes/param train state = 131.1 GB
16-rank ring 192 MiB = 7.6 ms at 50 GB/s
16-rank hierarchical = 1.3 ms
```

- [x] **Step 2: Run the selftest**

Run: `python scripts/ai_infra_calc.py selftest`
Expected: 每个断言 `PASS`，最后 `all checks passed`，退出码 0。

- [x] **Step 3: Check the CLI help and one case**

Run: `python scripts/ai_infra_calc.py kv --layers 36 --kv-heads 8 --head-dim 128 --tokens 8192`
Expected: 输出 `147456 bytes/token`、`144.0 KiB/token`、`1.125 GiB`。

- [x] **Step 4: Commit checkpoint (not a git commit unless the user asks)**

Run: `git diff --stat`
Expected: 只新增 `scripts/ai_infra_calc.py`。

---

### Task 2: 第 1 章 一次生成要花多少

**Files:**
- Create: `projects/ai-infra/01-one-generation-cost.mdx`
- Delete: `projects/ai-infra/01-ai-infra-overview.mdx`
- Modify: `projects/ai-infra/00-index.md`（由生成脚本重建）

**Content:** 按设计文档 7 节第 1 章地图。六层分工、请求路径、四个量、MFU/MBU、Amdahl、70B 算例、Qwen3-8B 实测校验、五个问题。主类比用「搬家前先量体积和路程」，只出现一次，结尾回扣。

- [x] **Step 1: Write the chapter**

frontmatter 用 `title: "一次生成要花多少"`、`order: 1`、`est_time: "70 分钟"`、`tags: ["AI Infra", "Roofline", "MFU", "MBU", "Amdahl"]`。正文七段，至少 2 张 Mermaid（六层分工 `flowchart`、请求路径 `sequenceDiagram`），1 个 70B 手算，1 个 Qwen3-8B 实测校验表，3 道练习。

- [x] **Step 2: Verify the numbers**

Run: `python scripts/ai_infra_calc.py decode --params 70e9 --bytes-per-param 1 --bandwidth 3350 --peak 989.4 --batch 1`
Expected: read 20.90 ms、compute 0.1415 ms、ratio 148、B* 147.7。再跑 `--bytes-per-param 2`，确认 BF16 读取下界 42.1 ms、B* 295.3。Qwen3-8B 的 8.62 ms 要写清代入值 `(15.14 + 0.302) GB ÷ 1.792 TB/s`，不能用完整 16.38 GB。

- [x] **Step 3: Structure and style check**

Run: `python scripts/check_course.py`
Expected: 0 errors；第 1 章 order 不重复。用 `Select-String` 检查正文没有 `$` 和 `\frac`。

- [x] **Step 4: Regenerate index and check link**

Run: `node scripts/generate-course-indexes.mjs`
Expected: `projects/ai-infra/00-index.md` 中第 1 章链接指向 `01-one-generation-cost`。

---

### Task 3: 第 2 章 模型架构如何变成资源账本

**Files:**
- Create: `projects/ai-infra/02-model-architecture-resource-ledger.mdx`
- Delete: `projects/ai-infra/02-ai-cluster-gpu.mdx`

**Content:** 按设计文档第 2 章地图。计算图、线性层、注意力配对数、KV 公式、GQA/MQA/MLA、SWA/CSA/HCA、线性注意力、MoE、五模型对照。主算例 Qwen3-8B，五个模型只进一张对比表。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（计算图、prefill/decode 形状、KV 增长），1 个 144 KiB 手算，1 个五模型对比表，3 道练习。
- [x] **Step 2: Verify**：`python scripts/ai_infra_calc.py kv ...` 输出 147456 B、1.125 GiB；`weights` 输出 16.38 GB。
- [x] **Step 3: Regenerate index + `python scripts/check_course.py`**，0 errors。

---

### Task 4: 第 3 章 请求、排队与训练负载

**Files:**
- Create: `projects/ai-infra/03-request-load-queue.mdx`
- Delete: `projects/ai-infra/03-chip-interconnect-performance.mdx`

**Content:** 按设计文档第 3 章地图。队列递推、状态占用面积、成功任务成本、前缀缓存、关键路径、训练负载、RL、Scaling Law 与全生命周期成本。主算例用 4,604 到 7,471.2 步/s 的突发，配 112,792 步积压和 20.17 s 排空。

- [x] **Step 1: Write the chapter**，至少 2 张 Mermaid（请求时间线 `timeline`、队列/积压 `flowchart`），1 个积压手算，1 张成功成本表，3 道练习。
- [x] **Step 2: Verify**：用脚本或正文手算复现 112,792 步、20.17 s、147.433 GB、431.368 TFLOPs。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 5: 第 4 章 加速器架构

**Files:**
- Create: `projects/ai-infra/04-accelerator-architecture.mdx`
- Delete: `projects/ai-infra/04-collective-communications.mdx`

**Content:** 按设计文档第 4 章地图。算术强度、Roofline、MFU/MBU、面积/功耗/封装、SM/计算单元/存储层次、双缓冲、同步、选型。主算例 Q 投影 M=1/256，拐点 179 行。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（Roofline 用 `xychart-beta` 或表格、存储层次 `flowchart`、双缓冲 `gantt`），1 个算术强度手算，1 张六设备对照表，3 道练习。
- [x] **Step 2: Verify**：复现 33.6 MFLOPs、228 FLOP/byte、0.60 pJ/FLOP、35.3%。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 6: 第 5 章 算子与运行时

**Files:**
- Create: `projects/ai-infra/05-operator-runtime.mdx`
- Delete: `projects/ai-infra/05-network-topology.mdx`

**Content:** 按设计文档第 5 章地图。分块账本、占用率、双缓冲、在线 Softmax、融合、编译器、图重放、动态形状、关键路径。主算例 64×64 分块 3096 MiB、31.7 FLOP/byte、MFU 上限 11%。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（分块 `flowchart`、双缓冲 `gantt`、在线 Softmax 状态图），1 个分块手算，1 张融合前后对比表，3 道练习。
- [x] **Step 2: Verify**：复现 24 KiB/3096 MiB/1560 MiB、31.7/63.0、11%/21%、2.6 ms→80 μs。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 7: 第 6 章 超节点

**Files:**
- Create: `projects/ai-infra/06-supernode.mdx`
- Delete: `projects/ai-infra/06-rdma-highspeed-interconnect.mdx`

**Content:** 按设计文档第 6 章地图。六种并行、集合通信、TP 时间模型、环/树、超节点物理组织、内存池、规模选择。主算例 Qwen3-235B-A22B 八卡放置与 Qwen3-32B 对照。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（六种切法、TP 数据流、环/树对比），1 个容量手算，1 张并行方案表，3 道练习。
- [x] **Step 2: Verify**：复现 470.2 GB、61.50 GB、47 会话、288 MiB/90.1 μs、TP8 5.15 ms、TP16 6.67 ms、680 KiB 交点。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 8: 第 7 章 数据中心网络

**Files:**
- Create: `projects/ai-infra/07-datacenter-network.mdx`
- Delete: `projects/ai-infra/07-distributed-parallel-strategies.mdx`

**Content:** 按设计文档第 7 章地图。割集、超售、rail、三种归约、在途请求、消息交接、incast、PFC、1024 卡超节点。主算例 192 MiB 梯度、16 rank、7.6/7.6/1.3 ms。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（拓扑、三种归约、消息交接 `sequenceDiagram`），1 个割集手算，1 张方案对比表，3 道练习；末尾链到 `/projects/rdma`。
- [x] **Step 2: Verify**：复现 720/5760/384 MiB、7.6/7.6/1.3 ms、391 个在途事务、16.4 GB/s。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 9: 第 8 章 推理优化

**Files:**
- Create: `projects/ai-infra/08-inference-optimization.mdx`
- Delete: `projects/ai-infra/08-zero-optimizer.mdx`

**Content:** 按设计文档第 8 章地图。TTFT/ITL、连续批处理、分块 prefill、KV 分页/共享/压缩、卸载、推测解码、有效吞吐。主算例 Qwen3-8B 在 RTX PRO 6000 的 32 GiB 分区。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（6.95 s 时间线、三种调度 `gantt`、分页内存布局），1 个容量/batch 手算，1 张四方案对比表，3 道练习。
- [x] **Step 2: Verify**：复现 37/10 条、19008/6048 MiB、870/766/844 ms、4.8% 门槛、4.56 s/0.285 GPU·秒/171 J。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 10: 第 9 章 分布式推理

**Files:**
- Create: `projects/ai-infra/09-distributed-inference.mdx`
- Delete: `projects/ai-infra/09-training-optimization.mdx`

**Content:** 按设计文档第 9 章地图。PD/AF/专家分离、逻辑 KV 与复制 KV、skew、缓存目录、缓存亲和路由、扩缩容与故障。主算例 4×A100 + 4×H20，3.5 请求/s，共置 3.02、PD 4.55、同构 2.83。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（四种组织方式、KV 交接 `sequenceDiagram`、路由时间线），1 个配比手算，1 张部署方案表，3 道练习；末尾链到 `/projects/ai-agent`。
- [x] **Step 2: Verify**：复现 3.02/4.55/2.83、48.3 ms、549 MiB/23.0 ms、281/907/137 ms。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 11: 第 10 章 训练系统

**Files:**
- Create: `projects/ai-infra/10-training-system.mdx`
- Delete: `projects/ai-infra/10-inference-optimization.mdx`

**Content:** 按设计文档第 10 章地图。16 B/参数、ZeRO 1/2/3、重计算、卸载、1F1B/零气泡、checkpoint、掉队者、RL、30 天预算。主算例 Qwen3-8B 100B token。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（训练迭代、ZeRO 内存布局、1F1B `gantt`），1 个 131.1 GB 手算，1 张 32/48 卡预算表，3 道练习。
- [x] **Step 2: Verify**：复现 131.1 GB、122.1/42.0/28.6/15.3 GiB、34.3/24.6 天、965 s、7.9 h。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 12: 第 11 章 资源调度与运行环境

**Files:**
- Create: `projects/ai-infra/11-resource-scheduling.mdx`
- Delete: `projects/ai-infra/11-transformer-moe.mdx`

**Content:** 按设计文档第 11 章地图。任务/步骤、CPU·秒、占用面积、microVM、模板、power-of-k-choices、core scheduling、重试树、单位成本。主算例每秒 10 项、三轮、30 s、60 GiB·秒。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（三轮 `gantt`、环境生命周期 `flowchart`、恢复树），1 个面积手算，1 张四方案表，3 道练习。
- [x] **Step 2: Verify**：复现 30 s、3 CPU·秒、60 GiB·秒、168%、5.9 项/s、21 s、8.61 美元/千项、95%。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 13: 第 12 章 端边云协同

**Files:**
- Create: `projects/ai-infra/12-edge-cloud.mdx`
- Delete: `projects/ai-infra/12-ai-agent-llm-apps.mdx`

**Content:** 按设计文档第 12 章地图。串行时间、压缩、音频流水线、手机容量/带宽/能耗、编码器位置、迁移回本、TCP/无线、三档部署。主算例 30 MB 图片 12.8 s、20 轮截图 64.0/11.0/31.6 s。

- [x] **Step 1: Write the chapter**，至少 3 张 Mermaid（串行路径 `sequenceDiagram`、音频四行时序、三档部署 `gantt`），1 个 12.8 s 手算，1 张三档部署表，3 道练习。
- [x] **Step 2: Verify**：复现 12.8 s、3.8 Mbit/s、64.0/11.0/31.6 s、518–680 J/1.81 kJ/1.12 kJ。
- [x] **Step 3: Regenerate index + check_course**，0 errors。

---

### Task 14: 第 13 章 vLLM 部署与调优

**Files:**
- Create: `projects/ai-infra/13-vllm-tuning.mdx`
- Modify: `projects/ai-infra/00-index.md`（生成）

**Content:** 按设计文档第 9 节。vLLM 0.34.0 安装、`vllm serve`、`vllm bench serve`、metrics、单变量对照、六表报告、两条路径。先讲清 0.23 与 0.34 在 `gpu_memory_utilization` 和 extensible KV cache 上的语义差异。

- [x] **Step 1: Write the chapter**，至少 2 张 Mermaid（请求调度 `sequenceDiagram`、调优决策 `flowchart`），1 个显存 sizing 手算，1 张参数-账本映射表，3 道练习。
- [x] **Step 2: Verify commands**：`vllm serve --help` 中能查到 `--max-model-len`、`--gpu-memory-utilization`、`--kv-cache-memory-bytes`、`--max-num-seqs`、`--max-num-batched-tokens`、`--tensor-parallel-size`、`--enable-prefix-caching`、`--enable-chunked-prefill`；查不到就改命令。
- [x] **Step 3: Explain 0.34 semantics**：默认 `gpu_memory_utilization=1.0` + extensible KV cache；显式调低从 KV cache 扣内存；需要精确控制用 `--kv-cache-memory-bytes`。书上 0.23 的「三分」只作估算模型。
- [x] **Step 4: Two paths**：路径 A 有 24 GB 以上显卡，跑基线和单变量；有 2 张以上才做 TP>1。路径 B 无显卡，用书中 0.23 + RTX PRO 6000 记录做桌面分析，实测列标「未测」或「书上实测」。
- [x] **Step 5: Label measurements**：书上实测标 vLLM 0.23 + RTX PRO 6000；本章命令标 0.34.0；预期值标「预期，需在你的机器上验证」。
- [x] **Step 6: Regenerate index + check_course**，0 errors。

---

### Task 15: 课程元数据、总纲与旧文件清理

**Files:**
- Modify: `src/lib/constants/courses.ts`（ai-infra 条目）
- Modify: `scripts/generate-course-indexes.mjs`（INTRO["ai-infra"]）
- Modify: `projects/ai-infra/00-index.md`（生成）
- Delete: 旧章节文件（如果前面批次未删干净）
- Test: `python scripts/check_course.py`、`node scripts/validate-content-links.mjs`

- [x] **Step 1: Update courses.ts**：按设计文档第 10 节的代码块，改 title、description、prerequisites、outcomes；保留 6 篇 relatedArticles。
- [x] **Step 2: Update INTRO**：按设计文档第 10 节的文案替换。
- [x] **Step 3: Regenerate**：`node scripts/generate-course-indexes.mjs`。
- [x] **Step 4: Check**：`python scripts/check_course.py` 0 errors；`node scripts/validate-content-links.mjs` 全部有效。
- [x] **Step 5: Checkpoint**：`git diff --stat`，确认只改课程相关文件。

---

### Task 16: 全量验证与终审

**Files:**
- Test: `python scripts/check_course.py`
- Test: `node scripts/validate-content-links.mjs`
- Test: `node scripts/build-indexes.mjs` + `next build`
- Test: `node scripts/verify-build.mjs`

- [x] **Step 1: Structure**：`python scripts/check_course.py`，0 errors；警告逐条记录。
- [x] **Step 2: Links**：`node scripts/validate-content-links.mjs`，全部有效。
- [x] **Step 3: Build**：`$env:GITHUB_PAGES='true'; $env:GITHUB_REPOSITORY='fonstone/fonstone.github.io'; pnpm build:pages`，成功。
- [x] **Step 4: Artifacts**：`node scripts/verify-build.mjs`，通过；检查 `/projects/ai-infra` 和 13 个章节路径、标题、描述、标签、日期。
- [x] **Step 5: Mermaid**：在本地页面逐张检查 26+ 张图，深色模式可读；失败图退成表格或简化。
- [x] **Step 6: Numbers**：跑 `python scripts/ai_infra_calc.py selftest` 和每章主算例，确认正文数字与脚本输出一致。
- [x] **Step 7: Final review**：三位独立审稿人分章检查事实、单位、链接和练习可验收性；3 个 CRITICAL、28 个 MAJOR 已修，剩余 MINOR 记录在审稿意见里，不阻塞交付。

## Execution Note

本次由当前会话原生执行（native），不拆给子 agent，原因是 13 章共用一套数字口径和叙述语气，跨章一致性比并行速度更重要。每批结束后停下来做校验，避免错误累积。