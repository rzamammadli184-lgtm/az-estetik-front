"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Send, Phone, MessageCircle, MapPin } from "lucide-react";

export default function SupportPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setSubject("");
    setMessage("");
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dəstək</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          Texniki dəstək və müraciət formu
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 space-y-4"
        >
        <div>
          <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
            Mövzu
          </label>
          <input
            type="text"
            required
            placeholder="Müraciətin mövzusu"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
            Mesajınız
          </label>
          <textarea
            rows={4}
            required
            placeholder="Problemi və ya sualınızı yazın..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
          >
            <Send className="h-4 w-4" />
            <span>Göndər</span>
          </button>
          {sent && (
            <span className="text-xs text-emerald-400 font-medium">
              ✓ Müraciətiniz qəbul edildi
            </span>
          )}
        </div>
      </form>

      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 space-y-4 text-xs h-fit">
        <h2 className="text-base font-semibold">Birbaşa Əlaqə</h2>
        <div className="space-y-3 text-[#94A3A0]">
          <a
            href="tel:+994502094847"
            className="flex items-center gap-2.5 hover:text-emerald-400 transition"
          >
            <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>+994 50 209 48 47</span>
          </a>
          <a
            href="tel:+994125991090"
            className="flex items-center gap-2.5 hover:text-emerald-400 transition"
          >
            <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>+994 12 599 10 90</span>
          </a>
          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Həsən Əliyev 3C., AZ1078, Bakı</span>
          </div>
        </div>
        <a
          href="https://wa.me/994502094847"
          target="_blank"
          rel="noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 py-2.5 font-semibold text-emerald-400 hover:bg-emerald-500/25 transition"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp Dəstək</span>
        </a>
      </div>
      </div>
    </AppShell>
  );
}
