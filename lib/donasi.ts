import { supabase } from "@/lib/supabase";

export const KATEGORI_DONASI = [
  "Persembahan Ibadah",
  "Persepuluhan",
  "Ucapan Syukur",
  "Diakonia Sosial",
  "Pembangunan Gereja",
  "Lainnya",
] as const;

export const METODE_DONASI = [
  "Transfer Bank",
  "QRIS",
  "Tunai / Langsung",
] as const;

export const NOMINAL_CEPAT = [20000, 50000, 100000, 250000, 500000, 1000000];

export const BATAS_FILE_DONASI_KB = 500;
export const BATAS_FILE_DONASI_BYTE = BATAS_FILE_DONASI_KB * 1024;
export const NOMOR_WA_BENDAHARA_DEFAULT = "6281373673023";

export type StatusDonasi = "Menunggu Verifikasi" | "Diterima" | "Ditolak";

export interface DonasiPublikItem {
  id: number;
  nama_donatur: string;
  tampilkan_anonim: boolean;
  wijik?: string | null;
  kategori: string;
  metode: string;
  nominal: number;
  pesan_doa?: string | null;
  status: StatusDonasi;
  created_at: string;
}

export interface DonasiAdminItem extends DonasiPublikItem {
  no_wa?: string | null;
  bukti_url?: string | null;
  catatan_admin?: string | null;
}

export interface PengaturanDonasi {
  id: number;
  judul_program: string;
  deskripsi: string;
  target_dana: number;
  nama_bank: string;
  nomor_rekening: string;
  atas_nama: string;
  qris_url: string;
  kontak_bendahara: string;
  catatan_transfer: string;
  aktif: boolean;
  updated_at?: string;
}

export const DEFAULT_PENGATURAN_DONASI: PengaturanDonasi = {
  id: 1,
  judul_program: "Persembahan & Donasi Pelayanan HKBP Immanuel Kemang",
  deskripsi:
    "Salurkan persembahan ibadah, persepuluhan, ucapan syukur, maupun diakonia kasih untuk mendukung pelayanan gereja dan jemaat. Setiap donasi yang dikirim akan langsung tercatat secara real-time.",
  target_dana: 0,
  nama_bank: "",
  nomor_rekening: "",
  atas_nama: "HKBP Immanuel Kemang",
  qris_url: "",
  kontak_bendahara: NOMOR_WA_BENDAHARA_DEFAULT,
  catatan_transfer:
    "Cantumkan kategori persembahan/donasi saat transfer lalu kirim konfirmasi di formulir ini agar tercatat secara real-time.",
  aktif: true,
};

export function normalisasiStatusDonasi(raw: unknown): StatusDonasi {
  const s = String(raw || "").toLowerCase();
  if (s.includes("terima")) return "Diterima";
  if (s.includes("tolak")) return "Ditolak";
  return "Menunggu Verifikasi";
}

export function getBadgeStatusDonasi(status: StatusDonasi): string {
  if (status === "Diterima") {
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  }
  if (status === "Ditolak") {
    return "bg-rose-100 text-rose-800 border-rose-200";
  }
  return "bg-amber-100 text-amber-900 border-amber-200";
}

export function formatRupiah(nominal: number): string {
  const nilai = Number.isFinite(nominal) ? Math.max(0, Math.round(nominal)) : 0;
  return "Rp " + nilai.toLocaleString("id-ID");
}

export function formatWaktuDonasi(iso?: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function deteksiTabelDonasiBelumSiap(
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

export function bersihkanNomorWa(nomor?: string | null): string {
  const digits = String(nomor || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
}

export function namaTampilDonatur(item: Pick<DonasiPublikItem, "nama_donatur" | "tampilkan_anonim">): string {
  if (item.tampilkan_anonim) return "Hamba Tuhan";
  return item.nama_donatur?.trim() || "Jemaat";
}

export async function uploadFileDonasi(
  folder: "bukti" | "qris",
  file: File
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const filePath = `${folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("donasi-media")
    .upload(filePath, file, {
      contentType: file.type || undefined,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah file: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from("donasi-media").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function hapusFileDonasiDiStorage(url?: string | null) {
  if (!url) return;
  const marker = "/donasi-media/";
  const idx = url.indexOf(marker);
  if (idx === -1) return;
  const path = decodeURIComponent(url.slice(idx + marker.length));
  if (!path) return;
  await supabase.storage.from("donasi-media").remove([path]);
}

export function parsePengaturanRow(
  row: Record<string, unknown> | null | undefined
): PengaturanDonasi {
  if (!row) return DEFAULT_PENGATURAN_DONASI;
  return {
    id: Number(row.id ?? 1),
    judul_program: String(
      row.judul_program || DEFAULT_PENGATURAN_DONASI.judul_program
    ),
    deskripsi: String(row.deskripsi ?? DEFAULT_PENGATURAN_DONASI.deskripsi),
    target_dana: Math.max(0, Number(row.target_dana) || 0),
    nama_bank: String(row.nama_bank || ""),
    nomor_rekening: String(row.nomor_rekening || ""),
    atas_nama: String(row.atas_nama || "HKBP Immanuel Kemang"),
    qris_url: String(row.qris_url || ""),
    kontak_bendahara: String(
      row.kontak_bendahara || NOMOR_WA_BENDAHARA_DEFAULT
    ),
    catatan_transfer: String(
      row.catatan_transfer ?? DEFAULT_PENGATURAN_DONASI.catatan_transfer
    ),
    aktif: row.aktif !== false,
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}
