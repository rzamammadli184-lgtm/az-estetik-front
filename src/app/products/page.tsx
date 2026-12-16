"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { DEFAULT_PRODUCTS, loadAllProducts, ProductItem } from "@/data/defaultProducts";
import { Search, ShoppingBag, Sparkles, CheckCircle2, X, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";

const CATEGORIES = [
  "Hamısı",
  "Lazer epilyasiya",
  "Bədən formalaşdırma",
  "Elektroepilyasiya",
];

export default function ProductsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Hamısı");
  const [selected, setSelected] = useState<ProductItem | null>(null);
  const [items, setItems] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [slideMap, setSlideMap] = useState<Record<number, number>>({});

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

  const filtered = items.filter((p) => {
    const matchesQ =
      !query.trim() ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.shortDesc.toLowerCase().includes(query.toLowerCase());
    const matchesCat = category === "Hamısı" || p.category === category;
    return matchesQ && matchesCat;
  });

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Məhsullar</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          AzEstetik Group peşəkar estetik və tibbi cihaz kataloqu ({items.length} cihaz)
        </p>
      </div>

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
          {CATEGORIES.map((cat) => (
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
                            (slideMap[p.id] || 0) === idx
                              ? "bg-emerald-400"
                              : "bg-white/30"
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
                <span className="text-[11px] text-emerald-400 font-medium">
                  Anbarda var
                </span>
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

            <p className="text-xs text-[#94A3A0] leading-relaxed mb-4">
              {selected.details}
            </p>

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
