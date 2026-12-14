"use client";

import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getAccessToken } from "@/lib/api";
import { Search, RefreshCw, Check, X } from "lucide-react";

interface CompanionApp {
  id: number;
  name: string;
  city: string;
  status: "Gözləmədə" | "Təsdiqləndi" | "İmtina edildi";
  preferredDate: string;
  createdAt: string;
  phone: string;
  email: string;
  note: string;
}

const STATUS_FILTERS = ["Hamısı", "Gözləmədə", "Təsdiqləndi", "İmtina edildi"] as const;

const mapStatus = (s?: string): CompanionApp["status"] => {
  const u = (s || "").toUpperCase();
  if (u === "APPROVED") return "Təsdiqləndi";
  if (u === "REJECTED") return "İmtina edildi";
  return "Gözləmədə";
};

export default function CompanionApplicationsPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]>("Hamısı");
  const [apps, setApps] = useState<CompanionApp[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadApps = useCallback(async () => {
    const token = getAccessToken();
    if (!token || token === "test-admin-token") return;
    setRefreshing(true);
    try {
      const list = await apiFetch<Array<Record<string, unknown>>>("/api/companion-applications");
      if (Array.isArray(list)) {
        setApps(
          list.map((a) => ({
            id: Number(a.id),
            name: String(a.fullName || "Adsız"),
            city: String(a.city || "—"),
            status: mapStatus(String(a.status || "PENDING")),
            preferredDate: String(a.preferredVisitDate || "—"),
            createdAt: a.createdAt ? new Date(String(a.createdAt)).toLocaleDateString("az-AZ") : "—",
            phone: String(a.phoneNumber || "—"),
            email: String(a.email || "—"),
            note: String(a.note || ""),
          }))
        );
      }
    } catch {
      // ignore
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleRefresh = () => {
    loadApps();
  };

  const updateStatus = async (
    id: number,
    next: "Təsdiqləndi" | "İmtina edildi"
  ) => {
    const endpoint =
      next === "Təsdiqləndi"
        ? `/api/companion-applications/${id}/approve`
        : `/api/companion-applications/${id}/reject`;
    try {
      await apiFetch(endpoint, { method: "PUT", body: JSON.stringify({}) });
      setApps((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: next } : a))
      );
    } catch {
      // ignore
    }
  };

  const filtered = apps.filter((a) => {
    const q = query.toLowerCase();
    const matchesQ =
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.phone.includes(q) ||
      a.city.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "Hamısı" || a.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Kompanyon Müraciətləri
          </h1>
          <p className="text-sm text-[#94A3A0] mt-1">
            Müştəri müraciətlərinin siyahısı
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

      {/* Search & Status Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Axtar (ad, email, telefon, şəhər...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((sf) => {
            const active = statusFilter === sf;
            return (
              <button
                key={sf}
                type="button"
                onClick={() => setStatusFilter(sf)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-white/[0.035] border border-white/[0.09] text-[#94A3A0] hover:text-white"
                }`}
              >
                {sf}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.09]">
              <tr>
                <th className="px-4 py-3.5">Ad ↕</th>
                <th className="px-4 py-3.5">Şəhər ↕</th>
                <th className="px-4 py-3.5">Status ↕</th>
                <th className="px-4 py-3.5">Tərcih tarixi ↕</th>
                <th className="px-4 py-3.5">Yaradılma tarixi ↕</th>
                <th className="px-4 py-3.5">TELEFON</th>
                <th className="px-4 py-3.5">EMAİL</th>
                <th className="px-4 py-3.5">QEYD</th>
                <th className="px-4 py-3.5 text-right">ƏMƏLİYYATLAR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-sm text-[#94A3A0]"
                  >
                    Müraciət tapılmadı.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-white/[0.03] transition">
                    <td className="px-4 py-3.5 font-medium">{a.name}</td>
                    <td className="px-4 py-3.5 text-[#94A3A0]">{a.city || "—"}</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#94A3A0]">{a.preferredDate || "—"}</td>
                    <td className="px-4 py-3.5 text-[#94A3A0]">{a.createdAt}</td>
                    <td className="px-4 py-3.5">{a.phone}</td>
                    <td className="px-4 py-3.5 text-[#94A3A0]">{a.email}</td>
                    <td className="px-4 py-3.5 text-[#94A3A0]">{a.note || "—"}</td>
                    <td className="px-4 py-3.5 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => updateStatus(a.id, "Təsdiqləndi")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 text-emerald-400 px-2.5 py-1 font-semibold hover:bg-emerald-500/25"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(a.id, "İmtina edildi")}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 text-red-400 px-2.5 py-1 font-semibold hover:bg-red-500/25"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
