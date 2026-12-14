"use client";

import AppShell from "@/components/AppShell";
import { GraduationCap, PlayCircle } from "lucide-react";

const LESSONS = [
  { title: "AzEstetik Club-a Giriş", duration: "12 dəq", level: "Başlanğıc" },
  { title: "Komanda Quruculuğu və Liderlik", duration: "25 dəq", level: "Orta" },
  { title: "Məhsul Təqdimatı Strategiyası", duration: "18 dəq", level: "İrəli" },
];

export default function AcademyPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Akademiya</h1>
        <p className="text-sm text-[#94A3A0] mt-1">Təlim materialları və video dərslər</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {LESSONS.map((l) => (
          <div
            key={l.title}
            className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between"
          >
            <div>
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-sm">{l.title}</h2>
              <p className="text-xs text-[#94A3A0] mt-1">
                {l.level} • {l.duration}
              </p>
            </div>
            <button className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300">
              <PlayCircle className="h-4 w-4" />
              <span>Dərsə bax</span>
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
