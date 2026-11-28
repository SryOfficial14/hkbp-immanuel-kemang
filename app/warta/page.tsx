import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";

export const revalidate = 60;

interface Warta {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  created_at?: string;
}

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
        {wartaList && wartaList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(wartaList as Warta[]).map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-slate-400 mb-2">
                    {item.tanggal ||
                      (item.created_at
                        ? new Date(item.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )
                        : "")}
                  </p>
                  <h2 className="text-lg font-bold text-[#061c33] leading-snug">
                    {item.judul}
                  </h2>
                  <p className="text-sm text-slate-600 mt-3 line-clamp-4 leading-relaxed whitespace-pre-line">
                    {item.isi}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <a
                    href={`/warta/${item.id}`}
                    className="text-sm font-semibold text-amber-600 hover:text-[#061c33] transition"
                  >
                    Baca Selengkapnya &rarr;
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center text-slate-500">
            Belum ada warta jemaat yang dipublikasikan.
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