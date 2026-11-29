import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import WijikList, { WijikItem } from "@/components/WijikList";

export const revalidate = 60;

export default async function WijikPage() {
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
            Wilayah Pelayanan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Daftar Wijik &amp; Pelayan
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Informasi pembagian wilayah pelayanan (Wijik) beserta Sintua
            koordinator HKBP Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <WijikList items={(wijikList as WijikItem[]) || []} />
      </main>

      <footer className="bg-[#041424] text-white/60 py-8 px-4 text-center text-sm">
        <p className="text-white font-semibold mb-1">
          HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci
        </p>
        <p>&copy; 2026 hkbpimmanuelkemang.web.id</p>
      </footer>
    </div>
  );
}