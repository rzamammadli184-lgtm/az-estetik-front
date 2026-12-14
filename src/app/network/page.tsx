"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface NetworkMember {
  id: number;
  fullName?: string;
  phoneNumber?: string;
  roleName?: string;
  points?: number;
}

export default function NetworkPage() {
  const [members, setMembers] = useState<NetworkMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<NetworkMember[] | { members?: NetworkMember[] }>("/v1/network")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.members || [];
        setMembers(list);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Şəbəkə məlumatları yüklənmədi"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Şəbəkə</h1>
        <p className="text-sm text-gray-500 mt-1">Komanda üzvləri və struktur</p>
      </div>

      {loading && <div className="text-gray-500 text-sm">Yüklənir...</div>}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && members.length === 0 && (
        <div className="rounded-2xl bg-white border border-gray-200 p-8 text-center text-gray-500">
          Şəbəkədə üzv tapılmadı.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => (
          <div key={m.id} className="rounded-2xl bg-white border border-gray-200 p-5">
            <div className="font-semibold text-gray-900">
              {m.fullName || `Üzv #${m.id}`}
            </div>
            <div className="text-xs text-gray-500 mt-1">{m.phoneNumber || "—"}</div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                {m.roleName || "ÜZV"}
              </span>
              {m.points != null && (
                <span className="font-medium text-gray-700">{m.points} Bal</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
