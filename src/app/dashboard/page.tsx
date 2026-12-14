"use client";

import AppShell from "@/components/AppShell";
import Link from "next/link";
import { useState } from "react";
import {
  GraduationCap,
  Users,
  Gift,
  Banknote,
  Calendar,
  Network,
  UserCheck,
  ShieldCheck,
  Globe,
  PauseCircle,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

const MONTHS = ["Bütün Aylar", "Dekabr 2026", "Noyabr 2026", "Oktyabr 2026"];

export default function DashboardPage() {
  const [month1, setMonth1] = useState("Bütün Aylar");
  const [month2, setMonth2] = useState("Bütün Aylar");
  const [month3, setMonth3] = useState("Bütün Aylar");
  const [month4, setMonth4] = useState("Bütün Aylar");

  const topKpis = [
    {
      title: "ÜMUMİ DÖVRİYYƏ",
      value: "42,850 ₼",
      sub: "↗ Real vaxt məlumatı",
      subColor: "text-emerald-400",
      icon: Banknote,
      iconStyle: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      month: month1,
      setMonth: setMonth1,
    },
    {
      title: "TOPLAM BONUS",
      value: "1,240 ₼",
      sub: "Ödəniləcək məbləğ",
      subColor: "text-[#94A3A0]",
      icon: Calendar,
      iconStyle: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      month: month2,
      setMonth: setMonth2,
    },
    {
      title: "ŞƏBƏKƏ",
      value: "489",
      sub: "↗ +24 yeni (2026)",
      subColor: "text-[#94A3A0]",
      icon: Network,
      iconStyle: "text-violet-400 bg-violet-500/10 border-violet-500/20",
      month: month3,
      setMonth: setMonth3,
    },
    {
      title: "AMBASSADORLAR",
      value: "142",
      sub: "Aktiv A və A+ üzvlər",
      subColor: "text-[#94A3A0]",
      icon: UserCheck,
      iconStyle: "text-teal-400 bg-teal-500/10 border-teal-500/20",
      month: month4,
      setMonth: setMonth4,
    },
  ];

  const roleCards = [
    {
      title: "Şirkət ambassadoru (A+)",
      sub: "Ştatda çalışanlar",
      count: "18",
      turnover: "14,200 ₼",
      avg: "788 ₼",
      icon: ShieldCheck,
      iconStyle: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Sahə ambassadoru (A)",
      sub: "Tərəfdaş şəbəkəsi",
      count: "124",
      turnover: "19,450 ₼",
      avg: "156 ₼",
      icon: Globe,
      iconStyle: "text-teal-400 bg-teal-500/10 border-teal-500/20",
    },
    {
      title: "Kompanyon (K)",
      sub: "Kompanyonlar",
      count: "347",
      turnover: "9,200 ₼",
      avg: "26 ₼",
      icon: PauseCircle,
      iconStyle: "text-slate-300 bg-white/[0.06] border-white/10",
    },
    {
      title: "Müştərilər",
      sub: "Müştəri bazası",
      count: "128",
      turnover: "4,850 ₼",
      avg: "38 ₼",
      icon: ShoppingBag,
      iconStyle: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <AppShell>
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 mb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
          AzEstetik Club Ambassador Platformasına xoş gəlmisiniz Rza Mammadli
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href="/academy"
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] border border-white/[0.09] px-4 py-2 text-xs font-medium hover:bg-white/[0.08] transition"
          >
            <GraduationCap className="h-4 w-4 text-[#94A3A0]" />
            <span>İmtahan</span>
          </Link>
          <Link
            href="/branches"
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] border border-white/[0.09] px-4 py-2 text-xs font-medium hover:bg-white/[0.08] transition"
          >
            <Users className="h-4 w-4 text-[#94A3A0]" />
            <span>Kompanyonlar</span>
          </Link>
          <Link
            href="/bonuses"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition"
          >
            <Gift className="h-4 w-4" />
            <span>Bonuslar</span>
          </Link>
        </div>
      </div>

      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {topKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] truncate">
                  {kpi.title}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={kpi.month}
                    onChange={(e) => kpi.setMonth(e.target.value)}
                    className="rounded-lg bg-[#0A1512] border border-white/[0.09] px-2 py-1 text-[11px] text-[#94A3A0] focus:outline-none"
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <div
                    className={`h-7 w-7 rounded-lg border flex items-center justify-center ${kpi.iconStyle}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>

              <div className="text-2xl font-bold tracking-tight">{kpi.value}</div>
              <div className={`text-xs mt-2 ${kpi.subColor}`}>{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Row 2: 4 Role Breakdown Cards (A+, A, K, Müştərilər) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {roleCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-sm font-semibold">{card.title}</h2>
                  <p className="text-xs text-[#94A3A0] mt-0.5">{card.sub}</p>
                </div>
                <div
                  className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${card.iconStyle}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3A0]">Sayı:</span>
                  <span className="font-semibold">{card.count}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3A0]">Dövriyyə:</span>
                  <span className="font-semibold">{card.turnover}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3A0]">Ortalama:</span>
                  <span className="font-semibold">{card.avg}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 3: Aktiv tədbirlər */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold">Aktiv tədbirlər</h2>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            <span>Hamısına bax</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="text-xs text-[#94A3A0]">Aktiv tədbir yoxdur.</p>
      </div>
    </AppShell>
  );
}
