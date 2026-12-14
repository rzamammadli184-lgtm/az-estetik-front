"use client";

import { useState } from "react";

const DATA_6M = [
  { month: "İyl", value: 640 },
  { month: "Avq", value: 780 },
  { month: "Sen", value: 720 },
  { month: "Okt", value: 950 },
  { month: "Noy", value: 1050 },
  { month: "Dek", value: 1240 },
];

export default function BonusChart() {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...DATA_6M.map((d) => d.value));

  return (
    <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold">Bonus Analitikası</h3>
          <p className="text-xs text-[#94A3A0] mt-0.5">
            Son 6 aylıq gəlir dinamikası
          </p>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          +18% artım
        </span>
      </div>

      <div className="h-48 flex items-end gap-3 pt-4">
        {DATA_6M.map((d, idx) => {
          const heightPct = Math.round((d.value / max) * 100);
          const isHovered = hovered === idx;
          return (
            <div
              key={d.month}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
            >
              <div className="text-[11px] font-semibold text-emerald-400 h-4">
                {isHovered ? `${d.value} ₼` : ""}
              </div>
              <div className="w-full flex-1 flex items-end">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-lg transition-all duration-200 ${
                    isHovered
                      ? "bg-emerald-400"
                      : "bg-emerald-500/30 group-hover:bg-emerald-500/50"
                  }`}
                />
              </div>
              <span className="text-xs text-[#94A3A0]">{d.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
