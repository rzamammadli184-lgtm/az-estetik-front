"use client";

const LEVELS = [
  { name: "Aktiv (A / A+)", count: 142, pct: 29, color: "bg-emerald-500" },
  { name: "Kompanyon (K / K+)", count: 347, pct: 71, color: "bg-teal-400/70" },
];

export default function NetworkGrowth() {
  return (
    <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-base font-semibold">Şəbəkə Paylanması</h3>
        <p className="text-xs text-[#94A3A0] mt-0.5">
          Səviyyələr üzrə komanda strukturu (489 üzv)
        </p>

        <div className="mt-6 space-y-5">
          {LEVELS.map((lvl) => (
            <div key={lvl.name}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium">{lvl.name}</span>
                <span className="text-[#94A3A0]">
                  {lvl.count} üzv ({lvl.pct}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  style={{ width: `${lvl.pct}%` }}
                  className={`h-full rounded-full ${lvl.color}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/[0.09] grid grid-cols-2 gap-4 text-xs">
        <div>
          <div className="text-[#94A3A0]">Bu ay qoşulan</div>
          <div className="text-lg font-bold mt-0.5">+24</div>
        </div>
        <div>
          <div className="text-[#94A3A0]">Aktivlik faizi</div>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">78.4%</div>
        </div>
      </div>
    </div>
  );
}
