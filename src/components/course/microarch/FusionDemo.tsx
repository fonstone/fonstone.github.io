"use client";

import { useState } from "react";
import { Note, Panel, Segmented } from "./shared";

type Mode = "macro" | "micro";

const DATA: Record<
  Mode,
  {
    title: string;
    input: string[];
    stage: string;
    output: { label: string; detail: string }[];
    benefit: string;
    cost: string;
  }
> = {
  macro: {
    title: "宏融合：两条指令并成一条微操作",
    input: ["cmp eax, ebx", "jne LABEL"],
    stage: "译码阶段",
    output: [
      { label: "uop 1", detail: "比较 + 条件跳转（合并）" },
      { label: "—", detail: "第二条不再单独占用前端带宽" },
    ],
    benefit: "前端每周期能送出更多有效工作，后端少一条指令要调度和提交。",
    cost: "只有固定、常见的指令组合能被识别，组合种类有限。",
  },
  micro: {
    title: "微融合：一条指令拆出的多个 uop 打包调度",
    input: ["mov rax, [rbx+rcx*4]", "add rax, rdx"],
    stage: "译码之后、发射之前",
    output: [
      { label: "uop A", detail: "计算地址 rbx + rcx×4" },
      { label: "uop B", detail: "访存 + 加法（打包为一个调度项）" },
    ],
    benefit: "调度队列里只占一个表项，缓解发射队列容量压力。",
    cost: "到执行前仍要拆回多个 uop，提交时按粒度分别处理。",
  },
};

function Arrow() {
  return (
    <div className="flex justify-center py-1 text-slate-300 dark:text-slate-600" aria-hidden>
      ↓
    </div>
  );
}

export default function FusionDemo() {
  const [mode, setMode] = useState<Mode>("macro");
  const d = DATA[mode];

  return (
    <Panel
      title="宏融合与微融合：一样减少 uop，位置不同"
      subtitle="切换看两条指令如何合成一条微操作"
    >
      <Segmented
        label="融合方式"
        value={mode}
        onChange={(v) => setMode(v as Mode)}
        options={[
          { value: "macro", label: "宏融合" },
          { value: "micro", label: "微融合" },
        ]}
      />

      <p className="mb-3 text-xs text-slate-600 dark:text-slate-300">
        {d.title}　·　发生位置：<span className="font-medium">{d.stage}</span>
      </p>

      <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          输入指令
        </div>
        {d.input.map((line) => (
          <div
            key={line}
            className="font-mono text-[13px] text-slate-700 dark:text-slate-200"
          >
            {line}
          </div>
        ))}
      </div>

      <Arrow />

      <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-500/30 dark:bg-blue-500/10">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-blue-500 dark:text-blue-300">
          融合后
        </div>
        {d.output.map((o) => (
          <div key={o.label} className="flex items-baseline gap-2 text-xs">
            <span className="font-mono font-semibold text-blue-700 dark:text-blue-200">
              {o.label}
            </span>
            <span className="text-slate-600 dark:text-slate-300">{o.detail}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="mb-1 font-semibold text-emerald-700 dark:text-emerald-300">
            收益
          </div>
          <div className="text-slate-600 dark:text-slate-300">{d.benefit}</div>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="mb-1 font-semibold text-amber-700 dark:text-amber-300">
            代价
          </div>
          <div className="text-slate-600 dark:text-slate-300">{d.cost}</div>
        </div>
      </div>

      <Note>
        两种融合都把「几条指令」变成「更少的调度与提交项」，区别在于宏融合发生在译码阶段、把两条独立指令并起来，微融合发生在译码之后、把同一条指令拆出的 uop 打包。它们节省的是前端带宽和调度队列容量，不改变真正的计算量。
      </Note>
    </Panel>
  );
}
