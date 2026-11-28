import { supabase } from "@/lib/supabase";

export const revalidate = 60; // Perbarui data otomatis setiap 60 detik

export default async function Home() {
  const { data: jadwal } = await supabase
    .from("jadwal_ibadah")
    .select("*")
    .order("id", { ascending: true });

  const { data: warta } = await supabase
    .from("warta_jemaat")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(6);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans scroll-smooth">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-[#061c33]/95 backdrop-blur border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3">
            <img
                src="/images/logo-hkbp.png"
                alt="Logo HKBP"
                className="w-10 h-10 object-contain"/>
            <div>
              <p className="font-bold text-sm sm:text-base leading-tight">
                HKBP Immanuel Kemang
              </p>
              <p className="text-[11px] text-slate-300 leading-tight">
                Resort Agape Pangkalan Kerinci
              </p>
            </div>
          </a>

                  <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
          <a href="#jadwal" className="hover:text-amber-400 transition">
            Jadwal Ibadah
          </a>
          <a href="#warta" className="hover:text-amber-400 transition">
            Warta Jemaat
          </a>
          <a href="/wijk" className="hover:text-amber-400 transition">
            Wijk
          </a>
          <a href="/galeri" className="hover:text-amber-400 transition">
            Galeri
          </a>
          <a href="/doa" className="hover:text-amber-400 transition">
            Permohonan Doa
          </a>
          <a
            href="/admin"
            className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold hover:bg-amber-300 transition"
          >
            Admin
          </a>
        </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#041424] via-[#082442] to-[#0d355e] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 relative z-10">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-5">
            Huria Kristen Batak Protestan
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl">
            Selamat Datang di <br />
            <span className="text-amber-400">HKBP Immanuel Kemang</span>
          </h1>
          <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
            Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten
            Pelalawan. Mari bersekutu, bersaksi, dan melayani bersama dalam
            kasih Kristus.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#jadwal"
              className="px-6 py-3 rounded-lg bg-amber-400 text-[#041424] font-semibold text-sm hover:bg-amber-300 transition shadow-lg shadow-amber-400/20"
            >
              Lihat Jadwal Ibadah
            </a>
            <a
              href="#warta"
              className="px-6 py-3 rounded-lg bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/20 transition"
            >
              Baca Warta Jemaat
            </a>
          </div>
        </div>
      </section>

      {/* Jadwal Ibadah */}
      <section id="jadwal" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Informasi Kebaktian
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
            Jadwal Ibadah
          </h2>
        </div>

        {jadwal && jadwal.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {jadwal.map((item: any) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition"
              >
                {item.bahasa && (
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 mb-3">
                    {item.bahasa}
                  </span>
                )}
                <h3 className="text-lg font-bold text-[#061c33]">
                  {item.nama_ibadah || item.judul || "Ibadah Minggu"}
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  {item.hari ? `${item.hari}, ` : ""}
                  {item.waktu || item.jam || "-"}
                </p>
                {item.keterangan && (
                  <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
                    {item.keterangan}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-500">
            Belum ada jadwal ibadah yang ditampilkan.
          </div>
        )}
      </section>

      {/* Warta Jemaat */}
      <section id="warta" className="bg-slate-100/80 border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Pengumuman & Berita
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
              Warta Jemaat Terbaru
            </h2>
          </div>

          {warta && warta.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {warta.map((item: any) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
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
                    <h3 className="text-lg font-bold text-[#061c33] leading-snug">
                      {item.judul || "Warta Jemaat"}
                    </h3>
                    <p className="text-sm text-slate-600 mt-3 line-clamp-4 leading-relaxed">
                      {item.isi || item.deskripsi || ""}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-500">
              Belum ada warta jemaat yang dipublikasikan.
            </div>
          )}
        </div>
      </section>

      {/* Lokasi & Kontak */}
      <section id="lokasi" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[#061c33] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Kunjungi Kami
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">
              Lokasi Gereja
            </h2>
            <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
              HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci, Distrik
              XXII Riau, Kabupaten Pelalawan, Riau.
            </p>
          </div>
          <a
            href="https://www.google.com/maps/search/?api=1&query=HKBP+Immanuel+Kemang+Pelalawan"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-6 py-3 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition"
          >
            Buka di Google Maps
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#041424] text-white/60 py-8 px-4 text-center text-sm">
        <p className="text-white font-semibold mb-1">
          HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci
        </p>
        <p>&copy; 2026 hkbpimmanuelkemang.web.id</p>
      </footer>
    </div>
  );
}