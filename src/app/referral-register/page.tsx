"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Grid3x3,
  ArrowRight,
  Info,
  Zap,
  User,
  Gift,
  X,
  Send,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  GraduationCap,
} from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "Məhsulları necə əldə edə bilərəm?",
    a: "Məhsullarımızı əldə etmək üçün saytımızda qeydiyyatdan keçib kataloqdakı cihazlara baxa bilər və ya birbaşa +994 50 209 48 47 nömrəsi ilə əlaqə saxlayaraq sifariş edə bilərsiniz.",
  },
  {
    q: "Çatdırılma və quraşdırılma ödənişlidir?",
    a: "Xeyr, bütün cihazlarımızın ölkədaxili çatdırılması, peşəkar mühəndislərimiz tərəfindən quraşdırılması tamamilə pulsuzdur.",
  },
  {
    q: "Cihazlara zəmanət verilirmi?",
    a: "Bəli, AzEstetik Group tərəfindən satılan bütün rəsmi cihazlara 1 ildən 2 ilə qədər rəsmi zəmanət və satışdan sonra 7/24 texniki servis dəstəyi verilir.",
  },
  {
    q: "Təlim və tədris keçirilirmi?",
    a: "Bəli, cihazı aldıqdan sonra həkim-kosmetoloqlarımız tərəfindən sizin personalınız üçün cihazın işləmə prinsiplərinə dair tam pulsuz və peşəkar təlim keçirilir və sertifikat təqdim olunur.",
  },
  {
    q: "Texniki servis xidmətiniz necə işləyir?",
    a: "Bizim xüsusi mühəndis qrupumuz 7/24 fəaliyyət göstərir. Hər hansı texniki nasazlıq yaranarsa, mühəndislərimiz qısa müddətdə ünvanınıza gələrək problemi yerindəcə həll edirlər.",
  },
  {
    q: "Hansı ödəniş üsulları mövcuddur?",
    a: "Nağd, bank köçürməsi və şirkətdaxili lizinq (hissə-hissə ödəniş) şərtləri ilə ödəniş edə bilərsiniz.",
  },
  {
    q: "Tərəfdaşlıq (referal) proqramı nədir?",
    a: "Referal proqramımız vasitəsilə siz digər həkim və ya klinikalara cihazlarımızı tövsiyə edərək, hər uğurlu satışdan yüksək faizli bonuslar qazana bilərsiniz.",
  },
  {
    q: "Ofisiniz harada yerləşir?",
    a: "Ofisimiz Bakı şəhəri, Həsən Əliyev küçəsi 3C (AZ1078) ünvanında yerləşir. Sizi qonaq etməkdən şad olarıq!",
  },
];

function ReferralRegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") || "JB298QK9";

  // Modals
  const [modal, setModal] = useState<"register" | "catalog" | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Floating AI Bot
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Salam! Mən AzEstetik AI köməkçisiyəm. Sizə necə kömək edə bilərəm? Zəhmət olmasa, aşağıdakı suallardan birini seçin:",
    },
  ]);

  const saveVisitor = (name: string, phoneNum: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const formatted = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const newVisitor = {
      id: Date.now(),
      name: name.trim(),
      phone: `+994 ${phoneNum.trim()}`,
      referral: refCode,
      nearestAmbPlus: "Ağazadə Mələy Mehman",
      createdAt: formatted,
      lastView: formatted,
    };

    try {
      const raw = localStorage.getItem("azestetik-catalog-visitors");
      const existing = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        "azestetik-catalog-visitors",
        JSON.stringify([newVisitor, ...existing])
      );
    } catch {}
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    saveVisitor(fullName, phone);

    if (modal === "catalog") {
      setModal(null);
      router.push("/products");
    } else {
      setSuccessMsg("Qeydiyyatınız uğurla tamamlandı! Məlumatlarınız qeydə alındı.");
      setFullName("");
      setPhone("");
    }
  };

  const handleFaqClick = (item: { q: string; a: string }) => {
    setChatMessages((prev) => [
      ...prev,
      { role: "user", text: item.q },
      { role: "assistant", text: item.a },
    ]);
  };

  const sendCustomChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const q = chatInput.trim();
    setChatMessages((p) => [...p, { role: "user", text: q }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const prompt = encodeURIComponent(
        `Sən AzEstetik Group-un rəsmi AI köməkçisisən. Azərbaycan dilində qısa və peşəkar cavab ver. Sual: ${q}`
      );
      const res = await fetch(`https://text.pollinations.ai/${prompt}`);
      const text = await res.text();
      setChatMessages((p) => [
        ...p,
        { role: "assistant", text: text.trim() || "Cavab alına bilmədi." },
      ]);
    } catch {
      setChatMessages((p) => [
        ...p,
        { role: "assistant", text: "Xəta baş verdi. Zəhmət olmasa +994 50 209 48 47 ilə əlaqə saxlayın." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#fafbfc] text-slate-900 relative overflow-x-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-[500px] w-[500px] rounded-full bg-[#00a651]/15 blur-[120px]" />
        <div className="absolute -bottom-32 -right-32 h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 h-[300px] w-[300px] rounded-full bg-indigo-500/[0.06] blur-[120px]" />
      </div>

      {/* Fixed Top Navbar */}
      <header className="fixed top-0 inset-x-0 z-40 border-b border-black/[0.05] bg-[#fafbfc]/80 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.05)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center">
            <img
              src="/logo.png"
              alt="AzEstetik"
              className="h-8 w-auto object-contain"
            />
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-700">
            <a href="#about" className="hover:text-[#00a651] transition">
              Haqqımızda
            </a>
            <a href="#goal" className="hover:text-[#00a651] transition">
              Məqsədimiz
            </a>
            <a href="#contact" className="hover:text-[#00a651] transition">
              Əlaqə
            </a>
          </nav>

          <button
            type="button"
            onClick={() => {
              setSuccessMsg(null);
              setModal("register");
            }}
            className="rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#00a651] transition"
          >
            Qeydiyyatdan Keç
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-6xl mx-auto">
        {/* Elevated Split Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-20">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Estetik Texnologiyalarda{" "}
              <span className="text-[#00a651]">Liderlərin Seçimi</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              2007-ci ildən Azərbaycanda kosmetoloji, tibbi və stomatoloji
              cihazların rəsmi distribyutoru. Referal dəvəti ilə eksklüziv
              qiymətlərdən və 7/24 texniki servisdən yararlanın.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSuccessMsg(null);
                  setModal("catalog");
                }}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#00a651] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#00a651]/25 hover:bg-[#008c44] hover:-translate-y-0.5 transition-all"
              >
                <Grid3x3 className="h-4 w-4" />
                <span>Kataloqa Bax</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSuccessMsg(null);
                  setModal("register");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white border border-slate-200 px-6 py-3.5 text-sm font-bold text-slate-900 shadow-sm hover:border-[#00a651] hover:text-[#00a651] hover:-translate-y-0.5 transition-all"
              >
                <Zap className="h-4 w-4" />
                <span>Qeydiyyatdan Keç</span>
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  20+
                </div>
                <div className="text-xs text-slate-500 mt-0.5">İl Təcrübə</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  25.000+
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Müştəri</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  50+
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Məhsul</div>
              </div>
            </div>

            {/* Marketing Trust & Exclusive Offer Card */}
            <div className="rounded-2xl bg-white/75 backdrop-blur-2xl border border-slate-200/80 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.06)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  Eksklüziv Tərəfdaşlıq Üstünlükləri
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#00a651]/15 text-[#008c44]">
                  Xüsusi Təklif
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00a651] shrink-0" />
                  <span>Şirkətdaxili sərfəli hissə-hissə ödəniş (lizinq) imkanı</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00a651] shrink-0" />
                  <span>FDA və CE sertifikatlı 100% orijinal cihazlar</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00a651] shrink-0" />
                  <span>500+ klinika və gözəllik mərkəzinin rəsmi seçimi</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="group relative rounded-[32px] bg-white/70 backdrop-blur-2xl p-3 shadow-[0_24px_64px_rgba(15,23,42,0.12)] ring-1 ring-white/80 border border-slate-200/60">
              <div className="w-full rounded-[24px] overflow-hidden bg-slate-100">
                <img
                  src="https://www.azestetikclub.az/assets/new/bina.png"
                  alt="AzEstetik Group binası"
                  className="w-full h-auto object-contain group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3 Value Pillars with 3D Glossy Icons & Glassmorphism */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-24">
          {[
            {
              icon: Truck,
              gradient: "from-emerald-400 via-[#00a651] to-teal-600",
              shadow: "shadow-[0_12px_28px_rgba(0,166,81,0.35),inset_0_2px_4px_rgba(255,255,255,0.5)]",
              title: "Pulsuz Çatdırılma",
              desc: "Ölkədaxili bütün cihazların çatdırılması və mühəndis quraşdırılması ödənişsizdir.",
            },
            {
              icon: ShieldCheck,
              gradient: "from-teal-400 via-emerald-500 to-cyan-600",
              shadow: "shadow-[0_12px_28px_rgba(20,184,166,0.35),inset_0_2px_4px_rgba(255,255,255,0.5)]",
              title: "2 İl Rəsmi Zəmanət",
              desc: "Bütün rəsmi cihazlara 1–2 il zəmanət və 7/24 yerində servis dəstəyi.",
            },
            {
              icon: GraduationCap,
              gradient: "from-amber-400 via-orange-500 to-amber-600",
              shadow: "shadow-[0_12px_28px_rgba(245,158,11,0.35),inset_0_2px_4px_rgba(255,255,255,0.5)]",
              title: "Peşəkar Təlim & Sertifikat",
              desc: "Həkim-kosmetoloqlarımız tərəfindən personalınız üçün pulsuz təlim və sertifikat.",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="group rounded-3xl bg-white/70 backdrop-blur-2xl border border-white/80 ring-1 ring-slate-200/60 p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] hover:shadow-[0_20px_48px_rgba(15,23,42,0.10)] hover:-translate-y-1.5 transition-all duration-300"
              >
                <div
                  className={`h-13 w-13 rounded-2xl bg-gradient-to-br ${pillar.gradient} ${pillar.shadow} text-white flex items-center justify-center mb-5 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300`}
                >
                  <Icon className="h-6 w-6 drop-shadow-sm" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{pillar.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* About & Goal Section */}
        <section id="about" className="mb-20 space-y-16">
          {/* Block 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00a651]/15 text-[#008c44] px-3.5 py-1 text-xs font-semibold mb-3">
                <Info className="h-3.5 w-3.5" />
                Haqqımızda
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-4">
                AzEstetik Group
              </h2>
              <p className="text-slate-700 leading-relaxed text-[15px]">
                “AzEstetik Group” MMC şirkəti 2007-ci ildən ölkəmizdə kosmetik və
                estetik cihazların əsas təchizatçısı olmaqla yanaşı, ölkəmizin
                hüdudlarından kənarda da cihaz satışını həyata keçirir. Əsas
                fəaliyyət istiqaməti tibbi, kosmetoloji və stomatoloji avadanlıqların
                satışı olan “AzEstetik Group” müştərilərinin ehtiyaclarını
                qiymətləndirən, bu ehtiyaclar əsasında ən uyğun həll yollarını təklif
                edən hərtərəfli tərəfdaşlıq və konsultasiya xidmətləri təqdim edir.
              </p>
            </div>
            <div className="flex justify-center">
              <img
                src="https://www.azestetikclub.az/assets/new/fariz.png"
                alt="AzEstetik Group"
                className="w-full max-w-[440px] aspect-[4/4.2] rounded-[22px] object-cover object-top shadow-xl ring-1 ring-black/[0.06]"
              />
            </div>
          </div>

          {/* Block 2 */}
          <div id="goal" className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="flex justify-center order-2 lg:order-1">
              <img
                src="https://www.azestetikclub.az/assets/new/resad.png"
                alt="AzEstetik Group"
                className="w-full max-w-[440px] aspect-[4/4.2] rounded-[22px] object-cover object-top shadow-xl ring-1 ring-black/[0.06]"
              />
            </div>
            <div className="order-1 lg:order-2">
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                Məqsədimiz
              </h3>
              <p className="text-slate-700 leading-relaxed text-[15px]">
                Əsas məqsədimiz müştərilərimizin məmnunluğunu təmin etmək, onlara
                kosmetik, tibbi avadanlıq satışı və ideal biznes modelinin qurulması
                üzrə ən yaxşı xidməti təklif etməkdir. AzEstetik Group olaraq, biz
                hesab edirik ki, yalnız sənayenin ən qabaqcıl texnologiyaları əsasında
                hazırlanan cihazların satışı müştəri məmnuniyyətini təmin etmək üçün
                kifayət deyil. Bu səbəbdən, biz satışdan sonra da müştərilərimizə ən
                son diaqnostik avadanlıqlarla təchiz olunmuş 7/24 texniki servis,
                tədris və marketinq xidmətləri göstəririk.
              </p>
            </div>
          </div>
        </section>

        {/* Referral CTA Banner */}
        <section className="rounded-[28px] md:rounded-[36px] bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 sm:p-14 text-center relative overflow-hidden mb-20 shadow-2xl">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,166,81,0.18),transparent_65%)]" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Endirimlərdən İndi Yararlanın
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed">
              Sizin üçün xüsusi olaraq formalaşdırılmış referal kampaniyası
              çərçivəsində qeydiyyatdan keçərək cihazlara eksklüziv qiymətlərlə
              sahib olun.
            </p>
            <button
              type="button"
              onClick={() => {
                setSuccessMsg(null);
                setModal("register");
              }}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-900 hover:bg-[#00a651] hover:text-white transition"
            >
              <Zap className="h-4 w-4" />
              <span>Qeydiyyatdan Keç</span>
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer
          id="contact"
          className="rounded-[28px] bg-white/80 backdrop-blur-2xl border border-slate-200/80 p-8 sm:p-10 shadow-[0_12px_40px_rgba(15,23,42,0.06)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200/80">
            <div className="md:col-span-5 space-y-3">
              <img
                src="/logo.png"
                alt="AzEstetik Group"
                className="h-8 w-auto object-contain"
              />
              <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
                Azərbaycanda estetik cihazların, tibbi və gözəllik avadanlıqlarının
                2007-ci ildən rəsmi distribyutoru.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs">
              <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Keçidlər
              </div>
              <div className="flex flex-col gap-2 text-slate-600">
                <a href="#about" className="hover:text-[#00a651] transition">
                  Haqqımızda
                </a>
                <a href="#goal" className="hover:text-[#00a651] transition">
                  Məqsədimiz
                </a>
                <button
                  type="button"
                  onClick={() => setModal("catalog")}
                  className="text-left hover:text-[#00a651] transition"
                >
                  Cihaz Kataloqu
                </button>
                <button
                  type="button"
                  onClick={() => setModal("register")}
                  className="text-left hover:text-[#00a651] transition"
                >
                  Qeydiyyatdan Keç
                </button>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-xs">
              <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Əlaqə
              </div>
              <div className="space-y-2 text-slate-600">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#00a651] shrink-0 mt-0.5" />
                  <span>Həsən Əliyev 3C., AZ1078, Bakı, Azərbaycan</span>
                </div>
                <a
                  href="tel:+994502094847"
                  className="flex items-center gap-2 hover:text-[#00a651] transition"
                >
                  <Phone className="h-4 w-4 text-[#00a651] shrink-0" />
                  <span>+994 50 209 48 47</span>
                </a>
                <a
                  href="tel:+994125991090"
                  className="flex items-center gap-2 hover:text-[#00a651] transition"
                >
                  <Phone className="h-4 w-4 text-[#00a651] shrink-0" />
                  <span>+994 12 599 10 90</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>© 2026 AzEstetik Group. Bütün hüquqlar qorunur.</span>
            <span>Bakı, Azərbaycan</span>
          </div>
        </footer>
      </main>

      {/* Registration / Catalog Access Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-[440px] rounded-[28px] bg-white p-7 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setModal(null)}
              aria-label="Bağla"
              className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>

            {modal === "catalog" && (
              <div className="h-12 w-12 rounded-2xl bg-[#00a651]/15 text-[#00a651] flex items-center justify-center mx-auto mb-4">
                <Grid3x3 className="h-6 w-6" />
              </div>
            )}

            <h2 className="text-xl font-bold text-slate-900 text-center">
              {modal === "register" ? "Qeydiyyat" : "Kataloqa giriş"}
            </h2>
            <p className="text-xs text-slate-500 text-center mt-1.5 mb-6">
              {modal === "register"
                ? "Qeydiyyatdan keçərək məhsulları endirimli qiymətlərlə əldə edin"
                : "Məhsullara baxmaq üçün adınızı və əlaqə nömrənizi qeyd edin. Bu qeydiyyat deyil — yalnız bir dəfə soruşulur."}
            </p>

            {successMsg ? (
              <div className="text-center py-4 space-y-4">
                <div className="inline-flex h-12 w-12 rounded-full bg-[#00a651]/15 text-[#00a651] items-center justify-center">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-slate-800">{successMsg}</p>
                <button
                  type="button"
                  onClick={() => {
                    setModal(null);
                    router.push("/products");
                  }}
                  className="w-full rounded-[14px] bg-[#00a651] py-3 text-xs font-bold text-white hover:bg-[#008c44] transition"
                >
                  Kataloqa keç
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {modal === "register" ? "Ad və Soyad" : "Ad Soyad"}
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Tam adınızı daxil edin"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-[#00a651] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobil Nömrə
                  </label>
                  <div className="flex gap-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 shrink-0">
                      🇦🇿 +994
                    </div>
                    <input
                      type="tel"
                      required
                      placeholder="Nömrəni daxil edin"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#00a651] focus:outline-none"
                    />
                  </div>
                </div>

                {modal === "register" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Referal kodu
                    </label>
                    <div className="relative">
                      <Gift className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        readOnly
                        value={refCode}
                        className="w-full rounded-xl border border-slate-200 bg-slate-100 pl-10 pr-4 py-2.5 text-sm text-slate-600 cursor-not-allowed"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-[14px] bg-[#00a651] py-3 text-sm font-bold text-white hover:bg-[#008c44] transition"
                >
                  {modal === "register" ? "Davam Et" : "Kataloqa bax"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Floating AI Bot Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        {chatOpen ? (
          <div className="w-[min(360px,calc(100vw-32px))] h-[500px] max-h-[calc(100vh-120px)] rounded-[20px] bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="bg-gradient-to-br from-[#00a651] to-emerald-500 px-4 py-3.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-white flex items-center justify-center p-1.5">
                  <img
                    src="/logo.png"
                    alt="AzEstetik AI"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">
                    AzEstetik Dəstək
                  </div>
                  <div className="text-[11px] text-white/85">
                    Onlayn • Köməkçi
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Bağla"
                onClick={() => setChatOpen(false)}
                className="p-1 hover:bg-white/15 rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs bg-slate-50">
              {chatMessages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-2xl px-3.5 py-2.5 max-w-[85%] leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto bg-[#00a651] text-white font-medium"
                      : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {chatLoading && (
                <div className="text-[11px] text-[#00a651] animate-pulse">
                  Yazır...
                </div>
              )}
            </div>

            {/* Quick-reply FAQ pills */}
            <div className="px-3 py-2 border-t border-slate-200 bg-white max-h-28 overflow-y-auto">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Tez-tez soruşulanlar
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FAQ_ITEMS.map((item) => (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => handleFaqClick(item)}
                    className="text-left rounded-full bg-slate-100 hover:bg-[#00a651]/15 hover:text-[#008c44] px-2.5 py-1 text-[11px] text-slate-700 transition"
                  >
                    {item.q}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={sendCustomChat}
              className="p-2.5 border-t border-slate-200 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Sualınızı yazın..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Göndər"
                className="h-8 w-8 rounded-full bg-[#00a651] text-white flex items-center justify-center hover:bg-[#008c44] transition shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        ) : (
          <button
            type="button"
            aria-label="AI köməkçi"
            onClick={() => setChatOpen(true)}
            className="relative h-[60px] w-[60px] rounded-full bg-[#00a651] shadow-xl flex items-center justify-center hover:scale-105 transition"
          >
            <div className="h-9 w-9 rounded-full bg-white flex items-center justify-center p-1.5">
              <img
                src="/logo.png"
                alt="AI Köməkçi"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full bg-red-500 border-2 border-white" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function ReferralRegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fafbfc]" />}>
      <ReferralRegisterContent />
    </Suspense>
  );
}
