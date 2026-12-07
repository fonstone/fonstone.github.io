"use client";

import { Note, Panel, StepControls, useSteps } from "./shared";

const STEPS = [
  {
    title: "训练：让分支总是 taken",
    desc: "攻击者反复喂入合法下标，使条件分支的预测器稳定猜 taken。此时推测路径上的访存会被提前执行。",
    speculation: "未激活",
    cache: "arr[0] 未加载",
    secret: "—",
    state: "正常",
  },
  {
    title: "越界输入：推测执行读到密钥",
    desc: "传入一个越界的下标 x。分支判断还没完成，CPU 已经照着 taken 的预测往下走，用 x 去访问数组。",
    speculation: "进行中",
    cache: "arr[x] 正在加载",
    secret: "待定",
    state: "推测中",
  },
  {
    title: "密钥进入缓存",
    desc: "推测路径把 arr[x] 的数据读进缓存，这个动作改变了缓存状态——它不依赖分支结果，已经真实发生。",
    speculation: "进行中",
    cache: "arr[x] 已缓存 ✓",
    secret: "0x2A",
    state: "推测中",
  },
  {
    title: "分支判定：猜错，结果撤销",
    desc: "分支真正执行后发现越界，CPU 冲刷推测路径、丢弃寄存器结果。程序语义看起来什么都没发生。",
    speculation: "已冲刷",
    cache: "arr[x] 仍在缓存",
    secret: "结果已丢弃",
    state: "已回滚",
  },
  {
    title: "侧信道：用时间差反推密钥",
    desc: "攻击者遍历所有可能的下标，测量访问时间。命中缓存的那一次明显更快，从而反推出越界读到的值。",
    speculation: "—",
    cache: "命中 → 快",
    secret: "0x2A 被推断",
    state: "泄漏",
  },
];

export default function SpectreChain() {
  const { step, setStep, playing, setPlaying, reset } = useSteps(STEPS.length);
  const s = STEPS[step];

  return (
    <Panel
      title="Spectre 攻击链：撤销了结果，没撤销痕迹"
      subtitle="逐步播放，看推测执行如何在架构状态之外留下破绽"
    >
      <div className="mb-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {step + 1}. {s.title}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {s.desc}
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {[
          { label: "推测执行", value: s.speculation },
          { label: "缓存状态", value: s.cache },
          { label: "密钥值", value: s.secret },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50"
          >
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {card.label}
            </div>
            <div
              className={`mt-1 font-mono text-xs ${
                card.value.includes("✓") || card.value.includes("推断") || card.value.includes("泄漏")
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-700 dark:text-slate-200"
              }`}
            >
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <div
        className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
          s.state === "泄漏"
            ? "border-rose-300 bg-rose-50/70 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
            : s.state === "已回滚"
              ? "border-amber-300 bg-amber-50/70 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300"
              : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300"
        }`}
      >
        当前状态：<span className="font-semibold">{s.state}</span>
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
      <button
        type="button"
        onClick={reset}
        className="mt-2 text-[11px] text-slate-500 hover:text-blue-500 dark:text-slate-400"
      >
        重置
      </button>
      <Note>
        Spectre 成立要三个条件同时具备：错误预测的路径被推测执行、这条路径读到了本不该访问的数据、并且用可观测的微架构状态（这里是缓存命中时间）把数据带出来。寄存器结果被撤销了，缓存和预测器等微架构状态没有随之回滚，这是软硬件接口处的一道裂缝。
      </Note>
    </Panel>
  );
}
