"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Bell, Search, RefreshCw, CheckCircle2 } from "lucide-react";

interface NotificationItem {
  id: number;
  title: string;
  desc: string;
  type: "Kompanyon təklifi" | "Kompanyon təsdiqi" | "Kompanyon imtina" | "Ofis dəvəti" | "Ümumi";
  unread: boolean;
  time: string;
}

const READ_FILTERS = ["Hamısı", "Oxunmamış", "Oxunmuş"] as const;
const TYPE_FILTERS = [
  "Bütün tiplər",
  "Kompanyon təklifi",
  "Kompanyon təsdiqi",
  "Kompanyon imtina",
  "Ofis dəvəti",
  "Ümumi",
] as const;

export default function NotificationsPage() {
  const [query, setQuery] = useState("");
  const [readFilter, setReadFilter] = useState<(typeof READ_FILTERS)[number]>("Hamısı");
  const [typeFilter, setTypeFilter] = useState<(typeof TYPE_FILTERS)[number]>("Bütün tiplər");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const filtered = items.filter((n) => {
    const matchesQuery =
      !query.trim() ||
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.desc.toLowerCase().includes(query.toLowerCase());
    const matchesRead =
      readFilter === "Hamısı" ||
      (readFilter === "Oxunmamış" && n.unread) ||
      (readFilter === "Oxunmuş" && !n.unread);
    const matchesType = typeFilter === "Bütün tiplər" || n.type === typeFilter;
    return matchesQuery && matchesRead && matchesType;
  });

  const markRead = (id: number) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Bildirişlər</h1>
          <p className="text-sm text-[#94A3A0] mt-1">Bütün bildirişlər</p>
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

      {/* Search + Read Status Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Bildirişlərdə axtar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {READ_FILTERS.map((rf) => {
            const active = readFilter === rf;
            return (
              <button
                key={rf}
                type="button"
                onClick={() => setReadFilter(rf)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-white/[0.035] border border-white/[0.09] text-[#94A3A0] hover:text-white"
                }`}
              >
                {rf}
              </button>
            );
          })}
        </div>
      </div>

      {/* Type Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {TYPE_FILTERS.map((tf) => {
          const active = typeFilter === tf;
          return (
            <button
              key={tf}
              type="button"
              onClick={() => setTypeFilter(tf)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/25"
                  : "bg-white/[0.03] border border-white/[0.08] text-[#94A3A0] hover:text-white"
              }`}
            >
              {tf}
            </button>
          );
        })}
      </div>

      {/* Empty State or List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.09] py-16 flex flex-col items-center justify-center text-center">
          <Bell className="h-7 w-7 text-[#64736D] mb-2.5" />
          <p className="text-sm text-[#94A3A0]">Bildiriş tapılmadı.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => markRead(n.id)}
              className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-white/[0.06] transition"
            >
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  {n.unread ? <Bell className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                </div>
                <div>
                  <div className="text-sm font-semibold">{n.title}</div>
                  <div className="text-xs text-[#94A3A0] mt-0.5">{n.desc}</div>
                </div>
              </div>
              <span className="text-xs text-[#64736D] shrink-0">{n.time}</span>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
