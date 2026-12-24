"""生成式推荐内存调度与 KV Cache 压缩的最小估算脚本。

对应文章 content/AI/recsys-memory-scheduling-kv-cache-compression.mdx，
用来核对 PCIe 搬运下界、贪心与窗口预算差异、长尾显存比例和量化归零现象。
运行：python scripts/recsys_memory_kv_calc.py
"""

from itertools import combinations


def transfer_ms(size_gb: float, bandwidth_gbs: float) -> float:
    return size_gb / bandwidth_gbs * 1000


def schedule_demo() -> None:
    # 页面字段: 名称, 大小 MB, 窗口内预期命中次数, 每次未命中拉取延迟 ms
    pages = [
        ("A", 200, 50, 20.0),
        ("B", 128, 33, 19.0),
        ("C", 128, 33, 19.0),
    ]
    budget_mb = 256
    penalty = 1 + 0.6 + 0.2

    def benefit(page):
        return page[2] * page[3]

    def score(page):
        return benefit(page) / (page[1] * penalty)

    used, greedy_gain = 0, 0.0
    for page in sorted(pages, key=score, reverse=True):
        if used + page[1] <= budget_mb:
            used += page[1]
            greedy_gain += benefit(page)

    best_gain, best_names = 0.0, []
    for r in range(len(pages) + 1):
        for subset in combinations(pages, r):
            if sum(p[1] for p in subset) <= budget_mb:
                gain = sum(benefit(p) for p in subset)
                if gain > best_gain:
                    best_gain = gain
                    best_names = [p[0] for p in subset]

    print(f"greedy={greedy_gain:.0f}ms optimal={best_gain:.0f}ms pages={best_names}")
    for p in pages:
        print(f"{p[0]} size={p[1]}MB density={score(p):.2f}")


def memory_table() -> None:
    print("tail_share tail_fp16_save tail_int8_save fp16_overhead_vs_int4")
    for tail in (0.02, 0.05, 0.10, 0.20, 0.30, 0.40):
        ratio_fp16 = 0.25 * (1 - tail) + tail
        ratio_int8 = 0.25 * (1 - tail) + 0.5 * tail
        overhead = 1 + 3 * tail
        print(
            f"{tail:>9.0%} {1 - ratio_fp16:>14.1%} {1 - ratio_int8:>13.1%}"
            f" {overhead:>20.2f}x"
        )


def quantize(x, mode, bits=4):
    qmax = 2 ** (bits - 1) - 1
    rows, cols = len(x), len(x[0])
    out = [[0.0] * cols for _ in range(rows)]
    if mode == "per_tensor":
        scales = [[max(abs(v) for row in x for v in row) / qmax] * cols for _ in range(rows)]
    elif mode == "per_channel":
        col_scales = [max(abs(x[i][j]) for i in range(rows)) / qmax for j in range(cols)]
        scales = [col_scales for _ in range(rows)]
    else:
        row_scales = [max(abs(v) for v in row) / qmax for row in x]
        scales = [[row_scales[i]] * cols for i in range(rows)]
    for i in range(rows):
        for j in range(cols):
            q = max(-qmax, min(qmax, round(x[i][j] / scales[i][j])))
            out[i][j] = q * scales[i][j]
    return out


def quantization_demo() -> None:
    tokens, channels = 8, 16
    # 模拟 Key 的通道级离群值，通道 0 很大，其余通道是微弱信号
    key = [
        [2.0 if j == 0 else 0.08 + 0.002 * j + 0.001 * i for j in range(channels)]
        for i in range(tokens)
    ]
    for mode in ("per_tensor", "per_channel", "per_token"):
        rec = quantize(key, mode)
        zeroed = sum(
            1 for i in range(tokens) for j in range(1, channels) if rec[i][j] == 0.0
        )
        total = tokens * (channels - 1)
        print(f"{mode:<11} non_outlier_zeroed={zeroed / total:.1%}")


if __name__ == "__main__":
    print(f"1GB PCIe4 x16 one-way: {transfer_ms(1.0, 32):.2f} ms")
    print(f"1GB PCIe5 x16 one-way: {transfer_ms(1.0, 64):.2f} ms")
    schedule_demo()
    memory_table()
    quantization_demo()
