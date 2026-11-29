import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StatistikJemaat from "@/components/StatistikJemaat";

export const revalidate = 60;

interface Jadwal {
  id: number;
  nama_ibadah: string;
  hari: string;
  waktu: string;
  bahasa?: string;
  keterangan?: string;
}

interface Warta {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  created_at?: string;
}

interface Galeri {
  id: number;
  judul: string;
  tanggal?: string;
  url_foto: string;
}

export default async function Home() {
  const tahunBerjalan = new Date().getFullYear();

  const [{ data: jadwal }, { data: warta }, { data: galeri }] =
    await Promise.all([
      supabase.from("jadwal_ibadah").select("*").order("id", { ascending: true }),
      supabase
        .from("warta_jemaat")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("galeri")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(3),
    ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans scroll-smooth">
      <Navbar />

      {/* Hero Section */}
      <section
        className="relative bg-[#041424] text-white overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(4,20,36,0.92), rgba(8,36,66,0.75)), url('/images/gereja.jpg')",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 relative z-10">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-5">
            Huria Kristen Batak Protestan &bull; {tahunBerjalan}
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
            Informasi Kebaktian &bull; {tahunBerjalan}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
            Jadwal Ibadah
          </h2>
        </div>

        {jadwal && jadwal.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(jadwal as Jadwal[]).map((item) => (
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
                  {item.nama_ibadah}
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  {item.hari}, {item.waktu}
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
      <section
        id="warta"
        className="bg-slate-100/80 border-y border-slate-200/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Pengumuman &amp; Berita &bull; {tahunBerjalan}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
                Warta Jemaat Terbaru
              </h2>
            </div>
            <a
              href="/warta"
              className="text-sm font-semibold text-[#061c33] hover:text-amber-600 transition"
            >
              Lihat Semua Warta &rarr;
            </a>
          </div>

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
                    <h3 className="text-lg font-bold text-[#061c33] leading-snug">
                      {item.judul}
                    </h3>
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
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-500">
              Belum ada warta jemaat yang dipublikasikan.
            </div>
          )}
        </div>
      </section>

      {/* Galeri Terbaru */}
      {galeri && galeri.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Dokumentasi &bull; {tahunBerjalan}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
                Galeri Kegiatan Terbaru
              </h2>
            </div>
            <a
              href="/galeri"
              className="text-sm font-semibold text-[#061c33] hover:text-amber-600 transition"
            >
              Lihat Semua Foto &rarr;
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(galeri as Galeri[]).map((item) => (
              <a
                key={item.id}
                href="/galeri"
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition group"
              >
                <div className="aspect-video bg-slate-200 overflow-hidden">
                  <img
                    src={item.url_foto}
                    alt={item.judul}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-4">
                  {item.tanggal && (
                    <p className="text-xs text-slate-400">{item.tanggal}</p>
                  )}
                  <h3 className="font-bold text-[#061c33] mt-1 group-hover:text-amber-600 transition">
                    {item.judul}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Jumlah & Sebaran Jemaat */}
      <StatistikJemaat />

      {/* Lokasi & Peta Gereja */}
      <section id="lokasi" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[#061c33] text-white rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="p-8 sm:p-12 flex flex-col justify-center">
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
            <div className="mt-6">
              <a
                href="https://www.google.com/maps/search/?api=1&query=HKBP+Immanuel+Kemang+Pelalawan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition"
              >
                Buka di Google Maps
              </a>
            </div>
          </div>

          <div className="min-h-[280px] lg:min-h-full bg-slate-900">
            <iframe
              title="Peta Lokasi HKBP Immanuel Kemang"
              src="https://www.google.com/maps?q=HKBP+Immanuel+Kemang+Pelalawan&output=embed"
              className="w-full h-full min-h-[280px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}