"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getAccessToken } from "@/lib/api";
import clubBaza from "@/data/club-baza.json";
import {
  Search,
  UserPlus,
  GitFork,
  List,
  Users,
  UserCheck,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";

interface TreeNode {
  id: string;
  initials: string;
  name: string;
  phone: string;
  leader?: string;
  date?: string;
  level: string;
  status: string;
  points: number;
  teamCount: number;
  children?: TreeNode[];
}

function normAz(str: string): string {
  return str
    .toLowerCase()
    .replace(/ə/g, "e")
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ğ/g, "g")
    .replace(/ş/g, "s")
    .replace(/ç/g, "c")
    .replace(/[().,-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function editDist1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0,
    j = 0,
    diffs = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  return diffs + (a.length - i) + (b.length - j) <= 1;
}

function buildHierarchy(
  rows: Array<{
    ref: string;
    name: string;
    points: number | string;
    leader: string;
    date?: string;
    status: string;
    phone: string;
  }>
): TreeNode {
  const nodes: TreeNode[] = rows.map((r, idx) => {
    const parts = r.name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : r.name.slice(0, 2).toUpperCase();
    return {
      id: r.ref || String(idx + 1),
      initials,
      name: r.name.trim(),
      phone: r.phone || "—",
      leader: (r.leader || "Şirkət").trim(),
      date: r.date || "—",
      level: r.status || "K",
      status: r.status === "A+" ? "Ambassador+" : r.status === "A" ? "Ambassador" : "Kompanyon",
      points: Number(String(r.points).replace(",", ".") || 0),
      teamCount: 0,
      children: [],
    };
  });

  const normNames = nodes.map((n) => normAz(n.name));
  const tokenLists = normNames.map((nm) => nm.split(" ").filter((t) => t.length >= 2));

  const parentIndex = new Array<number>(rows.length).fill(-1);

  const findParentIdx = (idx: number, rawLeader: string): number => {
    const normL = normAz(rawLeader);
    if (!normL || normL === "sirket") return -1;

    // 1. Exact or startsWith match
    const exact = normNames.findIndex(
      (nm, pIdx) => pIdx !== idx && (nm === normL || nm.startsWith(normL))
    );
    if (exact !== -1) return exact;

    // 2. Order-independent token match (handles "Sənayə Kamulova" -> "Kamulova Sənaye Vaqif",
    //    "Məmmədova Malik" -> "Məmmədov Malik", "Ağazade Mələy" -> "Ağazadə Mələy")
    const lTokens = normL.split(" ").filter((t) => t.length >= 2 && t !== "xanim" && t !== "bey");
    if (lTokens.length >= 2) {
      const match = tokenLists.findIndex((cTokens, pIdx) => {
        if (pIdx === idx) return false;
        return lTokens.every((lt) =>
          cTokens.some((ct) => ct === lt || (lt.length >= 4 && editDist1(lt, ct)))
        );
      });
      if (match !== -1) return match;
    }

    return -1;
  };

  // Helper to prevent cycles
  const createsCycle = (childIdx: number, candParentIdx: number): boolean => {
    let curr = candParentIdx;
    const seen = new Set<number>([childIdx]);
    while (curr !== -1) {
      if (seen.has(curr)) return true;
      seen.add(curr);
      curr = parentIndex[curr];
    }
    return false;
  };

  const rootChildren: TreeNode[] = [];

  rows.forEach((r, idx) => {
    const node = nodes[idx];
    const leaderName = (r.leader || "Şirkət").trim();
    if (r.status === "A+" || !leaderName || normAz(leaderName) === "sirket") {
      rootChildren.push(node);
      return;
    }
    const pIdx = findParentIdx(idx, leaderName);
    if (pIdx !== -1 && !createsCycle(idx, pIdx)) {
      parentIndex[idx] = pIdx;
      nodes[pIdx].children = nodes[pIdx].children || [];
      nodes[pIdx].children!.push(node);
    } else {
      rootChildren.push(node);
    }
  });

  const countTeam = (n: TreeNode): number => {
    const ch = n.children || [];
    n.teamCount = ch.reduce((acc, c) => acc + 1 + countTeam(c), 0);
    if (n.status === "Ambassador" || n.status === "Ambassador+") {
      const ambCount = ch.filter(
        (c) => c.status === "Ambassador" || c.status === "Ambassador+"
      ).length;
      const deg =
        n.status === "Ambassador+" || ambCount >= 16
          ? 5
          : ambCount >= 8
          ? 4
          : ambCount >= 4
          ? 3
          : ambCount >= 2
          ? 2
          : 1;
      n.level = `Ambassador ${deg}`;
    } else {
      n.level = "Kompanyon";
    }
    return n.teamCount;
  };
  rootChildren.forEach(countTeam);

  return {
    id: "root",
    initials: "Ş",
    name: "Şirkət",
    phone: "994000000000",
    leader: "—",
    level: "—",
    status: "ADMIN",
    points: 0,
    teamCount: rows.length,
    children: rootChildren,
  };
}

const TREE_DATA: TreeNode = buildHierarchy(
  clubBaza as Array<{
    ref: string;
    name: string;
    points: number | string;
    leader: string;
    status: string;
    phone: string;
  }>
);

export default function TreePage() {
  const [view, setView] = useState<"qrafik" | "siyahi">("qrafik");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Bütün statuslar");
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(
    TREE_DATA.children?.[0] || null
  );
  const [detailModalNode, setDetailModalNode] = useState<TreeNode | null>(null);
  const [editModalNode, setEditModalNode] = useState<TreeNode | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editStatus, setEditStatus] = useState("A");
  const [editPoints, setEditPoints] = useState("0");
  const [editLeader, setEditLeader] = useState("Şirkət");
  const [leaderSearch, setLeaderSearch] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ root: true });
  const [expandedGraph, setExpandedGraph] = useState<Record<string, boolean>>({ root: true });
  const [treeRoot, setTreeRoot] = useState<TreeNode>(TREE_DATA);

  type RowOverride = {
    name?: string;
    phone?: string;
    status?: string;
    points?: number;
    leader?: string;
  };

  const rebuildWithOverrides = (overridesMap: Record<string, RowOverride>) => {
    const base = clubBaza as Array<{
      ref: string;
      name: string;
      points: number | string;
      leader: string;
      date?: string;
      status: string;
      phone: string;
    }>;
    const merged = base.map((r, idx) => {
      const key = r.ref || String(idx + 1);
      const ov = overridesMap[key];
      if (!ov) return r;
      return {
        ...r,
        name: ov.name ?? r.name,
        phone: ov.phone ?? r.phone,
        status: ov.status ?? r.status,
        points: ov.points ?? r.points,
        leader: ov.leader ?? r.leader,
      };
    });
    setTreeRoot(buildHierarchy(merged));
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem("azestetik-tree-overrides");
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, RowOverride>;
        if (parsed && Object.keys(parsed).length > 0) {
          rebuildWithOverrides(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const openEditModal = (node: TreeNode) => {
    setEditModalNode(node);
    setEditName(node.name);
    setEditPhone(node.phone);
    setEditStatus(
      node.status === "Ambassador+" ? "A+" : node.status === "Ambassador" ? "A" : "K"
    );
    setEditPoints(String(node.points || 0));
    setEditLeader(node.leader || "Şirkət");
    setLeaderSearch("");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalNode) return;
    let existing: Record<string, RowOverride> = {};
    try {
      const raw = localStorage.getItem("azestetik-tree-overrides");
      if (raw) existing = JSON.parse(raw);
    } catch {}
    const nextOverrides: Record<string, RowOverride> = {
      ...existing,
      [editModalNode.id]: {
        name: editName.trim() || editModalNode.name,
        phone: editPhone.trim() || editModalNode.phone,
        status: editStatus,
        points: Number(editPoints) || 0,
        leader: editLeader.trim() || "Şirkət",
      },
    };
    localStorage.setItem("azestetik-tree-overrides", JSON.stringify(nextOverrides));
    rebuildWithOverrides(nextOverrides);
    setEditModalNode(null);
    setDetailModalNode(null);
  };
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newStatus, setNewStatus] = useState("KAMP");
  const [newPoints, setNewPoints] = useState("0");
  const [newLeaderId, setNewLeaderId] = useState("root");

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const parts = newName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : newName.slice(0, 2).toUpperCase();

    const newNode: TreeNode = {
      id: `new-${Date.now()}`,
      initials,
      name: newName.trim(),
      phone: newPhone.trim(),
      leader: newLeaderId === "root" ? "Şirkət" : newLeaderId,
      level: newStatus === "AMBPLUS" ? "A+" : newStatus === "AMB" ? "A" : "K",
      status: newStatus,
      points: Number(newPoints) || 0,
      teamCount: 0,
      children: [],
    };

    const insertNode = (n: TreeNode): TreeNode => {
      if (n.id === newLeaderId) {
        return {
          ...n,
          teamCount: n.teamCount + 1,
          children: [newNode, ...(n.children || [])],
        };
      }
      if (!n.children?.length) return n;
      return {
        ...n,
        children: n.children.map(insertNode),
      };
    };

    setTreeRoot((prev) => insertNode(prev));
    setExpandedGraph((prev) => ({ ...prev, [newLeaderId]: true }));
    setSelectedNode(newNode);
    setShowAddModal(false);
    setNewName("");
    setNewPhone("");
    setNewPoints("0");
  };

  useEffect(() => {
    const token = getAccessToken();
    if (!token || token === "test-admin-token") return;

    apiFetch<Array<Record<string, unknown>> | { members?: Array<Record<string, unknown>> }>("/v1/network")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.members || [];
        if (list.length > 0) {
          const mapped: TreeNode[] = list.slice(0, 30).map((u, idx) => {
            const fullName = String(u.fullName || `Üzv #${idx + 1}`);
            const parts = fullName.trim().split(/\s+/);
            const initials =
              parts.length >= 2
                ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
                : fullName.slice(0, 2).toUpperCase();
            return {
              id: String(u.id || idx + 1),
              initials,
              name: fullName,
              phone: String(u.phoneNumber || "—"),
              level: String(u.level || "A"),
              status: String(u.roleName || "AMB").replace("AMD", "AMB"),
              points: Number(u.points || 0),
              teamCount: Number(u.teamCount || 0),
            };
          });
          setTreeRoot((prev) => ({
            ...prev,
            teamCount: list.length,
            children: mapped,
          }));
          if (mapped[0]) setSelectedNode(mapped[0]);
        }
      })
      .catch(() => {});
  }, []);

  const matchesSearch = (name: string, q: string) => {
    const target = name.toLowerCase();
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return words.every((w) =>
      target.includes(w) || (w.length >= 4 && target.includes(w.slice(0, 4)))
    );
  };

  const filterTreePreservePath = (nodes: TreeNode[]): TreeNode[] => {
    const result: TreeNode[] = [];
    for (const n of nodes) {
      const selfMatches =
        (!query.trim() || matchesSearch(n.name, query)) &&
        (statusFilter === "Bütün statuslar" || n.status === statusFilter);
      const filteredKids = filterTreePreservePath(n.children || []);
      if (selfMatches || filteredKids.length > 0) {
        result.push({
          ...n,
          children: filteredKids.length > 0 ? filteredKids : n.children,
        });
      }
    }
    return result;
  };

  const children =
    query.trim() || statusFilter !== "Bütün statuslar"
      ? filterTreePreservePath(treeRoot.children || [])
      : treeRoot.children || [];

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Şəbəkə Qrafiki
        </h1>
        <p className="text-sm text-[#94A3A0] mt-1">İyerarxik komanda strukturu</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#64736D] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Ad axtar — Enter ilə qrafikdə tap..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-white/[0.035] border border-white/[0.09] pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-[#0A1512] border border-white/[0.09] px-3.5 py-2.5 text-xs text-white focus:outline-none"
        >
          <option>Bütün statuslar</option>
          <option>Ambassador+</option>
          <option>Ambassador</option>
          <option>Kompanyon</option>
        </select>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.05] border border-white/[0.09] px-4 py-2.5 text-xs font-semibold hover:bg-white/[0.08] transition"
        >
          <UserPlus className="h-4 w-4 text-emerald-400" />
          <span>Yeni Əməkdaş</span>
        </button>

        <div className="inline-flex rounded-xl bg-white/[0.035] border border-white/[0.09] p-1">
          <button
            type="button"
            onClick={() => setView("qrafik")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              view === "qrafik"
                ? "bg-emerald-500 text-slate-950"
                : "text-[#94A3A0] hover:text-white"
            }`}
          >
            <GitFork className="h-3.5 w-3.5" />
            <span>Qrafik</span>
          </button>
          <button
            type="button"
            onClick={() => setView("siyahi")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              view === "siyahi"
                ? "bg-emerald-500 text-slate-950"
                : "text-[#94A3A0] hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Siyahı</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xl font-bold">519</div>
            <div className="text-[11px] text-[#94A3A0]">Ümumi Üzv</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center">
            <UserCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xl font-bold">37</div>
            <div className="text-[11px] text-[#94A3A0]">Kök Rəhbər</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <GitFork className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xl font-bold">6</div>
            <div className="text-[11px] text-[#94A3A0]">Maks. Dərinlik</div>
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/35 p-3.5 flex flex-col justify-center">
          {selectedNode ? (
            <>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-emerald-400 truncate">
                  {selectedNode.name}
                </span>
              </div>
              <div className="text-[11px] text-[#94A3A0] flex items-center justify-between gap-2">
                <span>{selectedNode.phone}</span>
                <span className="font-semibold text-white">{selectedNode.level}</span>
              </div>
              <div className="text-[11px] text-[#94A3A0] flex items-center justify-between gap-2 mt-0.5">
                <span className="text-emerald-400 font-semibold">{selectedNode.points} bal</span>
                <span>Alt komanda: {selectedNode.teamCount} nəfər</span>
              </div>
            </>
          ) : (
            <div className="text-xs text-[#94A3A0]">Düyün seçin</div>
          )}
        </div>
      </div>

      {/* View Content */}
      {view === "qrafik" ? (
        (() => {
          type PlacedNode = { node: TreeNode; x: number; y: number; parentX?: number; parentY?: number };
          const placed: PlacedNode[] = [];
          let currentY = 36;
          const stepY = 34;
          const stepX = 220;

          const placeNode = (
            node: TreeNode,
            depth: number,
            parentX?: number,
            parentY?: number
          ): number => {
            const kids =
              depth === 0
                ? children
                : query.trim() || expandedGraph[node.id]
                ? node.children || []
                : [];

            if (kids.length === 0) {
              const y = currentY;
              currentY += stepY;
              placed.push({ node, x: 60 + depth * stepX, y, parentX, parentY });
              return y;
            }

            const myX = 60 + depth * stepX;
            const firstChildIdx = placed.length;
            const childYs = kids.map((k) => placeNode(k, depth + 1, myX, 0));
            const myY = (childYs[0] + childYs[childYs.length - 1]) / 2;

            // Update parentY for direct children
            for (let i = firstChildIdx; i < placed.length; i++) {
              if (placed[i].x === myX + stepX) {
                placed[i].parentY = myY;
              }
            }
            placed.push({ node, x: myX, y: myY, parentX, parentY });
            return myY;
          };

          placeNode(treeRoot, 0);
          const svgHeight = Math.max(420, currentY + 40);
          const maxDepth = Math.max(...placed.map((p) => p.x), 600);
          const svgWidth = maxDepth + 240;

          return (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.09] p-6 h-[560px] relative overflow-hidden flex flex-col lg:flex-row items-start justify-between gap-6">
              {/* Interactive Scrollable Multi-Level SVG Tree */}
              <div className="flex-1 h-full overflow-auto w-full pr-2">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  style={{ width: `${svgWidth}px`, height: `${svgHeight}px` }}
                >
                  {placed.map((p) => {
                    if (p.parentX == null || p.parentY == null) return null;
                    const isSelected = selectedNode?.id === p.node.id;
                    const midX = (p.parentX + p.x) / 2;
                    return (
                      <path
                        key={`edge-${p.node.id}`}
                        d={`M ${p.parentX} ${p.parentY} C ${midX} ${p.parentY}, ${midX} ${p.y}, ${p.x} ${p.y}`}
                        fill="none"
                        stroke={isSelected ? "#34D399" : "rgba(52,211,153,0.28)"}
                        strokeWidth={isSelected ? "2" : "1.2"}
                        className="transition-all duration-300"
                      />
                    );
                  })}

                  {placed.map((p) => {
                    const isSelected = selectedNode?.id === p.node.id;
                    const hasKids = (p.node.children?.length || 0) > 0;
                    const isExpanded = !!expandedGraph[p.node.id];
                    return (
                      <g
                        key={`node-${p.node.id}`}
                        onClick={() => {
                          setSelectedNode(p.node);
                          if (hasKids && p.node.id !== "root") {
                            setExpandedGraph((prev) => ({
                              ...prev,
                              [p.node.id]: !prev[p.node.id],
                            }));
                          }
                        }}
                        className="cursor-pointer group"
                      >
                        {isSelected && (
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="12"
                            className="fill-emerald-400/20 animate-ping"
                          />
                        )}
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={hasKids ? "6.5" : "5"}
                          className={`transition-all duration-300 ${
                            isSelected
                              ? "fill-white stroke-emerald-400"
                              : isExpanded
                              ? "fill-emerald-500 stroke-emerald-300"
                              : "fill-[#0A1512] stroke-emerald-400 group-hover:fill-emerald-400/40"
                          }`}
                          strokeWidth="2"
                        />
                        <text
                          x={p.x + 12}
                          y={p.y + 4}
                          className={`text-[11px] transition-all duration-300 ${
                            isSelected
                              ? "fill-emerald-300 font-semibold"
                              : "fill-white/80 group-hover:fill-white"
                          }`}
                        >
                          {p.node.name}
                          {hasKids && p.node.id !== "root"
                            ? ` (${p.node.children?.length})`
                            : ""}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          );
        })()
      ) : (
        /* Siyahı View */
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.09] p-4 space-y-2">
          <div
            onClick={() => setExpanded((e) => ({ ...e, root: !e.root }))}
            className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/30 p-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                {TREE_DATA.initials}
              </div>
              <div>
                <div className="text-sm font-semibold">{TREE_DATA.name}</div>
                <div className="text-[11px] text-[#94A3A0]">
                  {TREE_DATA.phone} • Səv: {TREE_DATA.level}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                {TREE_DATA.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] text-emerald-400 font-semibold">
                {TREE_DATA.teamCount} nəfər
              </span>
              {expanded.root ? (
                <ChevronDown className="h-4 w-4 text-[#94A3A0]" />
              ) : (
                <ChevronRight className="h-4 w-4 text-[#94A3A0]" />
              )}
            </div>
          </div>

          {expanded.root && (
            <div className="pl-4 sm:pl-5 border-l border-white/10 space-y-2">
              {(() => {
                const renderListNode = (node: TreeNode, depth: number): React.ReactNode => {
                  const hasChildren = (node.children?.length || 0) > 0;
                  const isOpen = !!expanded[node.id] || !!query.trim();
                  return (
                    <div key={node.id} className="space-y-2">
                      <div
                        onClick={() => {
                          setSelectedNode(node);
                          if (hasChildren) {
                            setExpanded((p) => ({ ...p, [node.id]: !p[node.id] }));
                          }
                        }}
                        className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 transition cursor-pointer ${
                          selectedNode?.id === node.id
                            ? "bg-emerald-500/10 border-emerald-500/45"
                            : "bg-white/[0.035] border-white/[0.08] hover:bg-white/[0.06] hover:border-emerald-500/30"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 shrink-0 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                            {node.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{node.name}</div>
                            <div className="text-[11px] text-[#94A3A0] truncate">
                              {node.phone} • {node.level} • {depth}-ci xətt
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                            {node.status}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] text-emerald-400 font-semibold">
                            {node.teamCount} nəfər
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailModalNode(node);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-emerald-500 hover:text-slate-950 text-[#94A3A0] font-semibold transition"
                          >
                            Detallar
                          </button>
                          {hasChildren ? (
                            isOpen ? (
                              <ChevronDown className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-[#94A3A0]" />
                            )
                          ) : (
                            <span className="w-4" />
                          )}
                        </div>
                      </div>

                      {hasChildren && isOpen && (
                        <div className="pl-4 sm:pl-6 border-l border-emerald-500/20 space-y-2">
                          {node.children!.map((child) => renderListNode(child, depth + 1))}
                        </div>
                      )}
                    </div>
                  );
                };

                return children.map((c) => renderListNode(c, 1));
              })()}
            </div>
          )}
        </div>
      )}

      {/* Member Details Modal (All Depths) */}
      {detailModalNode && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDetailModalNode(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F1317] border border-white/[0.12] overflow-hidden shadow-2xl max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 shrink-0 rounded-full bg-emerald-500 text-slate-950 font-bold text-sm flex items-center justify-center">
                  {detailModalNode.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold truncate">{detailModalNode.name}</h3>
                  <div className="text-xs text-[#94A3A0]">
                    #{detailModalNode.id} • {detailModalNode.level}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(detailModalNode)}
                  className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1.5 text-xs transition"
                >
                  Redaktə / Qolunu Dəyiş
                </button>
                <button
                  type="button"
                  onClick={() => setDetailModalNode(null)}
                  className="p-1.5 rounded-lg bg-white/[0.06] text-[#94A3A0] hover:text-white transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                  <div className="text-[10px] uppercase text-[#94A3A0]">Status</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">
                    {detailModalNode.status}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                  <div className="text-[10px] uppercase text-[#94A3A0]">Qrup Rəhbəri</div>
                  <div className="text-sm font-semibold mt-1 truncate">
                    {detailModalNode.leader || "Şirkət"}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                  <div className="text-[10px] uppercase text-[#94A3A0]">Telefon</div>
                  <div className="text-sm font-semibold mt-1">{detailModalNode.phone}</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
                  <div className="text-[10px] uppercase text-[#94A3A0]">Dövriyyə / Bal</div>
                  <div className="text-sm font-bold text-white mt-1">
                    {(detailModalNode.points * 1000).toLocaleString()} ₼ ({detailModalNode.points} bal)
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-2">
                  Birbaşa Qolları ({detailModalNode.children?.length || 0} nəfər • Ümumi komanda: {detailModalNode.teamCount})
                </div>
                {detailModalNode.children && detailModalNode.children.length > 0 ? (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {detailModalNode.children.map((ch) => (
                      <div
                        key={ch.id}
                        onClick={() => setDetailModalNode(ch)}
                        className="flex items-center justify-between rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] px-3 py-2 cursor-pointer transition"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{ch.name}</div>
                          <div className="text-[10px] text-[#94A3A0]">
                            {ch.level} • {ch.phone}
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-emerald-400">
                          {ch.teamCount} nəfər →
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 text-[#94A3A0]">
                    Bu üzvün altında hələ qeydiyyatlı əməkdaş yoxdur.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Move Branch Modal */}
      {editModalNode && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditModalNode(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F1317] border border-white/[0.12] overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Redaktə Et / Qolunu Dəyişdir</h3>
                <p className="text-xs text-[#94A3A0] mt-0.5">
                  #{editModalNode.id} • {editModalNode.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalNode(null)}
                className="p-1.5 rounded-lg bg-white/[0.06] text-[#94A3A0] hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                    AD SOYAD
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                    TELEFON
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                    STATUS
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0D10] border border-white/[0.09] px-3 py-2 text-sm text-white focus:outline-none"
                  >
                    <option value="A+">Ambassador+ (1-ci xətt)</option>
                    <option value="A">Ambassador</option>
                    <option value="K">Kompanyon</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                    BAL (1 bal = 1000 ₼)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editPoints}
                    onChange={(e) => setEditPoints(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                  QRUP RƏHBƏRİ (QOL YERDƏYİŞMƏSİ)
                </label>
                <div className="text-[11px] text-emerald-400 mb-1.5">
                  Seçilmiş rəhbər: <strong>{editLeader}</strong>
                </div>
                <input
                  type="text"
                  placeholder="Yeni rəhbər axtar (ad soyad yazın)..."
                  value={leaderSearch}
                  onChange={(e) => setLeaderSearch(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none mb-2"
                />
                <div className="max-h-40 overflow-y-auto rounded-xl border border-white/[0.08] bg-white/[0.02] divide-y divide-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setEditLeader("Şirkət")}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-white/[0.06] transition ${
                      editLeader === "Şirkət" ? "bg-emerald-500/15 text-emerald-400 font-semibold" : ""
                    }`}
                  >
                    Şirkət (Birbaşa 1-ci xətt)
                  </button>
                  {(clubBaza as Array<{ ref: string; name: string; status: string }>)
                    .filter(
                      (u) =>
                        u.ref !== editModalNode.id &&
                        (!leaderSearch.trim() ||
                          normAz(u.name).includes(normAz(leaderSearch)))
                    )
                    .slice(0, 40)
                    .map((u) => (
                      <button
                        key={u.ref}
                        type="button"
                        onClick={() => setEditLeader(u.name)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-white/[0.06] transition ${
                          editLeader === u.name
                            ? "bg-emerald-500/15 text-emerald-400 font-semibold"
                            : ""
                        }`}
                      >
                        <span className="truncate">{u.name}</span>
                        <span className="text-[10px] text-[#94A3A0] shrink-0 ml-2">
                          {u.status === "A+" ? "Ambassador+" : u.status === "A" ? "Ambassador" : "Kompanyon"}
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalNode(null)}
                  className="rounded-xl bg-white/[0.05] hover:bg-white/[0.09] px-4 py-2 text-xs font-medium transition"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-5 py-2 text-xs transition"
                >
                  Yadda saxla və Köçür
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0A1512] border border-white/15 overflow-hidden shadow-2xl">
            <div className="bg-emerald-500 px-6 py-4 flex items-center justify-between text-slate-950">
              <div className="w-6" />
              <h3 className="text-base font-bold">+ Yeni Əməkdaş</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-7 w-7 rounded-full bg-black/15 flex items-center justify-center hover:bg-black/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                  AD SOYAD
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                  TELEFON
                </label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                  STATUS
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                >
                  <option value="AMB">Sahə Ambassadoru (A)</option>
                  <option value="AMBPLUS">Şirkət Ambassadoru (A+)</option>
                  <option value="KAMP">Kompanyon (K)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                    SƏVİYYƏ
                  </label>
                  <input
                    type="number"
                    defaultValue={1}
                    min={1}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                    XAL
                  </label>
                  <input
                    type="number"
                    value={newPoints}
                    onChange={(e) => setNewPoints(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3A0] mb-1.5">
                  QRUP RƏHBƏRİ
                </label>
                <select
                  value={newLeaderId}
                  onChange={(e) => setNewLeaderId(e.target.value)}
                  className="w-full rounded-xl bg-[#07110F] border border-white/[0.09] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                >
                  <option value="root">Şirkət (Kök)</option>
                  {(treeRoot.children || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl bg-white/[0.06] border border-white/[0.09] px-5 py-2.5 text-xs font-semibold hover:bg-white/[0.1] transition"
                >
                  İmtina
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
                >
                  Əlavə Et
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
