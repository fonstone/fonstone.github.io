"use client";

import { useEffect, useState, type ReactNode } from "react";

/** 交互演示的统一外框，not-prose 隔离 prose 排版对内部元素的干扰 */
export function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/50">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-200 bg-white/70 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800/50">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </span>
        {subtitle && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </span>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {label && (
        <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
      <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              value === o.value
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Legend({
  items,
}: {
  items: { color: string; label: string }[];
}) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span className={`inline-block h-2.5 w-2.5 rounded-sm ${it.color}`} />
          {it.label}
        </span>
      ))}
    </div>
  );
}

/** 逐拍播放的通用状态：切换场景时调用 reset */
export function useSteps(total: number) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep((s) => {
        if (s >= total - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [playing, total]);

  const reset = () => {
    setStep(0);
    setPlaying(false);
  };

  return { step, setStep, playing, setPlaying, reset };
}

export function StepControls({
  step,
  total,
  onStep,
  playing,
  onTogglePlay,
}: {
  step: number;
  total: number;
  onStep: (n: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
}) {
  const btn =
    "rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700";
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={btn}
        onClick={() => onStep(Math.max(0, step - 1))}
        disabled={step === 0}
      >
        上一步
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => onStep(Math.min(total - 1, step + 1))}
        disabled={step === total - 1}
      >
        下一步
      </button>
      <button type="button" className={btn} onClick={onTogglePlay}>
        {playing ? "暂停" : "自动播放"}
      </button>
      <span className="ml-auto text-xs tabular-nums text-slate-400 dark:text-slate-500">
        第 {step + 1} / {total} 步
      </span>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
      {children}
    </p>
  );
}

/** 一行指令随周期变化的格子，供时空图使用 */
export function GridRow({
  label,
  cells,
}: {
  label: string;
  cells: { text: string; tone: "stage" | "stall" | "flush" | "empty" }[];
}) {
  return (
    <div className="flex items-center gap-1">
      <span className="w-28 shrink-0 truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
        {label}
      </span>
      <div className="flex flex-1 gap-1">
        {cells.map((c, i) => (
          <span
            key={i}
            title={c.text}
            className={`flex h-7 min-w-0 flex-1 items-center justify-center rounded text-[10px] font-medium ${
              c.tone === "stage"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200"
                : c.tone === "stall"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"
                  : c.tone === "flush"
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200"
                    : "bg-transparent"
            }`}
          >
            {c.text}
          </span>
        ))}
      </div>
    </div>
  );
}
