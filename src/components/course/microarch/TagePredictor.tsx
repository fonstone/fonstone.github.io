"use client";

import { useState } from "react";
import { Legend, Note, Panel, Segmented } from "./shared";

type Scene = "loop" | "pattern" | "noise";

type Bank = {
  name: string;
  history: string;
  entries: { tag: string; pred: "taken" | "not"; useful: number }[];
};

const DATA: Record<Scene, { branches: string; banks: Bank[]; chosen: number; answer: string; note: string }> = {
  loop: {
    branches: "for(i=0;i<8;i++) … 循环体末尾的分支",
    banks: [
      { name: "T0", history: "0 位", entries: [{ tag: "0a", pred: "taken", useful: 2 }] },
      { name: "T1", history: "6 位", entries: [{ tag: "3f", pred: "taken", useful: 5 }] },
      { name: "T2", history: "22 位", entries: [{ tag: "1c4", pred: "not", useful: 1 }] },
      { name: "T3", history: "64 位", entries: [{ tag: "—", pred: "taken", useful: 0 }] },
    ],
    chosen: 2,
    answer: "not taken（第 8 次退出）",
    note: "循环退出是长历史模式：只有记住「已经连续 taken 7 次」的表才会改猜。T2 命中并给出 not taken，短历史表 T0/T1 仍猜 taken。",
  },
  pattern: {
    branches: "if 条件按 taken / not 交替出现",
    banks: [
      { name: "T0", history: "0 位", entries: [{ tag: "0a", pred: "taken", useful: 1 }] },
      { name: "T1", history: "6 位", entries: [{ tag: "3f", pred: "taken", useful: 1 }] },
      { name: "T2", history: "22 位", entries: [{ tag: "1c4", pred: "not", useful: 6 }] },
      { name: "T3", history: "64 位", entries: [{ tag: "—", pred: "taken", useful: 0 }] },
    ],
    chosen: 2,
    answer: "not taken",
    note: "交替模式需要几位历史就够。T2 的 22 位历史里存着「上一次 taken」，置信度最高，被选中；更长的 T3 没有匹配项。",
  },
  noise: {
    branches: "分支方向近乎随机，与历史无关",
    banks: [
      { name: "T0", history: "0 位", entries: [{ tag: "0a", pred: "taken", useful: 0 }] },
      { name: "T1", history: "6 位", entries: [{ tag: "3f", pred: "not", useful: 1 }] },
      { name: "T2", history: "22 位", entries: [{ tag: "1c4", pred: "taken", useful: 0 }] },
      { name: "T3", history: "64 位", entries: [{ tag: "—", pred: "not", useful: 0 }] },
    ],
    chosen: 1,
    answer: "不可预测",
    note: "没有哪张表能稳定命中，TAGE 只能挑置信度相对最高的短历史表。这类分支是前端的固有损失，靠猜没什么收益。",
  },
};

export default function TagePredictor() {
  const [scene, setScene] = useState<Scene>("loop");
  const data = DATA[scene];

  return (
    <Panel
      title="TAGE 预测：谁被选中"
      subtitle="切换场景，看历史最长且匹配的那张表如何胜出"
    >
      <Segmented
        label="分支场景"
        value={scene}
        onChange={(v) => setScene(v as Scene)}
        options={[
          { value: "loop", label: "循环退出" },
          { value: "pattern", label: "交替模式" },
          { value: "noise", label: "随机噪声" },
        ]}
      />

      <p className="mb-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
        当前分支：{data.branches}
      </p>

      <div className="grid gap-2 sm:grid-cols-4">
        {data.banks.map((bank, i) => {
          const selected = i === data.chosen;
          return (
            <div
              key={bank.name}
              className={`rounded-lg border p-3 transition-colors ${
                selected
                  ? "border-blue-400 bg-blue-50 dark:border-blue-500/60 dark:bg-blue-500/10"
                  : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {bank.name}
                </span>
                {selected && (
                  <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    选中
                  </span>
                )}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                历史长度 {bank.history}
              </div>
              {bank.entries.map((e) => (
                <div key={e.tag} className="mt-2 space-y-0.5 font-mono text-[11px]">
                  <div className="text-slate-600 dark:text-slate-300">
                    tag={e.tag}
                  </div>
                  <div
                    className={
                      e.pred === "taken"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }
                  >
                    预测 {e.pred}
                  </div>
                  <div className="text-slate-400 dark:text-slate-500">
                    有用位 {e.useful}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/50">
        <span className="font-medium text-slate-700 dark:text-slate-200">
          最终预测：{data.answer}
        </span>
        <span className="ml-2 text-slate-500 dark:text-slate-400">
          （由 T{data.chosen} 给出）
        </span>
      </div>

      <Legend
        items={[
          { color: "bg-blue-500", label: "被选中的表" },
          { color: "bg-emerald-500", label: "预测 taken" },
          { color: "bg-rose-500", label: "预测 not taken" },
        ]}
      />
      <Note>{data.note}</Note>
    </Panel>
  );
}
