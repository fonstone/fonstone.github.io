"use client";

import { useState } from "react";
import { Note, Panel } from "./shared";

type Q = {
  id: string;
  name: string;
  short: string;
  color: string;
  ring: string;
  meaning: string;
  counters: string[];
  actions: string[];
};

const QUADRANTS: Q[] = [
  {
    id: "front",
    name: "前端受限 Front-end Bound",
    short: "供给不足",
    color: "bg-blue-100 dark:bg-blue-500/15",
    ring: "border-blue-300 dark:border-blue-500/40",
    meaning: "后端在等指令。取指或译码跟不上，流水线前端送不出足够多的微操作。",
    counters: ["前端空闲周期", "ICache miss", "ITLB miss", "解码器吞吐"],
    actions: ["热点函数集中布局、对齐缓存行", "缩小热点循环体以塞进 uop 缓存", "用查表或 CMOV 替掉难预测的分支"],
  },
  {
    id: "bad",
    name: "推测错误 Bad Speculation",
    short: "做错方向",
    color: "bg-rose-100 dark:bg-rose-500/15",
    ring: "border-rose-300 dark:border-rose-500/40",
    meaning: "做了不该做的工作。分支猜错或机器清除，流水线被冲刷，前面白干的活要重来。",
    counters: ["分支误预测率", "机器清除周期", "误预测每条指令代价"],
    actions: ["用足够长的历史或 TAGE 类预测器", "消除数据相关的间接跳转", "把关键点分支改写成无分支形式"],
  },
  {
    id: "retiring",
    name: "退休 Retiring",
    short: "有效工作",
    color: "bg-emerald-100 dark:bg-emerald-500/15",
    ring: "border-emerald-300 dark:border-emerald-500/40",
    meaning: "指令顺利提交。这一象限越高越好，但接近 100% 时说明瓶颈在指令本身的计算量。",
    counters: ["IPC", "退休指令数", "微操作每指令"],
    actions: ["用更高效的算法减少指令数", "开启向量化用 SIMD 摊薄指令", "先确认剩余时间是不是固有计算"],
  },
  {
    id: "back",
    name: "后端受限 Back-end Bound",
    short: "执行或访存排队",
    color: "bg-amber-100 dark:bg-amber-500/15",
    ring: "border-amber-300 dark:border-amber-500/40",
    meaning: "指令已经备好，但执行单元或访存端口不够用，在队列里排队。",
    counters: ["执行端口占用", "load/store 队列满", "缓存缺失", "内存带宽"],
    actions: ["切断长依赖链、做循环展开", "按行遍历、分块提升缓存命中", "消除伪共享、必要时启用大页与预取"],
  },
];

export default function TopDownQuadrants() {
  const [active, setActive] = useState<string>("back");
  const q = QUADRANTS.find((x) => x.id === active) ?? QUADRANTS[3];

  return (
    <Panel
      title="自顶向下分析：四象限定位瓶颈"
      subtitle="点击任一象限，展开判断方法、计数器与调优手段"
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {QUADRANTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item.id)}
            aria-pressed={active === item.id}
            className={`rounded-lg border p-3 text-left transition-all ${
              active === item.id
                ? `${item.ring} ${item.color} shadow-sm ring-2 ring-offset-1 ring-blue-400/40 dark:ring-offset-slate-900`
                : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600"
            }`}
          >
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {item.name}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {item.short}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {q.name}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {q.meaning}
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              相关性能计数器
            </div>
            <ul className="space-y-1">
              {q.counters.map((c) => (
                <li key={c} className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-blue-500" />
                  <span className="font-mono">{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              常见调优手段
            </div>
            <ul className="space-y-1">
              {q.actions.map((a) => (
                <li key={a} className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Note>
        计数器名称按常见写法给出，不同代 CPU 的事件名差别很大，先在目标机器上用 perf list 查实际可用的事件。自顶向下先分清损失属于哪一大类，再往具体函数、具体指令下钻，不要在没定位前就动手改代码。
      </Note>
    </Panel>
  );
}
