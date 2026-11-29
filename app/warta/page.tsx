// app/warta/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Warta Jemaat & Tingting – HKBP Immanuel Kemang",
  description:
    "Arsip Warta Jemaat dan Tingting mingguan HKBP Immanuel Kemang, Resort Agape Pangkalan Kerinci.",
};

interface Warta {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  file_pdf_url?: string | null;
  created_at?: string;
}

export default async function WartaPage() {
  const tahunBerjalan = new Date().getFullYear();

  const { data } = await supabase
    .from("warta_jemaat")
    .select("*")
    .order("created_at", { ascending: false });

  const wartaList = (data as Warta[]) || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Informasi Huria &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl font-extrabold text-[#061c33] mt-1">
            Warta Jemaat &amp; Tingting
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Baca atau unduh dokumen Warta Jemaat mingguan HKBP Immanuel Kemang.
          </p>
        </div>

        {wartaList.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500 text-sm">
            Belum ada Warta Jemaat yang dipublikasikan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wartaList.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-slate-400">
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
                          : "-")}
                    </span>
                    {item.file_pdf_url && (
                      <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[11px] font-bold">
                        Dokumen PDF
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-[#061c33] leading-snug">
                    <Link
                      href={`/warta/${item.id}`}
                      className="hover:text-amber-600 transition"
                    >
                      {item.judul}
                    </Link>
                  </h2>

                  <p className="text-sm text-slate-600 mt-2 line-clamp-3">
                    {item.isi}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/warta/${item.id}`}
                    className="px-4 py-2 rounded-lg bg-[#061c33] text-white text-xs font-semibold hover:bg-[#0d355e] transition"
                  >
                    Baca Selengkapnya
                  </Link>
                  {item.file_pdf_url && (
                    <a
                      href={item.file_pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition"
                    >
                      Unduh PDF
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}