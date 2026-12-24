#!/usr/bin/env python3
"""检查中文成稿的硬禁令、句层通顺度、阅读契约与常见模型化形状。只报警或判失败，不自动改文。"""

from __future__ import annotations

import argparse
import collections
import re
import sys
from dataclasses import dataclass
from pathlib import Path


HARD_STOPS = (
    "说白了",
    "说穿了",
    "先说结论",
)

GENERIC_PAIN_OPENERS = (
    "你有没有遇到过",
    "你有没有碰到过",
    "你是否遇到",
    "相信你也遇到过",
    "很多人都有过",
)

LAYER_LABELS = (
    "新手",
    "高手",
    "入门",
    "进阶",
    "专家",
)

HARD_JARGON = (
    "赋能",
    "抓手",
    "商业闭环",
    "价值闭环",
    "能力沉淀",
    "拉通",
    "底层逻辑",
    "顶层设计",
    "认知跃迁",
    "价值释放",
    "能力建设",
    "降本增效",
    "内容矩阵",
    "全链路",
    "组合拳",
    "打开想象空间",
    "结构性机会",
    "关键命题",
    "深层逻辑",
    "技术底座",
    "公共底座",
    "技术主权",
    "单点风险",
    "主脊柱",
    "材料锚点",
    "认知增量",
    "迭代闭环",
)

CONTEXT_JARGON = (
    "沉淀",
    "颗粒度",
    "对齐",
    "协同",
    "链路",
    "生态位",
    "心智",
    "范式",
    "方法论",
    "核心变量",
    "打法",
    "想象空间",
    "闭环",
    "不丢",
)

# 写作流程术语。这些词是规范里的内部简称，说文章怎么写，本不该出现在成稿正文。
# 其中不少有技术本义（量化的尺子、统计口径、网络骨架、函数钩子、技术蓝图），
# 所以只警告，是否泄漏交人工按语境判断。替换表见 docs/writing-guide.md 第五节。
CRAFT_TERMS = (
    "尺子",
    "口径",
    "落地提醒",
    "问题链",
    "句链",
    "术语链",
    "主手法",
    "写时红牌",
    "材料清单",
    "句链清单",
    "收口标题",
)

LYRIC_WORDS = (
    "安放",
    "抵达",
    "微光",
    "褶皱",
    "丰盈",
    "滚烫",
    "轻盈",
    "赤裸",
    "剥开",
)

ROAD_SIGNS = (
    "更微妙的是",
    "还有一层",
    "只说对了一半",
    "值得注意的是",
    "需要指出的是",
    "从某种意义上说",
)

ROAD_STRIP_CHARS = "。！？!? \n"

FORBIDDEN_PUNCTUATION = {
    "：": "中文冒号",
    ":": "英文冒号",
    "—": "破折号",
    "–": "连接号式破折号",
}

PIVOT_PATTERNS = (
    re.compile(r"(?:并)?不是[^。！？\n]{0,90}而是"),
    re.compile(r"并非[^。！？\n]{0,90}而是"),
    re.compile(r"不在于[^。！？\n]{0,90}而在于"),
    re.compile(r"与其说[^。！？\n]{0,90}(?:不如|毋宁|倒不如)"),
    re.compile(r"[。！？!?]\s*而是"),
    re.compile(r"表面(?:上)?[^。！？\n]{0,90}(?:其实|实际|实则)"),
    re.compile(r"看似[^。！？\n]{0,90}(?:其实|实际|实则)"),
)

SEMANTIC_PIVOT_PATTERNS = (
    re.compile(r"(?:总|一直|曾|都)?以为[^！？\n]{2,60}?(?:其实|才发现|才明白|才知道|后来才)"),
    re.compile(r"(?:总|都|一直)以为[^！？\n]{2,60}?[。，](?:可|但|其实)"),
    re.compile(r"回头(?:看|一看)?才(?:发现|明白|知道)"),
    re.compile(r"(?:并)?不是[^。！？\n]{1,40}，(?:更|才)?是[^，。！？\n]"),
    re.compile(r"从来(?:都)?(?:不是|与[^。！？，\n]{1,12}无关)"),
    re.compile(r"答案(?:是否定的|恰恰相反)|恰恰相反"),
    re.compile(r"表面(?:上)?[^！？\n]{0,60}。[^！？\n]{0,12}(?:其实|实际|实则)"),
    re.compile(r"看似[^！？\n]{0,60}。[^！？\n]{0,12}(?:其实|实际|实则)"),
    re.compile(r"[^，。！？\n]{1,12}不重要，(?:重要|要紧)的是"),
    re.compile(r"真正[^，。！？\n]{0,16}的(?:，)?是"),
    re.compile(r"不只(?:是)?[^。！？\n]{0,90}(?:还|也)"),
)

NOMINALIZATION_PATTERNS = (
    re.compile(r"进行(?:了|一次|一场|着)?[^。，！？\n]{0,10}(?:调整|优化|升级|分析|讨论|沟通|梳理|复盘|迭代|探索|尝试|思考|规划|布局)"),
    re.compile(r"实现了?[^。，！？\n]{0,14}的?[^。，！？\n]{0,6}(?:提升|增长|突破|转变|跃升|落地)"),
    re.compile(r"完成了?对[^。，！？\n]{0,16}的"),
    re.compile(r"起到了?[^。，！？\n]{0,12}的?作用"),
    re.compile(r"具有[^。，！？\n]{0,10}(?:意义|价值)"),
)

PLACEHOLDER_PATTERNS = (
    re.compile(
        r"\[(?:TBD|TODO|FIXME|XXX|citation needed|待核验|待确认|待补充|待验证|待核实|需核实|需确认|需要补充|需要核实)(?:\s*[:：]\s*[^\]\n]{0,12})?\]",
        re.IGNORECASE,
    ),
    re.compile(
        r"[（(](?:TBD|TODO|FIXME|XXX|citation needed|待核验|待确认|待补充|待验证|待核实|需核实|需确认|需要补充|需要核实)(?:\s*[:：]\s*[^）)\n]{0,12})?[）)]",
        re.IGNORECASE,
    ),
)

OVERCLAIM_WORDS = (
    "首次提出",
    "首次实现",
    "首次发布",
    "首创",
    "最先进",
    "最领先",
    "业界领先",
    "世界领先",
    "行业领先",
    "显著提升",
    "显著提高",
    "大幅提升",
    "大幅提高",
    "巨大提升",
    "革命性",
    "突破性",
    "颠覆性",
    "里程碑式",
    "彻底解决",
    "完全解决",
    "遥遥领先",
)

REAL_STATE_MARKERS = (
    "已实现",
    "已发布",
    "已开放",
    "已上线",
    "已完成",
    "已支持",
    "实测",
)

PLAN_STATE_MARKERS = (
    "将提供",
    "将发布",
    "将上线",
    "预计",
    "即将",
    "规划中",
    "计划中",
)

CONJUNCTIONS = (
    "因为",
    "所以",
    "但是",
    "然而",
    "同时",
    "此外",
    "而且",
    "并且",
    "因此",
    "不仅",
)

# 句链检查用的逻辑承接词。避开 SOFT_MARKERS 里的洞察路标，避免同一处重复警告。
LOGIC_MARKERS = (
    "因为", "所以", "但是", "然而", "于是", "结果", "因此", "不过",
    "相比之下", "例如", "比如", "也就是说", "接着", "随后", "然后",
    "同时", "并且", "而且", "由于", "为了", "一旦", "只要", "只有",
    "除非", "如果", "那么", "反过来", "进一步", "回到",
)

SYMPTOM_WORDS = (
    "报错", "等待", "失败", "漂移", "抖动", "装不下", "跑不动", "卡在",
    "延迟", "溢出", "超时", "不够", "慢",
)

CONSEQUENCE_WORDS = (
    "只能", "得等", "多花", "上不去", "被拖", "拖垮", "掉下来", "停住",
    "卡住", "问题", "瓶颈", "代价", "装不下", "拆到", "怎么办",
)

# 阅读契约（冲突—量化—承诺 / TL;DR / 观点型标题 / 图表密度 / 代码体量）
CONFLICT_PATTERNS = (
    re.compile(r"[？?]"),
    re.compile(r"却|但|反而|不升反降|明明|先是|指标涨了"),
    re.compile(r"为什么|卡在哪|卡在|装不下|跑不动|掉下来|断崖|空转|抖动|失败"),
)
PROMISE_WORDS = (
    "脚本", "表", "判断", "拆解", "带走", "能跑", "可运行",
    "方法", "路径", "边界", "代价", "验证", "排查", "算清", "复算",
)
STRUCTURE_PREVIEW = ("下面先", "下面将", "先看", "本文先", "接下来先")
NARRATIVE_DESCRIPTION = ("从一张", "用初学者能跟上的顺序", "讲清 PCIe", "现场出发")
PREDICATE_MARKERS = (
    "为什么", "怎么", "如何", "卡在", "补", "省", "花", "决定", "失效",
    "该", "把", "让", "是", "有", "走", "压", "降", "升", "搬", "读",
    "写", "算", "能", "要", "会", "不", "用", "值", "关", "落", "变",
    "成", "哪", "谁", "何时", "边界", "代价", "适用", "转向", "拖",
)
PROPER_NOUN_PATTERN = re.compile(r"\b[A-Z][A-Za-z0-9+]{2,}\b")
REFERENCE_HEADINGS = ("参考资料", "参考文献", "来源", "引用来源", "附录")

ROAD_SIGN_PATTERNS = (
    re.compile(
        rf"(?:^|[。！？!?]\s*){re.escape(ROAD_SIGNS[0])}[^。！？!?\n]{{0,24}}",
        re.MULTILINE,
    ),
    re.compile(
        rf"(?:^|[。！？!?]\s*){re.escape(ROAD_SIGNS[1])}(?=(?:更|原因|问题|意思|考虑|变化|逻辑|价值|作用|风险|影响|值得|很少|不容易|常被|往往))[^。！？!?\n]{{0,24}}",
        re.MULTILINE,
    ),
    *(
        re.compile(
            rf"(?:^|[。！？!?]\s*){re.escape(phrase)}[^。！？!?\n]{{0,24}}",
            re.MULTILINE,
        )
        for phrase in ROAD_SIGNS[2:]
    ),
)

SOFT_MARKERS = (
    "真正",
    "本质上",
    "更深层次",
    "归根结底",
    "换句话说",
    "不可否认",
    "核心是",
    "关键在于",
    "这意味着",
)

REPEATED_OPENERS = (
    "其实",
    "不过",
    "当然",
    "所以",
    "但是",
    "后来",
    "当时",
    "很多人",
    "问题是",
    "更重要的是",
    "说到这里",
)

LEFT_BRANCH_PATTERNS = (
    re.compile(r"(?:^|[。！？]\s*)在[^，。！？\n]{12,70}(?:以后|之后|之前|以前|过程中|情况下|背景下)，"),
    re.compile(r"(?:^|[。！？]\s*)那些[^，。！？\n]{10,60}的[^，。！？\n]{2,30}[，。]"),
    re.compile(r"(?:^|[。！？]\s*)(?:真正|最终|最后)让[^，。！？\n]{8,70}的，是"),
)

# 写作过程泄漏。标志句式见 docs/writing-guide.md “正文不写两类句子”。
# 元叙述是作者点评自己写的句子，核对日志是作者查材料、对数字的动作。
META_NARRATION_PATTERNS = (
    re.compile(r"这句话[^。！？\n]{0,30}"),
    re.compile(r"这段话[^。！？\n]{0,30}"),
    re.compile(r"上面这段[^。！？\n]{0,30}"),
    re.compile(r"这一段[^。！？\n]{0,30}"),
    re.compile(r"[^。！？\n]{0,12}放回各自的位置"),
    re.compile(r"[^。！？\n]{0,12}解释了为什么现代"),
)

VERIFICATION_LOG_PATTERNS = (
    re.compile(r"放在一起核对"),
    re.compile(r"把[^。！？\n]{2,20}和[^。！？\n]{2,20}核对"),
    re.compile(r"对着[^。！？\n]{2,20}看一遍"),
    re.compile(r"查过哪些库"),
    re.compile(r"拿[^。！？\n]{2,20}对了一遍"),
)

METAPHOR_FIELDS = {
    "温度": ("降温", "升温", "冷却", "余温", "温度最高"),
    "生死战争": ("杀死", "死因", "枪响", "开火", "战场", "引爆", "弹药"),
    "建筑灾害": ("坍塌", "崩塌", "地基", "砖头", "支柱", "废墟"),
    "仓储租赁": ("仓库", "库房", "租金", "取货", "入库", "库存"),
    "道路竞赛": ("赛道", "跑道", "岔路", "十字路口", "终点线", "门票"),
    "机器器官": ("齿轮", "引擎", "发动机", "血管", "骨架", "肌肉"),
    "海洋航行": ("蓝海", "浪潮", "潮水", "航船", "灯塔", "彼岸"),
}


@dataclass
class Paragraph:
    position: int
    text: str
    han: int
    sentences: int


def han_count(text: str) -> int:
    return len(re.findall(r"[\u4e00-\u9fff]", text))


def line_number(text: str, position: int) -> int:
    return text.count("\n", 0, position) + 1


def excerpt(value: str, width: int = 72) -> str:
    value = re.sub(r"\s+", " ", value).strip()
    return value if len(value) <= width else value[: width - 1] + "…"


def mask_non_prose(text: str) -> str:
    """屏蔽代码、网址和机器元数据，同时保留字符位置与换行。"""

    def mask(match: re.Match[str]) -> str:
        return "".join("\n" if char == "\n" else " " for char in match.group())

    patterns = (
        re.compile(r"\A---\s*\n.*?\n---\s*(?:\n|\Z)", re.DOTALL),
        # 多行 Mermaid 组件：chart 里的 CSS、时序图消息都是图语法，不是散文。
        # 以模板字符串的反引号为界，避免吞掉组件之后的正文。
        re.compile(r"<MermaidDiagram\b[^`]*`[\s\S]*?`\}\s*/>", re.DOTALL),
        re.compile(r"```.*?```", re.DOTALL),
        re.compile(r"`[^`\n]*`"),
        re.compile(r"\]\([^\n)]*\)"),
        # 任意 URI scheme，覆盖 viking://、git:// 等非 http 场景
        re.compile(r"\b[A-Za-z][A-Za-z0-9+.-]*://[^\s)>]+"),
        # 斜杠命令，如 /opsx:propose，以及 12:30 这类时刻写法
        re.compile(r"(?<![\w/>])/[A-Za-z][\w.-]*:[A-Za-z][\w.-]*"),
        re.compile(r"\b\d{1,2}:\d{2}\b"),
        re.compile(r"<[^>\n]+>"),
    )
    masked = text
    for pattern in patterns:
        masked = pattern.sub(mask, masked)

    def mask_table_colons(match: re.Match[str]) -> str:
        # 表格整行视作字段区（规范明确「字段除外」），但提示性冒号仍要拦。
        row = match.group()
        chars = [" " if ch in ":：" else ch for ch in row]
        for prompt in re.finditer(r"(?:一句话总结|先说结论|结论|注意|要点|小结|提示)[:：]", row):
            chars[prompt.end() - 1] = prompt.group()[-1]
        return "".join(chars)

    masked = re.compile(r"^\s*\|[^\n]*\|\s*$", re.MULTILINE).sub(
        mask_table_colons, masked
    )
    return masked


def non_overlapping_terms(text: str, terms: tuple[str, ...]):
    matches = []
    occupied = []
    for term in sorted(terms, key=len, reverse=True):
        for match in re.finditer(re.escape(term), text):
            start, end = match.span()
            if any(start < old_end and end > old_start for old_start, old_end in occupied):
                continue
            matches.append((start, term))
            occupied.append((start, end))
    return sorted(matches)


def all_matches(text: str, patterns: tuple[re.Pattern[str], ...]):
    matches = []
    for pattern in patterns:
        matches.extend(pattern.finditer(text))
    return sorted(matches, key=lambda match: match.start())


def _dedupe_overlaps(matches):
    """重叠命中只留覆盖最长的一处，避免同句被多个模式重复计数。"""

    kept = []
    for match in sorted(matches, key=lambda item: (item.start(), -(item.end() - item.start()))):
        if any(match.start() < last.end() for last in kept):
            continue
        kept.append(match)
    return kept


def writing_process_leaks(text: str):
    """找出元叙述和核对日志，两类句子都属于写作过程，不进成稿。"""

    meta = _dedupe_overlaps(all_matches(text, META_NARRATION_PATTERNS))
    logs = _dedupe_overlaps(all_matches(text, VERIFICATION_LOG_PATTERNS))
    return meta, logs


def heavy_de_sentences(text: str):
    """找出主干可能被多个“的”压到后面的长句。"""

    matches = []
    pattern = re.compile(r"[^。！？!?\n]+(?:[。！？!?]|$)")
    for match in pattern.finditer(text):
        value = match.group()
        if han_count(value) >= 38 and value.count("的") >= 4:
            matches.append(match)
    return matches


def anaphora_runs(text: str, minimum: int = 3):
    """找出同一句里三个以上小句用同一个开头的排比。"""

    matches = []
    for sentence in re.finditer(r"[^。！？!?\n]+(?:[。！？!?]|$)", text):
        clauses = [
            clause.strip()
            for clause in re.split(r"[，、；,;]", sentence.group())
            if han_count(clause) >= 3
        ]
        if len(clauses) < minimum:
            continue
        run = 1
        for previous, current in zip(clauses, clauses[1:]):
            if previous[:2] == current[:2] and re.match(r"[一-鿿]{2}", current):
                run += 1
                if run >= minimum:
                    matches.append(sentence)
                    break
            else:
                run = 1
    return matches


def sentence_length_cv(text: str):
    """句长变异系数。人写的长短句差距大，模型的句长彼此接近。"""

    lengths = [
        han_count(match.group())
        for match in re.finditer(r"[^。！？!?\n]+[。！？!?]", text)
        if han_count(match.group()) >= 4
    ]
    if len(lengths) < 12:
        return None
    mean = sum(lengths) / len(lengths)
    if mean == 0:
        return None
    variance = sum((value - mean) ** 2 for value in lengths) / len(lengths)
    return (variance ** 0.5) / mean, len(lengths)


def bracket_highlights(text: str):
    """「」括起来的短语。太密说明在批量造金句。"""

    return list(re.finditer(r"[「『][^」』\n]{1,6}[」』]", text))


def prose_paragraphs(text: str) -> list[Paragraph]:
    paragraphs = []
    cursor = 0
    for block in re.split(r"\n\s*\n", text):
        position = text.find(block, cursor)
        cursor = max(position + len(block), cursor)
        clean = re.sub(r"[>*_`]", "", block).strip()
        if not clean or clean.startswith(("#", "http", "![", "```")):
            continue
        if re.match(r"^(?:[-+*]|\d+[.、])\s", clean):
            continue
        count = han_count(clean)
        if count < 4:
            continue
        sentences = max(1, len(re.findall(r"[。！？!?]", clean)))
        paragraphs.append(Paragraph(position, clean, count, sentences))
    return paragraphs


def state_mixing_paragraphs(text: str):
    """同一段里真实状态词与计划状态词并存，可能把计划写成了事实。"""

    matches = []
    cursor = 0
    for block in re.split(r"\n\s*\n", text):
        position = text.find(block, cursor)
        cursor = max(position + len(block), cursor)
        real = [term for term in REAL_STATE_MARKERS if term in block]
        plan = [term for term in PLAN_STATE_MARKERS if term in block]
        if real and plan:
            matches.append((position, block, real, plan))
    return matches


def layer_label_clusters(text: str):
    """同一段出现两个以上水平分层标签，可能把文章切成新手/高手/专家三层。"""

    matches = []
    cursor = 0
    for block in re.split(r"\n\s*\n", text):
        position = text.find(block, cursor)
        cursor = max(position + len(block), cursor)
        labels = [term for term in LAYER_LABELS if term in block]
        if len(labels) >= 2:
            matches.append((position, labels))
    return matches


def metaphor_cluster(text: str, distance: int = 800):
    hits = []
    for field, words in METAPHOR_FIELDS.items():
        for word in words:
            for match in re.finditer(re.escape(word), text):
                hits.append((match.start(), field, word))
    hits.sort()
    for index, (start, _, _) in enumerate(hits):
        window = [hit for hit in hits[index:] if hit[0] - start <= distance]
        fields = {hit[1] for hit in window}
        if len(fields) >= 3:
            return window, fields
    return None


def short_streak(paragraphs: list[Paragraph], limit: int = 4):
    streak = []
    for paragraph in paragraphs:
        if paragraph.han <= 24 and paragraph.sentences <= 1:
            streak.append(paragraph)
            if len(streak) >= limit:
                return streak
        else:
            streak = []
    return None


def opener_counts(paragraphs: list[Paragraph]):
    counts = collections.Counter()
    examples = {}
    for paragraph in paragraphs:
        value = paragraph.text.lstrip("“‘\"（(")
        for opener in REPEATED_OPENERS:
            if value.startswith(opener):
                counts[opener] += 1
                examples.setdefault(opener, paragraph.position)
                break
    return counts, examples


def short_sentence_runs(paragraphs: list[Paragraph], limit: int = 12, minimum: int = 3):
    """段内连续短句。短句连打可能是口语鼓点，也可能是句链断裂。"""

    runs = []
    for paragraph in paragraphs:
        current = []
        for match in re.finditer(r"[^。！？!?\n]+[。！？!?]", paragraph.text):
            value = match.group()
            length = han_count(value)
            if 4 <= length <= limit:
                current.append(value)
                if len(current) >= minimum:
                    runs.append((paragraph.position, current[:]))
                    current = []
            else:
                current = []
    return runs


def logic_gap_paragraphs(paragraphs: list[Paragraph], ratio: float = 0.6, minimum: int = 3):
    """短句占多数却没有逻辑承接词的段落。"""

    results = []
    for paragraph in paragraphs:
        sentences = [
            match.group()
            for match in re.finditer(r"[^。！？!?\n]+[。！？!?]", paragraph.text)
        ]
        if len(sentences) < minimum:
            continue
        short = sum(1 for sentence in sentences if han_count(sentence) <= 12)
        if short / len(sentences) < ratio:
            continue
        if any(marker in paragraph.text for marker in LOGIC_MARKERS):
            continue
        results.append((paragraph.position, len(sentences), short))
    return results


def opening_hook(paragraphs: list[Paragraph]):
    """开场钩子三要素。脚本只做粗筛，结论交人工确认。"""

    if not paragraphs:
        return None
    first = paragraphs[0]
    head = first.text[:180]
    missing = []
    if not re.search(r"\d", head) and not any(word in head for word in SYMPTOM_WORDS):
        missing.append("可感数字或症状")
    if not any(word in head for word in CONSEQUENCE_WORDS):
        missing.append("后果或待解问题")
    return (first.position, missing) if missing else None


def frontmatter_text(text: str) -> tuple[str, int]:
    match = re.match(r"\A---\s*\n(.*?)\n---\s*(?:\n|\Z)", text, re.DOTALL)
    return (match.group(1), match.end()) if match else ("", 0)


def parse_frontmatter_field(fm: str, key: str) -> str:
    match = re.search(rf"^{re.escape(key)}:\s*(.+)$", fm, re.MULTILINE)
    if not match:
        return ""
    value = match.group(1).strip()
    return value.strip('"\'') if value[0] in "\"'" and value[-1] == value[0] else value


def parse_tldr(fm: str) -> list[str]:
    match = re.search(r"^tldr:\s*\n((?:\s+-\s+.*\n?)+)", fm, re.MULTILINE)
    if not match:
        return []
    return [
        line.strip()[2:].strip().strip('"\'')
        for line in match.group(1).splitlines()
        if re.match(r"^\s+-\s+", line)
    ]


def has_conflict(value: str) -> bool:
    return any(pattern.search(value) for pattern in CONFLICT_PATTERNS)


def has_quant_anchor(value: str) -> bool:
    return bool(re.search(r"\d", value))


def has_promise(value: str) -> bool:
    return any(word in value for word in PROMISE_WORDS)


def proper_noun_stack(value: str) -> int:
    return len(set(PROPER_NOUN_PATTERN.findall(value[:100])))


def heading_lines(prose: str) -> list[str]:
    return re.findall(r"^##\s+(.+?)\s*$", prose, re.MULTILINE)


def code_block_lengths(text: str):
    """返回 (语言, 行数, 起始行, 是否高亮关键行)。"""
    results = []
    for match in re.finditer(r"^```(\w*)([^\n]*)\n(.*?)^```", text, re.MULTILINE | re.DOTALL):
        language, meta, body = match.group(1), match.group(2), match.group(3)
        lines = [line for line in body.splitlines() if line.strip()]
        results.append(
            (language, len(lines), line_number(text, match.start()), bool(re.search(r"\{\d", meta)))
        )
    return results


def visual_density(body: str) -> tuple[int, int, list[tuple[int, int, int]]]:
    """返回 (图数, 全文汉字数, [(节起始行, 节汉字数, 节图数)])。"""
    han = han_count(body)
    visuals = len(re.findall(r"<MermaidDiagram\b", body)) + len(re.findall(r"!\[", body))
    sections = []
    starts = [match.start() for match in re.finditer(r"(?=^##\s+)", body, re.MULTILINE)]
    for index, start in enumerate(starts):
        end = starts[index + 1] if index + 1 < len(starts) else len(body)
        part = body[start:end]
        section_han = han_count(part)
        section_visuals = len(re.findall(r"<MermaidDiagram\b", part)) + len(re.findall(r"!\[", part))
        sections.append((body.count("\n", 0, start) + 1, section_han, section_visuals))
    return visuals, han, sections


def numeric_table_rows(body: str) -> int:
    """统计带数字单元格的表格行数，用来粗筛手算对照表。"""
    rows = 0
    for line in body.splitlines():
        if line.startswith("|") and line.endswith("|") and re.search(r"\d", line):
            rows += 1
    return rows


def read_text(path: str) -> str:
    if path == "-":
        return sys.stdin.read()
    return Path(path).read_text(encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="检查中文成稿的硬禁令与模型化形状")
    parser.add_argument("path", help="Markdown 或文本文件路径。使用 - 从标准输入读取")
    parser.add_argument(
        "--strict-method",
        action="store_true",
        help="按阅读契约把 TL;DR、三段式、标题、代码体量、图表密度与边界专节判为失败",
    )
    args = parser.parse_args()
    strict = args.strict_method

    try:
        text = read_text(args.path)
    except (OSError, UnicodeError) as error:
        print(f"无法读取稿件。{error}", file=sys.stderr)
        return 2

    prose = mask_non_prose(text)
    total_han = han_count(prose)
    if total_han == 0:
        print("没有检测到汉字。", file=sys.stderr)
        return 2

    failures = []
    warnings = []

    quote_colons = []
    for symbol, label in FORBIDDEN_PUNCTUATION.items():
        matches = list(re.finditer(re.escape(symbol), prose))
        if symbol in ("：", ":"):
            hard = []
            for match in matches:
                tail = prose[match.end() : match.end() + 2].lstrip()
                if tail[:1] in ("「", "『", "“", "‘", '"'):
                    quote_colons.append(match)
                else:
                    hard.append(match)
            matches = hard
        if matches:
            lines = "、".join(str(line_number(text, match.start())) for match in matches[:8])
            failures.append(f"{label}共 {len(matches)} 处，出现在第 {lines} 行。")
    if quote_colons:
        lines = "、".join(
            str(line_number(text, match.start())) for match in quote_colons[:8]
        )
        warnings.append(
            f"引出原话的冒号 {len(quote_colons)} 处，第 {lines} 行。确认引号里确实是原话，且不是提示性用法。"
        )

    stop_matches = non_overlapping_terms(prose, HARD_STOPS)
    for position, phrase in stop_matches:
        failures.append(f"硬停词，第 {line_number(text, position)} 行，{phrase}")

    jargon_matches = non_overlapping_terms(prose, HARD_JARGON)
    for position, phrase in jargon_matches:
        failures.append(f"黑话，第 {line_number(text, position)} 行，{phrase}")

    context_jargon_matches = non_overlapping_terms(prose, CONTEXT_JARGON)
    hard_spans = [
        (position, position + len(phrase)) for position, phrase in jargon_matches
    ]
    context_jargon_matches = [
        (position, phrase)
        for position, phrase in context_jargon_matches
        if not any(
            position < end and position + len(phrase) > start
            for start, end in hard_spans
        )
    ]
    if context_jargon_matches:
        samples = "、".join(
            dict.fromkeys(phrase for _, phrase in context_jargon_matches)
        )
        lines = "、".join(
            dict.fromkeys(
                str(line_number(text, position))
                for position, _ in context_jargon_matches[:8]
            )
        )
        warnings.append(
            f"有 {len(context_jargon_matches)} 处词语需要结合语境判断。"
            f"第 {lines} 行出现 {samples}。本义准确时保留，用来抬价时改写。"
        )

    craft_matches = non_overlapping_terms(prose, CRAFT_TERMS)
    if craft_matches:
        samples = "、".join(dict.fromkeys(phrase for _, phrase in craft_matches))
        lines = "、".join(
            dict.fromkeys(
                str(line_number(text, position)) for position, _ in craft_matches[:8]
            )
        )
        warnings.append(
            f"有 {len(craft_matches)} 处写作流程术语，第 {lines} 行出现 {samples}。"
            "说文章怎么写就是泄漏，按 docs/writing-guide.md 第五节的替换表改写；"
            "说技术本身怎么运作（量化的尺子、统计口径、网络骨架等）可保留。"
        )

    road_signs = all_matches(prose, ROAD_SIGN_PATTERNS)
    for match in road_signs:
        failures.append(
            f"模型路标，第 {line_number(text, match.start())} 行，"
            f"“{excerpt(match.group().lstrip(ROAD_STRIP_CHARS))}”"
        )

    pivots = all_matches(prose, PIVOT_PATTERNS)
    for match in pivots:
        failures.append(
            f"禁用翻案句，第 {line_number(text, match.start())} 行，"
            f"“{excerpt(match.group())}”"
        )

    occupied_spans = [match.span() for match in pivots]
    semantic_pivots = []
    for match in all_matches(prose, SEMANTIC_PIVOT_PATTERNS):
        if any(
            match.start() < end and match.end() > start
            for start, end in occupied_spans
        ):
            continue
        semantic_pivots.append(match)
        occupied_spans.append(match.span())
    for match in semantic_pivots:
        warnings.append(
            f"疑似翻案腔变形，第 {line_number(text, match.start())} 行，"
            f"“{excerpt(match.group(), 44)}”。先立误解再推翻就改成正面陈述，正常用法保留。"
        )

    anaphoras = anaphora_runs(prose)
    for match in anaphoras[:4]:
        warnings.append(
            f"三连以上同构排比，第 {line_number(text, match.start())} 行，"
            f"“{excerpt(match.group(), 44)}”。留两项，第三项换说法或删掉。"
        )

    lyric_matches = non_overlapping_terms(prose, LYRIC_WORDS)
    if len(lyric_matches) >= 2:
        samples = "、".join(dict.fromkeys(term for _, term in lyric_matches))
        warnings.append(
            f"模型偏爱的抒情词 {len(lyric_matches)} 处。{samples}。"
            "写具体事物时保留，给抽象概念穿衣服时删掉。"
        )

    nominalizations = all_matches(prose, NOMINALIZATION_PATTERNS)
    for match in nominalizations[:4]:
        warnings.append(
            f"名词化句式，第 {line_number(text, match.start())} 行，"
            f"“{excerpt(match.group(), 36)}”。还原成直接的动词。"
        )

    conjunction_hits = non_overlapping_terms(prose, CONJUNCTIONS)
    if total_han >= 600 and len(conjunction_hits) * 1000 / total_han > 7:
        samples = "、".join(
            f"{term} {count} 次"
            for term, count in collections.Counter(
                term for _, term in conjunction_hits
            ).most_common(4)
        )
        warnings.append(
            f"连词密度偏高，每千字 {len(conjunction_hits) * 1000 // total_han} 个。{samples}。"
            "只删冗余连词，因果、转折、递进、例证四类要保留。"
        )

    highlights = bracket_highlights(prose)
    highlight_limit = max(3, total_han // 700)
    if len(highlights) > highlight_limit:
        samples = "、".join(dict.fromkeys(match.group() for match in highlights[:6]))
        warnings.append(
            f"「」括起的短语共 {len(highlights)} 处。{samples}。太密说明在批量造金句。"
        )

    cv_result = sentence_length_cv(prose)
    if cv_result and cv_result[0] < 0.42:
        warnings.append(
            f"全文 {cv_result[1]} 个句子长度过于接近（变异系数 {cv_result[0]:.2f}）。"
            "人写的段落里十个字的句子会挨着四十个字的句子，放开几句，压短几句。"
        )

    marker_matches = non_overlapping_terms(prose, SOFT_MARKERS)
    marker_limit = max(2, total_han // 900)
    if len(marker_matches) > marker_limit:
        samples = "、".join(dict.fromkeys(term for _, term in marker_matches))
        warnings.append(
            f"洞察路标共 {len(marker_matches)} 处，当前提醒线为 {marker_limit} 处。"
            f"重点检查 {samples}。"
        )

    generic_pain_matches = non_overlapping_terms(prose, GENERIC_PAIN_OPENERS)
    if generic_pain_matches:
        samples = "、".join(dict.fromkeys(term for _, term in generic_pain_matches))
        lines = "、".join(
            dict.fromkeys(
                str(line_number(text, position))
                for position, _ in generic_pain_matches[:8]
            )
        )
        warnings.append(
            f"泛化痛点提问，第 {lines} 行出现 {samples}。"
            "问题前置要落到具体症状、报错、数字或亲历动作，不要用泛化提问代替。"
        )

    layer_label_matches = layer_label_clusters(prose)
    if layer_label_matches:
        details = "；".join(
            f"第 {line_number(text, position)} 行出现 {'、'.join(labels)}"
            for position, labels in layer_label_matches[:4]
        )
        warnings.append(
            f"水平分层标签，{details}。"
            "分层按内容深度排，不贴新手、高手、入门、进阶、专家标签。"
        )

    left_branches = all_matches(prose, LEFT_BRANCH_PATTERNS)
    left_limit = max(2, total_han // 1200)
    if len(left_branches) > left_limit:
        samples = "；".join(
            f"第 {line_number(text, match.start())} 行“{excerpt(match.group(), 44)}”"
            for match in left_branches[:4]
        )
        warnings.append(
            f"长前置成分共 {len(left_branches)} 处，可能让主干来得太晚。{samples}"
        )

    dense_de = heavy_de_sentences(prose)
    dense_de_limit = max(1, total_han // 1500)
    if len(dense_de) > dense_de_limit:
        samples = "；".join(
            f"第 {line_number(text, match.start())} 行“{excerpt(match.group(), 44)}”"
            for match in dense_de[:4]
        )
        warnings.append(
            f"有 {len(dense_de)} 个长句包含四个以上的“的”，可能要先交代人和动作。{samples}"
        )

    placeholder_matches = all_matches(prose, PLACEHOLDER_PATTERNS)
    for match in placeholder_matches:
        failures.append(
            f"占位标记，第 {line_number(text, match.start())} 行，"
            f"“{excerpt(match.group())}”。无来源声明先检索，找不到就改写或删除，绝不打标签。"
        )

    meta_leaks, log_leaks = writing_process_leaks(prose)
    if meta_leaks:
        samples = "；".join(
            f"第 {line_number(text, match.start())} 行“{excerpt(match.group(), 40)}”"
            for match in meta_leaks[:4]
        )
        warnings.append(
            f"元叙述 {len(meta_leaks)} 处，作者在点评自己写的句子。{samples}。"
            "删掉以这句话、这段话、上面这段开头的句子，正文不会少信息。"
        )
    if log_leaks:
        samples = "；".join(
            f"第 {line_number(text, match.start())} 行“{excerpt(match.group(), 40)}”"
            for match in log_leaks[:4]
        )
        warnings.append(
            f"核对日志 {len(log_leaks)} 处，作者把查材料的动作写进正文。{samples}。"
            "把核对后哪条判断成立写进正文，核对动作留在材料清单，不影响结论的口径差整句删。"
        )

    overclaim_matches = non_overlapping_terms(prose, OVERCLAIM_WORDS)
    if overclaim_matches:
        samples = "、".join(dict.fromkeys(phrase for _, phrase in overclaim_matches))
        lines = "、".join(
            dict.fromkeys(
                str(line_number(text, position)) for position, _ in overclaim_matches[:8]
            )
        )
        warnings.append(
            f"有 {len(overclaim_matches)} 处过度声称词。第 {lines} 行出现 {samples}。"
            "声称强度不超过证据强度，强词只配 L1 证据，拿不准就降级措辞。"
        )

    state_mixes = state_mixing_paragraphs(prose)
    for position, block, real, plan in state_mixes[:4]:
        warnings.append(
            f"同一段出现真实状态词（{'、'.join(real)}）与计划状态词（{'、'.join(plan)}），"
            f"第 {line_number(text, position)} 行附近。检查是否把计划写成了事实，或把事实写成了计划。"
        )

    paragraphs = prose_paragraphs(prose)
    if len(paragraphs) >= 10:
        one_sentence = sum(paragraph.sentences <= 1 for paragraph in paragraphs)
        ratio = one_sentence / len(paragraphs)
        if ratio >= 0.75:
            warnings.append(
                f"可识别段落中有 {ratio:.0%} 只有一句话，可能形成统一的短段鼓点。"
            )

    streak = short_streak(paragraphs)
    if streak:
        first = streak[0]
        warnings.append(
            f"从第 {line_number(text, first.position)} 行起连续出现 {len(streak)} 个短促单句段，"
            "检查是否在排队喊结论。"
        )

    short_runs = short_sentence_runs(paragraphs)
    if short_runs:
        details = "；".join(
            f"第 {line_number(text, position)} 行“{excerpt(' '.join(sentences), 44)}”"
            for position, sentences in short_runs[:3]
        )
        warnings.append(
            f"段内连续短句 {len(short_runs)} 处。{details}。"
            "短句只用于转折和结论，解释句合并成主句加补句。"
        )

    gaps = logic_gap_paragraphs(paragraphs)
    if gaps:
        details = "；".join(
            f"第 {line_number(text, position)} 行附近（{total} 句中 {short} 句不超过 12 字）"
            for position, total, short in gaps[:3]
        )
        warnings.append(
            f"有 {len(gaps)} 段短句密集但缺逻辑承接词。{details}。"
            "补出因果、转折、递进或例证关系，不要靠语序硬接。"
        )

    hook = opening_hook(paragraphs)
    if hook:
        position, missing = hook
        warnings.append(
            f"开场钩子第 {line_number(text, position)} 行附近疑似缺 {'、'.join(missing)}，"
            "人工确认是否齐了角色、数字或症状、后果三要素。"
        )

    counts, opener_examples = opener_counts(paragraphs)
    repeated = [(opener, count) for opener, count in counts.items() if count >= 4]
    if repeated:
        details = "、".join(f"{opener} {count} 次" for opener, count in repeated)
        first_position = min(opener_examples[opener] for opener, _ in repeated)
        warnings.append(
            f"段落开场重复，从第 {line_number(text, first_position)} 行附近开始。{details}。"
        )

    metaphors = metaphor_cluster(prose)
    if metaphors:
        window, fields = metaphors
        samples = "、".join(dict.fromkeys(hit[2] for hit in window))
        warnings.append(
            f"八百字内出现 {len(fields)} 套借喻。{'、'.join(sorted(fields))}。"
            f"例词有 {samples}。"
        )

    # 阅读契约：--strict-method 下作为新稿门禁，默认模式只报警，兼容历史稿件
    def add_issue(level: str, message: str) -> None:
        if level == "fail" or (level == "method" and strict):
            failures.append(message)
        else:
            warnings.append(message)

    fm, fm_end = frontmatter_text(text)
    body = text[fm_end:]
    tldr = parse_tldr(fm)
    description = parse_frontmatter_field(fm, "description")

    if not tldr:
        add_issue("method", "缺 frontmatter tldr 核心结论卡，应写 3 条架构取舍与工程结论。")
    else:
        if len(tldr) != 3:
            add_issue("method", f"tldr 共 {len(tldr)} 条，按契约应为 3 条（主判断、关键约束、适用边界）。")
        for index, point in enumerate(tldr, 1):
            if han_count(point) > 45:
                add_issue("method", f"tldr 第 {index} 条超过 45 汉字（{han_count(point)} 字），压缩后再放。")
            if "本文" in point or "下面" in point:
                add_issue("method", f"tldr 第 {index} 条写成目录句，应写结论本身。")

    if not description:
        add_issue("method", "缺 frontmatter description 信息流摘要。")
    else:
        if han_count(description) > 120:
            add_issue("method", f"description 超过 120 汉字（{han_count(description)} 字）。")
        if any(phrase in description for phrase in NARRATIVE_DESCRIPTION):
            add_issue("method", "description 仍是现象叙事，改成冲突—量化—承诺。")
        missing_desc = []
        if not has_conflict(description):
            missing_desc.append("冲突")
        if not has_quant_anchor(description):
            missing_desc.append("量化锚点")
        if not has_promise(description):
            missing_desc.append("阅读回报")
        if missing_desc:
            add_issue("method", f"description 缺 {'、'.join(missing_desc)}。")
        if proper_noun_stack(description) >= 3:
            add_issue("method", "description 前 100 字堆了三个以上英文专名，容易劝退非细分读者。")

    if paragraphs:
        first = paragraphs[0].text[:180]
        missing_open = []
        if not has_conflict(first):
            missing_open.append("冲突")
        if not has_quant_anchor(first):
            missing_open.append("量化锚点")
        if not has_promise(first):
            missing_open.append("阅读回报")
        if missing_open:
            add_issue("method", f"开场第一段缺 {'、'.join(missing_open)}。")
        if any(phrase in first for phrase in STRUCTURE_PREVIEW):
            add_issue("method", "开场预告章节结构，换成一句阅读回报。")
        if proper_noun_stack(first) >= 3:
            add_issue("method", "开场前 100 字堆了三个以上英文专名，先把矛盾讲出来。")

    headings = heading_lines(prose)
    for heading in headings:
        clean = re.sub(r"^[一二三四五六七八九十]+、\s*", "", heading)
        if any(clean.startswith(item) for item in REFERENCE_HEADINGS):
            continue
        if han_count(clean) > 28:
            add_issue("method", f"标题超过 28 汉字（{han_count(clean)} 字），移动端换行过多，“{excerpt(heading, 40)}”。")
        elif (
            han_count(clean) <= 14
            and "？" not in clean
            and "?" not in clean
            and not any(marker in clean for marker in PREDICATE_MARKERS)
        ):
            add_issue("method", f"标题疑似纯名词短语，应改成观点型，“{excerpt(heading, 40)}”。")

    if headings and not any(
        re.search(r"代价|边界|失效|什么时候|不适用|适用条件|何时", heading)
        for heading in headings
    ):
        add_issue("method", "收口前缺「代价与适用边界」专节。")

    for language, count, line, highlighted in code_block_lengths(text):
        limit = 12 if language in ("text", "txt", "output", "console") else 25
        if count > limit:
            add_issue(
                "method",
                f"第 {line} 行代码块 {count} 行，超过 {limit} 行上限；正文留核心逻辑，完整脚本外链。",
            )
        elif count >= 15 and not highlighted:
            add_issue("warn", f"第 {line} 行代码块 {count} 行，建议用 ```{language} {{行号}} 高亮关键行。")

    visuals, body_han, sections = visual_density(body)
    if visuals and body_han / max(1, visuals) > 1600:
        add_issue(
            "method",
            f"图表密度偏低，每 {body_han // visuals} 汉字一张图，契约上限为 1200 字（硬线 1600 字）。",
        )
    elif visuals and body_han / max(1, visuals) > 1200:
        add_issue("warn", f"图表密度偏低，每 {body_han // visuals} 汉字一张图，建议补到 1200 字以内一张。")
    for line, section_han, section_visuals in sections:
        if section_han > 1600 and section_visuals == 0:
            add_issue("method", f"第 {line} 行起单节 {section_han} 汉字无图，补一张逻辑图或数据对比图。")

    if numeric_table_rows(body) < 2:
        add_issue("warn", "未见带数字的手算对照表，结构或容量对比建议固定同配置逐行手算。")
    if body_han > 3000 and not re.search(r"\]\((?:/knowledge/|/projects/)", body):
        add_issue("warn", "全文无站内前置概念回链，硬核前置可一句话带过并链接基础篇章或课程。")

    print(f"汉字数 {total_han}")
    print(
        f"翻案句 {len(pivots)}，翻案腔变形 {len(semantic_pivots)}，"
        f"同构排比 {len(anaphoras)}，名词化 {len(nominalizations)}，"
        f"黑话 {len(jargon_matches)}，硬停词 {len(stop_matches)}，"
        f"模型路标 {len(road_signs)}，需辨语境词 {len(context_jargon_matches)}，"
        f"抒情词 {len(lyric_matches)}，洞察路标 {len(marker_matches)}，"
        f"长前置成分 {len(left_branches)}，重定语句 {len(dense_de)}，"
        f"占位标记 {len(placeholder_matches)}，过度声称 {len(overclaim_matches)}，"
        f"状态混写段落 {len(state_mixes)}，泛化痛点 {len(generic_pain_matches)}，"
        f"水平分层标签 {len(layer_label_matches)}，元叙述 {len(meta_leaks)}，"
        f"核对日志 {len(log_leaks)}，段内短句连打 {len(short_runs)}，句链缺口 {len(gaps)}"
    )

    if failures:
        print("\n需要修改")
        for item in failures:
            print(f"- {item}")

    if warnings:
        print("\n需要人工判断")
        for item in warnings:
            print(f"- {item}")

    if not failures and not warnings:
        print("\n未发现这份检查器覆盖的问题。")

    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
