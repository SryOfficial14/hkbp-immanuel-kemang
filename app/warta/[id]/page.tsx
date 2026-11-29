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

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <a
          href="/warta"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#061c33] hover:text-amber-600 transition mb-6"
        >
          &larr; Kembali ke Daftar Warta
        </a>

        {item ? (
          <article className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Warta Jemaat
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#061c33] mt-2 leading-snug">
              {item.judul}
            </h1>
            <p className="text-xs text-slate-400 mt-2 pb-6 border-b border-slate-100">
              Dipublikasikan:{" "}
              {item.tanggal ||
                (item.created_at
                  ? new Date(item.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "-")}
            </p>

            <div className="mt-6 text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {item.isi}
            </div>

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