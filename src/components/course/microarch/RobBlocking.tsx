"use client";

import { useState } from "react";
import { Note, Panel, Segmented } from "./shared";

type Mode = "short" | "long";

type Slot = { name: string; done: boolean; head?: boolean; long?: boolean };

const SHORT: Slot[] = [
  { name: "i1 add", done: true, head: true },
  { name: "i2 sub", done: true },
  { name: "i3 mul", done: true },
  { name: "i4 load", done: true },
  { name: "i5 xor", done: true },
  { name: "i6 add", done: true },
];

const LONG: Slot[] = [
  { name: "i1 div（长延迟）", done: false, head: true, long: true },
  { name: "i2 sub", done: true },
  { name: "i3 mul", done: true },
  { name: "i4 load", done: true },
  { name: "i5 xor", done: true },
  { name: "i6 add", done: true },
];

export default function RobBlocking() {
  const [mode, setMode] = useState<Mode>("long");
  const slots = mode === "long" ? LONG : SHORT;
  const blocked = mode === "long";

  return (
    <Panel
      title="ROB 队首阻塞：长指令如何卡住整条流水线"
      subtitle="切换队首是普通指令还是长延迟指令"
    >
      <Segmented
        label="队首指令"
        value={mode}
        onChange={(v) => setMode(v as Mode)}
        options={[
          { value: "short", label: "普通指令" },
          { value: "long", label: "长延迟除法" },
        ]}
      />

      <div className="grid gap-4 md:grid-cols-[1fr,auto,1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            <span>ROB（按程序顺序）</span>
            <span>队首 → 队尾</span>
          </div>
          <div className="space-y-1.5">
            {slots.map((s, i) => (
              <div
                key={s.name}
                className={`flex items-center justify-between rounded border px-2 py-1.5 text-[11px] ${
                  s.head && s.long
                    ? "border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10"
                    : s.done
                      ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                      : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  {s.name}
                </span>
                <span className="flex items-center gap-1">
                  {s.head && (
                    <span className="rounded bg-slate-700 px-1 py-0.5 text-[9px] text-white dark:bg-slate-600">
                      队首
                    </span>
                  )}
                  <span
                    className={
                      s.done
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }
                  >
                    {s.done ? "已完成" : "执行中"}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center text-2xl text-slate-300 dark:text-slate-600">
          →
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            提交带宽
          </div>
          <div
            className={`rounded-lg border p-4 text-center text-xs ${
              blocked
                ? "border-rose-300 bg-rose-50/70 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
                : "border-emerald-300 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300"
            }`}
          >
            {blocked ? "提交停滞" : "每拍提交多条"}
            <div className="mt-1 text-[11px] opacity-80">
              {blocked
                ? "队尾已完成也没用"
                : "结果按序写回架构状态"}
            </div>
          </div>
          <div className="mt-3 space-y-1.5 text-[11px]">
            {(blocked
              ? ["后端：指令陆续完成，堆在 ROB 里", "前端：ROB 满，无法再重命名发射", "结果：提交带宽被队首独占"]
              : ["后端：指令完成即可提交", "前端：表项释放，持续供给", "结果：提交跟得上执行"]
            ).map((line) => (
              <div key={line} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="mt-0.5 text-slate-400">·</span>
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`mt-4 rounded-lg border p-3 text-xs ${
          blocked
            ? "border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/10"
            : "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10"
        }`}
      >
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {blocked
            ? "停顿一级级传到前端：除法没做完 → 队首不能提交 → ROB 占满 → 前端停取指。"
            : "队首很快提交：表项持续释放，前后端保持流动。"}
        </span>
      </div>

      <Note>
        ROB 保证按序提交，换来精确异常和状态回滚，代价是队首阻塞。长延迟指令（除法、缓存缺失）卡在队首时，后面已经算完的指令也只能等。多 ROB 分区、非阻塞提交能缓解，但无法彻底消除，这是顺序退休机制的固有代价。
      </Note>
    </Panel>
  );
}
