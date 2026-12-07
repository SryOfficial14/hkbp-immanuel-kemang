// app/wijik/page.tsx
import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WijikList, { WijikItem } from "@/components/WijikList";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Pengurus & Pelayan Gereja – HKBP Immanuel Kemang",
  description:
    "Daftar Pendeta, Fungsionaris, Pengurus Huria, Dewan, Seksi, serta Sintua wilayah pelayanan (Wijik) HKBP Immanuel Kemang.",
};

export default async function WijikPage() {
  const tahunBerjalan = new Date().getFullYear();

  const { data: wijikList } = await supabase
    .from("wijik")
    .select("*")
    .order("id", { ascending: true });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Struktur Pelayanan &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Pengurus &amp; Pelayan Gereja
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            Daftar Pendeta, Fungsionaris, Pengurus Huria, Dewan, serta Sintua
            wilayah pelayanan (Wijik) beserta foto dan kontak WhatsApp HKBP
            Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <WijikList items={(wijikList as WijikItem[]) || []} />
      </main>

      <Footer />
    </div>
  );
}