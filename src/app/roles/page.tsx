"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { ShieldCheck, RefreshCw, Plus, Pencil, Trash2 } from "lucide-react";

const INITIAL_ROLES = [
  "ADMIN",
  "MODERATOR",
  "Ambassador",
  "Ambassador+",
  "Kompanyon",
  "Kompanyon+",
  "Müştəri",
];

const INITIAL_PERMISSIONS = [
  { group: "SƏHİFƏLƏR", code: "/dashboard", label: "Ana Səhifə" },
  { group: "SƏHİFƏLƏR", code: "/notifications", label: "Bildirişlər" },
  { group: "SƏHİFƏLƏR", code: "/branches", label: "Kompanyonlar" },
  { group: "SƏHİFƏLƏR", code: "/companion/apply", label: "Kompanyon ol" },
  { group: "SƏHİFƏLƏR", code: "/tree", label: "Şəbəkə Qrafiki" },
  { group: "SƏHİFƏLƏR", code: "/companion-applications", label: "Kompanyon Müraciətləri" },
  { group: "SƏHİFƏLƏR", code: "/bonuses", label: "Bonuslar" },
  { group: "SƏHİFƏLƏR", code: "/products", label: "Məhsullar" },
  { group: "SƏHİFƏLƏR", code: "/catalog-visitors", label: "Kataloq Ziyarətçiləri" },
  { group: "SƏHİFƏLƏR", code: "/sales-plan", label: "Satış Planı" },
  { group: "SƏHİFƏLƏR", code: "/academy", label: "Akademiya" },
  { group: "SƏHİFƏLƏR", code: "/events", label: "Tədbirlər" },
  { group: "SƏHİFƏLƏR", code: "/ai", label: "AI Köməkçi" },
  { group: "SƏHİFƏLƏR", code: "/moderator", label: "Moderator" },
  { group: "SƏHİFƏLƏR", code: "/roles", label: "Rol İcazələri" },
  { group: "SƏHİFƏLƏR", code: "/levels", label: "Səviyyə Həddləri" },
  { group: "SƏHİFƏLƏR", code: "/support", label: "Dəstək" },
  { group: "SƏHİFƏLƏR", code: "/settings", label: "Profil" },
  { group: "DİGƏR İCAZƏLƏR", code: "catalog_visitor_read_all", label: "Catalog Visitor Read All" },
  { group: "DİGƏR İCAZƏLƏR", code: "sale_create", label: "Satış Yaratmaq" },
  { group: "DİGƏR İCAZƏLƏR", code: "sale_edit", label: "Satış Redaktə" },
  { group: "DİGƏR İCAZƏLƏR", code: "sale_delete", label: "Satış Silmək" },
  { group: "DİGƏR İCAZƏLƏR", code: "bonus_approve", label: "Bonus Təsdiqləmək" },
];

export default function RolesPage() {
  const [roles, setRoles] = useState<string[]>(INITIAL_ROLES);
  const [permissions, setPermissions] = useState(INITIAL_PERMISSIONS);
  const [newRole, setNewRole] = useState("");
  const [newPerm, setNewPerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>(() => {
    const init: Record<string, Record<string, boolean>> = {};
    for (const p of INITIAL_PERMISSIONS) {
      init[p.code] = {};
      for (const r of INITIAL_ROLES) {
        init[p.code][r] =
          r === "ADMIN" ||
          (r === "MODERATOR" && p.code !== "/roles") ||
          (p.group === "SƏHİFƏLƏR" &&
            !["/moderator", "/roles", "/levels", "/companion-applications"].includes(p.code));
      }
    }
    return init;
  });

  const toggle = (permCode: string, role: string) => {
    setMatrix((prev) => ({
      ...prev,
      [permCode]: { ...prev[permCode], [role]: !prev[permCode]?.[role] },
    }));
  };

  const addRole = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newRole.trim();
    if (!name || roles.includes(name)) return;
    setRoles((prev) => [...prev, name]);
    setNewRole("");
  };

  const deleteRole = (role: string) => {
    if (role === "ADMIN") return;
    setRoles((prev) => prev.filter((r) => r !== role));
  };

  const addPermission = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newPerm.trim();
    if (!label) return;
    const code = label.toLowerCase().replace(/\s+/g, "_");
    setPermissions((prev) => [...prev, { group: "DİGƏR İCAZƏLƏR", code, label }]);
    setMatrix((prev) => ({ ...prev, [code]: { ADMIN: true } }));
    setNewPerm("");
  };

  const groups = ["SƏHİFƏLƏR", "DİGƏR İCAZƏLƏR"];

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Rol İcazə Matrisi
          </h1>
          <p className="text-sm text-[#94A3A0] mt-1">
            Rolları və icazələri idarə edin
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 500);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-xs font-medium hover:bg-white/[0.08] transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Yenilə</span>
        </button>
      </div>

      {/* Matrix Table */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-white/[0.09] flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <div>
            <div className="text-sm font-semibold">İcazə matrisi</div>
            <div className="text-[11px] text-[#94A3A0]">
              Əvvəl səhifə icazələri, sonra digər icazələr. Xananı işarələyərək rola icazə verin.
            </div>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0A1512] sticky top-0 z-10 text-[11px] uppercase tracking-wider text-[#94A3A0] border-b border-white/[0.09]">
              <tr>
                <th className="px-5 py-3">İcazə</th>
                {roles.map((r) => (
                  <th key={r} className="px-4 py-3 text-center whitespace-nowrap">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {groups.map((grp) => {
                const list = permissions.filter((p) => p.group === grp);
                return (
                  <>
                    <tr key={grp} className="bg-emerald-500/[0.06]">
                      <td
                        colSpan={roles.length + 1}
                        className="px-5 py-2 text-[11px] font-bold text-emerald-400 uppercase tracking-wider"
                      >
                        {grp} ({list.length})
                      </td>
                    </tr>
                    {list.map((p) => (
                      <tr key={p.code} className="hover:bg-white/[0.03]">
                        <td className="px-5 py-2.5">
                          <div className="font-medium">{p.label}</div>
                          <div className="text-[10px] text-[#64736D]">{p.code}</div>
                        </td>
                        {roles.map((r) => {
                          const checked = !!matrix[p.code]?.[r];
                          return (
                            <td key={r} className="px-4 py-2.5 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggle(p.code, r)}
                                className="h-4 w-4 accent-emerald-500 cursor-pointer rounded"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-2.5 border-t border-white/[0.09] text-[11px] text-[#94A3A0]">
          {permissions.length} icazə × {roles.length} rol — dəyişikliklər avtomatik saxlanır.
        </div>
      </div>

      {/* Bottom 2 Columns: Rollar + İcazə əlavə et */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Rollar */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <h2 className="text-base font-semibold">Rollar</h2>
          <p className="text-xs text-[#94A3A0] mt-0.5 mb-4">
            Yeni rol yaradın, mövcud rolları adlandırın və ya silin.
          </p>

          <form onSubmit={addRole} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Yeni rol adı"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="flex-1 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Yarat</span>
            </button>
          </form>

          <div className="divide-y divide-white/[0.06] text-xs">
            {roles.map((r) => (
              <div key={r} className="py-2.5 flex items-center justify-between">
                <span className="font-semibold">{r}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] border border-white/[0.09] px-2.5 py-1 text-[11px]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Redaktə</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRole(r)}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 text-red-400 px-2.5 py-1 text-[11px] hover:bg-red-500/25"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Sil</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* İcazə əlavə et */}
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-5">
          <h2 className="text-base font-semibold">İcazə əlavə et</h2>
          <p className="text-xs text-[#94A3A0] mt-0.5 mb-4">
            Sistemə yeni icazə əlavə edin. Mövcud icazələrin siyahısı aşağıda göstərilir.
          </p>

          <form onSubmit={addPermission} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Yeni icazə adı"
              value={newPerm}
              onChange={(e) => setNewPerm(e.target.value)}
              className="flex-1 rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Yarat</span>
            </button>
          </form>

          <div className="max-h-64 overflow-y-auto space-y-2 pr-1 text-xs">
            {permissions.map((p) => (
              <div
                key={p.code}
                className="rounded-xl bg-white/[0.02] border border-white/[0.08] px-3.5 py-2.5"
              >
                <div className="font-medium">{p.label}</div>
                <div className="text-[10px] text-[#64736D]">{p.code}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
