#!/usr/bin/env python3
"""AI Infra 课程计算器。

只依赖 Python 标准库，用来核对课程正文里的容量、时间和通信数字。
所有容量同时按十进制 GB（10^9 字节）和二进制 GiB（2^30 字节）输出，
避免正文混用单位。

用法：
    python scripts/ai_infra_calc.py kv --layers 36 --kv-heads 8 --head-dim 128 --tokens 8192
    python scripts/ai_infra_calc.py decode --params 70e9 --bytes-per-param 1
    python scripts/ai_infra_calc.py selftest
"""
from __future__ import annotations

import argparse
import math
import sys

GB = 1_000_000_000
GIB = 1024**3
DTYPE_BYTES = {
    "fp32": 4.0,
    "bf16": 2.0,
    "fp16": 2.0,
    "fp8": 1.0,
    "int8": 1.0,
    "int4": 0.5,
}


def gb(value_bytes: float) -> float:
    return value_bytes / GB


def gib(value_bytes: float) -> float:
    return value_bytes / GIB


def kv_bytes_per_token(layers: int, kv_heads: int, head_dim: int, dtype_bytes: float) -> float:
    """每个上下文 token 的 KV 字节数：2 × 层数 × KV 头数 × 头宽 × 每元素字节。"""
    return 2.0 * layers * kv_heads * head_dim * dtype_bytes


def weights_bytes(params: float, dtype_bytes: float) -> float:
    return params * dtype_bytes


def decode_lower_bound(
    params: float,
    bytes_per_param: float,
    bandwidth_gbs: float,
    peak_tflops: float,
    batch: int = 1,
) -> dict[str, float]:
    """一步 decode 的读取与计算下界。

    bandwidth_gbs 用十进制 GB/s；peak_tflops 用 TFLOP/s（10^12 FLOP/s）。
    读取量按 params × bytes_per_param，计算量按 2 × params × batch。
    """
    read_gb = params * bytes_per_param / GB
    flops = 2.0 * params * batch
    read_ms = read_gb / bandwidth_gbs * 1000.0
    compute_ms = flops / (peak_tflops * 1e12) * 1000.0
    lower_ms = max(read_ms, compute_ms)
    intensity = flops / (params * bytes_per_param)
    machine_ratio = peak_tflops * 1e12 / (bandwidth_gbs * GB)
    batch_star = bytes_per_param * peak_tflops * 1e12 / (2.0 * bandwidth_gbs * GB)
    return {
        "read_gb": read_gb,
        "flops": flops,
        "read_ms": read_ms,
        "compute_ms": compute_ms,
        "lower_ms": lower_ms,
        "ratio": read_ms / compute_ms if compute_ms else math.inf,
        "intensity": intensity,
        "machine_ratio": machine_ratio,
        "batch_star": batch_star,
    }


def capacity(
    card_gb: float,
    weights_gb: float,
    kv_gib: float,
    workspace_gb: float,
) -> dict[str, float]:
    """单卡容量：权重、KV、工作区与剩余空间，以及可驻留的请求数。"""
    kv_gb = kv_gib * GIB / GB
    available_gb = card_gb - weights_gb - workspace_gb
    per_request_gb = kv_gb
    max_requests = math.floor(available_gb / per_request_gb) if per_request_gb > 0 else 0
    max_requests = max(0, max_requests)
    used_gb = weights_gb + workspace_gb + max_requests * per_request_gb
    remaining_gb = card_gb - used_gb
    return {
        "kv_gb": kv_gb,
        "available_gb": available_gb,
        "used_gb": used_gb,
        "remaining_gb": remaining_gb,
        "max_requests": max_requests,
    }


def zero_state_gb(
    params: float,
    stage: int,
    dp: int,
    params_b: float = 2.0,
    grads_b: float = 2.0,
    master_b: float = 4.0,
    adam_m_b: float = 4.0,
    adam_v_b: float = 4.0,
) -> float:
    """混合精度 Adam 的训练状态，按 ZeRO 阶段分片后的每卡字节数（GB）。

    默认每参数 16 字节：BF16 参数 2 + BF16 梯度 2 + FP32 主权重 4 + Adam m 4 + v 4。
    stage 0 不做分片；1 只分片优化器状态与主权重；2 再分片梯度；3 全部分片。
    """
    if stage not in (0, 1, 2, 3):
        raise ValueError("stage 只能是 0、1、2、3")
    if dp < 1:
        raise ValueError("dp 必须大于等于 1")
    params_b_total = params * params_b
    grads_b_total = params * grads_b
    master_b_total = params * master_b
    adam_m_total = params * adam_m_b
    adam_v_total = params * adam_v_b
    if stage == 0:
        total = params_b_total + grads_b_total + master_b_total + adam_m_total + adam_v_total
        return total / GB
    if stage == 1:
        total = params_b_total + grads_b_total + (master_b_total + adam_m_total + adam_v_total) / dp
        return total / GB
    if stage == 2:
        total = params_b_total + (grads_b_total + master_b_total + adam_m_total + adam_v_total) / dp
        return total / GB
    total = (params_b_total + grads_b_total + master_b_total + adam_m_total + adam_v_total) / dp
    return total / GB


def ring_time_ms(size_gb: float, ranks: int, link_gbs: float, alpha_us: float) -> float:
    """环形 AllReduce 的粗略时间：2(n-1)/n 份数据 + 2(n-1) 次启动。"""
    if ranks < 2:
        return size_gb / link_gbs * 1000.0
    payload_gb = 2.0 * (ranks - 1) / ranks * size_gb
    return payload_gb / link_gbs * 1000.0 + 2.0 * (ranks - 1) * alpha_us / 1000.0


def hierarchical_time_ms(
    size_gb: float,
    ranks: int,
    local_ranks: int,
    local_gbs: float,
    nic_gbs: float,
    alpha_us: float,
) -> float:
    """两层超节点的分层 AllReduce。

    先在每台服务器内做 ReduceScatter/AllGather，再跨服务器交换对应分片。
    这是书里 16 rank、8 卡一台的简化模型，不适用于任意拓扑。
    """
    if ranks % local_ranks != 0:
        raise ValueError("ranks 必须能被 local_ranks 整除")
    servers = ranks // local_ranks
    local_chunk_gb = size_gb / local_ranks
    cross_chunk_gb = size_gb / ranks
    local_rounds = 2 * (local_ranks - 1)
    cross_rounds = 2 * (servers - 1)
    local_ms = local_rounds * local_chunk_gb / local_gbs * 1000.0
    cross_ms = cross_rounds * cross_chunk_gb / nic_gbs * 1000.0
    launch_ms = ranks * alpha_us / 1000.0
    return local_ms + cross_ms + launch_ms


def moe_read_gb(
    experts: int,
    topk: int,
    batch: int,
    expert_params: float,
    dtype_bytes: float,
) -> dict[str, float]:
    """MoE 一步的专家读取量。

    均匀路由下，命中不同专家的期望数 U = E × (1 - (1 - k/E)^B)。
    读取量按 U × 单专家参数 × 每参数字节，不含共享专家。
    """
    if experts <= 0 or topk <= 0 or batch <= 0:
        raise ValueError("experts、topk、batch 必须为正")
    if topk > experts:
        raise ValueError("topk 不能大于 experts")
    hit = experts * (1.0 - (1.0 - topk / experts) ** batch)
    read_gb = hit * expert_params * dtype_bytes / GB
    return {
        "hit_experts": hit,
        "assignments": batch * topk,
        "read_gb": read_gb,
    }


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:,.{digits}f}"


def cmd_kv(args: argparse.Namespace) -> None:
    dtype_bytes = DTYPE_BYTES[args.dtype]
    per_token = kv_bytes_per_token(args.layers, args.kv_heads, args.head_dim, dtype_bytes)
    total = per_token * args.tokens
    print(f"dtype: {args.dtype} ({dtype_bytes:g} bytes/element)")
    print(f"KV per token: {per_token:,.0f} bytes = {per_token / 1024:.2f} KiB")
    print(f"KV for {args.tokens:,} tokens: {gb(total):.3f} GB = {gib(total):.3f} GiB")


def cmd_weights(args: argparse.Namespace) -> None:
    dtype_bytes = DTYPE_BYTES[args.dtype]
    total = weights_bytes(args.params, dtype_bytes)
    print(f"dtype: {args.dtype} ({dtype_bytes:g} bytes/param)")
    print(f"weights: {gb(total):.3f} GB = {gib(total):.3f} GiB")


def cmd_decode(args: argparse.Namespace) -> None:
    result = decode_lower_bound(
        args.params,
        args.bytes_per_param,
        args.bandwidth,
        args.peak,
        args.batch,
    )
    print(f"read: {fmt(result['read_gb'], 3)} GB")
    print(f"read time: {fmt(result['read_ms'], 3)} ms")
    print(f"compute: {fmt(result['flops'] / 1e9, 3)} GFLOPs")
    print(f"compute time: {fmt(result['compute_ms'], 4)} ms")
    print(f"lower bound: {fmt(result['lower_ms'], 3)} ms")
    print(f"read/compute: {fmt(result['ratio'], 1)} x")
    print(f"arithmetic intensity: {fmt(result['intensity'], 2)} FLOP/byte")
    print(f"machine ratio: {fmt(result['machine_ratio'], 1)} FLOP/byte")
    print(f"batch*: {fmt(result['batch_star'], 1)}")


def cmd_capacity(args: argparse.Namespace) -> None:
    result = capacity(args.card_gb, args.weights_gb, args.kv_gib, args.workspace_gb)
    print(f"KV: {args.kv_gib:.3f} GiB = {result['kv_gb']:.3f} GB")
    print(f"available after weights and workspace: {result['available_gb']:.3f} GB")
    print(f"used at max load: {result['used_gb']:.3f} GB of {args.card_gb:.1f} GB")
    print(f"remaining: {result['remaining_gb']:.3f} GB")
    print(f"max requests: {result['max_requests']}")
    print("fits" if result["available_gb"] >= 0 else "does not fit")


def cmd_train(args: argparse.Namespace) -> None:
    total = args.params * args.bytes_per_param / GB
    print(f"persistent state (no sharding): {total:.3f} GB = {total * GB / GIB:.3f} GiB")
    for stage in (0, 1, 2, 3):
        per_gpu = zero_state_gb(args.params, stage, args.dp)
        print(f"ZeRO-{stage} with dp={args.dp}: {per_gpu:.3f} GB per GPU")


def cmd_ring(args: argparse.Namespace) -> None:
    print(f"ring: {ring_time_ms(args.size_gb, args.ranks, args.link_gbs, args.alpha_us):.3f} ms")


def cmd_hier(args: argparse.Namespace) -> None:
    print(
        "hierarchical: "
        f"{hierarchical_time_ms(args.size_gb, args.ranks, args.local_ranks, args.local_gbs, args.nic_gbs, args.alpha_us):.3f} ms"
    )


def cmd_moe(args: argparse.Namespace) -> None:
    dtype_bytes = DTYPE_BYTES[args.dtype]
    result = moe_read_gb(args.experts, args.topk, args.batch, args.expert_params, dtype_bytes)
    print(f"assignments: {result['assignments']:,}")
    print(f"distinct experts hit: {result['hit_experts']:.1f}")
    print(f"expert read: {result['read_gb']:.3f} GB")


def cmd_selftest(_: argparse.Namespace) -> None:
    checks: list[tuple[str, float, float, float]] = []

    def check(name: str, actual: float, expected: float, tolerance: float = 0.005) -> None:
        checks.append((name, actual, expected, tolerance))
        if expected == 0:
            ok = abs(actual - expected) < 1e-9
        else:
            ok = abs(actual - expected) / abs(expected) <= tolerance
        status = "PASS" if ok else "FAIL"
        print(f"{status} {name}: actual={actual:.6g} expected={expected:.6g}")
        if not ok:
            raise SystemExit(1)

    kv = kv_bytes_per_token(36, 8, 128, 2)
    check("Qwen3-8B KV/token bytes", kv, 147456, 0.001)
    check("Qwen3-8B KV/token KiB", kv / 1024, 144, 0.001)
    check("Qwen3-8B 8K KV GiB", kv * 8192 / GIB, 1.125, 0.002)

    check("70B BF16 weights GB", weights_bytes(70e9, 2) / GB, 140, 0.02)

    result = decode_lower_bound(70e9, 1, 3350, 989.4, 1)
    check("70B read ms", result["read_ms"], 20.8955, 0.01)
    check("70B compute ms", result["compute_ms"], 0.1415, 0.01)
    check("70B batch*", result["batch_star"], 147.7, 0.01)

    result = decode_lower_bound(70e9, 2, 3350, 989.4, 1)
    check("70B BF16 read ms", result["read_ms"], 41.791, 0.01)
    check("70B BF16 batch*", result["batch_star"], 295.3, 0.01)

    check("Qwen3-8B 16B state GB", 8.190735360e9 * 16 / GB, 131.05, 0.02)
    check(
        "Qwen3-8B ZeRO-3 8 cards GiB",
        zero_state_gb(8.190735360e9, 3, 8) * GB / GIB,
        15.26,
        0.02,
    )

    cap = capacity(24, 16.38, 1.125, 2.15)
    check("24GB card available GB", cap["available_gb"], 5.47, 0.01)
    check("24GB card 8K requests", cap["max_requests"], 4, 0.001)

    # 192 MiB 换成十进制 GB，和正文的 50 GB/s 保持同一单位。
    size_gb = 192 * 2**20 / GB
    check("ring 16 ranks ms", ring_time_ms(size_gb, 16, 50, 0.83), 7.6, 0.03)
    check(
        "hierarchical 16 ranks ms",
        hierarchical_time_ms(size_gb, 16, 8, 450, 50, 0.83),
        1.3,
        0.05,
    )

    print(f"all checks passed ({len(checks)} checks)")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="AI Infra course calculator")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("kv", help="KV cache size")
    p.add_argument("--layers", type=int, required=True)
    p.add_argument("--kv-heads", type=int, required=True)
    p.add_argument("--head-dim", type=int, required=True)
    p.add_argument("--dtype", choices=sorted(DTYPE_BYTES), default="bf16")
    p.add_argument("--tokens", type=int, default=8192)
    p.set_defaults(func=cmd_kv)

    p = sub.add_parser("weights", help="weight size")
    p.add_argument("--params", type=float, required=True)
    p.add_argument("--dtype", choices=sorted(DTYPE_BYTES), default="bf16")
    p.set_defaults(func=cmd_weights)

    p = sub.add_parser("decode", help="decode lower bound")
    p.add_argument("--params", type=float, required=True)
    p.add_argument("--bytes-per-param", type=float, default=1.0)
    p.add_argument("--bandwidth", type=float, default=3350.0, help="GB/s")
    p.add_argument("--peak", type=float, default=989.4, help="TFLOP/s")
    p.add_argument("--batch", type=int, default=1)
    p.set_defaults(func=cmd_decode)

    p = sub.add_parser("capacity", help="single-card capacity")
    p.add_argument("--card-gb", type=float, required=True)
    p.add_argument("--weights-gb", type=float, required=True)
    p.add_argument("--kv-gib", type=float, default=0.0)
    p.add_argument("--workspace-gb", type=float, default=2.0)
    p.set_defaults(func=cmd_capacity)

    p = sub.add_parser("train", help="training state and ZeRO sharding")
    p.add_argument("--params", type=float, required=True)
    p.add_argument("--bytes-per-param", type=float, default=16.0)
    p.add_argument("--dp", type=int, default=8)
    p.set_defaults(func=cmd_train)

    p = sub.add_parser("ring", help="ring AllReduce time")
    p.add_argument("--size-gb", type=float, required=True)
    p.add_argument("--ranks", type=int, required=True)
    p.add_argument("--link-gbs", type=float, required=True)
    p.add_argument("--alpha-us", type=float, default=0.83)
    p.set_defaults(func=cmd_ring)

    p = sub.add_parser("hier", help="hierarchical AllReduce time")
    p.add_argument("--size-gb", type=float, required=True)
    p.add_argument("--ranks", type=int, required=True)
    p.add_argument("--local-ranks", type=int, required=True)
    p.add_argument("--local-gbs", type=float, required=True)
    p.add_argument("--nic-gbs", type=float, required=True)
    p.add_argument("--alpha-us", type=float, default=0.83)
    p.set_defaults(func=cmd_hier)

    p = sub.add_parser("moe", help="MoE expert read")
    p.add_argument("--experts", type=int, required=True)
    p.add_argument("--topk", type=int, required=True)
    p.add_argument("--batch", type=int, required=True)
    p.add_argument("--expert-params", type=float, required=True)
    p.add_argument("--dtype", choices=sorted(DTYPE_BYTES), default="bf16")
    p.set_defaults(func=cmd_moe)

    p = sub.add_parser("selftest", help="run known-value checks")
    p.set_defaults(func=cmd_selftest)

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        args.func(args)
    except (ValueError, ZeroDivisionError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
