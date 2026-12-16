"use client";

import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getAccessToken } from "@/lib/api";
import {
  Calendar,
  MapPin,
  Plus,
  X,
  Image as ImageIcon,
  Trash2,
  Pencil,
  Upload,
  Clock,
  FileText,
} from "lucide-react";

interface EventItem {
  id: number;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  imageUrl?: string | null;
  active: boolean;
}

const FALLBACK_EVENTS: EventItem[] = [
  {
    id: 1,
    title: "AzEstetik Qış Seminarı",
    description:
      "Yeni nəsil lazer və kosmetoloji cihazların təqdimatı, klinik tətbiq protokolları və Ambassador şəbəkəsi üçün xüsusi sessiya.",
    location: "Bakı, Hilton Hotel",
    eventDate: "2026-12-20T10:00:00Z",
    imageUrl: "/bina.png",
    active: true,
  },
  {
    id: 2,
    title: "Liderlər Görüşü 2027",
    description:
      "2027-ci il satış planı, yeni bonus proqramları və regional tərəfdaşlıq strategiyalarının müzakirəsi.",
    location: "Online (Zoom)",
    eventDate: "2027-01-10T14:00:00Z",
    imageUrl: null,
    active: true,
  },
];

function formatEventDate(iso: string) {
  if (!iso) return "Tarix təyin edilməyib";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("az-AZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDatetimeLocal(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const LOCAL_IMAGES_KEY = "azestetik-event-images";

function getLocalEventImages(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_IMAGES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalEventImage(id: number, dataUrl: string) {
  if (typeof window === "undefined") return;
  try {
    const map = getLocalEventImages();
    map[String(id)] = dataUrl;
    localStorage.setItem(LOCAL_IMAGES_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Şəkil oxunmadı"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ""));
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>(FALLBACK_EVENTS);
  const [realIsAdmin, setRealIsAdmin] = useState(false);
  const [viewAsUser, setViewAsUser] = useState(false);
  const isAdmin = realIsAdmin && !viewAsUser;
  const [loading, setLoading] = useState(false);

  // Detail modal
  const [viewingEvent, setViewingEvent] = useState<EventItem | null>(null);

  // Create/Edit modal (Admin only)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async (adminFlag: boolean) => {
    const token = getAccessToken();
    if (!token || token === "test-admin-token") return;
    setLoading(true);
    const applyLocalImgs = (list: EventItem[]) => {
      const imgMap = getLocalEventImages();
      return list.map((ev) => ({
        ...ev,
        imageUrl: ev.imageUrl || imgMap[String(ev.id)] || null,
      }));
    };
    try {
      const endpoint = adminFlag ? "/api/events/all" : "/api/events";
      const list = await apiFetch<EventItem[]>(endpoint);
      if (Array.isArray(list) && list.length > 0) {
        setEvents(applyLocalImgs(list));
      }
    } catch {
      try {
        const list = await apiFetch<EventItem[]>("/api/events");
        if (Array.isArray(list) && list.length > 0) {
          setEvents(applyLocalImgs(list));
        }
      } catch {
        // Keep fallback if backend has no events or fails
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const syncView = () =>
      setViewAsUser(localStorage.getItem("azestetik-view-as-user") === "true");
    syncView();
    window.addEventListener("azestetik-view-mode-changed", syncView);

    const token = getAccessToken();
    if (!token || token === "test-admin-token") {
      if (token === "test-admin-token") setRealIsAdmin(true);
      return () => window.removeEventListener("azestetik-view-mode-changed", syncView);
    }

    apiFetch<Record<string, unknown>>("/api/me/claims")
      .then((claims) => {
        const role = String(claims?.role || claims?.roleName || "").toUpperCase();
        const perms = Array.isArray(claims?.claims)
          ? (claims.claims as string[])
          : Array.isArray(claims?.permissions)
          ? (claims.permissions as string[])
          : [];
        const admin =
          role === "ADMIN" ||
          perms.includes("event_manage");
        setRealIsAdmin(admin);
        loadEvents(admin);
      })
      .catch(() => {
        loadEvents(false);
      });

    return () => window.removeEventListener("azestetik-view-mode-changed", syncView);
  }, [loadEvents]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setLocation("");
    setEventDate("");
    setImageUrl("");
    setImageFile(null);
    setImagePreview(null);
    setActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (ev: EventItem) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDescription(ev.description || "");
    setLocation(ev.location || "");
    setEventDate(toDatetimeLocal(ev.eventDate));
    setImageUrl(ev.imageUrl || "");
    setImageFile(null);
    setImagePreview(ev.imageUrl || null);
    setActive(ev.active ?? true);
    setError(null);
    setModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    try {
      const compressed = await compressImageToDataUrl(file);
      setImagePreview(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setError(null);
    setSaving(true);

    const isoDate = eventDate ? new Date(eventDate).toISOString() : new Date().toISOString();
    const payload = {
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      eventDate: isoDate,
      imageUrl: imageFile ? null : imageUrl.trim() || null,
      active,
    };

    const token = getAccessToken();
    if (!token || token === "test-admin-token") {
      const localItem: EventItem = {
        id: editingId ?? Date.now(),
        title: payload.title,
        description: payload.description,
        location: payload.location,
        eventDate: payload.eventDate,
        imageUrl: imagePreview || payload.imageUrl,
        active: payload.active,
      };
      setEvents((prev) =>
        editingId
          ? prev.map((x) => (x.id === editingId ? localItem : x))
          : [localItem, ...prev]
      );
      setSaving(false);
      setModalOpen(false);
      return;
    }

    try {
      const url = editingId ? `/api/events/${editingId}` : "/api/events";
      const method = editingId ? "PUT" : "POST";

      let saved: EventItem;
      if (imageFile) {
        try {
          const formData = new FormData();
          formData.append("data", JSON.stringify(payload));
          formData.append("file", imageFile);
          saved = await apiFetch<EventItem>(url, {
            method,
            body: formData,
          });
        } catch {
          // Fallback if Cloudinary is not configured on VPS: save event via JSON and persist image locally
          saved = await apiFetch<EventItem>(url, {
            method,
            body: JSON.stringify(payload),
          });
          if (imagePreview) {
            saveLocalEventImage(saved.id, imagePreview);
            saved = { ...saved, imageUrl: imagePreview };
          }
        }
      } else {
        saved = await apiFetch<EventItem>(url, {
          method,
          body: JSON.stringify(payload),
        });
      }

      setEvents((prev) =>
        editingId
          ? prev.map((x) => (x.id === editingId ? saved : x))
          : [saved, ...prev]
      );
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tədbir yadda saxlanılmadı");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!isAdmin) return;
    const token = getAccessToken();
    if (token && token !== "test-admin-token") {
      try {
        await apiFetch(`/api/events/${id}`, { method: "DELETE" });
      } catch {
        // ignore if local fallback item
      }
    }
    setEvents((prev) => prev.filter((x) => x.id !== id));
    if (viewingEvent?.id === id) setViewingEvent(null);
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Tədbirlər</h1>
          <p className="text-sm text-[#94A3A0] mt-1">
            Qarşıdan gələn seminar, təlim və görüşlər
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2.5 text-xs transition self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Yeni Tədbir Yarat</span>
          </button>
        )}
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl bg-white/[0.03] border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.035] border border-white/[0.09] p-10 text-center text-sm text-[#94A3A0]">
          Hal-hazırda aktiv tədbir yoxdur.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="group rounded-2xl bg-white/[0.035] border border-white/[0.09] overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 transition"
            >
              <div>
                {/* Cover Image */}
                <div
                  onClick={() => setViewingEvent(ev)}
                  className="relative h-44 w-full bg-gradient-to-br from-emerald-950/60 via-[#0E1614] to-slate-950 overflow-hidden cursor-pointer"
                >
                  {ev.imageUrl ? (
                    <img
                      src={ev.imageUrl}
                      alt={ev.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-[#64736D] gap-2">
                      <ImageIcon className="h-8 w-8 opacity-50" />
                      <span className="text-[11px]">AzEstetik Tədbiri</span>
                    </div>
                  )}
                  <span
                    className={`absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-md border ${
                      ev.active
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {ev.active ? "Aktiv" : "Planlaşdırılır"}
                  </span>
                </div>

                {/* Body */}
                <div className="p-5">
                  <h2
                    onClick={() => setViewingEvent(ev)}
                    className="text-base font-semibold cursor-pointer hover:text-emerald-400 transition line-clamp-1"
                  >
                    {ev.title}
                  </h2>

                  {ev.description && (
                    <p className="text-xs text-[#94A3A0] mt-2 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>
                  )}

                  <div className="mt-4 space-y-1.5 text-xs text-[#94A3A0]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{formatEventDate(ev.eventDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{ev.location || "Məkan qeyd edilməyib"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setViewingEvent(ev)}
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition"
                >
                  Ətraflı bax →
                </button>

                {isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(ev)}
                      title="Redaktə et"
                      className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[#94A3A0] hover:text-white transition"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ev.id)}
                      title="Sil"
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Event Detail Modal (Visible to All Users) */}
      {viewingEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setViewingEvent(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-[#0F1317] border border-white/[0.12] overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {viewingEvent.imageUrl && (
              <div className="relative h-56 sm:h-64 w-full bg-black/40 shrink-0">
                <img
                  src={viewingEvent.imageUrl}
                  alt={viewingEvent.title}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setViewingEvent(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                    {viewingEvent.active ? "Aktiv Tədbir" : "Planlaşdırılır"}
                  </span>
                  <h2 className="text-xl font-bold mt-2">{viewingEvent.title}</h2>
                </div>
                {!viewingEvent.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setViewingEvent(null)}
                    className="p-2 rounded-lg bg-white/[0.06] text-[#94A3A0] hover:text-white transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#94A3A0] bg-white/[0.03] border border-white/[0.08] rounded-xl p-3.5">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-400" />
                  {formatEventDate(viewingEvent.eventDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-400" />
                  {viewingEvent.location || "Məkan qeyd edilməyib"}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#94A3A0] mb-2">
                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Tədbir Detalları</span>
                </div>
                <p className="text-sm text-white/90 leading-relaxed whitespace-pre-line">
                  {viewingEvent.description || "Əlavə məlumat qeyd edilməyib."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Event Modal (Admin Only) */}
      {isAdmin && modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F1317] border border-white/[0.12] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editingId ? "Tədbiri Redaktə Et" : "Yeni Tədbir Yarat"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/[0.06] text-[#94A3A0] hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                  Tədbirin adı *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Məs: AzEstetik Yaz Konfransı"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                    Tarix və saat *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                    Məkan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Bakı, Fairmont / Online"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                  Tədbir detalları
                </label>
                <textarea
                  rows={4}
                  placeholder="Tədbirin proqramı, spikerlər, iştirak şərtləri..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none resize-none"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-xs font-medium text-[#94A3A0] mb-1.5">
                  Tədbir şəkli
                </label>
                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.15] bg-white/[0.02] hover:border-emerald-500/50 p-4 cursor-pointer transition">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Önizləmə"
                      className="h-32 w-full object-cover rounded-lg"
                    />
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-emerald-400" />
                      <span className="text-xs text-[#94A3A0]">
                        Şəkil seçin (PNG, JPG, WEBP)
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#94A3A0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500"
                />
                <span>Tədbiri bütün istifadəçilər üçün aktiv göstər</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl bg-white/[0.05] hover:bg-white/[0.09] px-4 py-2.5 text-xs font-medium transition"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-5 py-2.5 text-xs transition disabled:opacity-50"
                >
                  {saving ? "Yadda saxlanılır..." : editingId ? "Yenilə" : "Tədbir Yarat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
