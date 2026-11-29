import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WartaList, { WartaItem } from "@/components/WartaList";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Warta Jemaat – HKBP Immanuel Kemang",
  description:
    "Arsip lengkap warta jemaat, pengumuman, dan berita pelayanan HKBP Immanuel Kemang.",
};

export default async function DaftarWartaPage() {
  const { data: wartaList } = await supabase
    .from("warta_jemaat")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Arsip Pengumuman
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Warta Jemaat
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Kumpulan seluruh warta, pengumuman, dan berita pelayanan HKBP
            Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <WartaList items={(wartaList as WartaItem[]) || []} />
      </main>

      <Footer />
    </div>
  );
}