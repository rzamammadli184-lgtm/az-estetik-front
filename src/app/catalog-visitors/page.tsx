"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Users, Search, PhoneCall, RefreshCw } from "lucide-react";

const VISITORS = [
  {
    id: 1,
    name: "İrade sevxanova",
    phone: "+994 55 565 27 14",
    referral: "Babayeva Elina Qalib",
    nearestAmbPlus: "—",
    createdAt: "14.12.2026 12:09",
    lastView: "14.12.2026 12:09",
  },
  {
    id: 2,
    name: "Mamlik memmedov",
    phone: "+994 55 435 54 34",
    referral: "—",
    nearestAmbPlus: "—",
    createdAt: "14.12.2026 00:47",
    lastView: "14.12.2026 00:47",
  },
];

export default function CatalogVisitorsPage() {
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<"Hamısı" | "Bu gün">("Hamısı");
  const [refreshing, setRefreshing] = useState(false);
  const [visitors, setVisitors] = useState(VISITORS);

  const loadVisitors = () => {
    try {
      const raw = localStorage.getItem("azestetik-catalog-visitors");
      if (raw) {
        const custom = JSON.parse(raw);
        if (custom.length > 0) setVisitors([...custom, ...VISITORS]);
      }
    } catch {}
  };

  useEffect(() => {
    loadVisitors();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadVisitors();
    setTimeout(() => setRefreshing(false), 500);
  };

  const filtered = visitors.filter((v) => {
    const q = query.toLowerCase();
    const matchesQ =
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.phone.includes(q) ||
      v.referral.toLowerCase().includes(q);
    const matchesDate =
      dateFilter === "Hamısı" || v.createdAt.startsWith("14.12.2026");
    return matchesQ && matchesDate;
  });

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Kataloq Ziyarətçiləri
          </h1>
          <p className="text-sm text-[#94A3A0] mt-1">
            Kataloqa baxan şəxslərin siyahısı
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-xs font-medium hover:bg-white/[0.08] transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Yenilə</span>
        </button>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3A0] mb-2">
            <Users className="h-4 w-4 text-emerald-400" />
            <span>Ümumi</span>
          </div>
          <div className="text-2xl font-bold">{VISITORS.length}</div>
        </div>

        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <div className="text-xs text-[#94A3A0] mb-2">Axtarış nəticəsi</div>
          <div className="text-2xl font-bold text-emerald-400">{filtered.length}</div>
        </div>

        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3A0] mb-2">
            <PhoneCall className="h-4 w-4 text-emerald-400" />
            <span>Son ziyarət</span>
          </div>
          <div className="text-xl font-bold">14.12.2026 12:09</div>
        </div>
      </div>

      {/* Search + Today Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Ad, telefon və ya rəhbər axtar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="inline-flex rounded-xl bg-white/[0.035] border border-white/[0.09] p-1 self-start">
          {(["Hamısı", "Bu gün"] as const).map((df) => (
            <button
              key={df}
              type="button"
              onClick={() => setDateFilter(df)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                dateFilter === df
                  ? "bg-emerald-500 text-slate-950"
                  : "text-[#94A3A0] hover:text-white"
              }`}
            >
              {df}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.09]">
              <tr>
                <th className="px-4 py-3.5">#</th>
                <th className="px-4 py-3.5">Ad Soyad</th>
                <th className="px-4 py-3.5">Telefon</th>
                <th className="px-4 py-3.5">Referal</th>
                <th className="px-4 py-3.5">Ən yaxın Ambassador+</th>
                <th className="px-4 py-3.5">Yaradılıb</th>
                <th className="px-4 py-3.5">Son baxış</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((v, idx) => (
                <tr key={v.id} className="hover:bg-white/[0.03] transition">
                  <td className="px-4 py-3.5 text-[#94A3A0]">{idx + 1}</td>
                  <td className="px-4 py-3.5 font-semibold">{v.name}</td>
                  <td className="px-4 py-3.5 font-mono">{v.phone}</td>
                  <td className="px-4 py-3.5 text-[#94A3A0]">{v.referral}</td>
                  <td className="px-4 py-3.5 text-[#94A3A0]">{v.nearestAmbPlus}</td>
                  <td className="px-4 py-3.5 text-[#94A3A0]">{v.createdAt}</td>
                  <td className="px-4 py-3.5 text-[#94A3A0]">{v.lastView}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
