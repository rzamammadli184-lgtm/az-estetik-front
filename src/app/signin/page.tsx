"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
      const res = await apiFetch<{ accessToken?: string }>("/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ phoneNumber: normalized }),
      });
      if (res?.accessToken) {
        setAccessToken(res.accessToken);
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
      const res = await apiFetch<{ accessToken: string }>("/v1/auth/verify/phone-otp", {
        method: "POST",
        body: JSON.stringify({ phoneNumber: normalized, otp }),
      });
      if (res?.accessToken) {
        setAccessToken(res.accessToken);
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP təsdiqlənmədi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-emerald-100 p-8">
        <div className="text-center mb-6">
          <img
            src="/logo.png"
            alt="AzEstetik Group"
            className="h-10 w-auto mx-auto mb-3 object-contain"
          />
          <h1 className="text-2xl font-bold text-gray-900">AzEstetik Club</h1>
          <p className="text-sm text-gray-500 mt-1">
            {step === "phone"
              ? "Telefon nömrənizlə daxil olun"
              : "Telefonunuza gələn 6 rəqəmli kodu daxil edin"}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefon nömrəsi
              </label>
              <input
                type="tel"
                required
                placeholder="055 289 69 54"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              {loading ? "Göndərilir..." : "Davam et"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                OTP Kod
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-center tracking-widest text-lg font-semibold text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              {loading ? "Yoxlanılır..." : "Təsdiqlə və daxil ol"}
            </button>
            <button
              type="button"
              onClick={() => setStep("phone")}
              className="w-full text-sm text-gray-500 hover:text-gray-700"
            >
              Nömrəni dəyiş
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
