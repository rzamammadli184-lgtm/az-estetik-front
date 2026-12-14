"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { apiFetch, setAccessToken } from "@/lib/api";

export default function SignInPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizePhone = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("994")) return digits;
    if (digits.startsWith("0")) return "994" + digits.slice(1);
    return "994" + digits;
  };

  const isTestMode = process.env.NEXT_PUBLIC_TEST_MODE === "true";

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isTestMode) {
      setStep("otp");
      return;
    }
    setLoading(true);
    try {
      const normalized = normalizePhone(phone);
      const res = await apiFetch<{ token?: string; accessToken?: string }>(
        "/v1/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ phoneNumber: normalized }),
        }
      );
      const jwt = res?.token || res?.accessToken;
      if (jwt) {
        setAccessToken(jwt);
        router.push("/dashboard");
      } else {
        setStep("otp");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Giriş zamanı xəta baş verdi");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isTestMode) {
      setAccessToken("test-admin-token");
      router.push("/dashboard");
      return;
    }
    setLoading(true);
    try {
      const normalized = normalizePhone(phone);
      const res = await apiFetch<{ token?: string; accessToken?: string }>(
        "/v1/auth/verify/phone-otp",
        {
          method: "POST",
          body: JSON.stringify({ phoneNumber: normalized, otp }),
        }
      );
      const jwt = res?.token || res?.accessToken;
      if (jwt) {
        setAccessToken(jwt);
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP təsdiqlənmədi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0D10] text-white relative overflow-hidden flex items-center justify-center p-4">
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/15 blur-[130px]" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-teal-500/10 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 p-8 shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-7">
          <img
            src="/logo-dark.png"
            alt="AzEstetik Group"
            className="h-9 w-auto mx-auto mb-5 object-contain"
          />
          <h1 className="text-2xl font-bold tracking-tight">
            {step === "phone" ? "Platformaya Giriş" : "OTP Təsdiqi"}
          </h1>
          <p className="text-xs text-[#A1A1AA] mt-1.5">
            {step === "phone"
              ? "AzEstetik Club hesabınıza telefon nömrənizlə daxil olun"
              : "Telefonunuza göndərilən 6 rəqəmli təsdiq kodunu daxil edin"}
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-400">
            {error}
          </div>
        )}

        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                Mobil nömrə
              </label>
              <div className="flex gap-2">
                <div className="rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2.5 text-xs font-semibold text-white/80 flex items-center shrink-0">
                  🇦🇿 +994
                </div>
                <div className="relative flex-1">
                  <Phone className="h-4 w-4 text-[#71717A] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="55 289 69 54"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#71717A] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
            >
              <span>{loading ? "Göndərilir..." : "Davam et"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                6 rəqəmli OTP kod
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="• • • • • •"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-center tracking-[0.4em] text-lg font-bold text-white placeholder:text-[#71717A] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{loading ? "Yoxlanılır..." : "Təsdiqlə və daxil ol"}</span>
            </button>

            <button
              type="button"
              onClick={() => setStep("phone")}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition pt-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Nömrəni dəyiş</span>
            </button>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-white/10 text-center text-[11px] text-[#71717A]">
          © 2026 AzEstetik Group • Təhlükəsiz SMS OTP Girişi
        </div>
      </div>
    </main>
  );
}
