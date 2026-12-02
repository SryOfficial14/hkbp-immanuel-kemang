import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const revalidate = 60;

interface GaleriItem {
  id: number;
  judul: string;
  tanggal?: string;
  deskripsi?: string;
  url_foto: string;
  created_at?: string;
}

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
            Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        {galeri && galeri.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(galeri as GaleriItem[]).map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="aspect-video bg-slate-200 overflow-hidden">
                  <img
                    src={item.url_foto}
                    alt={item.judul}
                    className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  {item.tanggal && (
                    <p className="text-xs font-medium text-slate-400">
                      {item.tanggal}
                    </p>
                  )}
                  <h2 className="text-lg font-bold text-[#061c33] mt-1 leading-snug">
                    {item.judul}
                  </h2>
                  {item.deskripsi && (
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed whitespace-pre-line">
                      {item.deskripsi}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500">
            Belum ada foto kegiatan yang diunggah.
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}