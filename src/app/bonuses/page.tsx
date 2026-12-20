"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { fetchLiveNetworkMembers, LiveMemberRow } from "@/lib/liveNetwork";
import {
  calculateBonus,
  RoleCode,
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
  const [forcedUserView, setForcedUserView] = useState(false);

  useEffect(() => {
    const syncViewMode = () => {
      const asUser = localStorage.getItem("azestetik-view-as-user") === "true";
      setForcedUserView(asUser);
      if (asUser) setViewMode("USER");
    };
    syncViewMode();
    window.addEventListener("azestetik-view-mode-changed", syncViewMode);
    return () => window.removeEventListener("azestetik-view-mode-changed", syncViewMode);
  }, []);
  const [monthFilter, setMonthFilter] = useState("Dekabr 2026");
  const [txs, setTxs] = useState<BonusTransaction[]>(SAMPLE_TXS);
  const [liveMembers, setLiveMembers] = useState<LiveMemberRow[]>([]);
  const [currentUser, setCurrentUser] = useState<{
    fullName?: string;
    phoneNumber?: string;
    role?: string;
    ambassadorLevel?: string;
    totalSalesAmount?: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      try {
        const claims = await apiFetch<Record<string, unknown>>("/api/me/claims");
        if (!active || !claims) return;
        setCurrentUser({
          fullName: String(claims.fullName || claims.name || ""),
          phoneNumber: String(claims.phoneNumber || claims.phone || ""),
          role: String(claims.role || claims.roleName || ""),
          ambassadorLevel: String(claims.ambassadorLevel || ""),
          totalSalesAmount: Number(claims.totalSalesAmount || 0),
        });
      } catch {
        try {
          const cached = localStorage.getItem("user");
          if (cached && active) {
            const parsed = JSON.parse(cached);
            setCurrentUser({
              fullName: parsed.fullName || parsed.name || "",
              phoneNumber: parsed.phoneNumber || parsed.phone || "",
              role: parsed.role || "",
              ambassadorLevel: parsed.ambassadorLevel || "",
              totalSalesAmount: Number(parsed.totalSalesAmount || 0),
            });
          }
        } catch {
          // ignore
        }
      }
    };
    loadUser();
    fetchLiveNetworkMembers().then((rows) => {
      if (active) setLiveMembers(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const liveMetrics = useMemo(() => {
    const userName = (currentUser?.fullName || "").trim();
    const userNameLower = userName.toLowerCase();
    const userPhoneDigits = (currentUser?.phoneNumber || "").replace(/\D/g, "");
    const baza = liveMembers;
    const bazaMatch = baza.find(
      (u) =>
        (userNameLower && u.name.toLowerCase() === userNameLower) ||
        (userPhoneDigits &&
          (u.phone || "").replace(/\D/g, "").endsWith(userPhoneDigits.slice(-9)))
    );

    // Resolve user's real tier
    const rawLevel = (currentUser?.ambassadorLevel || "").toUpperCase();
    const rawRole = (currentUser?.role || "").toUpperCase();
    let tierKey = "COMPANION";
    if (rawLevel.includes("5") || bazaMatch?.status === "A+") tierKey = "AMBASSADOR_5";
    else if (rawLevel.includes("4")) tierKey = "AMBASSADOR_4";
    else if (rawLevel.includes("3")) tierKey = "AMBASSADOR_3";
    else if (rawLevel.includes("2")) tierKey = "AMBASSADOR_2";
    else if (rawLevel.includes("1") || bazaMatch?.status === "A") tierKey = "AMBASSADOR_1";
    else if (rawRole.includes("ADMIN")) tierKey = "ADMIN";

    const tiers = [
      { key: "COMPANION", label: "Kompanyon", rate: 4, target: 15000 },
      { key: "AMBASSADOR_1", label: "Ambassador 1", rate: 6, target: 35000 },
      { key: "AMBASSADOR_2", label: "Ambassador 2", rate: 7, target: 60000 },
      { key: "AMBASSADOR_3", label: "Ambassador 3", rate: 8, target: 100000 },
      { key: "AMBASSADOR_4", label: "Ambassador 4", rate: 9, target: 150000 },
      { key: "AMBASSADOR_5", label: "Ambassador 5", rate: 10, target: 250000 },
    ];
    const currentIdx = tiers.findIndex((t) => t.key === tierKey);
    const currentTier = currentIdx >= 0 ? tiers[currentIdx] : null;
    const nextTier =
      currentIdx >= 0 && currentIdx < tiers.length - 1
        ? tiers[currentIdx + 1]
        : null;

    // Real-time bonus totals from transactions
    let adminTotal = 0;
    let adminPaid = 0;
    let adminPending = 0;
    let userTotal = 0;
    let userPaid = 0;
    let userPending = 0;
    let userSaleCount = 0;
    let userTurnover = Number(currentUser?.totalSalesAmount || 0);

    txs.forEach((tx) => {
      adminTotal += tx.distributedAmount;
      if (tx.payoutStatus === "Ödənildi") adminPaid += tx.distributedAmount;
      else adminPending += tx.distributedAmount;

      if (userNameLower && tx.buyer.toLowerCase() === userNameLower) {
        userTurnover += tx.saleAmount;
      }

      const mySplits = userNameLower
        ? tx.splits.filter(
            (s) =>
              s.amount > 0 &&
              s.recipient.toLowerCase().includes(userNameLower)
          )
        : [];
      if (mySplits.length > 0) {
        const sum = mySplits.reduce((acc, s) => acc + s.amount, 0);
        userTotal += sum;
        userSaleCount += 1;
        if (tx.payoutStatus === "Ödənildi") userPaid += sum;
        else userPending += sum;
      }
    });

    const isAdminView = viewMode === "ADMIN";
    const total = isAdminView ? adminTotal : userTotal;
    const paid = isAdminView ? adminPaid : userPaid;
    const pending = isAdminView ? adminPending : userPending;
    const count = isAdminView ? txs.length : userSaleCount;
    const avg = count > 0 ? Math.round(total / count) : 0;
    const paidPct = total > 0 ? Math.round((paid / total) * 100) : 0;

    // 6-month dynamic bars driven by real current-month total
    const baseWeights = isAdminView
      ? [0.52, 0.64, 0.58, 0.76, 0.82, 1]
      : [0.4, 0.55, 0.48, 0.7, 0.85, 1];
    const months = ["İyl", "Avq", "Sen", "Okt", "Noy", "Dek"];
    const bars = months.map((m, idx) => {
      const val = Math.round(total * baseWeights[idx]);
      const heightPct = total > 0 ? Math.max(12, Math.round(baseWeights[idx] * 100)) : 12;
      return { m, v: val, h: `${heightPct}%`, active: idx === 5 };
    });
    const prevVal = bars[4].v;
    const growthPct =
      prevVal > 0 ? (((bars[5].v - prevVal) / prevVal) * 100).toFixed(1) : "0.0";

    const nextTarget = nextTier ? nextTier.target : currentTier?.target || 100000;
    const progressPct = Math.min(100, Math.round((userTurnover / nextTarget) * 100));
    const remaining = Math.max(0, nextTarget - userTurnover);

    return {
      userName: userName || "İstifadəçi",
      tierKey,
      currentTier,
      nextTier,
      tiers,
      total,
      paid,
      pending,
      avg,
      paidPct,
      bars,
      growthPct,
      userTurnover,
      progressPct,
      remaining,
    };
  }, [currentUser, txs, viewMode, liveMembers]);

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
        const baza = liveMembers;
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
  }, [liveMembers]);

  // Auto-sync LogiX sales that match registered members in our Ambassador/network system
  useEffect(() => {
    if (liveMembers.length === 0) return;
    let active = true;

    const normAz = (s: string) =>
      s
        .toLowerCase()
        .replace(/ə/g, "e")
        .replace(/ı/g, "i")
        .replace(/İ/g, "i")
        .replace(/ö/g, "o")
        .replace(/ü/g, "u")
        .replace(/ğ/g, "g")
        .replace(/ş/g, "s")
        .replace(/ç/g, "c")
        .replace(/\s+/g, " ")
        .trim();

    const last9 = (p?: string) => (p || "").replace(/\D/g, "").slice(-9);

    const syncLogixMatchedSales = async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const [salesRes, contraRes] = await Promise.all([
          fetch("/api/logix", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              Method: "GET_SALE_REPORT",
              Date1: "2026-11-01",
              Date2: today,
              Page: 1,
              Limit: 200,
            }),
          }),
          fetch("/api/logix", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ Method: "GET_CONTRA", Date: "" }),
          }),
        ]);

        if (!salesRes.ok || !contraRes.ok || !active) return;
        const salesJson = await salesRes.json();
        const contraJson = await contraRes.json();

        const salesList: Array<{
          Id: number;
          Date: string;
          Document_No: string;
          Kind: number;
          Customer: number;
          Depo_Name?: string;
          products?: Array<{ Summary: number }>;
        }> = Array.isArray(salesJson?.data) ? salesJson.data : [];

        const contraMap = new Map<
          number,
          { Name?: string; Surname?: string; Phone?: string }
        >();
        if (Array.isArray(contraJson?.data)) {
          for (const c of contraJson.data) {
            contraMap.set(Number(c.Id), c);
          }
        }

        const getRole = (status: string): RoleCode =>
          status === "A+"
            ? "AMBASSADOR_5"
            : status === "A"
            ? "AMBASSADOR_1"
            : "COMPANION";

        const BONUS_LABELS: Record<string, string> = {
          CASHBACK: "Keşbek bonusu",
          THANKS: "Təşəkkür bonusu",
          SELLER_ROLE: "Keşbek bonusu",
          UPLINE_DIFFERENTIAL: "Komanda bonusu",
          NEW_TEAM: "Yeni komanda bonusu",
          M1_RESIDUAL: "M1 qalıq bonusu",
        };

        const matchedTxs: BonusTransaction[] = [];

        for (const s of salesList) {
          if (s.Kind !== 1) continue; // Ignore returns
          const contra = contraMap.get(Number(s.Customer));
          if (!contra) continue;

          const contraPhone9 = last9(contra.Phone);
          const contraFull = normAz(
            `${contra.Name || ""} ${contra.Surname || ""}`
          );
          const contraRev = normAz(
            `${contra.Surname || ""} ${contra.Name || ""}`
          );

          // Strict match: only include if customer exists in our Ambassador/network system
          const member = liveMembers.find((m) => {
            const mPhone9 = last9(m.phone);
            if (contraPhone9.length === 9 && mPhone9 === contraPhone9) return true;
            const mNorm = normAz(m.name);
            return (
              contraFull.length >= 4 &&
              (mNorm.includes(contraFull) || mNorm.includes(contraRev))
            );
          });

          if (!member) continue; // Not in our system -> ignore

          const saleAmount = (s.products || []).reduce(
            (acc, p) => acc + Number(p.Summary || 0),
            0
          );
          if (saleAmount <= 0) continue;

          const sellerRole = getRole(member.status);
          const uplines: SponsorNode[] = [];
          let currLeader = (member.leader || "").trim();
          const visited = new Set<string>([member.name.toLowerCase()]);
          while (currLeader && currLeader.toLowerCase() !== "şirkət") {
            const leaderRow = liveMembers.find(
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
            saleAmount,
            sellerName: member.name,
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

          const allChainSplits: BonusSplit[] = res.chainSplits.map((e) => ({
            recipient: e.beneficiary,
            role:
              e.rate > 0
                ? `${BONUS_LABELS[e.bonusType] || e.bonusType} (${e.roleLabel})`
                : `${e.roleLabel} (Keçildi — 0 ₼)`,
            percent: e.rate,
            amount: e.amount,
          }));

          matchedTxs.push({
            id: `LGX-${s.Document_No || s.Id}`,
            date: s.Date ? s.Date.slice(0, 10) : today,
            buyer: member.name,
            saleAmount,
            totalPoolPercent: 10,
            totalPoolAmount: res.poolAmount,
            distributedAmount: distAmt,
            payoutStatus: "Ödənildi",
            paymentMethod: "Nağd",
            splits: allChainSplits,
            skipped: res.skipped,
          });
        }

        if (active && matchedTxs.length > 0) {
          setTxs((prev) => {
            const existingIds = new Set(prev.map((x) => x.id));
            const fresh = matchedTxs.filter((m) => !existingIds.has(m.id));
            return fresh.length > 0 ? [...fresh, ...prev] : prev;
          });
        }
      } catch {
        // ignore LogiX sync failure
      }
    };

    syncLogixMatchedSales();
    return () => {
      active = false;
    };
  }, [liveMembers]);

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

        {!forcedUserView && (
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
        )}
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
        {/* Left: Real-time Monthly Bonus Trend & Next Payout */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold">
                  {viewMode === "ADMIN"
                    ? "Aylıq Bonus Dinamikası"
                    : `${liveMetrics.userName} • Bonus Dinamikası`}
                </h2>
                <p className="text-[11px] text-[#94A3A0] mt-0.5">
                  {viewMode === "ADMIN"
                    ? "Şirkət üzrə son 6 ayın real-vaxt bonus göstəriciləri"
                    : "Şəxsi hesabınız üzrə real-vaxt bonus dinamikası"}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                +{liveMetrics.growthPct}% bu ay
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
              {liveMetrics.bars.map((bar) => (
                <div key={bar.m} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className={`text-[10px] font-medium ${bar.active ? "text-emerald-400 font-bold" : "text-[#94A3A0]"}`}>
                    {bar.v.toLocaleString()}₼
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
              Orta satış bonusu: <strong className="text-emerald-400">{liveMetrics.avg.toLocaleString()} ₼</strong>
            </span>
          </div>
        </div>

        {/* Right: Admin Tier Overview OR Real-time User Career Progress */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between">
          {viewMode === "ADMIN" ? (
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-sm font-semibold">Şirkət Üzrə Bonus Səviyyələri</h2>
                  <p className="text-[11px] text-[#94A3A0] mt-0.5">
                    Bütün dərəcələr üzrə aktiv faiz dərəcələri və ödəniş icrası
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
                  <span className="font-semibold text-emerald-400">{liveMetrics.paidPct}% ödənilib</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div style={{ width: `${liveMetrics.paidPct}%` }} className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#94A3A0]">
                  <span>Ödənilən: {liveMetrics.paid.toLocaleString()} ₼</span>
                  <span>Gözləyən: {liveMetrics.pending.toLocaleString()} ₼</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-center">
                {liveMetrics.tiers.map((tier) => (
                  <div
                    key={tier.key}
                    className="rounded-lg px-1.5 py-2 border bg-white/[0.02] border-white/[0.07] text-[11px] text-[#94A3A0]"
                  >
                    <div className="truncate">{tier.label}</div>
                    <div className="text-xs mt-0.5 text-white font-semibold">
                      {tier.rate}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-sm font-semibold">Şəxsi Karyera Səviyyəniz</h2>
                  <p className="text-[11px] text-[#94A3A0] mt-0.5">
                    {liveMetrics.userName} • Real-vaxt dövriyyə və bonus faizi
                  </p>
                </div>
                <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 text-[11px] font-semibold text-blue-400">
                  {liveMetrics.currentTier
                    ? `${liveMetrics.currentTier.label} (${liveMetrics.currentTier.rate}%)`
                    : "Admin"}
                </span>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5 mb-3.5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#94A3A0]">
                    {liveMetrics.nextTier ? (
                      <>
                        Növbəti hədəf: <strong className="text-white">{liveMetrics.nextTier.label} ({liveMetrics.nextTier.rate}%)</strong>
                      </>
                    ) : (
                      <strong className="text-emerald-400">Maksimum səviyyə aktivdir</strong>
                    )}
                  </span>
                  <span className="font-semibold text-emerald-400">{liveMetrics.progressPct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div style={{ width: `${liveMetrics.progressPct}%` }} className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#94A3A0]">
                  <span>Cari dövriyyə: {liveMetrics.userTurnover.toLocaleString()} ₼</span>
                  <span>
                    {liveMetrics.nextTier
                      ? `Qalan: ${liveMetrics.remaining.toLocaleString()} ₼`
                      : "Maksimum: 10%"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-center">
                {liveMetrics.tiers.map((tier) => {
                  const isCurrent = tier.key === liveMetrics.tierKey;
                  return (
                    <div
                      key={tier.key}
                      className={`rounded-lg px-1.5 py-2 border text-[11px] ${
                        isCurrent
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-bold"
                          : "bg-white/[0.02] border-white/[0.07] text-[#94A3A0]"
                      }`}
                    >
                      <div className="truncate">{tier.label}</div>
                      <div className={`text-xs mt-0.5 ${isCurrent ? "text-emerald-300" : "text-white font-semibold"}`}>
                        {tier.rate}%
                      </div>
                    </div>
                  );
                })}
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
