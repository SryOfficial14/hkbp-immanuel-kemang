// app/warta/[id]/page.tsx
import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ShareWarta from "@/components/ShareWarta";

export const revalidate = 60;

interface Warta {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  file_pdf_url?: string | null;
  created_at?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  const { data: warta } = await supabase
    .from("warta_jemaat")
    .select("judul, isi")
    .eq("id", id)
    .single();

  if (!warta) {
    return {
      title: "Warta Tidak Ditemukan – HKBP Immanuel Kemang",
    };
  }

  const ringkasan =
    warta.isi.length > 150 ? `${warta.isi.slice(0, 150).trim()}...` : warta.isi;

  return {
    title: `${warta.judul} – HKBP Immanuel Kemang`,
    description: ringkasan,
    openGraph: {
      title: warta.judul,
      description: ringkasan,
      url: `https://hkbpimmanuelkemang.web.id/warta/${id}`,
      siteName: "HKBP Immanuel Kemang",
      images: [
        {
          url: "/images/gereja.jpg",
          width: 1200,
          height: 630,
          alt: warta.judul,
        },
      ],
      locale: "id_ID",
      type: "article",
    },
  };
}

export default async function DetailWartaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const tahunBerjalan = new Date().getFullYear();
  const { id } = await params;

  const { data: warta } = await supabase
    .from("warta_jemaat")
    .select("*")
    .eq("id", id)
    .single();

  const item = warta as Warta | null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <a
          href="/warta"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#061c33] hover:text-amber-600 transition mb-6"
        >
          &larr; Kembali ke Daftar Warta
        </a>

        {item ? (
          <article className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Warta Jemaat &amp; Tingting &bull; {tahunBerjalan}
              </p>
              {item.file_pdf_url && (
                <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[11px] font-bold">
                  Dokumen PDF
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#061c33] mt-2 leading-snug">
              {item.judul}
            </h1>
            <p className="text-xs text-slate-400 mt-2 pb-6 border-b border-slate-100">
              Tanggal:{" "}
              {item.tanggal ||
                (item.created_at
                  ? new Date(item.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "-")}
            </p>

            {item.isi && (
              <div className="mt-6 text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {item.isi}
              </div>
            )}

            {item.file_pdf_url && (
              <div className="mt-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-sm font-bold text-[#061c33]">
                      Dokumen Lengkap Warta Jemaat (PDF)
                    </p>
                    <p className="text-xs text-slate-500">
                      Berisi Acara Minggu, Parhobas, Ulang Tahun, Pelean, dan
                      Tingting lengkap.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={item.file_pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-[#061c33] text-white text-xs sm:text-sm font-semibold hover:bg-[#0d355e] transition"
                    >
                      Buka Layar Penuh
                    </a>
                    <a
                      href={item.file_pdf_url}
                      download
                      className="px-4 py-2 rounded-lg bg-amber-400 text-[#061c33] text-xs sm:text-sm font-bold hover:bg-amber-300 transition"
                    >
                      Download PDF
                    </a>
                  </div>
                </div>

                <div className="w-full h-[75vh] min-h-[520px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <iframe
                    src={`https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
                      item.file_pdf_url
                    )}`}
                    title={item.judul}
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            )}

            <ShareWarta judul={item.judul} id={item.id} />
          </article>
        ) : (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500">
            Warta jemaat tidak ditemukan atau sudah dihapus.
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}