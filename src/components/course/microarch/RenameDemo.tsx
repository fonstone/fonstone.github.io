"use client";

import { Note, Panel, StepControls, useSteps } from "./shared";

/** 一段小程序：i1/i2 写同一个架构寄存器，i3 读它；i4 在 i1 提交后才退休 */
const STEPS = [
  {
    title: "初始状态",
    desc: "架构寄存器 x1 当前指向物理寄存器 p10，空闲表里还有 p20、p21、p22。RAT 记录「架构号 → 物理号」的映射。",
    rat: [["x1", "p10"]],
    instrs: [] as string[],
    free: ["p20", "p21", "p22"],
    retired: [] as string[],
  },
  {
    title: "i1 重命名：分配 p20",
    desc: "i1 写 x1。重命名器从空闲表取出 p20，把 RAT 里 x1 的映射改成 p20，并记下旧映射 p10 以便回滚。",
    rat: [["x1", "p20"]],
    instrs: ["i1  add x1,x2,x3  → p20"],
    free: ["p21", "p22"],
    retired: [],
  },
  {
    title: "i2 重命名：分配 p21",
    desc: "i2 也写 x1。又取一个空闲物理寄存器 p21，RAT 再改一次。两条写 x1 的指令现在指向不同的物理寄存器，WAW 假依赖消失。",
    rat: [["x1", "p21"]],
    instrs: [
      "i1  add x1,x2,x3  → p20",
      "i2  sub x1,x4,x5  → p21",
    ],
    free: ["p22"],
    retired: [],
  },
  {
    title: "i3 重命名：读当下的 x1",
    desc: "i3 读 x1。它查到 RAT 当前指向 p21，于是绑定到 i2 的结果，而不是 i1 的。写后读的真依赖保留，读后写 / 写后写的假依赖被消除。",
    rat: [["x1", "p21"]],
    instrs: [
      "i1  add x1,x2,x3  → p20",
      "i2  sub x1,x4,x5  → p21",
      "i3  mul x6,x1,x7  ← p21",
    ],
    free: ["p22"],
    retired: [],
  },
  {
    title: "i1 提交：回收 p10",
    desc: "i1 按程序顺序退休，它覆盖的旧值 p10 此刻再没人需要，才放回空闲表。新分配的 p20 仍在用，不能回收。",
    rat: [["x1", "p21"]],
    instrs: [
      "i1  add x1,x2,x3  → p20  ✓提交",
      "i2  sub x1,x4,x5  → p21",
      "i3  mul x6,x1,x7  ← p21",
    ],
    free: ["p22", "p10"],
    retired: ["i1"],
  },
  {
    title: "i2 提交：回收 p20",
    desc: "i2 退休，它覆盖的 p20 被释放。物理寄存器总是要等写它的指令真正提交、且不再有更老的读者时才能回收。",
    rat: [["x1", "p21"]],
    instrs: [
      "i2  sub x1,x4,x5  → p21  ✓提交",
      "i3  mul x6,x1,x7  ← p21",
    ],
    free: ["p22", "p10", "p20"],
    retired: ["i1", "i2"],
  },
];

export default function RenameDemo() {
  const { step, setStep, playing, setPlaying, reset } = useSteps(STEPS.length);
  const s = STEPS[step];

  return (
    <Panel
      title="寄存器重命名：假依赖如何消失"
      subtitle="逐步播放，看 RAT 映射与物理寄存器的回收时机"
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {STEPS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setStep(i);
              setPlaying(false);
            }}
            aria-label={`跳到第 ${i + 1} 步`}
            aria-current={i === step}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= step ? "bg-blue-500" : "bg-slate-200 dark:bg-slate-700"
            }`}
          />
        ))}
        <button
          type="button"
          onClick={reset}
          className="ml-1 text-[11px] text-slate-500 hover:text-blue-500 dark:text-slate-400"
        >
          重置
        </button>
      </div>

      <div className="mb-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {step + 1}. {s.title}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {s.desc}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            重命名映射表 RAT
          </div>
          {s.rat.map(([arch, phy]) => (
            <div key={arch} className="flex items-center gap-2 font-mono text-xs">
              <span className="text-slate-500 dark:text-slate-400">{arch}</span>
              <span className="text-slate-300 dark:text-slate-600">→</span>
              <span className="rounded bg-blue-100 px-1.5 py-0.5 font-semibold text-blue-700 dark:bg-blue-500/20 dark:text-blue-200">
                {phy}
              </span>
            </div>
          ))}
          <div className="mt-3 border-t border-slate-100 pt-2 text-[11px] dark:border-slate-700">
            <span className="text-slate-400 dark:text-slate-500">空闲表　</span>
            <span className="font-mono text-slate-600 dark:text-slate-300">
              {s.free.join("  ") || "（空）"}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            在途指令
          </div>
          {s.instrs.length === 0 ? (
            <div className="text-xs text-slate-400 dark:text-slate-500">
              还没有指令进入流水线
            </div>
          ) : (
            s.instrs.map((line) => (
              <div
                key={line}
                className={`font-mono text-[11px] leading-6 ${
                  line.includes("✓提交")
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {line}
              </div>
            ))
          )}
        </div>
      </div>

      <StepControls
        step={step}
        total={STEPS.length}
        onStep={(n) => {
          setStep(n);
          setPlaying(false);
        }}
        playing={playing}
        onTogglePlay={() => setPlaying(!playing)}
      />
      <Note>
        假依赖来自「名字」而不是「数据」。给每次写分配一个独立的物理寄存器，WAR / WAW 就消失了；但旧值要等写它的指令退休才能回收，否则分支猜错时无法回到正确的映射。这一步是乱序执行的前提，也是检查点回滚的落点。
      </Note>
    </Panel>
  );
}
