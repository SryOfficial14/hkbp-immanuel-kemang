export type JenisReaksi = "like" | "love" | "pray" | "haha" | "wow" | "sad";

export interface DefinisiReaksi {
  id: JenisReaksi;
  emoji: string;
  label: string;
  warnaTeks: string;
  warnaBg: string;
}

export const DAFTAR_REAKSI: DefinisiReaksi[] = [
  {
    id: "like",
    emoji: "👍",
    label: "Suka",
    warnaTeks: "text-blue-600",
    warnaBg: "bg-blue-50 border-blue-200",
  },
  {
    id: "love",
    emoji: "❤️",
    label: "Cinta",
    warnaTeks: "text-rose-600",
    warnaBg: "bg-rose-50 border-rose-200",
  },
  {
    id: "pray",
    emoji: "🙏",
    label: "Amin",
    warnaTeks: "text-amber-700",
    warnaBg: "bg-amber-50 border-amber-200",
  },
  {
    id: "haha",
    emoji: "😊",
    label: "Sukacita",
    warnaTeks: "text-orange-600",
    warnaBg: "bg-orange-50 border-orange-200",
  },
  {
    id: "wow",
    emoji: "👏",
    label: "Hebat",
    warnaTeks: "text-emerald-700",
    warnaBg: "bg-emerald-50 border-emerald-200",
  },
  {
    id: "sad",
    emoji: "😢",
    label: "Haru",
    warnaTeks: "text-sky-700",
    warnaBg: "bg-sky-50 border-sky-200",
  },
];

export const MAP_REAKSI: Record<JenisReaksi, DefinisiReaksi> =
  DAFTAR_REAKSI.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<JenisReaksi, DefinisiReaksi>);

export interface GaleriReaksiRow {
  id: number;
  galeri_id: number;
  visitor_id: string;
  emoji: JenisReaksi;
  created_at?: string;
}

export interface GaleriKomentarRow {
  id: number;
  galeri_id: number;
  nama: string;
  lokasi: string;
  metode_lokasi: "gps" | "ip";
  komentar: string;
  created_at: string;
}

const VISITOR_STORAGE_KEY = "hkbp_galeri_visitor_id";

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;

    const baru =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `v_${crypto.randomUUID()}`
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    window.localStorage.setItem(VISITOR_STORAGE_KEY, baru);
    return baru;
  } catch {
    return `v_tmp_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function deteksiTabelGaleriInteraksiBelumSiap(
  error: { code?: string; message?: string } | null | undefined
): boolean {
  if (!error) return false;
  const code = String(error.code || "");
  const msg = String(error.message || "").toLowerCase();
  return (
    code === "PGRST205" ||
    code === "42P01" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

export function formatWaktuKomentar(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const selisihDetik = Math.floor((Date.now() - date.getTime()) / 1000);
  if (selisihDetik < 60) return "Baru saja";
  if (selisihDetik < 3600) return `${Math.floor(selisihDetik / 60)} mnt lalu`;
  if (selisihDetik < 86400) return `${Math.floor(selisihDetik / 3600)} jam lalu`;
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
