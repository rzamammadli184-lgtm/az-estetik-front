"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { RefreshCw, Pencil, Calculator, Target, BookOpen, Check, X } from "lucide-react";

interface LevelPlan {
  code: string;
  planActive: boolean;
  personal: number;
  team: number;
  bonus: number;
  minPoints: string;
  t0: number;
  t50: number;
  t100: number;
  active: boolean;
}

const INITIAL_PLANS: LevelPlan[] = [
  { code: "A1", planActive: false, personal: 15000, team: 15000, bonus: 6, minPoints: "—", t0: 10, t50: 0.5, t100: 99.1, active: true },
  { code: "A2", planActive: false, personal: 15000, team: 15000, bonus: 7, minPoints: "—", t0: 10, t50: 0.5, t100: 99.1, active: true },
  { code: "A3", planActive: true, personal: 15000, team: 15000, bonus: 8, minPoints: "—", t0: 10, t50: 0.5, t100: 99.1, active: true },
  { code: "A4", planActive: true, personal: 15000, team: 15000, bonus: 9, minPoints: "—", t0: 10, t50: 0.5, t100: 99.1, active: true },
  { code: "A5", planActive: true, personal: 15000, team: 15000, bonus: 10, minPoints: "—", t0: 10, t50: 0.5, t100: 99.1, active: true },
];

export default function SalesPlanPage() {
  const [plans, setPlans] = useState<LevelPlan[]>(INITIAL_PLANS);
  const [selectedLevel, setSelectedLevel] = useState("A3");
  const [personalSales, setPersonalSales] = useState(15000);
  const [teamSales, setTeamSales] = useState(15000);
  const [refreshing, setRefreshing] = useState(false);
  const [editingPlan, setEditingPlan] = useState<LevelPlan | null>(null);

  const currentPlan =
    plans.find((p) => p.code === selectedLevel) || plans[2];

  const personalPct = Math.min(100, (personalSales / (currentPlan.personal || 1)) * 100);
  const teamPct = Math.min(100, (teamSales / (currentPlan.team || 1)) * 100);
  const completionPct = Math.round((personalPct + teamPct) / 2);
  const appliedCoeff =
    !currentPlan.planActive || completionPct >= 100
      ? 100
      : completionPct >= 50
      ? 50
      : 0;

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlans((prev) =>
      prev.map((p) => (p.code === editingPlan.code ? editingPlan : p))
    );
    setEditingPlan(null);
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Satış Planı & Xərc Əmsalı
          </h1>
          <p className="text-sm text-[#94A3A0] mt-1">
            Səviyyəyə görə plan kvotaları
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 500);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-xs font-medium hover:bg-white/[0.08] transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Yenilə</span>
        </button>
      </div>

      {/* Section 1: Səviyyə planı (API) */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm font-semibold mb-3">
          <Target className="h-4 w-4 text-emerald-400" />
          <span>Səviyyə planı (API)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {plans.map((plan) => {
            const isSelected = selectedLevel === plan.code;
            return (
              <div
                key={plan.code}
                onClick={() => setSelectedLevel(plan.code)}
                className={`rounded-2xl p-4 border cursor-pointer transition ${
                  isSelected
                    ? "bg-emerald-500/[0.06] border-emerald-500/50"
                    : "bg-white/[0.035] border-white/[0.09] hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base font-bold">{plan.code}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      plan.planActive
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-emerald-500/15 text-emerald-400"
                    }`}
                  >
                    {plan.planActive ? "Plan aktiv" : "Limit yox"}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-[#94A3A0]">
                  <div>
                    Şəxsi: <strong className="text-white">{plan.personal.toLocaleString()} ₼</strong>
                  </div>
                  <div>
                    Komanda: <strong className="text-white">{plan.team.toLocaleString()} ₼</strong>
                  </div>
                  <div>
                    Bonus: <strong className="text-emerald-400">{plan.bonus}%</strong>
                  </div>
                  <div className="text-[10px] pt-1 text-[#64736D]">
                    0% / 50% / 100%: {plan.t0} / {plan.t50} / {plan.t100}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingPlan({ ...plan });
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] border border-white/[0.09] px-3 py-1.5 text-[11px] font-medium hover:bg-white/[0.09]"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Redaktə</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Öz Əmsalını Hesabla */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 mb-6">
        <div className="flex items-center gap-2 text-base font-semibold mb-1">
          <Calculator className="h-4 w-4 text-emerald-400" />
          <span>Öz Əmsalını Hesabla</span>
        </div>
        <p className="text-xs text-[#94A3A0] mb-5">
          Seçilmiş səviyyənin kvotalarına görə tamamlanma faizini və bonus əmsalını hesablayın.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-4">
            <label className="block text-xs text-[#94A3A0] mb-2">Səviyyəniz</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-4 py-2.5 text-sm text-white focus:outline-none"
            >
              {plans.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.code} ({p.planActive ? "plan aktiv" : "limit yox"})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-4">
            <label className="block text-xs text-[#94A3A0] mb-2">
              Fərdi Satışınız (AZN) · hədəf {currentPlan.personal.toLocaleString()}
            </label>
            <input
              type="number"
              value={personalSales}
              onChange={(e) => setPersonalSales(Number(e.target.value) || 0)}
              className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-4 py-2 text-sm text-center font-bold focus:border-emerald-500 focus:outline-none mb-3"
            />
            <input
              type="range"
              min={0}
              max={30000}
              step={500}
              value={Math.min(30000, personalSales)}
              onChange={(e) => setPersonalSales(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-[#64736D] mt-1">
              <span>0</span>
              <span>30K</span>
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-4">
            <label className="block text-xs text-[#94A3A0] mb-2">
              Komanda Satışınız (AZN) · hədəf {currentPlan.team.toLocaleString()}
            </label>
            <input
              type="number"
              value={teamSales}
              onChange={(e) => setTeamSales(Number(e.target.value) || 0)}
              className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-4 py-2 text-sm text-center font-bold focus:border-emerald-500 focus:outline-none mb-3"
            />
            <input
              type="range"
              min={0}
              max={30000}
              step={500}
              value={Math.min(30000, teamSales)}
              onChange={(e) => setTeamSales(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-[#64736D] mt-1">
              <span>0</span>
              <span>30K</span>
            </div>
          </div>
        </div>

        {/* Result Banner */}
        <div className="rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/30 p-6 text-center">
          <div className="inline-flex h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-400 items-center justify-center mb-2">
            <Check className="h-4 w-4" />
          </div>
          <div className="text-xs font-semibold text-white">
            Tətbiq olunacaq Bonus Əmsalı
          </div>
          <div className="text-4xl font-extrabold text-emerald-400 mt-2">
            {appliedCoeff}%
          </div>
          <div className="text-xs text-[#94A3A0] mt-2">
            Tamamlanma: {completionPct}%
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/[0.08] overflow-hidden mt-3 mb-2">
            <div
              style={{ width: `${completionPct}%` }}
              className="h-full rounded-full bg-emerald-400 transition-all"
            />
          </div>
          <p className="text-xs text-[#94A3A0]">
            {appliedCoeff === 100
              ? "Plan hədəfi yerinə yetirilib. Bonus əmsalı 100%-dir."
              : "Plan hədəfinə çatmaq üçün satışı artırın."}
          </p>
        </div>
      </div>

      {/* Section 3: Plan parametrləri (seçilmiş səviyyə) */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6">
        <div className="flex items-center gap-2 text-sm font-semibold mb-4">
          <BookOpen className="h-4 w-4 text-emerald-400" />
          <span>Plan parametrləri (seçilmiş səviyyə)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">SƏVİYYƏ</div>
            <div className="text-sm font-bold mt-1">{currentPlan.code}</div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">PLAN AKTİV</div>
            <div className="text-sm font-bold mt-1">
              {currentPlan.planActive ? "Bəli" : "Xeyr"}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">ŞƏXSİ KVOTA</div>
            <div className="text-sm font-bold mt-1">
              {currentPlan.personal.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">KOMANDA KVOTA</div>
            <div className="text-sm font-bold mt-1">
              {currentPlan.team.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">0% HƏDDİ</div>
            <div className="text-sm font-bold mt-1">{currentPlan.t0}</div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">50% ƏMSAL</div>
            <div className="text-sm font-bold mt-1">{currentPlan.t50}</div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">100% HƏDDİ</div>
            <div className="text-sm font-bold mt-1">{currentPlan.t100}</div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">BONUS FAİZİ</div>
            <div className="text-sm font-bold text-emerald-400 mt-1">
              {currentPlan.bonus}%
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-3.5">
            <div className="text-[10px] uppercase text-[#94A3A0]">MİN BAL</div>
            <div className="text-sm font-bold mt-1">{currentPlan.minPoints}</div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0A1512] border border-white/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-bold">
                  {editingPlan.code} həddini redaktə et
                </h3>
                <p className="text-xs text-[#94A3A0] mt-0.5">
                  Səviyyənin bal tələbini və bonus faizini dəyişin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="p-1.5 rounded-lg bg-white/5 text-[#94A3A0] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[#94A3A0] mb-1">Səviyyə *</label>
                <input
                  type="text"
                  disabled
                  value={editingPlan.code}
                  className="w-full rounded-xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2 text-sm text-[#94A3A0]"
                />
              </div>

              <div>
                <label className="block text-[#94A3A0] mb-1">Minimum bal</label>
                <input
                  type="text"
                  placeholder="Məs: 60"
                  value={editingPlan.minPoints === "—" ? "" : editingPlan.minPoints}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, minPoints: e.target.value || "—" })
                  }
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#94A3A0] mb-1">Bonus faizi (%) *</label>
                <input
                  type="number"
                  required
                  value={editingPlan.bonus}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, bonus: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPlan.active}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, active: e.target.checked })
                  }
                  className="accent-emerald-500"
                />
                <span>Aktivdir</span>
              </label>

              <div className="rounded-xl bg-white/[0.02] border border-white/[0.08] p-4 space-y-3">
                <div className="font-semibold">Satış Planı (Ambassador+)</div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlan.planActive}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, planActive: e.target.checked })
                    }
                    className="accent-emerald-500"
                  />
                  <span>Satış planı aktiv</span>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#94A3A0] mb-1">Şəxsi kvota</label>
                    <input
                      type="number"
                      value={editingPlan.personal}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, personal: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[#94A3A0] mb-1">Komanda kvota</label>
                    <input
                      type="number"
                      value={editingPlan.team}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, team: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[#94A3A0] mb-1">0%</label>
                    <input
                      type="number"
                      step="0.1"
                      value={editingPlan.t0}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, t0: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[#94A3A0] mb-1">50%</label>
                    <input
                      type="number"
                      step="0.1"
                      value={editingPlan.t50}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, t50: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#94A3A0] mb-1">100%</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingPlan.t100}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, t100: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
                >
                  Saxla
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="rounded-xl bg-white/[0.06] border border-white/[0.09] px-5 py-2.5 text-xs font-semibold hover:bg-white/[0.1] transition"
                >
                  Ləğv et
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
