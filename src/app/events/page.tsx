"use client";

import AppShell from "@/components/AppShell";
import { Calendar, MapPin } from "lucide-react";

const EVENTS = [
  { title: "AzEstetik Qış Seminarı", date: "20 Dekabr 2026", location: "Bakı, Hilton", status: "Açıq" },
  { title: "Liderlər Görüşü", date: "10 Yanvar 2027", location: "Online (Zoom)", status: "Planlaşdırılır" },
];

export default function EventsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Tədbirlər</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          Qarşıdan gələn seminar və təlimlər
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EVENTS.map((ev) => (
          <div
            key={ev.title}
            className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between"
          >
            <div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                {ev.status}
              </span>
              <h2 className="text-base font-semibold mt-3">{ev.title}</h2>
            </div>
            <div className="mt-4 flex items-center gap-4 text-xs text-[#94A3A0]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                {ev.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                {ev.location}
              </span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
