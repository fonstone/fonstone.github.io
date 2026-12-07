"use client";

import { Note, Panel, StepControls, useSteps } from "./shared";

type Entry = { name: string; deps: string[]; ready: boolean; port?: string };

/** 一条生产指令 + 三条消费指令，演示唤醒与选择两步 */
const STEPS: { title: string; desc: string; entries: Entry[]; broadcast?: string; issued?: string }[] = [
  {
    title: "初始：四条指令在队列里等待",
    desc: "i1 没有依赖，已经就绪；i2、i3、i4 都在等 i1 的结果 p20。调度队列按就绪状态标记每条指令。",
    entries: [
      { name: "i1  add p20,p2,p3", deps: [], ready: true },
      { name: "i2  sub p21,p20,p4", deps: ["p20"], ready: false },
      { name: "i3  mul p22,p20,p5", deps: ["p20"], ready: false },
      { name: "i4  add p23,p6,p7", deps: [], ready: true },
    ],
  },
  {
    title: "选择：先发射 i1 和 i4",
    desc: "这一拍从就绪指令里挑两条，分配到空闲的 ALU 端口。发射宽度是 2，所以即使 i4 之后还有就绪指令也要等下一拍。",
    entries: [
      { name: "i1  add p20,p2,p3", deps: [], ready: true, port: "ALU0" },
      { name: "i2  sub p21,p20,p4", deps: ["p20"], ready: false },
      { name: "i3  mul p22,p20,p5", deps: ["p20"], ready: false },
      { name: "i4  add p23,p6,p7", deps: [], ready: true, port: "ALU1" },
    ],
    issued: "i1 → ALU0，i4 → ALU1",
  },
  {
    title: "唤醒：i1 的结果写回",
    desc: "i1 完成，结果写回物理寄存器 p20。写回总线广播 p20 这个标签，所有等它的指令在同一拍被唤醒。",
    entries: [
      { name: "i1  add p20,p2,p3", deps: [], ready: true, port: "已完成" },
      { name: "i2  sub p21,p20,p4", deps: ["p20"], ready: false },
      { name: "i3  mul p22,p20,p5", deps: ["p20"], ready: false },
      { name: "i4  add p23,p6,p7", deps: [], ready: true, port: "已完成" },
    ],
    broadcast: "广播 p20",
  },
  {
    title: "标记就绪：i2 和 i3 被点亮",
    desc: "i2、i3 比较广播标签与自己的依赖标签，匹配后把操作数标记为就绪。唤醒必须在单拍内广播给所有等待者。",
    entries: [
      { name: "i2  sub p21,p20,p4", deps: ["p20"], ready: true },
      { name: "i3  mul p22,p20,p5", deps: ["p20"], ready: true },
    ],
    broadcast: "p20 命中 i2 / i3",
  },
  {
    title: "再选择：i2 发射，i3 等乘法端口",
    desc: "这一拍的就绪指令是 i2 和 i3。ALU 端口空着，乘法端口还被占着，所以只有 i2 发射。端口分布决定了实际吞吐。",
    entries: [
      { name: "i2  sub p21,p20,p4", deps: ["p20"], ready: true, port: "ALU0" },
      { name: "i3  mul p22,p20,p5", deps: ["p20"], ready: true },
    ],
    issued: "i2 → ALU0；i3 等乘法端口",
  },
];

export default function SchedulerQueue() {
  const { step, setStep, playing, setPlaying, reset } = useSteps(STEPS.length);
  const s = STEPS[step];

  return (
    <Panel
      title="调度队列：广播结果、标记就绪、挑指令发射"
      subtitle="按拍播放，看唤醒与选择如何在单周期内完成"
    >
      <div className="mb-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {step + 1}. {s.title}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {s.desc}
        </p>
        {(s.broadcast || s.issued) && (
          <div className="mt-2 flex flex-wrap gap-2">
            {s.broadcast && (
              <span className="rounded bg-violet-100 px-2 py-0.5 font-mono text-[11px] font-medium text-violet-700 dark:bg-violet-500/20 dark:text-violet-200">
                {s.broadcast}
              </span>
            )}
            {s.issued && (
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">
                发射：{s.issued}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          发射队列 / 保留站
        </div>
        {s.entries.map((e) => (
          <div
            key={e.name}
            className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors ${
              e.port
                ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                : e.ready
                  ? "border-blue-200 bg-blue-50/60 dark:border-blue-500/30 dark:bg-blue-500/10"
                  : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/50"
            }`}
          >
            <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
              {e.name}
            </span>
            <div className="flex items-center gap-2 text-[11px]">
              {e.deps.length > 0 && !e.ready && (
                <span className="text-amber-600 dark:text-amber-400">
                  等 {e.deps.join(",")}
                </span>
              )}
              {e.ready && !e.port && (
                <span className="text-blue-600 dark:text-blue-400">就绪</span>
              )}
              {e.port && (
                <span className="rounded bg-emerald-600 px-1.5 py-0.5 font-medium text-white">
                  {e.port}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="text-[11px] text-slate-500 hover:text-blue-500 dark:text-slate-400"
        >
          重置
        </button>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          共 {STEPS.length} 拍
        </span>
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
        唤醒是「结果一出来就通知所有等它的指令」，选择是「从就绪集合里挑几条送到端口」。两步都要在一个时钟周期内完成，发射宽度越宽，选择逻辑越复杂，主频越难收敛。端口分布也会卡住发射——指令就绪不等于有空端口。
      </Note>
    </Panel>
  );
}
