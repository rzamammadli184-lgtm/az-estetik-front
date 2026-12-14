"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Search, ShoppingBag, Sparkles, CheckCircle2, X, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";

interface ProductItem {
  id: number;
  name: string;
  category: string;
  price: number;
  images: string[];
  detailUrl: string;
  shortDesc: string;
  details: string;
  specs: string[];
}

const PRODUCTS: ProductItem[] = [
  {
    id: 1,
    name: "A7",
    category: "Lazer epilyasiya",
    price: 24500,
    images: [
      "https://azestetik.az/uploads/products/f05689da1966-sm.webp",
      "https://azestetik.az/uploads/products/f05689da1966.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/a7",
    shortDesc: "Diod epilyasiya cihazı",
    details:
      "Erqonomik başlığa malik olan A7 diod epilyasiya cihazı arzuolunmaz tüklərin azaldılması üçün nəzərdə tutulub. EAC və ECT texnologiyaları epilyasiya zamanı narahatlığı azaltmağa və proseduru daha rahat keçirməyə yönəlib.",
    specs: [
      "Bar gücü: 1000W",
      "Bar sistemi: ABŞ istehsalı Coherent bar",
      "Soyutma sistemi: 400W TEC Yaponiya",
      "Enerji sıxlığı: 1-120 J/cm² • Tezlik: 1-10 Hz",
    ],
  },
  {
    id: 2,
    name: "Vintex Alexandiode",
    category: "Lazer epilyasiya",
    price: 28900,
    images: [
      "https://azestetik.az/uploads/products/vintex-alexandiode-sm.webp",
      "https://azestetik.az/uploads/products/vintex-alexandiode.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/vintex-alexandiode",
    shortDesc: "Diod lazer epilyasiya cihazı",
    details:
      "Vintex epilyasiya üçün nəzərdə tutulmuş, 808 nm dalğa uzunluğunda işləyən diod lazer cihazıdır. Model 1600 W gücündə lazer başlığı və ABŞ istehsalı Coherent lazer barı ilə təchiz olunub.",
    specs: [
      "Lazer növü: Diod lazer (808 nm)",
      "Başlığın gücü: 1600 W",
      "Lazer barı: Coherent, ABŞ istehsalı",
      "Soyutma sistemi: TEC (termoelektrik soyutma)",
    ],
  },
  {
    id: 3,
    name: "Diolasheer ice",
    category: "Lazer epilyasiya",
    price: 26500,
    images: [
      "https://azestetik.az/uploads/products/d4328a294c3c-sm.webp",
      "https://azestetik.az/uploads/products/d4328a294c3c.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/diolasheer",
    shortDesc: "Diod lazer epilyasiya cihazı",
    details:
      "Diod lazer epilyasiya cihazının iş prinsipi selektiv fototermik parçalanmaya əsaslanır. Epidermal toxumaya zərər vermədən tük follikulunu hədəf alır.",
    specs: [
      "Dalğa uzunluğu: 808 nm",
      "Bar gücü: 1200 W (ABŞ Coherent bar)",
      "Soyutma gücü: 300W super soyutma",
      "Atış sayı: 100 milyon",
    ],
  },
  {
    id: 4,
    name: "Melisa A8+ Max",
    category: "Lazer epilyasiya",
    price: 27200,
    images: [
      "https://azestetik.az/uploads/products/a8-max-sm.webp",
      "https://azestetik.az/uploads/products/a8-max.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/a8-max",
    shortDesc: "4-ü 1-də multifunksional diod epilyasiya cihazı",
    details:
      "A8 MAX dörd funksiyanı bir cihazda birləşdirir: diod lazer epilyasiyası, ağ tüklərin epilyasiyası, koaqulyasiya və Nd:YAG (tatu silmə, karbon pilinqi).",
    specs: [
      "Diod lazer: 808 nm • Güc: 1000 W",
      "Lazer barı: Coherent, ABŞ istehsalı",
      "Soyutma: 400 W TEC, Yaponiya",
      "Nd:YAG ucluqları: 1064 nm, 532 nm, karbon pilinq",
    ],
  },
  {
    id: 5,
    name: "4X Melisa",
    category: "Lazer epilyasiya",
    price: 23800,
    images: [
      "https://azestetik.az/uploads/products/4e1df4981e93-sm.webp",
      "https://azestetik.az/uploads/products/4e1df4981e93.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/4x-melisa",
    shortDesc: "Multifunksional DPL epilyasiya cihazı",
    details:
      "Cihaz DPL epilyasiyası, SR, radiotezlik (RF) və Nd:YAG funksiyalarını bir sistemdə birləşdirir. Epilyasiya və cavanlaşma başlıqları bənövşəyi sapfir daşı ilə təchiz olunub.",
    specs: [
      "İmpuls tezliyi: 1–10 Hz",
      "Epilyasiya lampası: Böyük Britaniya istehsalı",
      "Ekran: 10,4 düymlük sensor ekran",
      "Su çəninin tutumu: 10 litr",
    ],
  },
  {
    id: 6,
    name: "Melisa",
    category: "Lazer epilyasiya",
    price: 21500,
    images: [
      "https://azestetik.az/uploads/products/melisa-sm.webp",
      "https://azestetik.az/uploads/products/melisa.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/melisa",
    shortDesc: "DPL fotoepilyasiya və dəri cavanlaşdırma cihazı",
    details:
      "DPL 550–650 nm diapazonunda dəqiq idarə olunan işıq şüaları yayır, tük problemlərinin və üz piqmentasiyasının aradan qaldırılmasına kömək edir.",
    specs: [
      "Model: FQA32 • Çıxış gücü: 3000 W",
      "Texnologiya: DPL (Böyük Britaniya lampası)",
      "Ekran: 10,4 düymlük sensor ekran",
      "Soyutma: Hava və su ilə soyutma",
    ],
  },
  {
    id: 7,
    name: "Quartet",
    category: "Lazer epilyasiya",
    price: 29500,
    images: [
      "https://azestetik.az/uploads/products/quartet-white-sm.webp",
      "https://azestetik.az/uploads/products/quartet-white.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/quartet",
    shortDesc: "Çox funksiyalı DPL epilyasiya cihazı",
    details:
      "Quartet epilyasiya, dərinin cavanlaşdırılması, radioliftinq, karbon pilinqi və tatu silmə prosedurlarını bir cihazda birləşdirir.",
    specs: [
      "Başlıq sayı: 4 • Çıxış gücü: 3000 W",
      "Soyutma temperaturu: −3 °C ilə −2 °C arası",
      "Nd:YAG: 1064 nm, 532 nm, 1320 nm",
      "Ekran: 10.4 düymlük rəngli sensor ekran",
    ],
  },
  {
    id: 8,
    name: "FQ",
    category: "Lazer epilyasiya",
    price: 20900,
    images: [
      "https://azestetik.az/uploads/products/fq-single-sm.webp",
      "https://azestetik.az/uploads/products/fq-single.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/fq",
    shortDesc: "Epilyasiya cihazı",
    details:
      "Cihaz AFT (qabaqcıl flüoressensiya texnologiyası) əsasında işləyir və geniş nahiyələrdə prosedurun sürətli aparılmasına imkan verir.",
    specs: [
      "Texnologiya: AFT fotoepilyasiya",
      "İmpuls tezliyi: 10 Hz-ə qədər",
      "Başlıq ölçüsü: 15 × 50 mm",
      "Rəsmi zəmanət və təlim daxildir",
    ],
  },
  {
    id: 9,
    name: "Melisa slim",
    category: "Bədən formalaşdırma",
    price: 22400,
    images: [
      "https://azestetik.az/uploads/products/eda961c21d6f-sm.webp",
      "https://azestetik.az/uploads/products/eda961c21d6f.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/melisa-2",
    shortDesc: "Arıqlama və Bədən şəkilləndirmə cihazı",
    details:
      "Vakuum, kavitasiya və çoxqütblü radiofrekans (RF) texnologiyalarını bir sistemdə birləşdirir. Atış limiti yoxdur.",
    specs: [
      "Texnologiya: Vakuum + Kavitasiya + RF",
      "Aplikatorlar: Üz və bədən başlıqları",
      "Ekran: Sensor ekran",
      "Atış limiti: Yoxdur",
    ],
  },
  {
    id: 10,
    name: "DepiluxMax",
    category: "Elektroepilyasiya",
    price: 20500,
    images: [
      "https://azestetik.az/uploads/products/ed00a852fa4b-sm.webp",
      "https://azestetik.az/uploads/products/ed00a852fa4b.webp",
    ],
    detailUrl: "https://azestetik.az/mehsullar/depilux",
    shortDesc: "Elektroepilyasiya cihazı",
    details:
      "İynəli və pinsetli epilyasiya üsullarını bir sistemdə birləşdirir. Ayaq pedalı ilə idarə olunur və koaqulyasiya başlığı daxildir.",
    specs: [
      "Texnologiya: Elektroepilyasiya",
      "Üsullar: İynəli və pinsetli",
      "Format: Masaüstü, ayaq pedallı",
      "Koaqulyasiya başlığı daxildir",
    ],
  },
];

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
  const [items, setItems] = useState<ProductItem[]>(PRODUCTS);
  const [slideMap, setSlideMap] = useState<Record<number, number>>({});

  const changeSlide = (id: number, total: number, dir: number) => {
    setSlideMap((prev) => {
      const curr = prev[id] || 0;
      const next = (curr + dir + total) % total;
      return { ...prev, [id]: next };
    });
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem("azestetik-custom-products");
      if (raw) {
        const custom: ProductItem[] = JSON.parse(raw);
        if (custom.length > 0) setItems([...custom, ...PRODUCTS]);
      }
    } catch {}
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
          AzEstetik Group peşəkar estetik və tibbi cihaz kataloqu ({PRODUCTS.length} cihaz)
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
