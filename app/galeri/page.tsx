import { supabase } from "@/lib/supabase";

export const revalidate = 60;

export default async function GaleriPage() {
  const { data: galeri } = await supabase
    .from("galeri")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="sticky top-0 z-50 bg-[#061c33]/95 backdrop-blur border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="/" className="font-bold text-sm sm:text-base">
            HKBP Immanuel Kemang
          </a>
          <a
            href="/"
            className="text-xs sm:text-sm text-amber-400 hover:text-amber-300 font-medium"
          >
            &larr; Kembali ke Beranda
          </a>
        </div>
      </header>

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Dokumentasi Gereja
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Galeri Kegiatan
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Momen kebersamaan ibadah, perayaan hari besar, dan pelayanan jemaat
            HKBP Immanuel Kemang.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {galeri && galeri.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galeri.map((item: any) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition"
              >
                <div className="aspect-video bg-slate-200 overflow-hidden">
                  <img
                    src={item.url_foto}
                    alt={item.judul}
                    className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400">{item.tanggal || ""}</p>
                  <h2 className="font-bold text-[#061c33] mt-1">
                    {item.judul}
                  </h2>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center text-slate-500">
            Belum ada foto kegiatan yang diunggah.
          </div>
        )}
      </main>
    </div>
  );
}