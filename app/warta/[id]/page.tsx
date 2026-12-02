import Link from "next/link";
import { notFound } from "next/navigation";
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

export default async function DetailWartaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data } = await supabase
    .from("warta_jemaat")
    .select("*")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const warta = data as Warta;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 space-y-6">
        <Link
          href="/warta"
          className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-[#061c33] transition"
        >
          &larr; Kembali ke Daftar Warta
        </Link>

        <article className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-5">
            <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
              {warta.tanggal ||
                (warta.created_at
                  ? new Date(warta.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Warta Jemaat")}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#061c33] leading-tight">
              {warta.judul}
            </h1>
          </div>

          <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {warta.isi}
          </div>

          {warta.file_pdf_url && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-bold text-[#061c33]">
                  Dokumen PDF Warta Jemaat &amp; Tingting
                </p>
                <a
                  href={warta.file_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-sm"
                >
                  📄 Buka / Unduh PDF
                </a>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-[560px]">
                <iframe
                  src={warta.file_pdf_url}
                  title={`PDF ${warta.judul}`}
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}