"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface Sale {
  id: number;
  amount?: number;
  points?: number;
  createdAt?: string;
  status?: string;
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Sale[] | { content?: Sale[] }>("/v1/sales")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.content || [];
        setSales(list);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Satışlar yüklənmədi"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Satışlar</h1>
        <p className="text-sm text-gray-500 mt-1">Satış tarixçəsi və əməliyyatlar</p>
      </div>

      {loading && <div className="text-gray-500 text-sm">Yüklənir...</div>}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && sales.length === 0 && (
        <div className="rounded-2xl bg-white border border-gray-200 p-8 text-center text-gray-500">
          Satış qeydi tapılmadı.
        </div>
      )}

      {sales.length > 0 && (
        <div className="rounded-2xl bg-white border border-gray-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Məbləğ</th>
                <th className="px-4 py-3">Bal</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">#{s.id}</td>
                  <td className="px-4 py-3">{s.amount ?? "—"} AZN</td>
                  <td className="px-4 py-3">{s.points ?? "—"}</td>
                  <td className="px-4 py-3">{s.status ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
