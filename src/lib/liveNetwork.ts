import { apiFetch, getAccessToken } from "@/lib/api";

export interface LiveMemberRow {
  ref: string;
  name: string;
  points: number;
  leader: string;
  date: string;
  status: string; // "A+" | "A" | "K+" | "K" | "M"
  phone: string;
  ambassadorLevel?: string;
}

interface BackendTreeNode {
  id?: number;
  fullName?: string;
  phoneNumber?: string;
  roleName?: string;
  ambassadorLevel?: string;
  referralCode?: string;
  referredByFullName?: string;
  totalSalesAmount?: number;
  points?: number;
  children?: BackendTreeNode[];
}

function mapStatus(roleName?: string, ambLevel?: string): string {
  const r = (roleName || "").toUpperCase();
  const lvl = (ambLevel || "").toUpperCase();
  if (r === "AMDPLUS") return "A+";
  if (r === "AMD" || lvl.includes("AMBASSADOR")) return "A";
  if (r === "KAMPPLUS") return "K+";
  if (r === "KAMP") return "K";
  return "M";
}

export async function fetchLiveNetworkMembers(): Promise<LiveMemberRow[]> {
  const token = getAccessToken();
  if (!token || token === "test-admin-token") return [];

  try {
    const res = await apiFetch<{ graph?: BackendTreeNode[]; root?: BackendTreeNode }>(
      "/api/network/me/graph"
    );
    const roots: BackendTreeNode[] =
      Array.isArray(res?.graph) && res.graph.length > 0
        ? res.graph
        : res?.root
        ? [res.root]
        : [];

    const seen = new Set<string>();
    const rows: LiveMemberRow[] = [];

    const walk = (node: BackendTreeNode, parentName?: string) => {
      const roleUpper = (node.roleName || "").toUpperCase();
      const isMember =
        node.id != null &&
        !["ADMIN", "MODERATOR", "COMPANY"].includes(roleUpper) &&
        Boolean(node.fullName) &&
        node.fullName!.toLowerCase() !== "şirkət";

      if (isMember) {
        const key = String(node.id);
        if (!seen.has(key)) {
          seen.add(key);
          const sales = Number(node.totalSalesAmount || 0);
          const pts = Number(node.points || 0);
          rows.push({
            ref: node.referralCode || String(node.id).padStart(5, "0"),
            name: node.fullName || "Adsız",
            points: pts > 0 ? pts : Math.round(sales / 1000),
            leader: node.referredByFullName || parentName || "Şirkət",
            date: "Canlı baza",
            status: mapStatus(node.roleName, node.ambassadorLevel),
            phone: node.phoneNumber || "—",
            ambassadorLevel: node.ambassadorLevel,
          });
        }
      }

      if (Array.isArray(node.children)) {
        for (const ch of node.children) {
          walk(ch, isMember ? node.fullName : parentName);
        }
      }
    };

    for (const r of roots) walk(r);
    return rows;
  } catch {
    return [];
  }
}
