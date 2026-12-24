import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DonasiContent from "@/components/DonasiContent";
import {
  DEFAULT_PENGATURAN_DONASI,
  KATEGORI_DONASI,
  METODE_DONASI,
  type DonasiPublikItem,
  deteksiTabelDonasiBelumSiap,
  normalisasiStatusDonasi,
  parsePengaturanRow,
} from "@/lib/donasi";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Donasi & Persembahan – HKBP Immanuel Kemang",
  description:
    "Salurkan persembahan ibadah, persepuluhan, ucapan syukur, dan diakonia HKBP Immanuel Kemang secara real-time melalui Transfer Bank atau QRIS.",
};

export default async function DonasiPage() {
  let pengaturan = DEFAULT_PENGATURAN_DONASI;
  let initialDonasi: DonasiPublikItem[] = [];
  let tabelSiap = true;

  try {
    const [resPengaturan, resDonasi] = await Promise.all([
      supabase
        .from("pengaturan_donasi")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("donasi")
        .select(
          "id, nama_donatur, tampilkan_anonim, wijik, kategori, metode, nominal, pesan_doa, status, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

    if (deteksiTabelDonasiBelumSiap(resDonasi.error)) {
      tabelSiap = false;
    } else {
      if (!resPengaturan.error && resPengaturan.data) {
        pengaturan = parsePengaturanRow(
          resPengaturan.data as Record<string, unknown>
        );
      }

      if (!resDonasi.error && Array.isArray(resDonasi.data)) {
        initialDonasi = resDonasi.data.map((row) => ({
          id: Number(row.id),
          nama_donatur: String(row.nama_donatur || "Jemaat"),
          tampilkan_anonim: Boolean(row.tampilkan_anonim),
          wijik: row.wijik ? String(row.wijik) : null,
          kategori: String(row.kategori || KATEGORI_DONASI[0]),
          metode: String(row.metode || METODE_DONASI[0]),
          nominal: Math.max(0, Number(row.nominal) || 0),
          pesan_doa: row.pesan_doa ? String(row.pesan_doa) : null,
          status: normalisasiStatusDonasi(row.status),
          created_at: String(row.created_at || new Date().toISOString()),
        }));
      }
    }
  } catch {
    tabelSiap = false;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col">
        <DonasiContent
          initialPengaturan={pengaturan}
          initialDonasi={initialDonasi}
          initialTabelSiap={tabelSiap}
        />
      </div>

      <Footer />
    </div>
  );
}
