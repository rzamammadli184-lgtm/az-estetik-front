"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import clubBaza from "@/data/club-baza.json";
import {
  calculateBonus,
  ROLE_RATES,
  RoleCode,
  SaleType,
  SponsorNode,
} from "@/lib/bonusEngine";
import {
  Wallet,
  Banknote,
  Clock,
  Search,
  RefreshCw,
  Receipt,
  X,
  Download,
  Printer,
} from "lucide-react";

interface BonusSplit {
  recipient: string;
  role: string;
  percent: number;
  amount: number;
}

interface BonusTransaction {
  id: string;
  date: string;
  buyer: string;
  saleAmount: number;
  totalPoolPercent: number;
  totalPoolAmount: number;
  distributedAmount: number;
  payoutStatus: "Ödənildi" | "Gözləyir";
  paymentMethod?: "Nağd" | "Kredit";
  creditType?: string;
  creditMonths?: number;
  splits: BonusSplit[];
  skipped?: { beneficiary: string; roleLabel: string; reason: string }[];
}

const SAMPLE_TXS: BonusTransaction[] = [
  {
    id: "TRX-1042",
    date: "14 Dekabr 2026",
    buyer: "Əliyeva Reyhanə Əlizamin",
    saleAmount: 1000,
    totalPoolPercent: 10,
    totalPoolAmount: 100,
    distributedAmount: 80,
    payoutStatus: "Ödənildi",
    splits: [
      { recipient: "Əliyeva Reyhanə Əlizamin", role: "Keşbek (Ambassador)", percent: 6, amount: 60 },
      { recipient: "Ağazadə Mələy Mehman", role: "Təşəkkür bonusu (Lider)", percent: 2, amount: 20 },
    ],
  },
  {
    id: "TRX-1041",
    date: "13 Dekabr 2026",
    buyer: "Hüseynov Tural Nüsrət",
    saleAmount: 2500,
    totalPoolPercent: 10,
    totalPoolAmount: 250,
    distributedAmount: 250,
    payoutStatus: "Gözləyir",
    splits: [
      { recipient: "Hüseynov Tural Nüsrət", role: "Keşbek (Ambassador-5)", percent: 10, amount: 250 },
    ],
  },
];

export default function BonusesPage() {
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTx, setSelectedTx] = useState<BonusTransaction | null>(null);
  const [viewMode, setViewMode] = useState<"ADMIN" | "USER">("ADMIN");
  const [monthFilter, setMonthFilter] = useState("Dekabr 2026");
  const [txs, setTxs] = useState<BonusTransaction[]>(SAMPLE_TXS);
  const [calcAmount, setCalcAmount] = useState("100000");
  const [calcRole, setCalcRole] = useState<RoleCode>("COMPANION");
  const [calcSaleType, setCalcSaleType] = useState<SaleType>("COMPANION_SALE");

  const calcResult = calculateBonus({
    saleAmount: Number(calcAmount) || 0,
    sellerName: "Satıcı",
    sellerRole: calcRole,
    saleType: calcSaleType,
    uplinesNearestFirst: [
      { name: "Upline 1 (Amb 1)", roleCode: "AMBASSADOR_1" },
      { name: "Upline 2 (Amb 3)", roleCode: "AMBASSADOR_3" },
      { name: "Upline 3 (Amb 5)", roleCode: "AMBASSADOR_5" },
    ],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem("azestetik-test-sales");
      if (!raw) return;
      const recorded: Array<{
        id: string;
        date: string;
        buyer: string;
        leader: string;
        amount: number;
        paymentMethod?: "Nağd" | "Kredit";
        creditType?: string;
        creditMonths?: number;
      }> = JSON.parse(raw);
      if (recorded.length > 0) {
        const baza = clubBaza as Array<{
          name: string;
          leader: string;
          status: string;
        }>;
        const getRole = (status: string): RoleCode =>
          status === "A+"
            ? "AMBASSADOR_5"
            : status === "A"
            ? "AMBASSADOR_1"
            : "COMPANION";

        const mapped: BonusTransaction[] = recorded.map((r) => {
          const sellerRow = baza.find(
            (u) => u.name.toLowerCase() === r.buyer.toLowerCase()
          );
          const sellerRole: RoleCode = sellerRow
            ? getRole(sellerRow.status)
            : "AMBASSADOR_1";

          const uplines: SponsorNode[] = [];
          let currLeader = (sellerRow?.leader || r.leader || "").trim();
          const visited = new Set<string>([r.buyer.toLowerCase()]);
          while (currLeader && currLeader.toLowerCase() !== "şirkət") {
            const leaderRow = baza.find(
              (u) =>
                u.name.toLowerCase() === currLeader.toLowerCase() ||
                u.name.toLowerCase().startsWith(currLeader.toLowerCase())
            );
            if (!leaderRow || visited.has(leaderRow.name.toLowerCase())) break;
            visited.add(leaderRow.name.toLowerCase());
            uplines.push({
              name: leaderRow.name,
              roleCode: getRole(leaderRow.status),
            });
            currLeader = (leaderRow.leader || "").trim();
          }

          const res = calculateBonus({
            saleAmount: r.amount,
            sellerName: r.buyer,
            sellerRole,
            saleType:
              sellerRole === "COMPANION"
                ? "COMPANION_SALE"
                : "AMBASSADOR_DIRECT",
            uplinesNearestFirst: uplines,
          });

          const nonResidual = res.entries.filter(
            (e) => e.bonusType !== "M1_RESIDUAL"
          );
          const distAmt = nonResidual.reduce((acc, e) => acc + e.amount, 0);

          const BONUS_LABELS: Record<string, string> = {
            CASHBACK: "Keşbek bonusu",
            THANKS: "Təşəkkür bonusu",
            SELLER_ROLE: "Keşbek bonusu",
            UPLINE_DIFFERENTIAL: "Komanda bonusu",
            NEW_TEAM: "Yeni komanda bonusu",
            M1_RESIDUAL: "M1 qalıq bonusu",
          };

          const allChainSplits: BonusSplit[] = res.chainSplits.map((e) => ({
            recipient: e.beneficiary,
            role:
              e.rate > 0
                ? `${e.roleLabel} • ${BONUS_LABELS[e.bonusType] || e.bonusType}`
                : e.roleLabel,
            percent: e.rate,
            amount: e.amount,
          }));

          return {
            id: r.id,
            date: r.date,
            buyer: r.buyer,
            saleAmount: r.amount,
            totalPoolPercent: 10,
            totalPoolAmount: res.poolAmount,
            distributedAmount: distAmt,
            payoutStatus: "Gözləyir",
            paymentMethod: r.paymentMethod || "Nağd",
            creditType: r.creditType,
            creditMonths: r.creditMonths,
            splits: allChainSplits,
          };
        });
        setTxs([...mapped, ...SAMPLE_TXS]);
      }
    } catch {}
  }, []);

  const markPaid = (id: string) => {
    setTxs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, payoutStatus: "Ödənildi" } : t))
    );
  };

  const exportMonthlyReport = () => {
    const header =
      "Tranzaksiya ID,Tarix,Alıcı / Satıcı,Satış Məbləği (AZN),10% Bonus Fondu (AZN),Paylanılan (AZN),Şirkətə Qalan (AZN),Bölgü Detalları\n";
    const rows = filtered
      .map((tx) => {
        const companyLeft = tx.totalPoolAmount - tx.distributedAmount;
        const details = tx.splits
          .map((s) => `${s.recipient} (${s.role}: ${s.percent}% = ${s.amount} AZN)`)
          .join(" | ");
        return `"${tx.id}","${tx.date}","${tx.buyer}",${tx.saleAmount},${tx.totalPoolAmount},${tx.distributedAmount},${companyLeft},"${details}"`;
      })
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `azestetik-bonus-raport-${monthFilter.replace(/\s+/g, "-").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const filtered = txs.filter(
    (t) =>
      !query.trim() ||
      t.id.toLowerCase().includes(query.toLowerCase()) ||
      t.buyer.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Bonuslar</h1>
        </div>

        <div className="inline-flex rounded-xl bg-white/[0.035] border border-white/[0.09] p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode("ADMIN")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === "ADMIN"
                ? "bg-emerald-500 text-slate-950"
                : "text-[#94A3A0] hover:text-white"
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => setViewMode("USER")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === "USER"
                ? "bg-emerald-500 text-slate-950"
                : "text-[#94A3A0] hover:text-white"
            }`}
          >
            İstifadəçi
          </button>
        </div>
      </div>

      {/* Top 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] border-t-2 border-t-blue-500 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[#94A3A0]">Toplam Bonus</span>
            <div className="h-8 w-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-blue-400">1,240 ₼</div>
          <div className="text-xs text-[#94A3A0] mt-1.5">
            Şirkət üzrə ödəniləcək bonus
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] border-t-2 border-t-emerald-500 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[#94A3A0]">İndi Ödənilən</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Banknote className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400">920 ₼</div>
          <div className="text-xs text-[#94A3A0] mt-1.5">Nağd payı</div>
        </div>

        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] border-t-2 border-t-amber-500 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[#94A3A0]">Gələcək Ödəniş</span>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-400">320 ₼</div>
          <div className="text-xs text-[#94A3A0] mt-1.5">Kredit / təxirə salınmış</div>
        </div>
      </div>

      {/* 3 Sub-cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3A0]">
            TƏŞƏKKÜR BONUSU
          </div>
          <div className="text-lg font-bold mt-1">540 ₼</div>
        </div>
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3A0]">
            KOMANDA BONUSU
          </div>
          <div className="text-lg font-bold mt-1">420 ₼</div>
        </div>
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3A0]">
            KEŞBEK BONUSU
          </div>
          <div className="text-lg font-bold mt-1">280 ₼</div>
        </div>
      </div>

      {/* User-Focused Insights: Monthly Bonus Trend + Career Level Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Left: Monthly Bonus Trend & Next Payout */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold">Aylıq Bonus Dinamikası</h2>
                <p className="text-[11px] text-[#94A3A0] mt-0.5">Son 6 ay üzrə hesablanmış bonuslar</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                +24.8% bu ay
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
              {[
                { m: "İyl", v: 640, h: "48%" },
                { m: "Avq", v: 780, h: "58%" },
                { m: "Sen", v: 710, h: "53%" },
                { m: "Okt", v: 940, h: "72%" },
                { m: "Noy", v: 990, h: "78%" },
                { m: "Dek", v: 1240, h: "100%", active: true },
              ].map((bar) => (
                <div key={bar.m} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className={`text-[10px] font-medium ${bar.active ? "text-emerald-400 font-bold" : "text-[#94A3A0]"}`}>
                    {bar.v}₼
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: bar.h }}
                      className={`w-full rounded-t-lg transition-all ${
                        bar.active
                          ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                          : "bg-white/[0.10] hover:bg-emerald-500/40"
                      }`}
                    />
                  </div>
                  <span className="text-[10px] text-[#94A3A0]">{bar.m}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#94A3A0]">
              Növbəti ödəniş tarixi: <strong className="text-white">05 Yanvar 2027</strong>
            </span>
            <span className="text-[#94A3A0]">
              Orta satış bonusu: <strong className="text-emerald-400">413 ₼</strong>
            </span>
          </div>
        </div>

        {/* Right: Admin Tier Overview OR User Career Progress */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between">
          {viewMode === "ADMIN" ? (
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-sm font-semibold">Şirkət Üzrə Bonus Səviyyələri</h2>
                  <p className="text-[11px] text-[#94A3A0] mt-0.5">
                    Bütün dərəcələr üzrə aktiv faiz dərəcələri və paylanma
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                  Admin Paneli
                </span>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5 mb-3.5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#94A3A0]">
                    Aylıq Bonus Ödəniş İcrası
                  </span>
                  <span className="font-semibold text-emerald-400">74.2% ödənilib</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div style={{ width: "74.2%" }} className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#94A3A0]">
                  <span>Ödənilən: 920 ₼ (Nağd)</span>
                  <span>Gözləyən: 320 ₼ (Kredit)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-center">
                {[
                  { label: "Kompanyon", rate: "4%" },
                  { label: "Ambassador 1", rate: "6%" },
                  { label: "Ambassador 2", rate: "7%" },
                  { label: "Ambassador 3", rate: "8%" },
                  { label: "Ambassador 4", rate: "9%" },
                  { label: "Ambassador 5", rate: "10%" },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    className="rounded-lg px-1.5 py-2 border bg-white/[0.02] border-white/[0.07] text-[11px] text-[#94A3A0]"
                  >
                    <div className="truncate">{tier.label}</div>
                    <div className="text-xs mt-0.5 text-white font-semibold">
                      {tier.rate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-sm font-semibold">Karyera Səviyyəsi və Bonus Faizləri</h2>
                  <p className="text-[11px] text-[#94A3A0] mt-0.5">
                    Növbəti dərəcəyə keçid üçün dövriyyə hədəfi
                  </p>
                </div>
                <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 text-[11px] font-semibold text-blue-400">
                  İstifadəçi Profili
                </span>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5 mb-3.5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#94A3A0]">
                    Növbəti səviyyəyə keçid
                  </span>
                  <span className="font-semibold text-emerald-400">+1% bonus artımı</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div style={{ width: "65%" }} className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#94A3A0]">
                  <span>Şəxsi satışlarınız əsasında yenilənir</span>
                  <span>Maksimum: 10%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-center">
                {[
                  { label: "Kompanyon", rate: "4%" },
                  { label: "Ambassador 1", rate: "6%" },
                  { label: "Ambassador 2", rate: "7%" },
                  { label: "Ambassador 3", rate: "8%" },
                  { label: "Ambassador 4", rate: "9%" },
                  { label: "Ambassador 5", rate: "10%" },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    className="rounded-lg px-1.5 py-2 border bg-white/[0.02] border-white/[0.07] text-[11px] text-[#94A3A0]"
                  >
                    <div className="truncate">{tier.label}</div>
                    <div className="text-xs mt-0.5 text-white font-semibold">
                      {tier.rate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Search + Month + 1-Click Report */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Tranzaksiya ID və ya ad ilə axtar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="rounded-xl bg-[#0A1512] border border-white/[0.09] px-3.5 py-2.5 text-xs text-white focus:outline-none"
        >
          <option>Dekabr 2026</option>
          <option>Noyabr 2026</option>
          <option>Oktyabr 2026</option>
          <option>Bütün Aylar</option>
        </select>

        <button
          type="button"
          onClick={exportMonthlyReport}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
        >
          <Download className="h-4 w-4" />
          <span>Aylıq Raport Yüklə</span>
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-xs font-medium hover:bg-white/[0.08] transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Yenilə</span>
        </button>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.09]">
              <tr>
                <th className="px-5 py-3.5">Tranzaksiya</th>
                <th className="px-5 py-3.5">Tarix</th>
                <th className="px-5 py-3.5">Alıcı / Satıcı</th>
                <th className="px-5 py-3.5">Satış Məbləği</th>
                {viewMode === "ADMIN" && (
                  <th className="px-5 py-3.5">10% Bonus Fondu</th>
                )}
                <th className="px-5 py-3.5">
                  {viewMode === "ADMIN" ? "Paylanılan" : "Mənə gələn bonus"}
                </th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Çek</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => setSelectedTx(tx)}
                  className="hover:bg-white/[0.04] transition cursor-pointer"
                >
                  <td className="px-5 py-3.5 font-mono text-emerald-400">{tx.id}</td>
                  <td className="px-5 py-3.5 text-[#94A3A0]">{tx.date}</td>
                  <td className="px-5 py-3.5 font-medium">{tx.buyer}</td>
                  <td className="px-5 py-3.5 font-semibold">{tx.saleAmount} ₼</td>
                  {viewMode === "ADMIN" && (
                    <td className="px-5 py-3.5 text-amber-400 font-semibold">
                      {tx.totalPoolAmount} ₼ (10%)
                    </td>
                  )}
                  <td className="px-5 py-3.5 text-emerald-400 font-semibold">
                    {viewMode === "ADMIN"
                      ? `${tx.distributedAmount} ₼`
                      : `${tx.splits[0]?.amount ?? 0} ₼`}
                  </td>
                  <td
                    className="px-5 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {tx.payoutStatus === "Ödənildi" ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                        Ödənildi
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markPaid(tx.id)}
                        className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-semibold hover:bg-amber-500/25"
                      >
                        Gözləyir (Təsdiqlə)
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTx(tx);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 px-3 py-1.5 font-semibold hover:bg-emerald-500/25"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>Çekə bax</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Receipt Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0A1512] border border-white/15 p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-xs font-mono text-emerald-400">{selectedTx.id}</div>
                <h3 className="text-lg font-bold mt-0.5">Bonus Paylanma Çeki</h3>
                <p className="text-xs text-[#94A3A0]">{selectedTx.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="p-1.5 rounded-lg bg-white/5 text-[#94A3A0] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4 mb-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Satış məbləği:</span>
                <span className="font-bold">{selectedTx.saleAmount} ₼</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Ümumi 10% bonus fondu:</span>
                <span className="font-bold text-amber-400">
                  {selectedTx.totalPoolAmount} ₼
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Paylanılan məbləğ:</span>
                <span className="font-bold text-emerald-400">
                  {selectedTx.distributedAmount} ₼
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Şirkətə qalan:</span>
                <span className="font-semibold">
                  {selectedTx.totalPoolAmount - selectedTx.distributedAmount} ₼
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Ödəniş növü:</span>
                <span className="font-semibold text-white">
                  {selectedTx.paymentMethod === "Kredit"
                    ? `${selectedTx.creditType || "Kredit"} (${selectedTx.creditMonths || 12} ay)`
                    : "Nağd"}
                </span>
              </div>
            </div>

            {selectedTx.paymentMethod === "Kredit" && (selectedTx.creditMonths || 0) > 0 && (
              <div className="rounded-xl bg-amber-500/[0.07] border border-amber-500/25 p-3.5 mb-4 text-xs">
                <div className="font-semibold text-amber-400 mb-2">
                  Aylıq Bonus Ödəniş Cədvəli ({selectedTx.creditMonths} ay)
                </div>
                <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                  {Array.from({ length: selectedTx.creditMonths || 12 }).map((_, i) => {
                    const monthlyBonus = Math.round(
                      selectedTx.distributedAmount / (selectedTx.creditMonths || 12)
                    );
                    return (
                      <div key={i} className="flex justify-between text-[11px]">
                        <span className="text-[#94A3A0]">{i + 1}-ci ay ödənişi:</span>
                        <span className="font-semibold text-emerald-400">
                          {monthlyBonus} ₼
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="text-[11px] uppercase tracking-wider text-[#94A3A0] font-semibold mb-2">
              Kimə nə qədər bonus getdi
            </div>
            <div className="space-y-2 mb-5">
              {[...selectedTx.splits].reverse().map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold">{s.recipient}</div>
                    <div className="text-[11px] text-[#94A3A0]">{s.role}</div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-bold ${
                        s.amount > 0 ? "text-emerald-400" : "text-[#94A3A0]"
                      }`}
                    >
                      {s.amount} ₼
                    </div>
                    <div className="text-[11px] text-[#94A3A0]">{s.percent}%</div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 py-2.5 text-xs font-semibold hover:bg-white/[0.1] transition"
            >
              <Printer className="h-4 w-4 text-emerald-400" />
              <span>Çeki Çap Et / PDF</span>
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
