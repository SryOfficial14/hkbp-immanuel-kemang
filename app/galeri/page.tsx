import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GaleriGrid, { GaleriItem } from "@/components/GaleriGrid";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function GaleriPage() {
  const tahunBerjalan = new Date().getFullYear();

  const { data: galeri } = await supabase
    .from("galeri")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Dokumentasi &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Galeri Kegiatan
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Kumpulan momen persekutuan, ibadah, dan kegiatan pelayanan HKBP
            Immanuel Kemang. Klik foto untuk memperbesar.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <GaleriGrid items={(galeri as GaleriItem[]) || []} />
      </main>

      <Footer />
    </div>
  );
}