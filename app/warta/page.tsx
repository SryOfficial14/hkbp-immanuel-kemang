import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const revalidate = 60;

interface Warta {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  file_pdf_url?: string;
  created_at?: string;
}

export default async function WartaPage() {
  const tahunBerjalan = new Date().getFullYear();

  const { data: warta } = await supabase
    .from("warta_jemaat")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Pengumuman &amp; Berita &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Warta Jemaat
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Informasi pelayanan, pengumuman, serta dokumen PDF Warta Jemaat &amp;
            Tingting HKBP Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        {warta && warta.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(warta as Warta[]).map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-slate-400 mb-2">
                    {item.tanggal ||
                      (item.created_at
                        ? new Date(item.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "")}
                  </p>
                  <h2 className="text-lg font-bold text-[#061c33] leading-snug">
                    {item.judul}
                  </h2>
                  <p className="text-sm text-slate-600 mt-3 line-clamp-4 leading-relaxed whitespace-pre-line">
                    {item.isi}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/warta/${item.id}`}
                    className="text-sm font-semibold text-amber-600 hover:text-[#061c33] transition"
                  >
                    Baca Selengkapnya &rarr;
                  </Link>

                  {item.file_pdf_url && (
                    <a
                      href={item.file_pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition"
                    >
                      📄 PDF Warta
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500">
            Belum ada warta jemaat yang dipublikasikan.
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}