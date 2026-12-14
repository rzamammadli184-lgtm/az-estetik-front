"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { User, Phone, ShieldCheck, Copy, Check, Save, Camera } from "lucide-react";

export default function SettingsPage() {
  const [fullName, setFullName] = useState("Rza Mammadli");
  const [phone] = useState("+994 55 289 69 54");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const savedAvatar = localStorage.getItem("azestetik-avatar");
      if (savedAvatar) setAvatar(savedAvatar);
    } catch {}
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setAvatar(result);
      localStorage.setItem("azestetik-avatar", result);
      window.dispatchEvent(new Event("azestetik-avatar-updated"));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const copyCode = () => {
    navigator.clipboard.writeText("AZE-0001");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Profil</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          Şəxsi məlumatlar və hesab tənzimləmələri
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 flex flex-col items-center text-center">
          <div className="relative mb-4">
            <div className="h-24 w-24 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-2xl font-bold overflow-hidden">
              {avatar ? (
                <img
                  src={avatar}
                  alt={fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                "RM"
              )}
            </div>
            <label
              title="Şəkil yüklə"
              className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center cursor-pointer shadow-lg hover:bg-emerald-400 transition"
            >
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>
          <h2 className="text-lg font-semibold">{fullName}</h2>
          <p className="text-xs text-[#94A3A0] mt-1">{phone}</p>
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
            <ShieldCheck className="h-3.5 w-3.5" />
            ADMIN
          </span>

          <div className="w-full mt-6 pt-5 border-t border-white/[0.09] flex items-center justify-between text-xs">
            <span className="text-[#94A3A0]">Referral Kod</span>
            <button
              onClick={copyCode}
              className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <span>AZE-0001</span>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Edit Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 space-y-5"
        >
          <h3 className="text-base font-semibold">Hesab Məlumatları</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                Ad və Soyad
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                Telefon nömrəsi
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
                <input
                  type="text"
                  disabled
                  value={phone}
                  className="w-full rounded-xl bg-white/[0.02] border border-white/[0.06] pl-10 pr-4 py-2.5 text-sm text-[#94A3A0] cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              <Save className="h-4 w-4" />
              <span>Yadda saxla</span>
            </button>
            {saved && (
              <span className="text-xs text-emerald-400 font-medium">
                ✓ Məlumatlar yeniləndi
              </span>
            )}
          </div>
        </form>
      </div>
    </AppShell>
  );
}
