"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { fetchLiveNetworkMembers, LiveMemberRow } from "@/lib/liveNetwork";
import {
  DEFAULT_PRODUCTS,
  loadAllProducts,
  saveAllProducts,
  ProductItem,
} from "@/data/defaultProducts";
import {
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Upload,
} from "lucide-react";

export interface RecordedSale {
  id: string;
  date: string;
  buyer: string;
  leader: string;
  product: string;
  baseAmount: number;
  amount: number;
  paymentMethod: "Nağd" | "Kredit";
  creditType?: "Bank krediti" | "Daxili kredit";
  creditInterestPct?: number;
  creditMonths?: number;
  status: "Təsdiqləndi" | "Gözləyir";
}

const PRODUCTS = [
  { name: "Soprano Titanium Pro 2027", price: 26500 },
  { name: "Candela GentleMax Pro Plus", price: 29800 },
  { name: "Morpheus8 RF Microneedling", price: 22400 },
  { name: "EMSculpt Neo Body Contour", price: 24000 },
];

const STORAGE_KEY = "azestetik-test-sales";

export default function ModeratorPage() {
  const [sales, setSales] = useState<RecordedSale[]>([]);
  const [liveMembers, setLiveMembers] = useState<LiveMemberRow[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Hamısı");

  // New / Edit sale form
  const [userSearch, setUserSearch] = useState("");
  const [selectedBuyer, setSelectedBuyer] = useState("Əliyeva Reyhanə Əlizamin");
  const [selectedLeader, setSelectedLeader] = useState("Şirkət");
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0].name);
  const [baseAmount, setBaseAmount] = useState(String(PRODUCTS[0].price));
  const [paymentMethod, setPaymentMethod] = useState<"Nağd" | "Kredit">("Nağd");
  const [creditType, setCreditType] = useState<"Bank krediti" | "Daxili kredit">("Daxili kredit");
  const [creditInterestPct, setCreditInterestPct] = useState("10");
  const [creditMonths, setCreditMonths] = useState("12");
  const [amount, setAmount] = useState(String(PRODUCTS[0].price));
  const [editingId, setEditingId] = useState<string | null>(null);

  const recalcFinalAmount = (
    base: number,
    method: "Nağd" | "Kredit",
    interest: number
  ) => {
    if (method === "Nağd") return base;
    return Math.round(base * (1 + interest / 100));
  };

  // LogiX POS API sync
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
  const [logixLoading, setLogixLoading] = useState(false);
  const [logixError, setLogixError] = useState<string | null>(null);
  const [logixProducts, setLogixProducts] = useState<LogixProduct[]>([]);
  const [logixPage, setLogixPage] = useState(1);
  const [logixTotalPages, setLogixTotalPages] = useState(1);
  const [logixTotal, setLogixTotal] = useState<number | null>(null);
  const [logixSearch, setLogixSearch] = useState("");
  const [logixClassFilter, setLogixClassFilter] = useState("Hamısı");
  const [logixClasses, setLogixClasses] = useState<Array<{ Id: number; Name: string }>>([]);
  const [logixSyncMsg, setLogixSyncMsg] = useState<string | null>(null);
  const [balanceCheckingId, setBalanceCheckingId] = useState<number | null>(null);

  const handleFetchLogix = async (targetPage = 1) => {
    setLogixLoading(true);
    setLogixError(null);
    setLogixSyncMsg(null);
    try {
      const [prodRes, classRes] = await Promise.all([
        fetch("/api/logix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Method: "GET_PRODUCTS",
            Date: "",
            Page: targetPage,
            Limit: 100,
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
      setLogixProducts(list);
      setLogixPage(Number(json?.Page ?? targetPage));
      setLogixTotalPages(Number(json?.TotalPages ?? 1));
      setLogixTotal(Number(json?.TotalCount ?? list.length));

      if (classRes && classRes.ok) {
        const classJson = await classRes.json();
        if (Array.isArray(classJson?.data)) {
          setLogixClasses(classJson.data);
        }
      }
    } catch (err) {
      setLogixError(err instanceof Error ? err.message : "LogiX bağlantısı alınmadı");
    } finally {
      setLogixLoading(false);
    }
  };

  const handleCheckLogixBalance = async (productId: number) => {
    setBalanceCheckingId(productId);
    try {
      const res = await fetch("/api/logix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Method: "GET_PRODUCT_BALANCE", Products: String(productId) }),
      });
      const json = await res.json();
      if (res.ok && Array.isArray(json?.data) && json.data[0]) {
        const freshStock = Number(json.data[0].Stock ?? 0);
        setLogixProducts((prev) =>
          prev.map((lp) => (lp.Id === productId ? { ...lp, Stock: freshStock } : lp))
        );
      }
    } catch {
      // ignore
    } finally {
      setBalanceCheckingId(null);
    }
  };

  const handleImportLogixToCatalog = () => {
    if (logixProducts.length === 0) return;
    const mapped: ProductItem[] = logixProducts.map((lp) => {
      const code = lp.serial || lp.Code || String(lp.Id);
      return {
        id: 100000 + lp.Id,
        name: lp.Name,
        category: lp.ClassName || "LogiX Anbar",
        price: Number(lp.Sellprice || 0),
        images: ["https://azestetik.az/uploads/products/f05689da1966-sm.webp"],
        detailUrl: "https://azestetik.az/mehsullar",
        shortDesc: `Kod: ${code} • Anbar qalığı: ${lp.Stock ?? 0}`,
        details: `${lp.Name} (${lp.ClassName || "Ümumi"}) — LogiX POS bazasından canlı sinxronizasiya. Xüsusiyyət: ${lp.PropertyName || "—"}.`,
        specs: [
          `Seriya / Kod: ${code}`,
          `Anbar qalığı: ${lp.Stock ?? 0}`,
          `Kateqoriya: ${lp.ClassName || "—"}`,
          `Xüsusiyyət: ${lp.PropertyName || "—"}`,
        ],
      };
    });
    const existingIds = new Set(mapped.map((m) => m.id));
    const merged = [...mapped, ...catalogProducts.filter((c) => !existingIds.has(c.id))];
    setCatalogProducts(merged);
    saveAllProducts(merged);
    setLogixSyncMsg(`✓ ${mapped.length} LogiX məhsulu kataloqa əlavə edildi (/products)`);
  };

  const filteredLogixProducts = logixProducts.filter((lp) => {
    const code = (lp.serial || lp.Code || "").toLowerCase();
    const q = logixSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      lp.Name.toLowerCase().includes(q) ||
      code.includes(q) ||
      (lp.ClassName || "").toLowerCase().includes(q);
    const matchClass =
      logixClassFilter === "Hamısı" || (lp.ClassName || "") === logixClassFilter;
    return matchQ && matchClass;
  });

  // LogiX Sales Report & Contra
  interface LogixSaleProduct {
    ID: number;
    Quantity: number;
    Price: number;
    Discount_Percent: number;
    Summary: number;
  }
  interface LogixSaleItem {
    Id: number;
    Date: string;
    Document_No: string;
    Kind: number;
    Customer: number;
    Depo: number;
    Depo_Name: string;
    Discount_Percent: number;
    Discount_Amount: number;
    products: LogixSaleProduct[];
  }
  interface LogixContraItem {
    Id: number;
    Name: string;
    Surname?: string;
    MiddleName?: string;
    Phone?: string;
    ActivityType?: string;
    CustomerDegree?: string;
    CustomerType?: string;
  }

  const [saleDate1, setSaleDate1] = useState("2026-12-01");
  const [saleDate2, setSaleDate2] = useState("2026-12-20");
  const [logixSales, setLogixSales] = useState<LogixSaleItem[]>([]);
  const [logixSalesPage, setLogixSalesPage] = useState(1);
  const [logixSalesTotalPages, setLogixSalesTotalPages] = useState(1);
  const [logixSalesTotal, setLogixSalesTotal] = useState<number | null>(null);
  const [logixSalesLoading, setLogixSalesLoading] = useState(false);
  const [logixSalesError, setLogixSalesError] = useState<string | null>(null);

  const [logixContras, setLogixContras] = useState<LogixContraItem[]>([]);
  const [contraLoading, setContraLoading] = useState(false);
  const [contraSearch, setContraSearch] = useState("");

  const handleFetchLogixSales = async (targetPage = 1) => {
    setLogixSalesLoading(true);
    setLogixSalesError(null);
    try {
      const res = await fetch("/api/logix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Method: "GET_SALE_REPORT",
          Date1: saleDate1,
          Date2: saleDate2,
          Page: targetPage,
          Limit: 50,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `LogiX satış xətası (${res.status})`);
      }
      const list: LogixSaleItem[] = Array.isArray(json?.data) ? json.data : [];
      setLogixSales(list);
      setLogixSalesPage(Number(json?.Page ?? targetPage));
      setLogixSalesTotalPages(Number(json?.TotalPages ?? 1));
      setLogixSalesTotal(Number(json?.TotalCount ?? list.length));
    } catch (err) {
      setLogixSalesError(err instanceof Error ? err.message : "LogiX satışları alınmadı");
    } finally {
      setLogixSalesLoading(false);
    }
  };

  const handleFetchLogixContras = async () => {
    setContraLoading(true);
    try {
      const res = await fetch("/api/logix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Method: "GET_CONTRA", Date: "" }),
      });
      const json = await res.json();
      if (res.ok && Array.isArray(json?.data)) {
        setLogixContras(json.data);
      }
    } catch {
      // ignore
    } finally {
      setContraLoading(false);
    }
  };

  // Excel import
  interface ImportReport {
    totalRows: number;
    created: number;
    updated: number;
    skipped: number;
    linked: number;
    emptyPhones: string[];
    invalidPhones: string[];
    duplicatePhones: string[];
    unmatchedLeaders: string[];
    removedOrphans: string[];
    notes: string[];
  }
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);

  const handleExcelImport = async () => {
    if (!file) return;
    setImportError(null);
    setImportReport(null);
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const report = await apiFetch<ImportReport>("/api/admin/import/club-baza/upload", {
        method: "POST",
        body: formData,
      });
      setImportReport(report);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Excel faylı import edilmədi");
    } finally {
      setImporting(false);
    }
  };

  const downloadImportReport = () => {
    if (!importReport) return;
    const lines = [
      "=== AZESTETIK CLUB BAZA IMPORT HESABATI ===",
      `Ümumi sətir: ${importReport.totalRows}`,
      `Yaradıldı: ${importReport.created} | Yeniləndi: ${importReport.updated} | Bağlandı: ${importReport.linked} | Keçildi: ${importReport.skipped}`,
      "",
      `--- Tapılmayan Qrup Rəhbərləri (${importReport.unmatchedLeaders?.length || 0}) ---`,
      ...(importReport.unmatchedLeaders || []),
      "",
      `--- Təkrarlanan Nömrələr (${importReport.duplicatePhones?.length || 0}) ---`,
      ...(importReport.duplicatePhones || []),
      "",
      `--- Yanlış Nömrələr (${importReport.invalidPhones?.length || 0}) ---`,
      ...(importReport.invalidPhones || []),
      "",
      `--- Boş Nömrələr (${importReport.emptyPhones?.length || 0}) ---`,
      ...(importReport.emptyPhones || []),
      "",
      `--- Qeydlər (${importReport.notes?.length || 0}) ---`,
      ...(importReport.notes || []),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `club-baza-import-hesabat-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Add / Edit product
  const [catalogProducts, setCatalogProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodCategory, setProdCategory] = useState("Lazer epilyasiya");
  const [prodPrice, setProdPrice] = useState("25000");
  const [prodImages, setProdImages] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodDetails, setProdDetails] = useState("");
  const [prodSpecs, setProdSpecs] = useState("");
  const [prodSaved, setProdSaved] = useState<string | null>(null);

  useEffect(() => {
    setCatalogProducts(loadAllProducts());
    fetchLiveNetworkMembers().then(setLiveMembers);
    setSaleDate2(new Date().toISOString().slice(0, 10));
  }, []);

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName("");
    setProdCategory("Lazer epilyasiya");
    setProdPrice("25000");
    setProdImages("");
    setProdDesc("");
    setProdDetails("");
    setProdSpecs("");
  };

  const startEditProduct = (p: ProductItem) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(String(p.price));
    setProdImages((p.images || []).join(", "));
    setProdDesc(p.shortDesc || "");
    setProdDetails(p.details || "");
    setProdSpecs((p.specs || []).join("\n"));
  };

  const deleteProduct = (id: number) => {
    const next = catalogProducts.filter((p) => p.id !== id);
    setCatalogProducts(next);
    saveAllProducts(next);
    if (editingProductId === id) resetProductForm();
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    const imgs = prodImages
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const specsList = prodSpecs
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    let next: ProductItem[];
    if (editingProductId !== null) {
      next = catalogProducts.map((p) =>
        p.id === editingProductId
          ? {
              ...p,
              name: prodName.trim(),
              category: prodCategory,
              price: Number(prodPrice) || p.price,
              images: imgs.length > 0 ? imgs : p.images,
              shortDesc: prodDesc.trim() || p.shortDesc,
              details: prodDetails.trim() || prodDesc.trim() || p.details,
              specs: specsList.length > 0 ? specsList : p.specs,
            }
          : p
      );
      setProdSaved("✓ Məhsul uğurla yeniləndi (/products səhifəsində əks olundu)");
    } else {
      const newProd: ProductItem = {
        id: Date.now(),
        name: prodName.trim(),
        category: prodCategory,
        price: Number(prodPrice) || 25000,
        images: imgs.length > 0 ? imgs : ["https://azestetik.az/uploads/products/f05689da1966-sm.webp"],
        detailUrl: "https://azestetik.az/mehsullar",
        shortDesc: prodDesc.trim() || "Peşəkar estetik cihaz",
        details: prodDetails.trim() || prodDesc.trim() || "Peşəkar estetik cihaz",
        specs: specsList.length > 0 ? specsList : ["Rəsmi zəmanət və təlim daxildir"],
      };
      next = [newProd, ...catalogProducts];
      setProdSaved("✓ Yeni məhsul əlavə edildi (/products səhifəsində görünəcək)");
    }

    setCatalogProducts(next);
    saveAllProducts(next);
    resetProductForm();
    setTimeout(() => setProdSaved(null), 3000);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSales(JSON.parse(raw));
    } catch {}
  }, []);

  const persistSales = (next: RecordedSale[]) => {
    setSales(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleSaveSale = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount) || 0;
    if (!selectedBuyer || numAmount <= 0) return;

    if (editingId) {
      const next = sales.map((s) =>
        s.id === editingId
          ? {
              ...s,
              buyer: selectedBuyer,
              leader: selectedLeader,
              product: selectedProduct,
              baseAmount: Number(baseAmount) || numAmount,
              amount: numAmount,
              paymentMethod,
              creditType: paymentMethod === "Kredit" ? creditType : undefined,
              creditInterestPct:
                paymentMethod === "Kredit" ? Number(creditInterestPct) || 0 : undefined,
              creditMonths:
                paymentMethod === "Kredit" ? Number(creditMonths) || 12 : undefined,
            }
          : s
      );
      persistSales(next);
      setEditingId(null);
    } else {
      const newSale: RecordedSale = {
        id: `TRX-${Math.floor(1050 + Math.random() * 900)}`,
        date: "14 Dekabr 2026",
        buyer: selectedBuyer,
        leader: selectedLeader,
        product: selectedProduct,
        baseAmount: Number(baseAmount) || numAmount,
        amount: numAmount,
        paymentMethod,
        creditType: paymentMethod === "Kredit" ? creditType : undefined,
        creditInterestPct:
          paymentMethod === "Kredit" ? Number(creditInterestPct) || 0 : undefined,
        creditMonths:
          paymentMethod === "Kredit" ? Number(creditMonths) || 12 : undefined,
        status: "Təsdiqləndi",
      };
      persistSales([newSale, ...sales]);
    }
  };

  const startEdit = (s: RecordedSale) => {
    setEditingId(s.id);
    setSelectedBuyer(s.buyer);
    setSelectedLeader(s.leader);
    setSelectedProduct(s.product);
    setAmount(String(s.amount));
  };

  const deleteSale = (id: string) => {
    persistSales(sales.filter((s) => s.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const filteredSales = sales.filter((s) => {
    const q = query.toLowerCase();
    const matchesQ =
      !q ||
      s.id.toLowerCase().includes(q) ||
      s.buyer.toLowerCase().includes(q) ||
      s.product.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "Hamısı" || s.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  const matchingUsers = liveMembers
    .filter(
      (u) =>
        !userSearch.trim() ||
        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.phone.includes(userSearch)
    )
    .slice(0, 6);

  return (
    <AppShell>
      {/* Satışlar Section */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 mb-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-lg font-bold">Satışlar</h1>
            <p className="text-xs text-[#94A3A0] mt-0.5">
              Qeydə aldığınız satışlara baxın. Gözləyən satışları təsdiqləyin, düzəliş edin və ya silin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const raw = localStorage.getItem(STORAGE_KEY);
              if (raw) setSales(JSON.parse(raw));
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/[0.09] px-3.5 py-2 text-xs font-medium hover:bg-white/[0.08]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Yenilə</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Alıcı, satıcı, məhsul və ya ID ilə axtarın..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl bg-white/[0.03] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-[#0A1512] border border-white/[0.09] px-4 py-2.5 text-xs text-white focus:outline-none"
          >
            <option>Hamısı</option>
            <option>Təsdiqləndi</option>
            <option>Gözləyir</option>
          </select>
        </div>

        {filteredSales.length === 0 ? (
          <div className="rounded-xl border border-white/[0.07] py-10 text-center text-xs text-[#94A3A0]">
            Hələ satış qeydə alınmayıb
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.09]">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Alıcı / Satıcı</th>
                  <th className="px-4 py-3">Məhsul</th>
                  <th className="px-4 py-3">Məbləğ</th>
                  <th className="px-4 py-3">10% Bonus</th>
                  <th className="px-4 py-3 text-right">Əməliyyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-mono text-emerald-400">{s.id}</td>
                    <td className="px-4 py-3 font-medium">{s.buyer}</td>
                    <td className="px-4 py-3 text-[#94A3A0]">{s.product}</td>
                    <td className="px-4 py-3 font-semibold">
                      {s.amount.toLocaleString()} ₼
                    </td>
                    <td className="px-4 py-3 text-amber-400 font-semibold">
                      {(s.amount * 0.1).toLocaleString()} ₼
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs hover:bg-white/[0.1]"
                      >
                        <Pencil className="h-3.5 w-3.5 text-emerald-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSale(s.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 px-2.5 py-1 text-xs text-red-400 hover:bg-red-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Middle 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <div className="text-sm font-semibold mb-1">Satışı qeydə alın</div>
          <p className="text-xs text-[#94A3A0]">
            Real satışdan sonra istifadəçini seçin və məhsulu sistemə daxil edin.
          </p>
        </div>
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <div className="text-xs text-[#94A3A0]">Son istifadəçilər</div>
          <div className="text-2xl font-bold mt-2">{liveMembers.length}</div>
        </div>
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <div className="text-xs text-[#94A3A0]">Son satışlar</div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">
            {sales.length}
          </div>
        </div>
      </div>

      {/* Bottom: İstifadəçi axtar + Satış Formu */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <h2 className="text-sm font-semibold mb-3">İstifadəçi axtar</h2>
          <div className="relative mb-3">
            <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Ad və ya telefon ilə axtarın..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full rounded-xl bg-white/[0.03] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            {matchingUsers.map((u, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedBuyer(u.name);
                  setSelectedLeader(u.leader || "Şirkət");
                }}
                className={`w-full text-left rounded-xl px-3.5 py-2 text-xs flex items-center justify-between border transition ${
                  selectedBuyer === u.name
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : "bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]"
                }`}
              >
                <span className="font-medium">{u.name}</span>
                <span className="text-[#94A3A0]">{u.phone}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Record / Edit Sale Form */}
        <form
          onSubmit={handleSaveSale}
          className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 space-y-3.5 text-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {editingId ? `Satışı Redaktə Et (${editingId})` : "Yeni Test Satışı"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-[#94A3A0] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div>
            <label className="block text-[#94A3A0] mb-1">Seçilmiş İstifadəçi</label>
            <input
              type="text"
              required
              value={selectedBuyer}
              onChange={(e) => setSelectedBuyer(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[#94A3A0] mb-1">Məhsul</label>
            <select
              value={selectedProduct}
              onChange={(e) => {
                const allSaleProducts = [
                  ...PRODUCTS,
                  ...catalogProducts.map((cp) => ({ name: cp.name, price: cp.price })),
                  ...logixProducts.map((lp) => ({ name: lp.Name, price: Number(lp.Sellprice || 0) })),
                ];
                const p = allSaleProducts.find((x) => x.name === e.target.value);
                setSelectedProduct(e.target.value);
                if (p) {
                  setBaseAmount(String(p.price));
                  setAmount(
                    String(
                      recalcFinalAmount(
                        p.price,
                        paymentMethod,
                        Number(creditInterestPct) || 0
                      )
                    )
                  );
                }
              }}
              className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-3.5 py-2 text-sm text-white focus:outline-none"
            >
              <optgroup label="Əsas Cihazlar">
                {PRODUCTS.map((p) => (
                  <option key={`base-${p.name}`} value={p.name}>
                    {p.name} ({p.price.toLocaleString()} ₼)
                  </option>
                ))}
              </optgroup>
              {catalogProducts.length > 0 && (
                <optgroup label="Kataloq Məhsulları">
                  {catalogProducts.map((cp) => (
                    <option key={`cat-${cp.id}`} value={cp.name}>
                      {cp.name} ({cp.price.toLocaleString()} ₼)
                    </option>
                  ))}
                </optgroup>
              )}
              {logixProducts.length > 0 && (
                <optgroup label="LogiX Canlı Anbar">
                  {logixProducts.map((lp) => (
                    <option key={`lgx-${lp.Id}`} value={lp.Name}>
                      {lp.Name} ({Number(lp.Sellprice || 0).toLocaleString()} ₼ • Qalıq: {lp.Stock})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#94A3A0] mb-1">Ödəniş üsulu</label>
              <select
                value={paymentMethod}
                onChange={(e) => {
                  const m = e.target.value as "Nağd" | "Kredit";
                  setPaymentMethod(m);
                  setAmount(
                    String(
                      recalcFinalAmount(
                        Number(baseAmount) || 0,
                        m,
                        Number(creditInterestPct) || 0
                      )
                    )
                  );
                }}
                className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-3 py-2 text-sm text-white"
              >
                <option value="Nağd">Nağd</option>
                <option value="Kredit">Kredit</option>
              </select>
            </div>
            <div>
              <label className="block text-[#94A3A0] mb-1">Yekun Məbləğ (AZN)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {paymentMethod === "Kredit" && (
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5 grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] text-[#94A3A0] mb-1">Kredit növü</label>
                <select
                  value={creditType}
                  onChange={(e) =>
                    setCreditType(e.target.value as "Bank krediti" | "Daxili kredit")
                  }
                  className="w-full rounded-lg bg-[#07110F] border border-white/[0.09] px-2 py-1.5 text-xs text-white"
                >
                  <option value="Daxili kredit">Daxili kredit</option>
                  <option value="Bank krediti">Bank krediti</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#94A3A0] mb-1">Faiz (%)</label>
                <input
                  type="number"
                  value={creditInterestPct}
                  onChange={(e) => {
                    setCreditInterestPct(e.target.value);
                    setAmount(
                      String(
                        recalcFinalAmount(
                          Number(baseAmount) || 0,
                          "Kredit",
                          Number(e.target.value) || 0
                        )
                      )
                    );
                  }}
                  className="w-full rounded-lg bg-white/[0.04] border border-white/[0.09] px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#94A3A0] mb-1">Müddət (ay)</label>
                <input
                  type="number"
                  min={1}
                  max={48}
                  value={creditMonths}
                  onChange={(e) => setCreditMonths(e.target.value)}
                  className="w-full rounded-lg bg-white/[0.04] border border-white/[0.09] px-2 py-1.5 text-xs"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{editingId ? "Dəyişikliyi Yadda Saxla" : "Satışı Qeydə Al"}</span>
          </button>
        </form>
      </div>

      {/* Add / Edit Products Section */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 mb-5 space-y-5 text-xs">
        <form onSubmit={handleSaveProduct} className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">
              {editingProductId !== null ? "Məhsulu Redaktə Et" : "Məhsul İdarəetməsi (Əlavə Et / Redaktə Et)"}
            </h2>
            {editingProductId !== null && (
              <button
                type="button"
                onClick={resetProductForm}
                className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 text-[11px] text-[#94A3A0] hover:text-white transition"
              >
                <X className="h-3.5 w-3.5" />
                <span>Redaktəni ləğv et</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Məhsulun adı *"
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
              className="rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={prodCategory}
              onChange={(e) => setProdCategory(e.target.value)}
              className="rounded-xl bg-[#07110F] border border-white/[0.09] px-3.5 py-2 text-sm text-white focus:outline-none"
            >
              <option>Lazer epilyasiya</option>
              <option>Bədən formalaşdırma</option>
              <option>Elektroepilyasiya</option>
            </select>
            <input
              type="number"
              required
              placeholder="Qiymət (AZN) *"
              value={prodPrice}
              onChange={(e) => setProdPrice(e.target.value)}
              className="rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            placeholder="Şəkil URL-ləri (vergüllə ayırın: https://..., https://...)"
            value={prodImages}
            onChange={(e) => setProdImages(e.target.value)}
            className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Qısa təsvir"
            value={prodDesc}
            onChange={(e) => setProdDesc(e.target.value)}
            className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              rows={3}
              placeholder="Ətraflı məlumat (detallar)"
              value={prodDetails}
              onChange={(e) => setProdDetails(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none resize-none"
            />
            <textarea
              rows={3}
              placeholder="Texniki göstəricilər (hər sətirdə 1 xüsusiyyət)"
              value={prodSpecs}
              onChange={(e) => setProdSpecs(e.target.value)}
              className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              {editingProductId !== null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{editingProductId !== null ? "Məhsulu Yenilə" : "Yeni Məhsul Əlavə Et"}</span>
            </button>
            {prodSaved && <span className="text-emerald-400 font-medium">{prodSaved}</span>}
          </div>
        </form>

        {/* All Products List for Editing */}
        <div className="pt-4 border-t border-white/[0.08]">
          <div className="text-xs font-semibold text-[#94A3A0] mb-3">
            Bütün Məhsullar ({catalogProducts.length} cihaz) — Redaktə etmək üçün seçin
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {catalogProducts.map((p) => (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 transition ${
                  editingProductId === p.id
                    ? "bg-emerald-500/10 border-emerald-500/40"
                    : "bg-white/[0.025] border-white/[0.08] hover:border-white/[0.15]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={p.images?.[0] || "https://azestetik.az/uploads/products/f05689da1966-sm.webp"}
                    alt={p.name}
                    className="h-11 w-11 rounded-lg object-cover bg-black/30 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{p.name}</div>
                    <div className="text-[11px] text-[#94A3A0] truncate">
                      {p.category} • <strong className="text-emerald-400">{p.price.toLocaleString()} ₼</strong>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditProduct(p)}
                    title="Redaktə et"
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] hover:bg-emerald-500 hover:text-slate-950 px-2.5 py-1.5 text-[11px] font-semibold transition"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Redaktə</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    title="Sil"
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LogiX POS API Live Sync */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 mb-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">LogiX POS API — Canlı Məhsul və Anbar Sinxronizasiyası</h2>
            <p className="text-[11px] text-[#94A3A0] mt-0.5">
              LogiX SQL Server bazasından məhsulları, qiymətləri və anbar qalıqlarını birbaşa çəkin
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={logixLoading}
              onClick={() => handleFetchLogix(logixPage)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 text-xs font-semibold disabled:opacity-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${logixLoading ? "animate-spin" : ""}`} />
              <span>{logixLoading ? "Yüklənir..." : "LogiX-dən Məhsulları Çək"}</span>
            </button>
            {logixProducts.length > 0 && (
              <button
                type="button"
                onClick={handleImportLogixToCatalog}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] px-4 py-2 text-xs font-semibold transition"
              >
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Kataloqa Köçür ({filteredLogixProducts.length})</span>
              </button>
            )}
          </div>
        </div>

        {logixError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-400">
            ✕ {logixError}
          </div>
        )}
        {logixSyncMsg && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-400">
            {logixSyncMsg}
          </div>
        )}

        {logixProducts.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="Səhifədə axtar (ad, seriya/kod)..."
                value={logixSearch}
                onChange={(e) => setLogixSearch(e.target.value)}
                className="flex-1 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none"
              />
              <select
                value={logixClassFilter}
                onChange={(e) => setLogixClassFilter(e.target.value)}
                className="rounded-xl bg-[#07110F] border border-white/[0.09] px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="Hamısı">Bütün Kateqoriyalar</option>
                {logixClasses.map((c) => (
                  <option key={c.Id} value={c.Name}>
                    {c.Name}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-white/[0.08]">
              <table className="w-full text-xs text-left">
                <thead className="bg-white/[0.03] text-[10px] uppercase text-[#94A3A0] border-b border-white/[0.08] sticky top-0">
                  <tr>
                    <th className="px-3 py-2">Seriya / Kod</th>
                    <th className="px-3 py-2">Məhsul Adı</th>
                    <th className="px-3 py-2">Kateqoriya</th>
                    <th className="px-3 py-2">Qiymət</th>
                    <th className="px-3 py-2">Anbar Qalığı</th>
                    <th className="px-3 py-2 text-right">Anlıq Qalıq</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredLogixProducts.map((lp) => (
                    <tr key={lp.Id} className="hover:bg-white/[0.03]">
                      <td className="px-3 py-2 text-emerald-400 font-mono">
                        {lp.serial || lp.Code || lp.Id}
                      </td>
                      <td className="px-3 py-2 font-medium">{lp.Name}</td>
                      <td className="px-3 py-2 text-[#94A3A0]">{lp.ClassName || "—"}</td>
                      <td className="px-3 py-2 font-semibold">
                        {Number(lp.Sellprice || 0).toLocaleString()} ₼
                      </td>
                      <td className="px-3 py-2 font-semibold text-blue-400">
                        {Number(lp.Stock ?? 0)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          disabled={balanceCheckingId === lp.Id}
                          onClick={() => handleCheckLogixBalance(lp.Id)}
                          className="rounded-lg bg-white/[0.06] hover:bg-emerald-500 hover:text-slate-950 px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-40"
                        >
                          {balanceCheckingId === lp.Id ? "..." : "Yoxla"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3A0]">
              <span>
                LogiX cəmi: <strong className="text-white">{logixTotal ?? logixProducts.length}</strong> məhsul •
                Səhifə <strong className="text-white">{logixPage}</strong> / {logixTotalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={logixPage <= 1 || logixLoading}
                  onClick={() => handleFetchLogix(logixPage - 1)}
                  className="rounded-lg bg-white/[0.05] border border-white/[0.1] px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  ← Əvvəlki səhifə
                </button>
                <button
                  type="button"
                  disabled={logixPage >= logixTotalPages || logixLoading}
                  onClick={() => handleFetchLogix(logixPage + 1)}
                  className="rounded-lg bg-white/[0.05] border border-white/[0.1] px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Növbəti səhifə →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* LogiX Sales Report (GET_SALE_REPORT) & Counterparties (GET_CONTRA) */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 mb-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">LogiX POS — Canlı Satışlar və Qaytarılmalar (`GET_SALE_REPORT`)</h2>
            <p className="text-[11px] text-[#94A3A0] mt-0.5">
              Tarix aralığı seçib LogiX-də vurulan satışları (Kind=1) və geri qaytarılmaları (Kind=-1) canlı izləyin
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={saleDate1}
              onChange={(e) => setSaleDate1(e.target.value)}
              className="rounded-xl bg-[#07110F] border border-white/[0.09] px-3 py-1.5 text-xs text-white"
            />
            <input
              type="date"
              value={saleDate2}
              onChange={(e) => setSaleDate2(e.target.value)}
              className="rounded-xl bg-[#07110F] border border-white/[0.09] px-3 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              disabled={logixSalesLoading}
              onClick={() => handleFetchLogixSales(1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 text-xs font-semibold disabled:opacity-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${logixSalesLoading ? "animate-spin" : ""}`} />
              <span>{logixSalesLoading ? "Yüklənir..." : "Satışları Çək"}</span>
            </button>
            <button
              type="button"
              disabled={contraLoading}
              onClick={handleFetchLogixContras}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] px-3.5 py-2 text-xs font-semibold transition"
            >
              <span>{contraLoading ? "Yüklənir..." : "Müştərilər (GET_CONTRA)"}</span>
            </button>
          </div>
        </div>

        {logixSalesError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-400">
            ✕ {logixSalesError}
          </div>
        )}

        {logixSales.length > 0 && (
          <div className="space-y-3">
            <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-white/[0.08]">
              <table className="w-full text-xs text-left">
                <thead className="bg-white/[0.03] text-[10px] uppercase text-[#94A3A0] border-b border-white/[0.08] sticky top-0">
                  <tr>
                    <th className="px-3 py-2">Sənəd №</th>
                    <th className="px-3 py-2">Tarix</th>
                    <th className="px-3 py-2">Növ</th>
                    <th className="px-3 py-2">Anbar / Filial</th>
                    <th className="px-3 py-2">Müştəri ID</th>
                    <th className="px-3 py-2">Məhsul Sayı</th>
                    <th className="px-3 py-2 text-right">Yekun Məbləğ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {logixSales.map((s) => {
                    const totalSum = (s.products || []).reduce(
                      (acc, p) => acc + Number(p.Summary || 0),
                      0
                    );
                    const isReturn = s.Kind === -1;
                    return (
                      <tr key={s.Id} className="hover:bg-white/[0.03]">
                        <td className="px-3 py-2 font-mono text-emerald-400">
                          {s.Document_No || s.Id}
                        </td>
                        <td className="px-3 py-2 text-[#94A3A0]">
                          {s.Date ? s.Date.slice(0, 10) : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              isReturn
                                ? "bg-red-500/15 text-red-400"
                                : "bg-emerald-500/15 text-emerald-400"
                            }`}
                          >
                            {isReturn ? "Geri qaytarma" : "Satış"}
                          </span>
                        </td>
                        <td className="px-3 py-2">{s.Depo_Name || `Depo #${s.Depo}`}</td>
                        <td className="px-3 py-2 text-[#94A3A0]">#{s.Customer}</td>
                        <td className="px-3 py-2">{s.products?.length || 0} məhsul</td>
                        <td
                          className={`px-3 py-2 text-right font-bold ${
                            isReturn ? "text-red-400" : "text-emerald-400"
                          }`}
                        >
                          {isReturn ? "-" : ""}
                          {totalSum.toLocaleString()} ₼
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3A0]">
              <span>
                Ümumi <strong className="text-white">{logixSalesTotal ?? logixSales.length}</strong> sənəd •
                Səhifə <strong className="text-white">{logixSalesPage}</strong> / {logixSalesTotalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={logixSalesPage <= 1 || logixSalesLoading}
                  onClick={() => handleFetchLogixSales(logixSalesPage - 1)}
                  className="rounded-lg bg-white/[0.05] border border-white/[0.1] px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  ← Əvvəlki səhifə
                </button>
                <button
                  type="button"
                  disabled={logixSalesPage >= logixSalesTotalPages || logixSalesLoading}
                  onClick={() => handleFetchLogixSales(logixSalesPage + 1)}
                  className="rounded-lg bg-white/[0.05] border border-white/[0.1] px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Növbəti səhifə →
                </button>
              </div>
            </div>
          </div>
        )}

        {logixContras.length > 0 && (
          <div className="pt-3 border-t border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#94A3A0]">
                LogiX Müştəriləri ({logixContras.length})
              </span>
              <input
                type="text"
                placeholder="Müştəri axtar (ad, telefon)..."
                value={contraSearch}
                onChange={(e) => setContraSearch(e.target.value)}
                className="rounded-lg bg-white/[0.04] border border-white/[0.09] px-3 py-1 text-xs focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
              {logixContras
                .filter(
                  (c) =>
                    !contraSearch.trim() ||
                    `${c.Name} ${c.Surname || ""}`
                      .toLowerCase()
                      .includes(contraSearch.toLowerCase()) ||
                    (c.Phone || "").includes(contraSearch)
                )
                .slice(0, 30)
                .map((c) => (
                  <div
                    key={c.Id}
                    className="rounded-xl bg-white/[0.025] border border-white/[0.08] px-3 py-2 text-xs flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">
                        {c.Name} {c.Surname || ""}
                      </div>
                      <div className="text-[10px] text-[#94A3A0] truncate">
                        {c.Phone || "—"} • {c.ActivityType || c.CustomerType || "—"}
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono shrink-0 ml-2">
                      #{c.Id}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Club Baza Excel Import (Live + Full Diagnostics) */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Club Baza Excel İmport</h2>
            <p className="text-[11px] text-[#94A3A0] mt-0.5">
              AMB vərəqli .xlsx / .xls faylını yükləyin — bütün xətalar, təkrarlanan nömrələr və tapılmayan rəhbərlər avtomatik göstəriləcək
            </p>
          </div>
          {importReport && (
            <button
              type="button"
              onClick={downloadImportReport}
              className="rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] px-3 py-1.5 text-xs font-semibold transition"
            >
              Xəta Hesabatını Yüklə (.txt)
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setImportError(null);
            }}
            className="text-xs text-[#94A3A0] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-500/15 file:text-emerald-400"
          />
          <button
            type="button"
            disabled={!file || importing}
            onClick={handleExcelImport}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-2 text-xs font-semibold disabled:opacity-40 transition"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{importing ? "İmport edilir..." : "Faylı Canlı Bazaya İmport Et"}</span>
          </button>
        </div>

        {importError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-red-400">
            ✕ {importError}
          </div>
        )}

        {importReport && (
          <div className="space-y-4 pt-2 border-t border-white/[0.08]">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                <div className="text-[10px] uppercase text-[#94A3A0]">Ümumi Sətir</div>
                <div className="text-lg font-bold mt-0.5">{importReport.totalRows}</div>
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
                <div className="text-[10px] uppercase text-emerald-400">Yaradıldı</div>
                <div className="text-lg font-bold text-emerald-400 mt-0.5">{importReport.created}</div>
              </div>
              <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3">
                <div className="text-[10px] uppercase text-blue-400">Yeniləndi</div>
                <div className="text-lg font-bold text-blue-400 mt-0.5">{importReport.updated}</div>
              </div>
              <div className="rounded-xl bg-teal-500/10 border border-teal-500/20 p-3">
                <div className="text-[10px] uppercase text-teal-400">Bağlandı</div>
                <div className="text-lg font-bold text-teal-400 mt-0.5">{importReport.linked}</div>
              </div>
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
                <div className="text-[10px] uppercase text-amber-400">Keçildi</div>
                <div className="text-lg font-bold text-amber-400 mt-0.5">{importReport.skipped}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                {
                  title: "Tapılmayan Qrup Rəhbərləri",
                  items: importReport.unmatchedLeaders || [],
                  color: "amber",
                },
                {
                  title: "Təkrarlanan Nömrələr",
                  items: importReport.duplicatePhones || [],
                  color: "red",
                },
                {
                  title: "Yanlış Telefon Nömrələri",
                  items: importReport.invalidPhones || [],
                  color: "red",
                },
                {
                  title: "Telefonu Boş Olan Sətirlər",
                  items: importReport.emptyPhones || [],
                  color: "amber",
                },
                {
                  title: "Əlavə Qeydlər",
                  items: importReport.notes || [],
                  color: "blue",
                },
              ]
                .filter((sec) => sec.items.length > 0)
                .map((sec) => (
                  <div
                    key={sec.title}
                    className={`rounded-xl border p-3.5 ${
                      sec.color === "red"
                        ? "bg-red-500/[0.06] border-red-500/25"
                        : sec.color === "amber"
                        ? "bg-amber-500/[0.06] border-amber-500/25"
                        : "bg-blue-500/[0.06] border-blue-500/25"
                    }`}
                  >
                    <div
                      className={`font-semibold mb-2 flex items-center justify-between ${
                        sec.color === "red"
                          ? "text-red-400"
                          : sec.color === "amber"
                          ? "text-amber-400"
                          : "text-blue-400"
                      }`}
                    >
                      <span>{sec.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-black/25 text-[11px]">
                        {sec.items.length}
                      </span>
                    </div>
                    <ul className="space-y-1 max-h-40 overflow-y-auto pr-1 text-[11px] text-white/85">
                      {sec.items.map((msg, idx) => (
                        <li key={idx} className="leading-snug">
                          • {msg}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>

            {(importReport.unmatchedLeaders?.length || 0) === 0 &&
              (importReport.duplicatePhones?.length || 0) === 0 &&
              (importReport.invalidPhones?.length || 0) === 0 &&
              (importReport.emptyPhones?.length || 0) === 0 && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-400 font-medium">
                  ✓ Faylda heç bir problem aşkar edilmədi — bütün sətirlər təmiz import olundu!
                </div>
              )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
