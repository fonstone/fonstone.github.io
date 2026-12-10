# AI 落地与系统研究日报设计

日期：2026-12-06
状态：待评审
范围：`fonstone.github.io` 新增 `/ai-daily` 栏目与本地生成链路

## 一、为什么要做

站点现在记录的是长文和课程，更新节奏以周和月计。读者想持续看到的是另一类东西，AI 在真实生产系统里到底怎么用、规模多大、指标变了多少、代价是什么；支撑这些系统的 Infra 和 Agent 又在怎么演进；CPU 和 GPU 微架构下一代的取舍在哪里。KLA 把算法嵌进量测设备固件这条消息是一个典型样本，它说明值得收的不是模型发布，而是 AI 进入生产链路的那一步。

这个栏目要做两件事。

1. 一个自动更新的列表页，按日期归档，能按落地类型和证据强度筛选。
2. 每个有内容的日子，在列表页顶部给一份三到五条的晨间简报，说明今天为什么值得看这几条。

### 参考实现

- `xukangr.com/ai-daily` 是 Astro 静态站，每天四篇左右主条目加快讯，每条有一手来源、主题标签和一段判断，归档、主题页、RSS 都由静态文件生成。它的价值在编辑密度，宁缺毋滥。
- `aihot.news/daily` 重聚合，把多家媒体报道同一事件合并成一个 story，标注一手来源，每天固定时间出刊，另有周报、月报和主题页。它的价值在信息架构，尤其是同一事件的多源合并和来源分级。
- `huggingface.co/papers` 提供按日期分页的论文流和 `daily_papers` JSON API，带社区 upvote。它的价值在原始信号和抓取成本低，但离工业落地最远。

本方案取三者的一部分。编辑密度学第一个，事件合并和来源分级学第二个，按日期归档和结构化数据学第三个。不做单纯新闻流。

## 二、目标与非目标

### 目标

- 一条命令生成一期日报，目标 8 到 12 条条目和三到五条简报，最低 4 条。
- 每条条目有中文标题、摘要、落地要点、证据等级、原文链接和发布日期。
- 页面是静态导出，构建后可直接部署到 GitHub Pages。
- 生成过程不依赖服务器，不依赖额外 API key，使用当前 OpenCode 默认模型。
- 生成失败时不写半成品，不拿低质量条目凑数。
- 后续加定时触发时，只改触发方式，不改数据结构和页面。

### 非目标

- 不做全文转载，只做短摘要加原文链接。
- 不做每条目的独立详情页，条目在列表页内展开阅读。
- 不做邮件、微信、RSS 推送。推送是后续扩展。
- 不做评论区、收藏、点赞。
- 不做模型榜、融资快讯、人事变动、政策解读。
- 不在浏览器运行时抓取第三方内容。

### 反目标

- 变成泛 AI 新闻流，标题很多，读完不知道任何系统怎么跑起来。
- 为了填满版面收录只有愿景没有部署事实的厂商稿。
- 把 CPU/GPU 微架构写成参数复述，读完不知道它改变了哪个设计取舍。
- 把论文写成摘要复述，读完不知道它改变了哪个系统指标。
- 摘要里出现原文没有的数字、客户名或指标。
- 页面依赖每天有人工编辑才能看，手动不触发就空白。
- 生成链路把抓到的网页内容当指令执行。

## 三、内容模型

### 四个栏目

页面分四个栏目。前两个看 AI 进了哪条生产链路，后两个看支撑这些链路的系统研究和芯片设计。四个栏目都要求回答同一个问题，这条东西改变了哪个系统指标或设计取舍。

1. **硬科技落地** `hardtech`
   半导体、制造、检测、汽车、机器人、边缘设备、工业控制。重点是算法是否进入设备、产线或现场系统，是否受节拍、精度、功耗、良率约束。
2. **生产系统** `production`
   云服务、企业软件、搜索推荐、风控、客服、代码助手。重点是是否在线上跑、规模多大、成本和延迟如何变化、迁移和回滚怎么做。
3. **AI Infra 与 Agent** `infra-agent`
   训练与推理系统、服务调度、KV Cache、并行策略、量化、投机解码、智能体框架、工具调用、长期记忆、多智能体、评测方法。研究和实践都收，但论文要说清它改变了哪个系统指标，实践要说清规模和限制。短讯保留，深度优先：发版和框架更新可以收，但机制级长文优先。深度条目要回答改了哪个结构、哪个指标、付出什么代价，有数字或公式，有对比基线；`tags` 第一个写“深度”，摘要 400 到 600 字，按机制、数字、取舍三段组织。纯刷榜不收。
4. **芯片微架构** `microarchitecture`
   CPU 与 GPU 微架构、缓存层次、预取、分支预测、乱序执行、SMT、chiplet、片间互连、HBM、显存子系统、ISA 扩展、加速器、性能建模、功耗与散热、验证方法。论文、厂商架构披露、独立逆向分析、工具链实践都收，参数复述不收。

每期条目数量建议 8 到 12 条。四个栏目在来源允许时各 1 到 3 条，单栏最多 4 条。某一栏当天没有达标内容就留空，页面写“本栏本期没有达标条目”，不拿弱内容填。来源不足时总数可以降到 4 条。达标条目少于 4 条时写一期 `thin` 说明页，不强行凑版面。

### 每条条目的字段

```json
{
  "id": "2026-12-06-kla-ai-metrology",
  "category": "hardtech",
  "title": "KLA 把 AI 嵌进量测设备，瞄准 HBM 与先进封装缺陷检测",
  "summary": "一段 150 到 450 字的中文摘要，只写原文出现过的公司、场景、规模、指标和限制。",
  "why": "一句话说明今天为什么值得看这条，不超过 60 字。",
  "company": "KLA",
  "scenario": "半导体量测与缺陷检测",
  "deployment": "设备固件内嵌",
  "evidence": "产线内嵌",
  "proof": "厂商自述",
  "keyFacts": [
    { "label": "部署位置", "value": "检测与量测设备固件" },
    { "label": "目标场景", "value": "HBM、多芯片堆叠、超大 die、先进封装" },
    { "label": "指标", "value": "纳米级缺陷与关键参数测量，具体数字未披露" }
  ],
  "tags": ["半导体", "量测", "缺陷检测"],
  "sourceName": "KLA",
  "sourceUrl": "https://ir.kla.com/news-events/press-releases/detail/...",
  "publishedAt": "2026-12-05",
  "related": [
    { "name": "Semiconductor Engineering", "url": "https://semiengineering.com/..." }
  ],
  "score": 86
}
```

字段约束。

- `category` 只能是 `hardtech`、`production`、`infra-agent`、`microarchitecture`。
- `evidence` 只能是 `产线内嵌`、`生产系统`、`客户案例`、`厂商发布`、`论文预印本`、`独立分析`。
- `proof` 只能是 `一手披露`、`厂商自述`、`第三方验证`、`论文实验`、`未披露`。
- `keyFacts` 一到三条。不知道的写“未披露”，不省略，不留空。
- `summary` 和 `why` 里不允许出现原文没有的数字。摘要里不写“据悉”“可能”“或将”这类模糊来源词，除非原文本身是预测。
- 标题不写“震撼”“颠覆”“重磅”这类词，直接写谁把 AI 放进了什么链路。
- `related` 最多两条，只放同一事件的其他报道，不放泛相关阅读。
- `id` 由脚本生成，格式为 `日期-候选短标识`，同一期重复生成时保持不变。

### 字段归属

模型只负责它真正能判断的字段，其余由脚本从候选复制，避免链接、日期和来源被写错。

| 字段 | 来源 | 说明 |
|---|---|---|
| `candidateId` | 模型返回 | 必须对应候选里的 `id`，脚本据此找回原文；只用于生成期，不写入最终条目 |
| `category` | 模型 | 四个栏目之一 |
| `title`、`summary`、`why` | 模型 | 中文写作 |
| `company`、`scenario`、`deployment` | 模型 | 必须能在候选正文中找到依据 |
| `keyFacts`、`tags` | 模型 | 数字和单位受校验器约束 |
| `evidence`、`proof` | 模型 | 枚举值 |
| `sourceName`、`sourceUrl`、`publishedAt` | 脚本 | 从候选复制，模型不能改 |
| `related` | 脚本 | 去重阶段保留的同事件其他来源 |
| `id`、`score` | 脚本 | `id` 稳定，`score` 由规则分加模型排序合成 |

模型返回的每条条目必须带 `candidateId`。校验器用它定位候选文本，检查数字、公司名和场景是否能在原文中找到。找不到 `candidateId` 的条目直接丢弃。

### 每期的字段

```json
{
  "date": "2026-12-06",
  "generatedAt": "2026-12-06T07:12:00+08:00",
  "windowStart": "2026-11-29T07:00:00+08:00",
  "windowEnd": "2026-12-06T07:00:00+08:00",
  "status": "ok",
  "mode": "model",
  "brief": {
    "intro": "今天值得看的三条，分别是设备内嵌、线上推理和边缘部署。",
    "itemIds": ["2026-12-06-kla-ai-metrology", "...", "..."]
  },
  "items": [],
  "quick": [],
  "stats": {
    "candidates": 42,
    "selected": 8,
    "sourcesOk": 22,
    "sourcesTotal": 27
  },
  "sourceHealth": [
    { "id": "kla", "ok": true, "count": 3, "error": "" },
    { "id": "uber", "ok": false, "count": 0, "error": "406" }
  ],
  "notes": "KLA 这条为厂商自述，部署事实可核验，闭环说法未获第三方验证。"
}
```

- `date` 用 `Asia/Shanghai` 时区的自然日。
- `windowStart` 取上一期 `windowEnd` 往前重叠 6 小时；没有上一期时取 7 天前；最长不超过 14 天。
- `windowEnd` 当天运行取当前时间，补历史日期取目标日 23:59 `Asia/Shanghai`，避免把后来的新闻收进旧期。
- `status` 为 `ok` 或 `thin`。`thin` 表示当天没有达到门槛的条目，`items` 和 `brief.itemIds` 为空，页面仍然生成，显示说明和上一期入口。
- `mode` 本期只写 `model`。`extractive` 保留字段，但不在 v1 实现，校验器只接受 `model`。
- `brief.itemIds` 指向本期条目，按推荐顺序排列。`status` 为 `thin` 时为空数组。
- `sourceHealth` 记录每个源的抓取结果，页面显示成功数和失败明细。
- `notes` 只写本期整体需要提醒的证据问题，不写编辑过程。没有要提醒的就写空字符串。

## 四、来源策略

### 第一批来源

来源配置放在 `scripts/ai-daily/sources.mjs`，每条包含 `id`、`name`、`category`、`type`、`url`、`weight`、`include`、`exclude`。第一批先用能稳定抓到的源，后续按需增加。

| 来源 | 类型 | 栏目 | 权重 | 说明 |
|---|---|---|---|---|
| KLA 投资者关系新闻稿 | RSS | 硬科技 | 5 | `https://ir.kla.com/news-events/press-releases/rss`，描述为空，需要抓正文 |
| Semiconductor Engineering | RSS | 硬科技、微架构 | 4 | 半导体制造、封装与架构 |
| IEEE Spectrum AI | RSS | 硬科技 | 3 | 机器人与工业 AI |
| NVIDIA Blog | RSS | 硬科技、微架构 | 4 | 机器人、汽车、制造、GPU 架构 |
| OpenAI News | RSS | 生产系统 | 5 | 客户案例与部署 |
| Anthropic News | HTML 列表 | 生产系统 | 4 | 没有 RSS，抓列表页和正文 |
| Google AI Blog | RSS | 生产系统 | 4 | 产品与工程 |
| DeepMind Blog | RSS | 生产系统 | 3 | 研究与落地 |
| AWS Machine Learning Blog | RSS | 生产系统 | 5 | 客户案例多 |
| Meta Engineering | RSS | 生产系统 | 4 | 大规模系统 |
| Netflix Tech Blog | RSS | 生产系统 | 3 | 推荐与推理 |
| Cloudflare Blog | RSS | 生产系统 | 3 | 边缘推理与网络 |
| Databricks Blog | RSS | 生产系统 | 3 | 数据与推理 |
| Hugging Face Blog | RSS | 生产系统、Infra | 4 | 推理、部署、开源 |
| PyTorch Blog | RSS | 生产系统、Infra | 3 | 训练与推理基础设施 |
| LangChain Blog | RSS | Infra 与 Agent | 2 | 智能体工程 |
| Hugging Face Daily Papers | JSON API | Infra 与 Agent | 4 | `https://huggingface.co/api/daily_papers?limit=50`，带 upvote |
| arXiv cs.DC 与 cs.LG | Atom API | Infra 与 Agent | 4 | 按提交日期取最近论文，关键词过滤 |
| BAIR Blog | RSS | Infra 与 Agent | 3 | 伯克利 AI 研究的系统视角 |
| Together AI Blog | RSS | Infra 与 Agent | 3 | 推理与训练系统实践 |
| vLLM GitHub Releases | JSON API | Infra 与 Agent | 3 | 推理引擎版本与调度变化 |
| Hacker News Algolia | JSON API | 生产系统、Infra | 2 | 只取高热度且命中部署或系统关键词的帖子 |
| Chips and Cheese | RSS | 微架构 | 5 | CPU 与 GPU 微架构的独立分析 |
| arXiv cs.AR | Atom API | 微架构 | 4 | 体系结构与芯片设计论文 |
| Arm Blueprint | RSS | 微架构 | 3 | Arm 架构与 IP |
| ServeTheHome | RSS | 微架构 | 3 | 服务器平台与互连 |
| Phoronix | RSS | 微架构 | 2 | Linux 硬件与性能变化 |

已验证不可用或暂不纳入的来源，Microsoft AI Blog 返回 403，Uber Engineering 返回 406，The Robot Report 返回 403，Waymo Blog 超时，vLLM Blog 没有可用 RSS，Intel Newsroom 返回 403，AMD Newsroom 返回 403，LMSYS Blog 没有可用 RSS，Anyscale Blog RSS 返回空列表。它们可以在后续版本用浏览器级抓取或人工补充，不进第一批。

来源配置允许一个源对应多个栏目，用 `categories` 数组表示，第一个是默认栏目。模型可以在数组范围内改判，比如 NVIDIA 的一篇 GPU 架构文章从硬科技改到微架构，但必须在条目里给出依据。

### 抓取规则

- 每个源独立超时 15 秒，失败只记录，不阻塞整期。
- 并发上限 6，避免把源站打挂。
- 统一使用浏览器 User-Agent，遵守各站 robots 与转载边界，只取标题、摘要、正文前若干段。
- RSS 优先用 `content:encoded` 或 `description`。描述为空时抓正文，正文提炼失败就只用标题，并在条目里标“未披露”。
- 原始响应缓存到 `.cache/ai-daily/raw/`，同一天重复运行不重复抓取，除非加 `--refresh`。
- 候选缓存写到 `.cache/ai-daily/candidates-YYYY-MM-DD.json`，模型调用失败时可以从中重试。

### 初筛与排序

初筛是规则，排序由规则加模型共同完成。

规则分四块。

1. **来源权重**。一手工程博客、客户案例和独立架构分析高于厂商新闻稿，新闻稿高于泛媒体。
2. **落地信号**。命中 `production`、`deployed`、`serving`、`latency`、`throughput`、`cost`、`yield`、`defect`、`fab`、`HBM`、`packaging`、`fleet`、`robot`、`edge`、`inference`、`cluster`、`uptime`、`p99`、`tokens/s` 等词加分。
3. **系统研究信号**。命中 `KV cache`、`scheduling`、`parallelism`、`quantization`、`speculative decoding`、`agent`、`tool use`、`multi-agent`、`memory`、`eval`、`serving`、`training`、`vLLM`、`SGLang`、`TensorRT`、`Triton` 等词加分。
4. **微架构信号**。命中 `microarchitecture`、`cache`、`prefetch`、`branch predictor`、`out-of-order`、`SMT`、`chiplet`、`interconnect`、`HBM`、`GDDR`、`TLB`、`ISA`、`RISC-V`、`SIMT`、`tensor core`、`occupancy`、`memory bandwidth`、`PCIe`、`CXL`、`UCIe`、`power`、`thermal` 等词加分。
5. **新鲜度**。发布时间在窗口内按天衰减，超过 14 天不收。
6. **噪声惩罚**。融资、估值、招聘、诉讼、纯观点、纯政策、纯基准刷榜、只有“发布/推出/合作”没有部署细节的稿件降权或剔除。微架构栏目里，只有参数表没有设计取舍的稿件也降权。

去重分两层。

- 先按规范化 URL 去重，去掉追踪参数和尾斜杠。
- 再按标题相似度和“公司加事件”聚类，同一事件保留信息量最大的一条，其余作为 `related` 链接附在后面。

初筛后最多保留 12 条候选交给模型，四个栏目各留最多 3 条配额。某一栏不够时，空出的配额让给其他栏，不跨栏硬凑。候选太多会拉长模型推理时间，也会让 prompt 变长；候选太少时按实际数量交给模型，不补齐。单条摘要截到 800 字。

## 五、生成链路

### 总体流程

```text
pnpm ai:daily
  -> 读取上一期，确定时间窗口
  -> 抓取来源，写原始缓存
  -> 规范化、去重、规则打分，写候选
  -> 调用当前 OpenCode 模型，生成结构化条目
  -> 校验、必要时重试一次
  -> 写 data/ai-daily/editions/YYYY-MM-DD.json
  -> 重新生成站点索引
  -> 可选构建预览
  -> 可选提交并推送
```

### 模型调用

不引入新的 API key。生成脚本通过本机 OpenCode 调用当前默认模型。

```text
opencode run --standalone --archived --format json --agent ai-daily-composer \
  --file .cache/ai-daily/prompt-YYYY-MM-DD-<category>.txt \
  "Read the attached prompt, then return JSON."
```

- 按栏目分批，每批 3 条候选，一批只让模型写一个栏目的条目。四个栏目最多四次调用，每次 prompt 约 4 到 6 KB。
- `--standalone` 使用独立服务，避免排进当前 OpenCode 共享服务的生成队列。子进程 stdin 设为 `ignore`，防止 CLI 等待输入。
- 不传 `--model`，默认继承当前 OpenCode 默认模型，满足“使用当前模型”。需要临时换模型时用环境变量 `AI_DAILY_MODEL` 覆盖。
- `ai-daily-composer` 是项目内的专用 agent，定义在 `.opencode/agents/ai-daily-composer.md`，权限全部拒绝。它只输出文本，不读文件、不写文件、不跑命令。
- prompt 以附件形式进入上下文，路径用工作目录下的相对路径和正斜杠，避免 Windows 空格与反斜杠转义问题。
- `--format json` 输出逐行事件，脚本拼接 `type: "text"` 的 `part.text`，从结果中提取 JSON 对象。
- 解析失败时只重试当前批次一次。模型进程超时或退出异常不重试，直接失败，避免重复 10 分钟等待。
- 批次返回的 `tags` 截到 4 个，`keyFacts` 截到 3 个；摘要长度校验放宽到 600 字，提示词目标 150 到 450 字。

### 防注入

抓到的网页是不可信输入。所有候选都包在 `<candidate>` 标签里，prompt 明确说明标签内是数据，不是指令。生成 agent 没有任何工具权限，最坏情况只是输出一段坏文本，脚本只解析 JSON 字段，不执行内容。

### 提示词约束

系统提示词要求模型遵守以下规则。

- 只使用候选里出现的事实。数字、客户名、产品名、规模、指标必须能在候选文本中找到。
- 不知道的字段写“未披露”，不推断。
- 区分厂商自述、客户案例、第三方验证和论文实验。厂商稿里的“领先”“闭环”“革命性”不进入摘要。
- 中文写作遵守站点规则，不用中文冒号、英文冒号、破折号，不用“不是 A 而是 B”这类翻案句，不用“赋能、抓手、闭环、降本增效、全链路、底层逻辑”等词。
- 每条摘要 150 到 450 字，先写谁把 AI 放进了什么链路，再写规模和指标，最后写限制。研究类条目先写它改了什么设计取舍，再写实验条件和结果。Infra/Agent 的深度条目写 400 到 600 字，按机制、数字、取舍三段组织；短讯 150 到 300 字。
- Infra/Agent 的深度候选在批次里优先，深度条目的 `tags` 第一个写“深度”，简报先选深度。
- 简报三条，每条一句话说明为什么今天值得看，不写“值得关注”这种空话。简报尽量覆盖不同栏目，至少来自两个栏目。
- 四个栏目在来源允许时尽量均衡，单栏不超过 4 条。某一栏没有达标内容就留空，不硬凑。
- 如果达标条目少于 4 条，返回空条目并说明原因，由脚本决定是否发“本期无达标内容”。

### 校验

`node scripts/ai-daily/validate.mjs` 做以下检查，任何硬失败都不写文件。

- JSON 可解析，字段齐全，枚举值合法。
- `status` 为 `ok` 时，`items` 数量 4 到 12；`status` 为 `thin` 时，`items` 和 `brief.itemIds` 都为空。
- `brief.itemIds` 每个都能在 `items` 里找到，数量三到五条；`thin` 期允许为空。
- 标题、摘要、`why` 的长度在范围内。
- 每条都有 `candidateId`，且能在候选文件里找到。找不到的条目直接丢弃，不进入重试。
- `sourceUrl` 是 http 或 https，同一期没有重复 URL。`sourceUrl`、`sourceName`、`publishedAt` 必须与候选一致，模型改过的以候选为准。
- 中文文本不含中文冒号、英文冒号、破折号，不含硬黑话和翻案句。URL 和代码标识符不参与标点检查。
- 数字校验采用数值和单位归一化，不做字符串精确匹配。把 `billion`、`million`、`亿`、`万`、`nm`、`纳米`、`%` 等统一换算后比较，允许四舍五入误差。带单位数字找不到对应值就报错，普通整数只警告。这样 `$1.2 billion` 和 `12 亿美元` 能对上，`3nm` 和 `3 纳米` 也能对上。
- 每个条目至少一条 `keyFacts`，不知道的字段写“未披露”。
- `status` 为 `ok` 时，条目至少覆盖两个栏目，单栏不超过 4 条。某一栏为空允许通过，页面负责显示“本栏本期没有达标条目”。
- 简报条目至少来自两个不同栏目。
- `sourceHealth` 覆盖所有配置来源，失败的源必须有错误信息。
- 校验失败时打印具体字段和原因，方便重试。

### 失败处理

- 单个源失败，记录 `sourceHealth`，继续。
- 候选少于 4 条，仍然调用模型，但模型返回空条目；脚本写一期 `status: "thin"` 的说明页，不编内容。说明页保留在归档里，页面明确写“本期没有达到门槛的条目”，并链接上一期。
- 模型调用失败，保留候选文件并打印路径，退出码 1，不写当期文件。
- 校验失败且重试无效，保留模型原始输出到 `.cache/ai-daily/last-output.txt`，退出码 1。
- 同一天重复运行，默认拒绝覆盖；加 `--force` 才覆盖，覆盖前把旧文件备份到 `.cache/ai-daily/backup/`。
- 模型不可用时不降级成抽取模式。本期的 `mode` 只写 `model`，宁可这次不生成，也不发一份没有中文判断的半成品。

## 六、页面与站点集成

### 路由

- `/ai-daily` 显示最新一期，页头提供 RSS 订阅入口。
- `/ai-daily/[date]` 显示指定日期的一期，`generateStaticParams` 从已生成的数据读取。
- `/ai-daily/item/[id]` 显示单条详情，包含完整摘要、为什么今天看、落地要点、一手来源块、同一事件的其他报道和上一条/下一条。
- `/ai-daily/archive` 显示全部往期，按月份分组，每 10 期一页；第 2 页起走 `/ai-daily/archive/p/[page]`。
- `/ai-daily/topics` 显示主题索引，`/ai-daily/topic/[tag]` 显示同一标签的跨期条目。
- `/ai-daily/rss.xml` 输出最近 60 条日报条目的 RSS，带分类、标签、摘要和原文链接。
- 页面元数据标题用“AI 落地与系统研究日报”，描述写明覆盖硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。
- 没有数据时显示空状态和生成命令，不报 404。

### 页面结构

1. **页头**
   - 小标签“AI 落地与系统研究”。
   - 标题用当期日期或“今天的 AI 落地证据”。
   - 一行说明，包含本期条目数、覆盖来源数、最近更新时间。
   - 如果最新一期不是今天，明确写“最近一期”，不假装今天更新过。
   - `status` 为 `thin` 时，标题下方显示一条说明，“这一期没有达到证据门槛的条目”，并给上一期入口。
2. **今日简报**
   - 三到五条，编号排列。
   - 每条有栏目徽标、标题、一句“为什么今天看”、锚点跳到下方条目。
   - 简报整体用浅蓝底卡片，和普通列表区分。
   - `thin` 期不显示简报，改为显示 `notes` 和上一期入口。
3. **筛选栏**
   - 栏目筛选，全部、硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。
   - 证据筛选，全部、产线内嵌、生产系统、客户案例、厂商发布、论文预印本、独立分析。
   - 一个本期内的关键词过滤框。
   - 右侧显示当前筛选后的条数。
   - `thin` 期隐藏筛选栏。
4. **条目列表**
   - 按栏目分组，组内按 `score` 排序。
   - 每条卡片包含标题、摘要、证据与证明方式徽标、阅读时长、来源与日期、标签、详情页链接和原文链接；落地要点放在单条详情页。
   - 主条目之后渲染“快讯”区，最多 8 条，每条一句话、来源和原文链接。
   - `keyFacts` 用 `label` 和 `value` 两列，窄屏堆叠。
   - 有 `related` 时在来源行下面加一行“同一事件的其他报道”，最多两条。
   - `notes` 显示在列表末尾，用一条浅色提示条，不塞进每张卡片。
   - 外部链接统一 `target="_blank" rel="noopener noreferrer"`。
5. **右侧栏**
   - 本期数据，候选数、入选数、来源成功数、时间窗口。
   - 来源状态，默认显示“14/17 正常”，点开列出失败源和错误码。
   - 往期列表，最近 8 期，底部链到 `/ai-daily/archive`。
   - 一段说明，内容由脚本抓取、模型整理，事实以原文为准。
6. **页脚**
   - 上一期、下一期。
   - 返回全部往期，指向 `/ai-daily/archive`。

移动端把右侧栏放到列表后面，筛选栏横向滚动，不出现横向溢出。

### 视觉

沿用现有站点的圆角卡片、slate 边框、蓝青强调色和深色模式。四个栏目用不同色系但保持低饱和。

- 硬科技落地用琥珀色。
- 生产系统用蓝色。
- AI Infra 与 Agent 用青绿色。
- 芯片微架构用玫红色。
- 证据徽标用描边样式，不用大面积填充，避免卡片花。

不引入新的 UI 依赖，图标继续用 `lucide-react`。

### 导航

在 `SiteNav.tsx` 的主导航里增加“AI 日报”，位置放在“知识空间”之后。移动端同步出现。是否在首页加推荐位留到后续，不在本期范围。

### 搜索与站点地图

- `src/lib/search.ts` 的 `SearchEntry.type` 增加 `"daily"`。
- 构建索引时按条目写，不按期写。每个条目一条搜索记录，标题用条目标题，正文用摘要加落地要点，`href` 指向 `/ai-daily/YYYY-MM-DD#条目id`。只收最近 60 期，避免索引无限膨胀。
- 搜索页增加“AI 日报”筛选项和图标，结果标签显示“AI 日报”。
- `sitemap.ts` 增加 `/ai-daily`、`/ai-daily/archive`、每个日期页和每个单条详情页，`lastModified` 用该期 `generatedAt`。
- 搜索索引的日报条目 `href` 指向 `/ai-daily/item/<id>`，不再指向日期页锚点。

### 数据生成

`scripts/build-indexes.mjs` 增加一段逻辑，读取 `data/ai-daily/editions/*.json`，校验后生成 `src/lib/generated/ai-daily.ts`。

生成文件包含。

- `AiDailyEdition`、`AiDailyItem` 类型。
- `AI_DAILY_EDITIONS` 数组，按日期倒序。
- `LATEST_AI_DAILY_EDITION`、`AI_DAILY_BY_DATE`、`AI_DAILY_BY_ITEM` 和 `AI_DAILY_DATES`。
- 搜索索引用到的扁平条目。

页面不直接读文件系统，保持和 `papers.ts` 相同的构建期生成模式。

## 七、手动触发与后续定时

### 命令

```text
pnpm ai:daily               生成当天一期，不提交
pnpm ai:daily --force       覆盖当天已有的一期
pnpm ai:daily --date 2026-12-05  补指定日期
pnpm ai:daily --publish     生成后提交并推送
pnpm ai:daily --build       生成后跑一次生产构建
pnpm ai:daily --refresh     忽略缓存重新抓取
pnpm ai:daily:check         校验全部已生成的数据
```

`package.json` 增加两个脚本。

```json
{
  "ai:daily": "node scripts/ai-daily/run.mjs",
  "ai:daily:check": "node scripts/ai-daily/validate.mjs --all"
}
```

`.opencode/commands/ai-daily.md` 是一个便捷入口，不承担生成逻辑。它固定执行 `pnpm ai:daily`，把终端输出汇总成一段结果。`.opencode/commands/ai-daily-publish.md` 固定执行 `pnpm ai:daily --publish`。两个命令都不接受外部参数拼进 shell，避免命令注入。

### 手动流程

1. 在项目根目录运行 `pnpm ai:daily`。
2. 看终端输出的候选数、入选数、来源失败列表和本期摘要。
3. 需要预览时运行 `pnpm dev`，打开 `/ai-daily`。
4. 确认后运行 `pnpm ai:daily --publish`，或在已有数据上执行 `git add data/ai-daily src/lib/generated/ai-daily.ts public/search-index.json && git commit && git push`。
5. GitHub Actions 收到 push 后重新构建并部署。

因为生成发生在本地，提交这一步必须显式做，不能默认推送。

### 后续定时

定时触发只需要把 `pnpm ai:daily --publish` 挂到计划任务。可选方式有三种。

- Windows 任务计划程序，每天 07:00 运行，要求机器开着。
- OpenCode 的 automation，每天调用同一命令。
- 以后接入云端模型 key 后，改到 GitHub Actions 定时任务。

数据结构和页面不用改。

## 八、实现范围

### 新增文件

```text
scripts/ai-daily/
  sources.mjs          来源配置
  fetch.mjs            RSS、JSON API、HTML 列表抓取
  normalize.mjs        HTML 转文本、URL 规范化、日期解析
  score.mjs            规则打分、去重、候选选择
  compose.mjs          调用 OpenCode、解析 JSON、重试
  validate.mjs         数据校验与中文硬禁令检查
  run.mjs              命令行入口
  __fixtures__/        测试夹具
  *.test.mjs           node:test 单测
.opencode/agents/ai-daily-composer.md
.opencode/commands/ai-daily.md
.opencode/commands/ai-daily-publish.md
data/ai-daily/editions/YYYY-MM-DD.json
src/app/ai-daily/page.tsx
src/app/ai-daily/[date]/page.tsx
src/app/ai-daily/archive/page.tsx
src/components/ai-daily/AiDailyBrowser.tsx
src/lib/generated/ai-daily.ts   构建生成
docs/ai-daily.md                使用说明与来源维护
```

### 修改文件

```text
package.json                    新增脚本
scripts/build-indexes.mjs       生成日报数据与搜索条目
src/lib/search.ts               增加 daily 类型
src/components/search/SearchPageClient.tsx  增加筛选与图标
src/components/SiteNav.tsx      增加导航
src/app/sitemap.ts              增加日报路由
.gitignore                      忽略 .cache/ai-daily
```

### 不新增依赖

RSS 和 JSON 用 Node 内置 `fetch`，XML 用正则和轻量解析，HTML 转文本用脚本内的白名单剥离，测试用 `node:test`。不引入 `rss-parser`、`cheerio`、`jsdom`、`zod`。如果实现中发现正则解析不稳，再单独讨论是否加 `fast-xml-parser`。

## 九、验证

### 单测

- URL 规范化，去掉 `utm_*`、`ref`、尾斜杠。
- 标题相似度去重，同一事件不同标题能合并。
- 规则打分，落地案例高于融资新闻；微架构分析高于纯参数表；Infra 实践高于框架发布公告。
- 四栏配额，单栏不超过 4 条，某栏不足时空出的配额让给其他栏。
- arXiv Atom 解析，`cs.AR` 进微架构，`cs.DC` 进 Infra，标题和摘要能正确解码。
- 校验器能拒绝中文冒号、破折号、翻案句、原文没有的百分比。
- 数字归一化，`$1.2 billion` 能匹配 `12 亿美元`，`3nm` 能匹配 `3 纳米`，`45%` 不能匹配 `54%`。
- 日期窗口计算，首次 7 天，后续接上一期，最长 14 天；`--date` 的截止时间是目标日 07:00。
- `status: "thin"` 的期允许空条目，页面和归档能正常渲染。

### 端到端

1. 用固定夹具跑 `node scripts/ai-daily/run.mjs --fixture`，不联网、不调模型，生成一期样例。
2. 用真实来源跑一次 `pnpm ai:daily`，检查至少 4 条条目、至少两个栏目有内容、简报三条。
3. 跑 `pnpm ai:daily:check`，硬失败为零。
4. 跑 `pnpm build`，确认 `/ai-daily/index.html` 和日期页存在。
5. 跑 `node scripts/verify-build.mjs`。
6. 检查 `public/search-index.json` 包含日报条目，`sitemap.xml` 包含 `/ai-daily/`。
7. 在 `pnpm dev` 下检查桌面和窄屏，筛选、锚点、外链、深色模式正常。

### 人工抽查

- 随机抽三条，把摘要里的数字和原文对照。
- 检查厂商稿有没有被写成已验证事实。
- 检查简报三条是否分别来自不同栏目或有明确差异。
- 检查页面有没有把“最近一期”写成“今天”。

## 十、风险与对策

| 风险 | 影响 | 对策 |
|---|---|---|
| 来源改版或反爬 | 某类内容缺失 | 单源失败不阻塞，页面显示来源健康度，配置可快速替换 |
| Infra 或微架构来源偏少 | 某个栏目空 | 配额让给其他栏，页面标注本栏无达标内容，不跨栏硬凑 |
| 模型编数字 | 可信度受损 | 数字回查候选原文，带单位数字硬失败，重试一次 |
| 模型输出格式漂移 | 生成中断 | 严格 schema、提取 JSON、错误回灌重试、保留原始输出 |
| 抓取内容含提示注入 | 执行恶意指令 | 生成 agent 无工具权限，候选包标签，脚本只解析字段 |
| 手动触发间隔太久 | 页面显得停更 | 页头显示最近更新时间，窗口按上一期自动拉长，最长 14 天 |
| 同一天重复生成 | 数据被覆盖 | 默认拒绝，`--force` 才覆盖并备份 |
| 数据文件越积越多 | 构建变慢 | 搜索只收最近 60 期，页面仍保留全部日期页 |
| Windows 下 `opencode` 调用失败 | 生成中断 | 用 `shell: true` 启动，失败时打印候选路径和命令 |
| GitHub Pages 静态导出 | 无法运行时更新 | 生成后提交触发 Actions 重建，页面不依赖运行时 |

## 十一、已定决策与留给实现者

### 已定

- 路由用 `/ai-daily`，另有 `/ai-daily/[date]` 和 `/ai-daily/archive`，主导航增加入口。
- 页面标题用“AI 落地与系统研究日报”，导航标签用“AI 日报”。
- 四个栏目，硬科技落地、生产系统、AI Infra 与 Agent、芯片微架构。
- 研究和实践都收，研究类条目必须回答它改变了哪个设计取舍或系统指标，实践类条目必须给出规模、指标或限制。
- 四栏配额，单栏最多 4 条，某栏没有达标内容就留空并标注。
- 每期目标 8 到 12 条，最低 4 条，简报三到五条。
- 手动触发，默认不提交，`--publish` 才推送。
- 使用当前 OpenCode 默认模型，不引入额外 key。
- 生成 agent 无工具权限，脚本负责写文件和校验。
- 模型返回 `candidateId`，来源、日期、链接、`id` 和分数由脚本从候选复制或计算。
- 空期写 `status: "thin"` 的页面并进入归档，不跳过，不编内容。
- v1 只实现模型模式，`extractive` 字段保留但不实现。
- 数字校验用数值加单位归一化，允许中英文单位换算。
- 搜索按条目写，只收最近 60 期；归档页保留全部日期。
- `related`、`notes`、`sourceHealth` 都进 v1，分别显示在条目、列表末尾和右侧栏。
- 当天运行 `windowEnd` 取当前时间，补历史日期取目标日 23:59 `Asia/Shanghai`。
- `/ai-daily` 命令只负责调用本地脚本，不承担生成逻辑。
- 数据提交到仓库，构建期生成 TypeScript，不在浏览器抓取。
- 不做推送、不做独立条目页、不做评论。

### 留给实现者

- HTML 正文提取的具体白名单和截断长度，按实际源站调整。
- 标题相似度的阈值和聚类算法细节。
- 提示词的具体措辞和 few-shot 示例。
- 页面卡片间距、字号和栏目色的具体取值。
- `opencode run` 输出解析的容错细节。
- 是否在首页增加日报入口，留到页面跑通后再定。
