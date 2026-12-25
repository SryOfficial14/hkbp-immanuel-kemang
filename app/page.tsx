import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  HeartHandshake,
  Images,
  MessageSquareHeart,
  Newspaper,
  Users,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroGaleri from "@/components/HeroGaleri";
import NatalMeriahSection from "@/components/NatalMeriahSection";
import StatistikJemaat from "@/components/StatistikJemaat";

export const revalidate = 60;

const AKSES_CEPAT = [
  {
    href: "#jadwal",
    judul: "Jadwal Ibadah",
    deskripsi: "Jam kebaktian Minggu & Wijik",
    icon: CalendarDays,
    warna: "bg-blue-50 text-[#0b2c52] border-blue-200",
  },
  {
    href: "/warta",
    judul: "Warta Jemaat",
    deskripsi: "Pengumuman & PDF minggu ini",
    icon: Newspaper,
    warna: "bg-sky-50 text-sky-900 border-sky-200",
  },
  {
    href: "/buku-digital",
    judul: "Alkitab & Lagu",
    deskripsi: "Alkitab, Buku Ende & Kidung",
    icon: BookOpen,
    warna: "bg-indigo-50 text-indigo-900 border-indigo-200",
  },
  {
    href: "/donasi",
    judul: "Donasi",
    deskripsi: "Persembahan transfer & QRIS",
    icon: HeartHandshake,
    warna: "bg-amber-50 text-amber-900 border-amber-200",
  },
  {
    href: "/doa",
    judul: "Kirim Doa",
    deskripsi: "Pokok doa & ucapan syukur",
    icon: MessageSquareHeart,
    warna: "bg-blue-50 text-[#0b2c52] border-blue-200",
  },
  {
    href: "/pelayanan",
    judul: "Pendaftaran",
    deskripsi: "Daftar Baptis, Sidi & Nikah",
    icon: ClipboardList,
    warna: "bg-sky-50 text-sky-900 border-sky-200",
  },
  {
    href: "/wijik",
    judul: "Pengurus & Wijik",
    deskripsi: "Kontak Pendeta & Sintua",
    icon: Users,
    warna: "bg-indigo-50 text-indigo-900 border-indigo-200",
  },
  {
    href: "/galeri",
    judul: "Galeri Foto",
    deskripsi: "Dokumentasi kegiatan gereja",
    icon: Images,
    warna: "bg-amber-50 text-amber-900 border-amber-200",
  },
];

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
        .limit(6),
    ]);

  const daftarGaleri = (galeri as Galeri[]) || [];

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-800 font-sans scroll-smooth">
      <Navbar />

      {/* Hero Section (Slide Redup Otomatis dari Galeri + Tema Natal Biru HKBP) */}
      <HeroGaleri items={daftarGaleri} tahunBerjalan={tahunBerjalan} />

      {/* Menu Cepat Ramah Semua Kalangan (Anak-anak sampai Lansia) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-2">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#144a85]">
            Akses Cepat &amp; Mudah
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#061c33] mt-1">
            Pilih Layanan yang Anda Butuhkan
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Tekan salah satu kotak di bawah untuk langsung menuju halaman yang
            diinginkan.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
          {AKSES_CEPAT.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group bg-white rounded-2xl p-4 sm:p-5 border border-blue-100 shadow-sm hover:shadow-md hover:border-blue-300 transition flex flex-col gap-3 min-h-[124px]"
              >
                <span
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition group-hover:scale-105 ${item.warna}`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#061c33] group-hover:text-[#144a85] transition">
                    {item.judul}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">
                    {item.deskripsi}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Cerita Pendek Beranimasi Kelahiran Tuhan Yesus & Pohon Natal */}
      <NatalMeriahSection />

      {/* Jadwal Ibadah */}
      <section id="jadwal" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="mb-8 sm:mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#164b8a]">
            Informasi Kebaktian &bull; {tahunBerjalan}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#061c33] mt-1">
            Jadwal Ibadah
          </h2>
          <div className="w-14 h-1 rounded-full bg-amber-400 mt-3" />
        </div>

        {jadwal && jadwal.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {(jadwal as Jadwal[]).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm hover:shadow-md hover:border-blue-300/70 transition flex flex-col justify-between"
              >
                <div>
                  {item.bahasa && (
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-[#0b2c52] border border-blue-100 mb-3">
                      {item.bahasa}
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-[#061c33]">
                    {item.nama_ibadah}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 font-medium">
                    {item.hari}, {item.waktu}
                  </p>
                </div>
                {item.keterangan && (
                  <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                    {item.keterangan}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 border border-blue-100 text-center text-slate-500">
            Belum ada jadwal ibadah yang ditampilkan.
          </div>
        )}
      </section>

      {/* Warta Jemaat */}
      <section
        id="warta"
        className="bg-gradient-to-b from-[#eaf1fa]/80 to-[#f4f7fb] border-y border-blue-100"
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
            <Link
              href="/warta"
              className="text-sm font-semibold text-[#061c33] hover:text-amber-600 transition"
            >
              Lihat Semua Warta &rarr;
            </Link>
          </div>

          {warta && warta.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(warta as Warta[]).map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-2">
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
                    <p className="text-sm sm:text-[15px] text-slate-700 mt-3 line-clamp-4 leading-relaxed whitespace-pre-line">
                      {item.isi}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <Link
                      href={`/warta/${item.id}`}
                      className="text-sm font-semibold text-amber-600 hover:text-[#061c33] transition"
                    >
                      Baca Selengkapnya &rarr;
                    </Link>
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
      {daftarGaleri.length > 0 && (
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
            <Link
              href="/galeri"
              className="text-sm font-semibold text-[#061c33] hover:text-amber-600 transition"
            >
              Lihat Semua Foto &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {daftarGaleri.slice(0, 3).map((item) => (
              <Link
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
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Jumlah & Sebaran Jemaat */}
      <StatistikJemaat />

      {/* Ajakan Donasi & Persembahan Natal */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-4">
        <div className="rounded-3xl bg-gradient-to-r from-[#061c33] via-[#0b2c52] to-[#13427a] border border-amber-400/30 p-7 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Diakonia &amp; Persembahan Kasih &bull; {tahunBerjalan}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Salurkan Donasi &amp; Persembahan secara Real-time
            </h2>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Dukung pelayanan gereja, diakonia sosial, dan perayaan ibadah
              melalui Transfer Bank atau QRIS resmi HKBP Immanuel Kemang.
            </p>
          </div>
          <Link
            href="/donasi"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-amber-400 text-[#061c33] font-extrabold text-sm hover:bg-amber-300 transition shadow-lg shadow-amber-400/20 shrink-0 whitespace-nowrap"
          >
            Buka Menu Donasi &rarr;
          </Link>
        </div>
      </section>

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