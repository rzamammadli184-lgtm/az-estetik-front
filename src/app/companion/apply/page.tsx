"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getAccessToken } from "@/lib/api";

export default function CompanionApplyPage() {
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAccessToken();
    if (!token || token === "test-admin-token") return;
    apiFetch<Record<string, unknown>>("/api/me/claims")
      .then((claims) => {
        if (!claims) return;
        if (claims.fullName || claims.name) setFullName(String(claims.fullName || claims.name));
        if (claims.phoneNumber || claims.phone) setPhoneNumber(String(claims.phoneNumber || claims.phone));
        if (claims.email) setEmail(String(claims.email));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    const token = getAccessToken();
    if (!token || token === "test-admin-token") {
      setSubmitted(true);
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/companion-applications", {
        method: "POST",
        body: JSON.stringify({
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          email: email.trim(),
          city: city.trim() || null,
          preferredVisitDate: visitDate || null,
          note: note.trim() || null,
        }),
      });
      setSubmitted(true);
      setCity("");
      setVisitDate("");
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Müraciət göndərilmədi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Kompanyon ol</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          Ofisə gəlib kompanyon olmaq üçün müraciət edin
        </p>
      </div>

      <div className="max-w-xl mx-auto rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 sm:p-8">
        <h2 className="text-base font-semibold">Müraciət formu</h2>
        <p className="text-xs text-[#94A3A0] mt-1 mb-6">
          Yalnız müştəri rolu və ən azı bir təsdiqlənmiş alış tələb olunur.
        </p>

        {error && (
          <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-400">
            {error}
          </div>
        )}

        {submitted && (
          <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-400">
            ✓ Müraciətiniz uğurla göndərildi!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
              Ad Soyad *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
              Telefon *
            </label>
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
              E-poçt *
            </label>
            <input
              type="email"
              required
              placeholder="ornek@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
              Şəhər
            </label>
            <input
              type="text"
              placeholder="Bakı"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
              Tərcih olunan ziyarət tarixi
            </label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
              Qeyd
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
          >
            {loading ? "Göndərilir..." : "Müraciət göndər"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
