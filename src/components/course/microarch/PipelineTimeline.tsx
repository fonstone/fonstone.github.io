"use client";

import { useState } from "react";
import { Legend, Note, Panel, Segmented } from "./shared";

type Mode = "base" | "forward" | "flush";

/** 一条指令在 11 个周期里的阶段位置：stage 用阶段名，stall 用气泡，flush 用叉 */
type Slot = { t: "stage" | "stall" | "flush" | "empty"; s: string };

const STAGES = ["IF", "ID", "EX", "MEM", "WB"];
const CYCLES = 11;

function place(start: number, extra?: Record<number, Slot>): Slot[] {
  const cells: Slot[] = Array.from({ length: CYCLES }, () => ({ t: "empty", s: "" }));
  for (let k = 0; k < STAGES.length; k++) {
    const c = start + k;
    if (c < CYCLES) cells[c] = { t: "stage", s: STAGES[k] };
  }
  if (extra) {
    for (const [key, val] of Object.entries(extra)) cells[Number(key)] = val;
  }
  return cells;
}

export default function PipelineTimeline() {
  const [mode, setMode] = useState<Mode>("base");

  const rows: { label: string; cells: Slot[] }[] =
    mode === "base"
      ? [
          // 无前递：add 的结果要等 WB 才写回，后一条 add 的 EX 被迫后移两个周期
          { label: "I1 add x1,x2,x3", cells: place(0) },
          {
            label: "I2 add x4,x1,x5",
            cells: place(2, { 2: { t: "stall", s: "停顿" }, 3: { t: "stall", s: "停顿" } }),
          },
          {
            label: "I3 add x6,x4,x7",
            cells: place(4, { 4: { t: "stall", s: "停顿" }, 5: { t: "stall", s: "停顿" } }),
          },
        ]
      : mode === "forward"
        ? [
            // 有前递：EX 结果直接旁路给下一条的 EX，只保留 1 个 load-use 间隔
            { label: "I1 add x1,x2,x3", cells: place(0) },
            { label: "I2 add x4,x1,x5", cells: place(1) },
            { label: "I3 add x6,x4,x7", cells: place(2) },
          ]
        : [
            // 分支猜错：错误路径取进来的 3 条指令在分支 resolves 后被清空
            { label: "B  beq x1,x2,L", cells: place(0) },
            { label: "I1 猜错路径", cells: place(1, { 4: { t: "flush", s: "×" }, 5: { t: "flush", s: "×" } }) },
            { label: "I2 猜错路径", cells: place(2, { 3: { t: "flush", s: "×" }, 4: { t: "flush", s: "×" } }) },
            { label: "L  正确路径", cells: place(4) },
          ];

  return (
    <Panel
      title="流水线时空图：气泡与冲刷"
      subtitle="切换场景，观察停顿和错误取指如何吞掉周期"
    >
      <Segmented
        label="场景"
        value={mode}
        onChange={(v) => setMode(v as Mode)}
        options={[
          { value: "base", label: "没有前递" },
          { value: "forward", label: "有前递" },
          { value: "flush", label: "分支猜错" },
        ]}
      />

      <div className="overflow-x-auto">
        <div className="min-w-[560px] space-y-1.5">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
            <span className="w-28 shrink-0" />
            {Array.from({ length: CYCLES }, (_, i) => (
              <span key={i} className="flex-1 text-center tabular-nums">
                {i + 1}
              </span>
            ))}
          </div>
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-1">
              <span className="w-28 shrink-0 truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {r.label}
              </span>
              <div className="flex flex-1 gap-1">
                {r.cells.map((c, i) => (
                  <span
                    key={i}
                    title={c.s}
                    className={`flex h-7 min-w-0 flex-1 items-center justify-center rounded text-[10px] font-medium ${
                      c.t === "stage"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200"
                        : c.t === "stall"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"
                          : c.t === "flush"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200"
                            : "bg-transparent"
                    }`}
                  >
                    {c.s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Legend
        items={[
          { color: "bg-blue-400", label: "正常阶段" },
          { color: "bg-amber-400", label: "数据相关停顿" },
          { color: "bg-rose-400", label: "冲刷的错误指令" },
        ]}
      />
      <Note>
        本图只示意依赖造成的气泡数量，不对应任何具体芯片的周期数。前递把结果从执行级直接送回输入端，省掉等待写回的两拍；分支猜错则要清空已经取进来的错误路径，代价随流水线深度增长。
      </Note>
    </Panel>
  );
}
