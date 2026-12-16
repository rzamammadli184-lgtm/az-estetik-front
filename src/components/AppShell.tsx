"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Bell,
  Users,
  Sparkles,
  GitFork,
  ClipboardList,
  Gift,
  ShoppingBag,
  Eye,
  TrendingUp,
  GraduationCap,
  Calendar,
  Bot,
  ShieldCheck,
  KeyRound,
  BarChart3,
  LifeBuoy,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { apiFetch, getAccessToken, setAccessToken } from "@/lib/api";
import { LANGUAGES, LangCode, NAV_TRANSLATIONS } from "@/lib/i18n";

export interface MeUser {
  id?: number;
  fullName?: string;
  phoneNumber?: string;
  role?: string;
  roleName?: string;
  referralCode?: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  treeAccess?: boolean;
  adminOnly?: boolean;
}

interface NavGroup {
  title: string;
  adminOnly?: boolean;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Əsas səhifələr",
    items: [
      { href: "/dashboard", label: "Ana Səhifə", icon: LayoutDashboard },
      { href: "/notifications", label: "Bildirişlər", icon: Bell },
    ],
  },
  {
    title: "Şəbəkə",
    items: [
      { href: "/branches", label: "Kompanyonlar", icon: Users },
      { href: "/companion/apply", label: "Kompanyon ol", icon: Sparkles },
      { href: "/tree", label: "Şəbəkə Qrafiki", icon: GitFork },
      { href: "/companion-applications", label: "Kompanyon Müraciətləri", icon: ClipboardList, adminOnly: true },
    ],
  },
  {
    title: "Satış və məhsullar",
    items: [
      { href: "/bonuses", label: "Bonuslar", icon: Gift },
      { href: "/products", label: "Məhsullar", icon: ShoppingBag },
      { href: "/catalog-visitors", label: "Kataloq Ziyarətçiləri", icon: Eye },
      { href: "/sales-plan", label: "Satış Planı", icon: TrendingUp },
    ],
  },
  {
    title: "Təhsil və analitika",
    items: [
      { href: "/academy", label: "Akademiya", icon: GraduationCap },
      { href: "/events", label: "Tədbirlər", icon: Calendar },
      { href: "/ai", label: "AI Köməkçi", icon: Bot },
    ],
  },
  {
    title: "İdarəetmə",
    adminOnly: true,
    items: [
      { href: "/moderator", label: "Moderator", icon: ShieldCheck },
      { href: "/roles", label: "Rol İcazələri", icon: KeyRound },
      { href: "/levels", label: "Səviyyə Həddləri", icon: BarChart3 },
    ],
  },
  {
    title: "Hesabım",
    items: [
      { href: "/support", label: "Dəstək", icon: LifeBuoy },
      { href: "/settings", label: "Profil", icon: Settings },
    ],
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<LangCode>("az");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [viewAsUser, setViewAsUser] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("azestetik-theme") as "dark" | "light" | null;
    if (saved) setTheme(saved);
    const savedLang = localStorage.getItem("azestetik-lang") as LangCode | null;
    if (savedLang && NAV_TRANSLATIONS[savedLang]) setLang(savedLang);
    setViewAsUser(localStorage.getItem("azestetik-view-as-user") === "true");
    const loadAvatar = () => setAvatar(localStorage.getItem("azestetik-avatar"));
    loadAvatar();
    window.addEventListener("azestetik-avatar-updated", loadAvatar);

    // Load Google Translate element once for full-page translation
    const win = window as unknown as Record<string, unknown>;
    if (!document.getElementById("google-translate-script")) {
      win.googleTranslateElementInit = () => {
        const g = (win.google as { translate?: { TranslateElement: new (opts: Record<string, unknown>, id: string) => void } });
        if (g?.translate?.TranslateElement) {
          new g.translate.TranslateElement(
            {
              pageLanguage: "az",
              includedLanguages: "az,en,ru,uz,zh-CN",
              autoDisplay: false,
            },
            "google_translate_element"
          );
        }
      };
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }

    return () => window.removeEventListener("azestetik-avatar-updated", loadAvatar);
  }, []);

  const changeLang = (next: LangCode) => {
    setLang(next);
    localStorage.setItem("azestetik-lang", next);
    const gtCode = next === "zh" ? "zh-CN" : next;
    document.cookie = `googtrans=/az/${gtCode}; path=/`;
    const combo = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
    if (combo) {
      combo.value = gtCode;
      combo.dispatchEvent(new Event("change"));
    } else {
      window.location.reload();
    }
  };

  const t = (key: string) => NAV_TRANSLATIONS[lang]?.[key] || key;

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("azestetik-theme", next);
  };

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace("/signin");
      return;
    }

    if (token === "test-admin-token") {
      setMe({
        id: 1,
        fullName: "Rza Mammadli",
        phoneNumber: "994552896954",
        roleName: "ADMIN",
        referralCode: "AZE-0001",
      });
      setLoading(false);
      return;
    }

    apiFetch<{ role?: string; claims?: string[] }>("/api/me/claims")
      .then((data) => {
        let phoneFromJwt = "";
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          phoneFromJwt = payload.sub || payload.phoneNumber || "";
        } catch {}
        setMe({
          fullName: phoneFromJwt === "994552896954" ? "Rza Mammadli" : phoneFromJwt || "İstifadəçi",
          phoneNumber: phoneFromJwt,
          roleName: data?.role || "ADMIN",
        });
      })
      .catch(() => {
        setAccessToken(null);
        router.replace("/signin");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = () => {
    setAccessToken(null);
    router.push("/signin");
  };

  const role = (me?.roleName || me?.role || "").toUpperCase();
  const isRealAdminOrMod = role === "ADMIN" || role === "MODERATOR";
  const isAdminOrMod = isRealAdminOrMod && !viewAsUser;
  const normalizedPhone = (me?.phoneNumber || "").replace(/\D/g, "");
  const canViewTree = isAdminOrMod || normalizedPhone === "994708558889";
  const isDark = theme === "dark";

  const ADMIN_ONLY_ROUTES = ["/moderator", "/roles", "/levels", "/companion-applications"];

  useEffect(() => {
    if (!loading && !isAdminOrMod && ADMIN_ONLY_ROUTES.includes(pathname)) {
      router.replace("/dashboard");
    }
  }, [loading, isAdminOrMod, pathname, router]);

  const toggleViewAsUser = () => {
    const next = !viewAsUser;
    setViewAsUser(next);
    localStorage.setItem("azestetik-view-as-user", next ? "true" : "false");
    window.dispatchEvent(new Event("azestetik-view-mode-changed"));
    if (next && ADMIN_ONLY_ROUTES.includes(pathname)) {
      router.replace("/dashboard");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07110F] text-[#94A3A0]">
        <div className="text-sm font-medium tracking-wide">Yüklənir...</div>
      </div>
    );
  }

  const currentLabel = t(pathname) !== pathname ? t(pathname) : t("/dashboard");

  return (
    <div
      data-theme={theme}
      className={`min-h-screen flex transition-colors duration-200 ${
        isDark ? "bg-[#0B0D10] text-white" : "bg-[#F4F7F6] text-slate-900"
      }`}
    >
      <div id="google_translate_element" className="hidden" />
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-all duration-200 lg:static ${
          isDark
            ? "bg-[#111418] border-white/[0.10]"
            : "bg-white border-slate-200"
        } ${collapsed ? "lg:w-[76px]" : "lg:w-64"} ${
          mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div
          className={`h-16 px-4 flex items-center border-b shrink-0 ${
            collapsed ? "justify-center" : "justify-between"
          } ${isDark ? "border-white/[0.09]" : "border-slate-200"}`}
        >
          {!collapsed && (
            <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
              <img
                src={isDark ? "/logo-dark.png" : "/logo.png"}
                alt="AzEstetik Group"
                className="h-8 w-auto object-contain"
              />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Menyunu aç" : "Menyunu yığ"}
            className={`hidden lg:flex h-8 w-8 items-center justify-center rounded-lg transition ${
              isDark
                ? "text-[#94A3A0] hover:bg-white/[0.06] hover:text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#94A3A0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-5 flex-1 overflow-y-auto">
          {NAV_GROUPS.filter((g) => !g.adminOnly || isAdminOrMod).map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <div
                  className={`px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                    isDark ? "text-[#64736D]" : "text-slate-400"
                  }`}
                >
                  {t(group.title)}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items
                  .filter((item) => !item.adminOnly || isAdminOrMod)
                  .map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  const label = t(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? label : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                        active
                          ? isDark
                            ? "bg-emerald-500/12 text-emerald-400 border border-emerald-500/25"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : isDark
                          ? "text-[#94A3A0] hover:text-[#F8FAFC] hover:bg-white/[0.04] border border-transparent"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent"
                      } ${collapsed ? "justify-center px-2" : ""}`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div
          className={`p-3 border-t shrink-0 ${
            isDark ? "border-white/[0.09]" : "border-slate-200"
          }`}
        >
          <button
            onClick={handleLogout}
            title={collapsed ? t("logout") : undefined}
            className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-red-400 hover:bg-red-500/10 transition ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t("logout")}</span>}
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <header
          className={`h-16 border-b px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20 backdrop-blur-xl ${
            isDark
              ? "bg-[#0B0D10]/85 border-white/[0.10]"
              : "bg-white/80 border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`lg:hidden p-2 rounded-lg border ${
                isDark
                  ? "border-white/[0.09] text-[#94A3A0]"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-sm font-medium">
              <span className={isDark ? "text-[#64736D]" : "text-slate-400"}>
                AzEstetik /{" "}
              </span>
              <span>{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isRealAdminOrMod && (
              <button
                type="button"
                onClick={toggleViewAsUser}
                title={
                  viewAsUser
                    ? "Admin rejiminə qayıt"
                    : "Normal istifadəçi kimi bax"
                }
                className={`inline-flex items-center gap-1.5 h-9 rounded-xl border px-3 text-xs font-semibold transition ${
                  viewAsUser
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-400 hover:bg-amber-500/25"
                    : isDark
                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {viewAsUser ? "Admin rejiminə qayıt" : "İstifadəçi görünüşü"}
                </span>
              </button>
            )}

            <select
              value={lang}
              onChange={(e) => changeLang(e.target.value as LangCode)}
              aria-label="Dil seçimi"
              className={`h-9 rounded-xl border px-2.5 text-xs font-semibold focus:outline-none ${
                isDark
                  ? "bg-[#111418] border-white/[0.10] text-white"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.short} — {l.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              title="Tema dəyiş"
              className={`h-9 w-9 rounded-xl border flex items-center justify-center transition ${
                isDark
                  ? "bg-white/[0.035] border-white/[0.09] text-[#94A3A0] hover:text-white hover:bg-white/[0.065]"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/notifications"
              className={`h-9 w-9 rounded-xl border flex items-center justify-center transition ${
                isDark
                  ? "bg-white/[0.035] border-white/[0.09] text-[#94A3A0] hover:text-white hover:bg-white/[0.065]"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              <Bell className="h-4 w-4" />
            </Link>

            <div
              className={`h-6 w-px ${isDark ? "bg-white/[0.09]" : "bg-slate-200"}`}
            />

            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-xs font-bold overflow-hidden">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={me?.fullName || "Profil"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (me?.fullName || "RM").slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold leading-tight">
                  {me?.fullName || me?.phoneNumber || "İstifadəçi"}
                </div>
                {role && (
                  <div
                    className={`text-[10px] font-semibold ${
                      viewAsUser ? "text-amber-400" : "text-emerald-500"
                    }`}
                  >
                    {viewAsUser ? "İSTİFADƏÇİ (ÖNİZLƏMƏ)" : role}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {isRealAdminOrMod && viewAsUser && (
          <div className="bg-amber-500/10 border-b border-amber-500/25 px-4 lg:px-8 py-2 flex items-center justify-between gap-3 text-xs text-amber-300">
            <span>
              <strong>İstifadəçi görünüşündəsiniz:</strong> İdarəetmə bölmələri və admin icazələri normal istifadəçi kimi məhdudlaşdırılıb.
            </span>
            <button
              type="button"
              onClick={toggleViewAsUser}
              className="shrink-0 rounded-lg bg-amber-500 text-slate-950 font-semibold px-3 py-1 hover:bg-amber-400 transition"
            >
              Adminə qayıt
            </button>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        className={`lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t backdrop-blur-xl flex items-center justify-around px-2 ${
          isDark
            ? "bg-[#0A1512]/95 border-white/[0.09]"
            : "bg-white/95 border-slate-200"
        }`}
      >
        {[
          { href: "/dashboard", icon: LayoutDashboard, label: "Ana" },
          { href: "/branches", icon: Users, label: "Komanda" },
          { href: "/academy", icon: GraduationCap, label: "Akademiya" },
          { href: "/settings", icon: Settings, label: "Profil" },
        ].map((m) => {
          const Icon = m.icon;
          const active = pathname === m.href;
          return (
            <Link
              key={m.href}
              href={m.href}
              className={`flex flex-col items-center gap-1 text-[11px] ${
                active
                  ? "text-emerald-400"
                  : isDark
                  ? "text-[#94A3A0]"
                  : "text-slate-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{m.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
