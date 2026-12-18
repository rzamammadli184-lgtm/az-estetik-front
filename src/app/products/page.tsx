"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { DEFAULT_PRODUCTS, loadAllProducts, ProductItem } from "@/data/defaultProducts";
import {
  Search,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Boxes,
} from "lucide-react";

interface LogixProduct {
  Id: number;
  serial?: string;
  Code?: string;
  Name: string;
  Sellprice: number;
  ClassId?: number;
  ClassName?: string;
  PropertyId?: number;
  PropertyName?: string;
  Stock: number;
}

export default function ProductsPage() {
  const [tab, setTab] = useState<"catalog" | "logix">("catalog");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Hamısı");
  const [selected, setSelected] = useState<ProductItem | null>(null);
  const [items, setItems] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [slideMap, setSlideMap] = useState<Record<number, number>>({});

  // Live LogiX state
  const [logixItems, setLogixItems] = useState<LogixProduct[]>([]);
  const [logixClasses, setLogixClasses] = useState<Array<{ Id: number; Name: string }>>([]);
  const [logixClass, setLogixClass] = useState("Hamısı");
  const [logixPage, setLogixPage] = useState(1);
  const [logixTotalPages, setLogixTotalPages] = useState(1);
  const [logixTotal, setLogixTotal] = useState<number | null>(null);
  const [logixLoading, setLogixLoading] = useState(false);
  const [logixError, setLogixError] = useState<string | null>(null);
  const [balanceId, setBalanceId] = useState<number | null>(null);

  const changeSlide = (id: number, total: number, dir: number) => {
    setSlideMap((prev) => {
      const curr = prev[id] || 0;
      const next = (curr + dir + total) % total;
      return { ...prev, [id]: next };
    });
  };

  useEffect(() => {
    const sync = () => setItems(loadAllProducts());
    sync();
    window.addEventListener("azestetik-products-updated", sync);
    return () => window.removeEventListener("azestetik-products-updated", sync);
  }, []);

  const loadLogixPage = useCallback(
    async (pageNum = 1) => {
      setLogixLoading(true);
      setLogixError(null);
      try {
        const [prodRes, classRes] = await Promise.all([
          fetch("/api/logix", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              Method: "GET_PRODUCTS",
              Date: "",
              Page: pageNum,
              Limit: 60,
            }),
          }),
          logixClasses.length === 0
            ? fetch("/api/logix", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  Method: "GET_PRODUCT_COMPONENT",
                  SubMethod: "CLASS",
                  Date: "",
                }),
              })
            : Promise.resolve(null),
        ]);

        const json = await prodRes.json();
        if (!prodRes.ok) {
          throw new Error(json?.error || `LogiX xətası (${prodRes.status})`);
        }
        const list: LogixProduct[] = Array.isArray(json?.data) ? json.data : [];
        setLogixItems(list);
        setLogixPage(Number(json?.Page ?? pageNum));
        setLogixTotalPages(Number(json?.TotalPages ?? 1));
        setLogixTotal(Number(json?.TotalCount ?? list.length));

        if (classRes && classRes.ok) {
          const cJson = await classRes.json();
          if (Array.isArray(cJson?.data)) {
            setLogixClasses(cJson.data);
          }
        }
      } catch (err) {
        setLogixError(err instanceof Error ? err.message : "LogiX bağlantısı alınmadı");
      } finally {
        setLogixLoading(false);
      }
    },
    [logixClasses.length]
  );

  useEffect(() => {
    if (tab === "logix" && logixItems.length === 0 && !logixLoading) {
      loadLogixPage(1);
    }
  }, [tab, logixItems.length, logixLoading, loadLogixPage]);

  const checkLiveStock = async (productId: number) => {
    setBalanceId(productId);
    try {
      const res = await fetch("/api/logix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Method: "GET_PRODUCT_BALANCE", Products: String(productId) }),
      });
      const json = await res.json();
      if (res.ok && Array.isArray(json?.data) && json.data[0]) {
        const freshStock = Number(json.data[0].Stock ?? 0);
        setLogixItems((prev) =>
          prev.map((x) => (x.Id === productId ? { ...x, Stock: freshStock } : x))
        );
      }
    } catch {
      // ignore
    } finally {
      setBalanceId(null);
    }
  };

  const categories = useMemo(
    () => ["Hamısı", ...Array.from(new Set(items.map((p) => p.category).filter(Boolean)))],
    [items]
  );

  const filtered = items.filter((p) => {
    const matchesQ =
      !query.trim() ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.shortDesc.toLowerCase().includes(query.toLowerCase());
    const matchesCat = category === "Hamısı" || p.category === category;
    return matchesQ && matchesCat;
  });

  const filteredLogix = logixItems.filter((lp) => {
    const code = (lp.serial || lp.Code || "").toLowerCase();
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      lp.Name.toLowerCase().includes(q) ||
      code.includes(q) ||
      (lp.ClassName || "").toLowerCase().includes(q);
    const matchClass = logixClass === "Hamısı" || (lp.ClassName || "") === logixClass;
    return matchQ && matchClass;
  });

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Məhsullar</h1>
          <p className="text-sm text-[#94A3A0] mt-1">
            {tab === "catalog"
              ? `AzEstetik Group peşəkar estetik və tibbi cihaz kataloqu (${items.length} cihaz)`
              : `LogiX POS canlı anbar bazası (${logixTotal ?? logixItems.length} məhsul)`}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white/[0.035] border border-white/[0.09] p-1 self-start">
          <button
            type="button"
            onClick={() => setTab("catalog")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === "catalog"
                ? "bg-emerald-500 text-slate-950"
                : "text-[#94A3A0] hover:text-white"
            }`}
          >
            Cihaz Kataloqu
          </button>
          <button
            type="button"
            onClick={() => setTab("logix")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === "logix"
                ? "bg-emerald-500 text-slate-950"
                : "text-[#94A3A0] hover:text-white"
            }`}
          >
            <Boxes className="h-3.5 w-3.5" />
            <span>LogiX Canlı Anbar</span>
          </button>
        </div>
      </div>

      {tab === "catalog" ? (
        <>
          {/* Search & Category Filter */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Cihaz adı ilə axtar..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    category === cat
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-white/[0.035] border border-white/[0.09] text-[#94A3A0] hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelected(p)}
                className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 flex flex-col justify-between hover:bg-white/[0.06] hover:border-emerald-500/35 transition cursor-pointer"
              >
                <div>
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="h-48 w-full rounded-xl bg-white/[0.04] border border-white/[0.08] mb-4 relative flex items-center justify-center overflow-hidden p-3 group"
                  >
                    <img
                      src={p.images[slideMap[p.id] || 0] || p.images[0]}
                      alt={p.name}
                      className="max-h-full max-w-full object-contain transition-all duration-300"
                    />
                    {p.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => changeSlide(p.id, p.images.length, -1)}
                          className="absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => changeSlide(p.id, p.images.length, 1)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <div className="absolute bottom-2 flex gap-1.5">
                          {p.images.map((_, idx) => (
                            <span
                              key={idx}
                              className={`h-1.5 w-1.5 rounded-full ${
                                (slideMap[p.id] || 0) === idx ? "bg-emerald-400" : "bg-white/30"
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                      {p.category}
                    </span>
                    <span className="text-[11px] text-emerald-400 font-medium">Anbarda var</span>
                  </div>

                  <h2 className="text-lg font-bold">{p.name}</h2>
                  <p className="text-xs text-[#94A3A0] mt-1">{p.shortDesc}</p>

                  <div className="mt-3 space-y-1">
                    {p.specs.slice(0, 2).map((s) => (
                      <div key={s} className="flex items-center gap-2 text-xs text-[#94A3A0]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{s}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="text-lg font-bold text-emerald-400">
                    {p.price.toLocaleString()} ₼
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(p);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25 transition"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Detallar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {/* LogiX Filters + Refresh */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="LogiX məhsul adı və ya seriya kodu ilə axtar..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <select
              value={logixClass}
              onChange={(e) => setLogixClass(e.target.value)}
              className="rounded-xl bg-[#0B0D10] border border-white/[0.09] px-3.5 py-2.5 text-xs text-white focus:outline-none"
            >
              <option value="Hamısı">Bütün Kateqoriyalar</option>
              {logixClasses.map((c) => (
                <option key={c.Id} value={c.Name}>
                  {c.Name}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={logixLoading}
              onClick={() => loadLogixPage(logixPage)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2.5 text-xs transition disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${logixLoading ? "animate-spin" : ""}`} />
              <span>Yenilə</span>
            </button>
          </div>

          {logixError && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-400">
              ✕ {logixError}
            </div>
          )}

          <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-white/[0.03] text-[10px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.08]">
                  <tr>
                    <th className="px-4 py-3">Seriya / Kod</th>
                    <th className="px-4 py-3">Məhsul Adı</th>
                    <th className="px-4 py-3">Kateqoriya</th>
                    <th className="px-4 py-3">Xüsusiyyət</th>
                    <th className="px-4 py-3">Satış Qiyməti</th>
                    <th className="px-4 py-3">Anbar Qalığı</th>
                    <th className="px-4 py-3 text-right">Canlı Qalıq</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {logixLoading && logixItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#94A3A0]">
                        LogiX məlumatları yüklənir...
                      </td>
                    </tr>
                  ) : filteredLogix.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#94A3A0]">
                        Məhsul tapılmadı.
                      </td>
                    </tr>
                  ) : (
                    filteredLogix.map((lp) => (
                      <tr key={lp.Id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3 font-mono text-emerald-400">
                          {lp.serial || lp.Code || lp.Id}
                        </td>
                        <td className="px-4 py-3 font-semibold">{lp.Name}</td>
                        <td className="px-4 py-3 text-[#94A3A0]">{lp.ClassName || "—"}</td>
                        <td className="px-4 py-3 text-[#94A3A0]">{lp.PropertyName || "—"}</td>
                        <td className="px-4 py-3 font-bold">
                          {Number(lp.Sellprice || 0).toLocaleString()} ₼
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              Number(lp.Stock) > 0
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-white/[0.06] text-[#94A3A0]"
                            }`}
                          >
                            {Number(lp.Stock ?? 0)} ədəd
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={balanceId === lp.Id}
                            onClick={() => checkLiveStock(lp.Id)}
                            className="rounded-lg bg-white/[0.06] hover:bg-emerald-500 hover:text-slate-950 px-3 py-1 text-[11px] font-semibold transition disabled:opacity-40"
                          >
                            {balanceId === lp.Id ? "..." : "Anlıq Yoxla"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3A0]">
              <span>
                Ümumi <strong className="text-white">{logixTotal ?? 0}</strong> məhsul • Səhifə{" "}
                <strong className="text-white">{logixPage}</strong> / {logixTotalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={logixPage <= 1 || logixLoading}
                  onClick={() => loadLogixPage(logixPage - 1)}
                  className="rounded-lg bg-white/[0.05] border border-white/[0.09] px-3 py-1.5 disabled:opacity-40"
                >
                  Əvvəlki
                </button>
                <button
                  type="button"
                  disabled={logixPage >= logixTotalPages || logixLoading}
                  onClick={() => loadLogixPage(logixPage + 1)}
                  className="rounded-lg bg-white/[0.05] border border-white/[0.09] px-3 py-1.5 disabled:opacity-40"
                >
                  Növbəti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0A1512] border border-white/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  {selected.category}
                </span>
                <h3 className="text-xl font-bold mt-2">{selected.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg bg-white/5 text-[#94A3A0] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="h-48 w-full rounded-xl bg-white/[0.04] border border-white/[0.08] mb-4 flex items-center gap-3 overflow-x-auto snap-x snap-mandatory p-3">
              {selected.images.map((imgUrl, idx) => (
                <img
                  key={idx}
                  src={imgUrl}
                  alt={`${selected.name} ${idx + 1}`}
                  className="h-full w-full shrink-0 snap-center object-contain"
                />
              ))}
            </div>

            <p className="text-xs text-[#94A3A0] leading-relaxed mb-4">{selected.details}</p>

            <div className="text-[11px] uppercase tracking-wider text-[#94A3A0] font-semibold mb-2">
              Texniki Xüsusiyyətlər
            </div>
            <div className="space-y-1.5 mb-5">
              {selected.specs.map((s) => (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{s}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <a
                href={selected.detailUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 py-2.5 text-xs font-semibold hover:bg-white/[0.1] transition"
              >
                <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                <span>azestetik.az-da bax</span>
              </a>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
