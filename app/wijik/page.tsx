import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";

export const revalidate = 60;

interface Wijik {
  id: number;
  nama_wijik: string;
  wilayah: string;
  sintua: string;
  kontak?: string;
}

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
            Struktur Pelayanan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Daftar Wijik &amp; Parhalado
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Pembagian wilayah pelayanan (Wijik) beserta Sintua penanggung jawab
            di HKBP Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        {wijikList && wijikList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(wijikList as Wijik[]).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition"
              >
                <span className="inline-block px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-bold mb-3">
                  {item.nama_wijik}
                </span>
                <h2 className="text-lg font-bold text-[#061c33]">
                  {item.wilayah}
                </h2>
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">
                      Sintua / Koordinator:
                    </span>{" "}
                    {item.sintua}
                  </p>
                  {item.kontak && (
                    <p>
                      <span className="font-semibold text-slate-800">
                        Kontak:
                      </span>{" "}
                      {item.kontak}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center text-slate-500">
            Data Wijik belum tersedia di database.
          </div>
        )}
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