"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getAccessToken } from "@/lib/api";
import clubBaza from "@/data/club-baza.json";
import {
  ChevronLeft,
  ChevronRight,
  Link2,
  Copy,
  Check,
  Share2,
  Search,
  TrendingUp,
  Download,
  X,
  Phone,
  MessageCircle,
} from "lucide-react";

const CAREER_LEVELS = [
  {
    name: "MÜŞTƏRİ",
    desc: "Sistemə ilkin daxilolma mərhələsi",
    count: "0 Üzv",
    cashback: null,
    bonus: "0%",
    highlight: false,
  },
  {
    name: "KOMPANYON",
    desc: "Kluba üzvlük müqaviləsi imzalanır",
    count: "0 Üzv",
    cashback: null,
    bonus: "4%",
    highlight: false,
  },
  {
    name: "AMBASSADOR",
    desc: "Toplam 60 bal (1 bal = 1000 AZN)",
    count: "0 Üzv",
    cashback: "6%",
    bonus: "6%",
    highlight: true,
  },
  {
    name: "AMBASSADOR-2",
    desc: "Toplam 2 Ambassador",
    count: "0 Üzv",
    cashback: "7%",
    bonus: "7%",
    highlight: false,
  },
  {
    name: "AMBASSADOR-3",
    desc: "Toplam 4 Ambassador",
    count: "0 Üzv",
    cashback: "8%",
    bonus: "8%",
    highlight: false,
  },
  {
    name: "AMBASSADOR-4",
    desc: "Toplam 8 Ambassador",
    count: "0 Üzv",
    cashback: "9%",
    bonus: "9%",
    highlight: false,
  },
  {
    name: "AMBASSADOR-5",
    desc: "Toplam 16 Ambassador",
    count: "0 Üzv",
    cashback: "10%",
    bonus: "10%",
    highlight: false,
  },
];

const SAMPLE_LIST = (clubBaza as Array<{
  ref: string;
  name: string;
  points: number | string;
  leader: string;
  date: string;
  status: string;
  phone: string;
}>).map((r) => {
  const deg = r.status === "A+" ? "5" : r.status === "A" ? "1" : "";
  return {
    ref: r.ref || "00000",
    name: r.name,
    leader: r.leader || "Şirkət",
    date: r.date || "—",
    turnover: `${Number(String(r.points).replace(",", ".") || 0) * 1000} ₼`,
    level:
      r.status === "A+"
        ? `Ambassador ${deg} (A${deg}+)`
        : r.status === "A"
        ? `Ambassador ${deg} (A${deg})`
        : "Kompanyon (K)",
    phone: r.phone || "—",
    status: r.status === "A+" ? `A${deg}+` : r.status === "A" ? `A${deg}` : r.status || "K",
  };
});

export default function BranchesPage() {
  const [slide, setSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Bütün Kateqoriyalar (Kompanyonlar)");
  const [levelFilter, setLevelFilter] = useState("Bütün Səviyyələr");
  const [members, setMembers] = useState(SAMPLE_LIST);
  const [isLive, setIsLive] = useState(false);
  const [referralLink, setReferralLink] = useState("https://www.azestetikclub.az/referral-register?ref=JB298QK9");
  const [selectedMember, setSelectedMember] = useState<(typeof SAMPLE_LIST)[0] | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    const token = getAccessToken();
    if (!token || token === "test-admin-token") return;

    type TreeNode = {
      id?: number;
      fullName?: string;
      phoneNumber?: string;
      roleName?: string;
      ambassadorLevel?: string;
      referralCode?: string;
      referredByFullName?: string;
      totalSalesAmount?: number;
      points?: number;
      children?: TreeNode[];
    };

    const formatRoleAndStatus = (roleName?: string, ambLevel?: string) => {
      const r = (roleName || "").toUpperCase();
      const lvl = (ambLevel || "").toUpperCase();
      const degMatch = lvl.match(/(\d)/);
      const deg = degMatch ? degMatch[1] : r === "AMDPLUS" ? "5" : r === "AMD" ? "1" : "";

      if (r === "AMDPLUS") {
        return { level: `Ambassador ${deg} (A${deg}+)`, status: `A${deg}+` };
      }
      if (r === "AMD" || lvl.includes("AMBASSADOR")) {
        const d = deg || "1";
        return { level: `Ambassador ${d} (A${d})`, status: `A${d}` };
      }
      if (r === "KAMPPLUS") {
        return { level: "Kompanyon+ (K+)", status: "K+" };
      }
      if (r === "KAMP") {
        return { level: "Kompanyon (K)", status: "K" };
      }
      return { level: "Müştəri", status: "M" };
    };

    const fetchLiveNetwork = () => {
      apiFetch<{ graph?: TreeNode[]; root?: TreeNode }>("/api/network/me/graph")
        .then((res) => {
          const roots: TreeNode[] = Array.isArray(res?.graph) && res.graph.length > 0
            ? res.graph
            : res?.root
            ? [res.root]
            : [];

          const seen = new Set<string>();
          const flat: typeof SAMPLE_LIST = [];

          const walk = (node: TreeNode, parentName?: string) => {
            const roleUpper = (node.roleName || "").toUpperCase();
            const isNetworkMember =
              node.id != null &&
              !["ADMIN", "MODERATOR", "COMPANY"].includes(roleUpper) &&
              node.fullName &&
              node.fullName.toLowerCase() !== "şirkət";

            if (isNetworkMember) {
              const key = String(node.id);
              if (!seen.has(key)) {
                seen.add(key);
                const { level, status } = formatRoleAndStatus(node.roleName, node.ambassadorLevel);
                const sales = Number(node.totalSalesAmount || 0);
                const pts = Number(node.points || 0);
                const turnoverVal = sales > 0 ? sales : pts * 1000;
                flat.push({
                  ref: node.referralCode || String(node.id).padStart(5, "0"),
                  name: node.fullName || "Adsız",
                  leader: node.referredByFullName || parentName || "Şirkət",
                  date: "Canlı baza",
                  turnover: `${turnoverVal.toLocaleString()} ₼`,
                  level,
                  phone: node.phoneNumber || "—",
                  status,
                });
              }
            }

            if (Array.isArray(node.children)) {
              for (const child of node.children) {
                walk(child, isNetworkMember ? node.fullName : parentName);
              }
            }
          };

          for (const r of roots) walk(r);

          if (flat.length > 0) {
            setMembers(flat);
            setIsLive(true);
          }
        })
        .catch(() => {
          // Keep fallback list if network call fails
        });

      apiFetch<{ referralLink?: string; referralCode?: string }>("/api/network/referral-link")
        .then((res) => {
          if (res?.referralCode) {
            setReferralLink(`https://www.azestetikclub.az/referral-register?ref=${res.referralCode}`);
          } else if (res?.referralLink) {
            setReferralLink(res.referralLink);
          }
        })
        .catch(() => {});
    };

    fetchLiveNetwork();
    const timer = setInterval(fetchLiveNetwork, 30000);
    return () => clearInterval(timer);
  }, []);

  const maxSlide = 4; // 1/5 .. 5/5
  const visibleLevels = CAREER_LEVELS.slice(slide, slide + 4);

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filtered = members.filter((r) => {
    const q = query.toLowerCase();
    const matchesQ =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.ref.toLowerCase().includes(q) ||
      r.leader.toLowerCase().includes(q);
    const matchesLevel =
      levelFilter === "Bütün Səviyyələr" || r.level === levelFilter;
    return matchesQ && matchesLevel;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const updateStatus = (ref: string, nextStatus: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.ref === ref ? { ...m, status: nextStatus } : m))
    );
  };

  const exportCsv = () => {
    const header = "Referal Kodu,Ad Soyad,Qrup Rəhbəri,Müqavilə Tarixi,Dövriyyə,Səviyyə,Telefon,Status\n";
    const rows = filtered
      .map(
        (r) =>
          `"${r.ref}","${r.name}","${r.leader}","${r.date}","${r.turnover}","${r.level}","${r.phone}","${r.status}"`
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kompanyonlar.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Kompanyonlar</h1>
        <p className="text-sm text-[#94A3A0] mt-1">
          AzEstetik Club - Gözəllik sənayesində Liderlərin rəsmi Şəbəkəsi.
        </p>
      </div>

      {/* Section 1: İnkişaf və Karyera Planı */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 mb-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold">İnkişaf və Karyera Planı</h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <TrendingUp className="h-3.5 w-3.5" />
            Rol Əsaslı Sistem
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
            disabled={slide === 0}
            className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-[#0A1512] border border-white/15 items-center justify-center text-white/80 hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {visibleLevels.map((lvl) => (
              <div
                key={lvl.name}
                className={`rounded-2xl p-5 border transition ${
                  lvl.highlight
                    ? "bg-emerald-500/[0.06] border-emerald-500/50"
                    : "bg-white/[0.02] border-white/[0.08]"
                }`}
              >
                <div
                  className={`text-sm font-bold tracking-wide ${
                    lvl.highlight || lvl.name.startsWith("AMBASSADOR") || lvl.name === "KOMPANYON"
                      ? "text-emerald-400"
                      : "text-white"
                  }`}
                >
                  {lvl.name}
                </div>
                <p className="text-xs text-[#94A3A0] mt-1 min-h-[32px]">{lvl.desc}</p>

                <div className="mt-4 pt-3 border-t border-white/[0.08] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#94A3A0]">Cəmi:</span>
                    <span className="font-semibold text-emerald-400">{lvl.count}</span>
                  </div>
                  {lvl.cashback && (
                    <div className="flex justify-between">
                      <span className="text-[#94A3A0]">Keşbek:</span>
                      <span className="font-semibold">{lvl.cashback}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#94A3A0]">Təşəkkür bonusu:</span>
                    <span className="font-semibold text-emerald-400">{lvl.bonus}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSlide((s) => Math.min(maxSlide, s + 1))}
            disabled={slide === maxSlide}
            className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-[#0A1512] border border-white/15 items-center justify-center text-white/80 hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex justify-center my-4">
          <span className="h-9 w-9 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold flex items-center justify-center">
            {slide + 1}/5
          </span>
        </div>

        <div className="rounded-xl bg-emerald-500/[0.06] border-l-4 border-emerald-500 p-4 text-xs">
          <div className="font-semibold text-emerald-400 mb-1">Xüsusi bonus:</div>
          <p className="text-[#94A3A0] leading-relaxed">
            • <strong className="text-white">Mənfəətdən Pay Bonusu:</strong> 2028-ci il fevral ayının 2-dək Ambassador 5 dərəcəsinə yüksəlmiş şəxslər arasında Klubun ümumi satış dövriyyəsinin 2%-i həcmində məbləğ hər ay bərabər şəkildə bölüşdürülərək paylaşdırılacaq.
          </p>
        </div>
      </div>

      {/* Section 2: Referal Linkiniz */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-6 mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 font-semibold text-base">
            <Link2 className="h-4 w-4 text-emerald-400" />
            <span>Referal Linkiniz</span>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
            Paylaş
          </span>
        </div>
        <p className="text-xs text-[#94A3A0] mb-4">
          Bu linki dostlarınıza, tanışlarınıza göndərin — qeydiyyatdan keçəndə avtomatik sizin komandanıza daxil olurlar.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
          <div className="flex-1 rounded-xl bg-white/[0.03] border border-white/[0.09] px-4 py-2.5 flex items-center gap-3">
            <Link2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#94A3A0]">
                REFERAL KODUNUZ
              </div>
              <div className="text-xs font-bold text-emerald-400">JB298QK9</div>
            </div>
          </div>

          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? "Kopyalandı" : "Linki kopyala"}</span>
          </button>

          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.05] border border-white/[0.09] px-5 py-3 text-xs font-semibold hover:bg-white/[0.08] transition"
          >
            <Share2 className="h-4 w-4" />
            <span>Paylaş</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.09] p-4 text-center">
            <div className="text-lg font-bold text-emerald-400">0</div>
            <div className="text-xs text-[#94A3A0]">Qeydiyyat</div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.09] p-4 text-center">
            <div className="text-lg font-bold">0</div>
            <div className="text-xs text-[#94A3A0]">Bu gün</div>
          </div>
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.09] p-4 text-center">
            <div className="text-lg font-bold text-amber-400">0</div>
            <div className="text-xs text-[#94A3A0]">Gözləyən</div>
          </div>
        </div>

        <p className="text-center text-xs text-[#64736D]">
          Hələ heç bir qeydiyyat yoxdur. Linki paylaşın!
        </p>
      </div>

      {/* Section 3: Search & Filters */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4 mb-5 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Ad, referal kodu və ya qrup rəhbəri ilə axtar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-white/[0.03] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-[#0A1512] border border-white/[0.09] px-3.5 py-2.5 text-xs text-white focus:outline-none"
        >
          <option>Bütün Kateqoriyalar (Kompanyonlar)</option>
          <option>Ambassadorlar</option>
          <option>Müştərilər</option>
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl bg-[#0A1512] border border-white/[0.09] px-3.5 py-2.5 text-xs text-white focus:outline-none"
        >
          <option>Bütün Səviyyələr</option>
          <option>AMBASSADOR</option>
          <option>AMBASSADOR-5</option>
          <option>KOMPANYON</option>
        </select>
      </div>

      {/* Section 4: Kampanyonlar Siyahısı */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.09] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold">Kompanyonlar Siyahısı</h2>
            {isLive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Canlı baza
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/[0.09] px-3.5 py-2 text-xs font-medium hover:bg-white/[0.08] transition"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Excel / CSV</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.09]">
              <tr>
                <th className="px-4 py-3">REFERAL KODU</th>
                <th className="px-4 py-3">AD SOYAD</th>
                <th className="px-4 py-3">QRUP RƏHBƏRİ</th>
                <th className="px-4 py-3">MÜQAVİLƏ TARİXİ</th>
                <th className="px-4 py-3">DÖVRİYYƏ</th>
                <th className="px-4 py-3">SƏVİYYƏ</th>
                <th className="px-4 py-3">TELEFON</th>
                <th className="px-4 py-3">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {paginated.map((r) => (
                <tr
                  key={r.ref}
                  onClick={() => setSelectedMember(r)}
                  className="hover:bg-white/[0.04] transition cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-emerald-400">#{r.ref}</td>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3 text-[#94A3A0]">{r.leader}</td>
                  <td className="px-4 py-3 text-[#94A3A0]">{r.date}</td>
                  <td className="px-4 py-3 font-semibold">{r.turnover}</td>
                  <td className="px-4 py-3 text-emerald-400 font-semibold">{r.level}</td>
                  <td className="px-4 py-3 text-[#94A3A0]">{r.phone}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        r.status.startsWith("A")
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                          : "bg-amber-500/15 text-amber-400 border-amber-500/25"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-white/[0.09] flex items-center justify-between text-xs text-[#94A3A0]">
          <span>
            Cəmi {filtered.length} nəfər (Səhifə {page}/{totalPages})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg px-3 py-1 bg-white/[0.04] border border-white/[0.09] disabled:opacity-40"
            >
              Əvvəlki
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg px-3 py-1 bg-white/[0.04] border border-white/[0.09] disabled:opacity-40"
            >
              Növbəti
            </button>
          </div>
        </div>
      </div>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0A1512] border border-white/15 p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-xs font-mono text-emerald-400">
                  #{selectedMember.ref}
                </div>
                <h3 className="text-lg font-bold mt-0.5">{selectedMember.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="p-1.5 rounded-lg bg-white/5 text-[#94A3A0] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs border-y border-white/[0.09] py-4 mb-4">
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Qrup rəhbəri:</span>
                <span className="font-medium">{selectedMember.leader}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Səviyyə:</span>
                <span className="font-semibold text-emerald-400">{selectedMember.level}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Dövriyyə:</span>
                <span className="font-semibold">{selectedMember.turnover}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3A0]">Müqavilə tarixi:</span>
                <span>{selectedMember.date}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${selectedMember.phone.replace(/\D/g, "")}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 py-2.5 text-xs font-semibold hover:bg-white/[0.1] transition"
              >
                <Phone className="h-4 w-4 text-emerald-400" />
                <span>Zəng et</span>
              </a>
              <a
                href={`https://wa.me/994${selectedMember.phone.replace(/\D/g, "").replace(/^0/, "")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
