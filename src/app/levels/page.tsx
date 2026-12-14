"use client";

import AppShell from "@/components/AppShell";
import { Award } from "lucide-react";

const LEVELS = [
  { name: "Kompanyon (K)", minPoints: 0, maxPoints: 59.9, bonus: "5%" },
  { name: "Kompanyon+ (K+)", minPoints: 30, maxPoints: 59.9, bonus: "8%" },
  { name: "Ambassador (A)", minPoints: 60, maxPoints: 99.9, bonus: "12%" },
  { name: "Lider (A+)", minPoints: 100, maxPoints: null, bonus: "18%" },
];

export default function LevelsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Səviyyə Həddləri</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          Bal və status həddlərinin tənzimlənməsi
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {LEVELS.map((lvl) => (
          <div
            key={lvl.name}
            className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5"
          >
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
              <Award className="h-4 w-4" />
            </div>
            <h2 className="font-semibold text-base">{lvl.name}</h2>
            <p className="text-xs text-[#94A3A0] mt-1">
              Bal: {lvl.minPoints} – {lvl.maxPoints ?? "∞"}
            </p>
            <div className="mt-4 text-sm font-bold text-emerald-400">
              Bonus: {lvl.bonus}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
