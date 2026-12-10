# AI 落地与系统研究日报

`/ai-daily` 是一个按日更新的静态栏目。生成发生在本地，页面只读构建期数据，不依赖运行时服务。

## 四个栏目

| 栏目 | 收什么 | 不收什么 |
|---|---|---|
| 硬科技落地 `hardtech` | 半导体、制造、检测、汽车、机器人、边缘设备、工业控制 | 只有愿景没有部署事实的厂商稿 |
| 生产系统 `production` | 云服务、企业软件、搜索推荐、风控、客服、代码助手 | 融资、人事、纯政策 |
| AI Infra 与 Agent `infra-agent` | 训练推理系统、调度、KV Cache、量化、智能体框架、工具调用、评测 | 纯刷榜；发版和框架短讯保留，但深度文章优先 |
| 芯片微架构 `microarchitecture` | CPU/GPU 微架构、缓存、互连、chiplet、HBM、ISA、加速器、性能建模 | 只有参数表没有设计取舍 |

每期目标 8 到 12 条，最低 4 条。四个栏目在来源允许时尽量都有内容，单栏最多 4 条。达标条目少于 4 条时生成 `status: "thin"` 的空期，页面明确写“本期没有达到门槛的条目”，不凑版面。

Infra/Agent 栏目保留 vLLM 发版、框架更新这类短讯，但机制级长文优先。深度条目的 `tags` 第一个是 `深度`，摘要 400 到 600 字，按机制、数字、取舍三段写；短讯 150 到 300 字。页面上深度条目会显示“深度”徽标，简报也会先选深度条目。

## 页面与订阅

- `/ai-daily` 是最新一期，页头有主题和 RSS 订阅入口。
- `/ai-daily/[date]` 是某一期，支持栏目、证据、来源、深度和关键词筛选。
- `/ai-daily/item/[id]` 是单条详情页，放完整摘要、为什么今天看、落地要点、一手来源块、同一事件的其他报道、上一条/下一条。
- `/ai-daily/archive` 按月份列出往期，每 10 期一页，第 2 页起走 `/ai-daily/archive/p/[page]`。
- `/ai-daily/topics` 是主题索引，列出所有标签和条目数。
- `/ai-daily/topic/[tag]` 是主题聚合页，跨期列出同一标签的条目。
- `/ai-daily/rss.xml` 是日报 RSS，输出最近 60 条，带标题、摘要、分类、标签和原文链接。

列表卡片现在显示阅读时长、来源和日期，标题进入单条详情页；卡片底部保留“阅读全文”和“读原文”。详情页的一手来源块会标出来源名、发布日期和原文链接，方便核验。侧栏有本期来源分布和来源健康度。

每期主条目之外还有“快讯”区，最多 8 条，每条 30 到 70 字，只写原文事实，带来源和原文链接。快讯由一次独立短调用生成，失败时留空，不影响主期。

## 生成命令

```bash
pnpm ai:daily                 # 生成当天一期，不提交
pnpm ai:daily --force         # 覆盖当天已有的一期
pnpm ai:daily --date 2026-12-05
pnpm ai:daily --publish       # 生成后 git add / commit / push
pnpm ai:daily --build         # 生成后跑一次 pnpm build
pnpm ai:daily --refresh       # 忽略抓取缓存
pnpm ai:daily --fixture       # 用本地夹具，不联网、不调模型
pnpm ai:daily:check           # 校验全部已生成的数据
```

生成脚本按栏目分批调用本机 OpenCode 的当前默认模型，每批只给 3 条候选，避免一次长候选列表把模型拖进长时间推理：

```text
opencode run --standalone --agent ai-daily-composer --file <prompt>
```

`--standalone` 让每次调用使用独立服务，不排进当前 OpenCode 共享服务的队列。`ai-daily-composer` 定义在 `.opencode/agents/ai-daily-composer.md`，没有任何工具权限，只输出 JSON。抓到的网页内容是不可信输入，脚本只解析 JSON 字段，不执行内容。

默认使用当前 OpenCode 默认模型。需要临时换模型时设置环境变量：

```bash
AI_DAILY_MODEL=opencode-go/glm-5.3-flash pnpm ai:daily
```

Windows PowerShell 用 `$env:AI_DAILY_MODEL='opencode-go/glm-5.3-flash'; pnpm ai:daily`。

也可以在 OpenCode 里用斜杠命令。

- `/ai-daily` 固定执行 `pnpm ai:daily`。
- `/ai-daily-publish` 固定执行 `pnpm ai:daily --publish`。

两个命令都不接受外部参数拼进 shell。

## 数据结构

每期一个文件：`data/ai-daily/editions/<date>.json`。

关键字段。

- `status`：`ok` 或 `thin`。
- `brief.itemIds`：今日简报引用的条目 id。
- `items[]`：每条包含 `category`、`title`、`summary`、`why`、`company`、`scenario`、`deployment`、`evidence`、`proof`、`keyFacts`、`tags`、来源链接、发布日期和分数。摘要目标 150 到 450 字，校验器允许 80 到 600 字。
- `sourceHealth`：每个源的成功状态和错误信息。
- `notes`：本期整体的证据提醒。

`src/lib/generated/ai-daily.ts` 由 `scripts/build-indexes.mjs` 从这些 JSON 生成，不要手改。

## 来源维护

来源配置在 `scripts/ai-daily/sources.mjs`。新增一个源。

1. 在 `SOURCES` 里增加对象，至少给出 `id`、`name`、`type`、`url`、`categories`、`weight`。
2. `type` 从 `rss`、`anthropic-news`、`hf-papers`、`arxiv`、`hn`、`github-releases` 里选。
3. `categories` 的第一个值是默认栏目，可以写多个。
4. 需要正文补全的源加 `enrich: true`；需要关键词过滤的源加 `include` 或 `exclude`。
5. 跑 `pnpm test:ai-daily`，再跑一次 `pnpm ai:daily` 看来源状态。

源失败不会拖垮整期。页面右侧会显示成功数和失败明细。

## 证据标注

- `evidence`：产线内嵌、生产系统、客户案例、厂商发布、论文预印本、独立分析。
- `proof`：一手披露、厂商自述、第三方验证、论文实验、未披露。

厂商自述不写成已验证事实。摘要里的数字必须能在候选原文里找到，带单位数字做中英文单位归一化后比较。

## 常见失败

- **某个源 403 或超时**：看 `sourceHealth`，换掉源或加浏览器级抓取，不影响其他源。
- **模型 JSON 解析失败**：看 `.cache/ai-daily/last-output.txt`，提示词或输出格式可能需要调整；脚本会自动重试一次。
- **数字回查失败**：模型写了原文没有的数字，校验器会拒绝；重跑或调整提示词。
- **当天已有数据**：加 `--force`，旧文件会备份到 `.cache/ai-daily/backup/`。

## 后续定时

当前是手动触发。要定时，只需要把 `pnpm ai:daily --publish` 挂到计划任务。

- Windows 任务计划程序，每天 07:00 运行，要求机器开着。
- OpenCode automation，每天调用同一命令。
- 以后接入云端模型 key 后，改到 GitHub Actions 定时任务。

数据结构和页面不用动。
