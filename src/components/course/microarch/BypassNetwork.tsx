"use client";

import { useState } from "react";
import { Note, Panel, Segmented } from "./shared";

type Mode = "flat" | "grouped";

/** 发射宽度 w 下，全连接前递的连线条数 w×w；分组后每个组内 m×m，组数 g */
function linkCount(width: number, mode: Mode) {
  if (mode === "flat") return width * width;
  const g = Math.max(1, Math.round(width / 2));
  const m = Math.ceil(width / g);
  return g * m * m;
}

const WIDTHS = [2, 4, 8, 16];

export default function BypassNetwork() {
  const [mode, setMode] = useState<Mode>("flat");
  const counts = WIDTHS.map((w) => ({ w, n: linkCount(w, mode) }));
  const max = Math.max(...counts.map((c) => c.n));

  return (
    <Panel
      title="旁路网络规模：发射越宽，连线涨得越快"
      subtitle="示意模型，非实测数据——只看趋势"
    >
      <Segmented
        label="组织方式"
        value={mode}
        onChange={(v) => setMode(v as Mode)}
        options={[
          { value: "flat", label: "全连接前递" },
          { value: "grouped", label: "分组执行" },
        ]}
      />

      <div className="space-y-3">
        {counts.map(({ w, n }) => (
          <div key={w} className="flex items-center gap-3">
            <span className="w-16 shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300">
              {w} 发射
            </span>
            <div className="h-7 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
              <div
                className={`flex h-full items-center justify-end rounded px-2 text-[11px] font-semibold text-white transition-all duration-500 ${
                  mode === "flat"
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600"
                    : "bg-gradient-to-r from-emerald-500 to-teal-600"
                }`}
                style={{ width: `${Math.max(8, (n / max) * 100)}%` }}
              >
                {n} 条
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
        <div className="font-semibold text-amber-700 dark:text-amber-300">
          {mode === "flat"
            ? "全连接：每条执行结果要能送到每个输入端"
            : "分组：组内互相前递，跨组只走少数通路"}
        </div>
        <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
          {mode === "flat"
            ? "连线数量按宽度的平方增长，布线拥塞、延迟和功耗一起上来，这是宽发射落地的物理瓶颈。"
            : "把执行单元分成几个组，大多数字依赖在组内就解决，显著减少长距离连线，代价是跨组前递变慢。"}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[11px]">
        <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="text-slate-500 dark:text-slate-400">全连接 8 发射</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-indigo-600 dark:text-indigo-300">
            {linkCount(8, "flat")}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="text-slate-500 dark:text-slate-400">分组 8 发射</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-teal-600 dark:text-teal-300">
            {linkCount(8, "grouped")}
          </div>
        </div>
      </div>

      <Note>
        柱高由简化模型按连线条数算出，只说明开销随发射宽度增长的趋势，不代表实际芯片的访问延迟或功耗。真实设计还要算驱动距离、线电容和时序收敛，宽发射的代价往往比这张图显示的更大。
      </Note>
    </Panel>
  );
}
