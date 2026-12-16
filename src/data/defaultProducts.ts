export interface ProductItem {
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

export const DEFAULT_PRODUCTS: ProductItem[] = [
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

const ALL_PRODUCTS_KEY = "azestetik-all-products";

export function loadAllProducts(): ProductItem[] {
  if (typeof window === "undefined") return DEFAULT_PRODUCTS;
  try {
    const raw = localStorage.getItem(ALL_PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProductItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    // Migrate legacy custom products if present
    const legacyRaw = localStorage.getItem("azestetik-custom-products");
    if (legacyRaw) {
      const custom = JSON.parse(legacyRaw) as ProductItem[];
      if (Array.isArray(custom) && custom.length > 0) {
        const merged = [...custom, ...DEFAULT_PRODUCTS];
        localStorage.setItem(ALL_PRODUCTS_KEY, JSON.stringify(merged));
        return merged;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_PRODUCTS;
}

export function saveAllProducts(list: ProductItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ALL_PRODUCTS_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("azestetik-products-updated"));
}
