"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  HeartHandshake,
  Home,
  Images,
  Info,
  Menu,
  Newspaper,
  Sparkles,
  Users,
  X,
  MessageSquareHeart,
} from "lucide-react";
import MotifUlos from "@/components/MotifUlos";
import PelacakPengunjung from "@/components/PelacakPengunjung";
import AsistenGereja from "@/components/AsistenGereja";
import FontScaleControl from "@/components/FontScaleControl";
import { isMasaNatal } from "@/components/NatalAtmosphere";

const MENU_UTAMA = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/#jadwal", label: "Jadwal", icon: CalendarDays },
  { href: "/warta", label: "Warta", icon: Newspaper },
  { href: "/donasi", label: "Donasi", icon: HeartHandshake },
];

const BUKU_DIGITAL_ITEMS = [
  {
    href: "/buku-digital?kategori=alkitab",
    judul: "Alkitab",
    deskripsi: "Bahasa Indonesia, Batak Toba & Inggris",
  },
  {
    href: "/buku-digital?kategori=buku-ende",
    judul: "Buku Ende",
    deskripsi: "Nyanyian ibadah bahasa Batak",
  },
  {
    href: "/buku-digital?kategori=buku-nyanyian",
    judul: "Buku Nyanyian",
    deskripsi: "Nyanyian jemaat HKBP",
  },
  {
    href: "/buku-digital?kategori=kidung-jemaat",
    judul: "Kidung Jemaat",
    deskripsi: "Lagu pujian & ibadah",
  },
  {
    href: "/buku-digital?kategori=ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu",
    deskripsi: "Lagu khusus anak sekolah minggu",
  },
  {
    href: "/buku-digital?kategori=koor",
    judul: "Koor",
    deskripsi: "Partitur & audio latihan koor",
  },
];

const MENU_LAINNYA = [
  {
    href: "/pelayanan",
    judul: "Pendaftaran Pelayanan",
    deskripsi: "Daftar Baptis, Sidi & Nikah",
    icon: ClipboardList,
  },
  {
    href: "/doa",
    judul: "Permohonan Doa",
    deskripsi: "Kirim pokok doa & ucapan syukur",
    icon: MessageSquareHeart,
  },
  {
    href: "/wijik",
    judul: "Pengurus & Wijik",
    deskripsi: "Kontak Pendeta, Sintua & Pelayan",
    icon: Users,
  },
  {
    href: "/galeri",
    judul: "Galeri Kegiatan",
    deskripsi: "Foto ibadah & persekutuan",
    icon: Images,
  },
  {
    href: "/kalender",
    judul: "Kalender & Renungan",
    deskripsi: "Almanak HKBP & ayat harian",
    icon: BookOpen,
  },
  {
    href: "/profil",
    judul: "Profil Gereja",
    deskripsi: "Tentang, visi & misi gereja",
    icon: Info,
  },
];

export default function Navbar() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [dropdownBuku, setDropdownBuku] = useState(false);
  const [dropdownLain, setDropdownLain] = useState(false);
  const [mobileBuku, setMobileBuku] = useState(false);

  const bukuRef = useRef<HTMLDivElement | null>(null);
  const lainRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const tampilkanUlos = pathname !== "/";
  const masaNatal = isMasaNatal();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMenuTerbuka(false);
      setDropdownBuku(false);
      setDropdownLain(false);
      setMobileBuku(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    function handleKlikLuar(event: MouseEvent) {
      const target = event.target as Node;
      if (bukuRef.current && !bukuRef.current.contains(target)) {
        setDropdownBuku(false);
      }
      if (lainRef.current && !lainRef.current.contains(target)) {
        setDropdownLain(false);
      }
    }
    document.addEventListener("mousedown", handleKlikLuar);
    return () => document.removeEventListener("mousedown", handleKlikLuar);
  }, []);

  const menuLainAktif = MENU_LAINNYA.some(
    (item) => pathname === item.href || pathname?.startsWith(`${item.href}/`)
  );

  return (
    <>
      <header className="sticky top-0 z-50">
        {/* Strip Atas: Ucapan Natal & Tahun Baru benar-benar di TENGAH + Pengatur Ukuran Huruf di kanan */}
        <div className="bg-gradient-to-r from-[#041424] via-[#103c73] to-[#041424] border-b border-amber-400/30 px-3 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto relative flex flex-col sm:flex-row items-center justify-center gap-1.5">
            <p className="inline-flex items-center justify-center gap-1.5 text-center text-xs sm:text-[13px] font-bold text-amber-200 tracking-wide">
              {masaNatal && (
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 natal-twinkle" />
              )}
              <span>
                {masaNatal
                  ? "Selamat Hari Natal & Tahun Baru • Damai Kristus Menyertai Kita"
                  : "Horas! Selamat datang di Portal HKBP Immanuel Kemang"}
              </span>
              {masaNatal && (
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 natal-twinkle-slow hidden sm:inline" />
              )}
            </p>
            <div className="sm:absolute sm:right-0 shrink-0">
              <FontScaleControl />
            </div>
          </div>
        </div>

        {/* Navigasi Utama (Rapi, Sederhana & Mudah Dibaca) */}
        <nav className="bg-gradient-to-r from-[#041424] via-[#061c33] to-[#09274a] text-white border-b border-blue-200/20 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            {/* Logo & Identitas */}
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <img
                src="/images/logo-hkbp.png"
                alt="Logo HKBP"
                className="w-10 h-10 object-contain drop-shadow-[0_0_8px_rgba(96,165,250,0.35)]"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="leading-tight">
                <p className="text-sm sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                  HKBP Immanuel Kemang
                </p>
                <p className="text-[11px] text-blue-100/85 whitespace-nowrap">
                  Resort Agape Pangkalan Kerinci
                </p>
              </div>
            </Link>

            {/* Navigasi Desktop (Disederhanakan: 6 Menu + Admin) */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3">
              {MENU_UTAMA.map((item) => {
                const aktif =
                  item.href === "/"
                    ? pathname === "/"
                    : item.href !== "/#jadwal" &&
                      (pathname === item.href ||
                        pathname?.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                      aktif
                        ? "bg-amber-400/15 text-amber-300 border border-amber-400/40"
                        : "text-white hover:bg-white/10 hover:text-amber-300 border border-transparent"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Dropdown Alkitab & Lagu */}
              <div
                ref={bukuRef}
                className="relative"
                onMouseEnter={() => {
                  setDropdownBuku(true);
                  setDropdownLain(false);
                }}
                onMouseLeave={() => setDropdownBuku(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setDropdownBuku((prev) => !prev);
                    setDropdownLain(false);
                  }}
                  aria-expanded={dropdownBuku}
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                    pathname?.startsWith("/buku-digital") || dropdownBuku
                      ? "bg-amber-400/15 text-amber-300 border border-amber-400/40"
                      : "text-white hover:bg-white/10 hover:text-amber-300 border border-transparent"
                  }`}
                >
                  <span>Alkitab &amp; Lagu</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      dropdownBuku ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {dropdownBuku && (
                  <div className="absolute right-0 top-full pt-1.5 w-[440px] z-50">
                    <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-blue-100 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#144a85] px-2 pb-2">
                        Pilih Buku Bacaan &amp; Nyanyian
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {BUKU_DIGITAL_ITEMS.map((buku) => (
                          <Link
                            key={buku.href}
                            href={buku.href}
                            onClick={() => setDropdownBuku(false)}
                            className="rounded-xl p-3 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition block"
                          >
                            <p className="text-sm font-bold text-[#061c33]">
                              {buku.judul}
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                              {buku.deskripsi}
                            </p>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 px-2">
                        <Link
                          href="/buku-digital"
                          onClick={() => setDropdownBuku(false)}
                          className="text-xs font-bold text-[#0b2c52] hover:text-amber-700"
                        >
                          Buka Semua Alkitab &amp; Lagu &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown Menu Lain */}
              <div
                ref={lainRef}
                className="relative"
                onMouseEnter={() => {
                  setDropdownLain(true);
                  setDropdownBuku(false);
                }}
                onMouseLeave={() => setDropdownLain(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setDropdownLain((prev) => !prev);
                    setDropdownBuku(false);
                  }}
                  aria-expanded={dropdownLain}
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                    menuLainAktif || dropdownLain
                      ? "bg-amber-400/15 text-amber-300 border border-amber-400/40"
                      : "text-white hover:bg-white/10 hover:text-amber-300 border border-transparent"
                  }`}
                >
                  <span>Lainnya</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      dropdownLain ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {dropdownLain && (
                  <div className="absolute right-0 top-full pt-1.5 w-[340px] z-50">
                    <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-blue-100 p-3 space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#144a85] px-3 pt-1 pb-1.5">
                        Layanan &amp; Informasi Lain
                      </p>
                      {MENU_LAINNYA.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setDropdownLain(false)}
                            className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-blue-50 transition"
                          >
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0b2c52] flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" />
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#061c33]">
                                {item.judul}
                              </p>
                              <p className="text-xs text-slate-600">
                                {item.deskripsi}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="w-px h-6 bg-white/15 mx-1" aria-hidden="true" />

              <Link
                href="/admin"
                className="px-4 py-2 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-sm whitespace-nowrap"
              >
                Admin
              </Link>
            </div>

            {/* Tombol Menu Mobile (Ada label teks "Menu" agar jelas bagi semua usia) */}
            <button
              type="button"
              onClick={() => setMenuTerbuka((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-blue-200/25 text-white font-bold text-sm hover:bg-white/20 transition shrink-0"
              aria-label="Buka atau tutup menu navigasi"
              aria-expanded={menuTerbuka}
            >
              {menuTerbuka ? (
                <>
                  <X className="w-5 h-5" />
                  <span>Tutup</span>
                </>
              ) : (
                <>
                  <Menu className="w-5 h-5" />
                  <span>Menu</span>
                </>
              )}
            </button>
          </div>

          {/* Drawer Navigasi Mobile (Tombol besar & mudah dibaca) */}
          {menuTerbuka && (
            <div className="lg:hidden bg-[#041424] border-t border-white/15 px-4 py-4 space-y-2.5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                {MENU_UTAMA.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuTerbuka(false)}
                      className="flex items-center gap-2.5 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white font-bold text-sm hover:bg-white/20 transition"
                    >
                      <Icon className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Submenu Alkitab & Lagu */}
              <div className="rounded-xl bg-white/5 border border-white/15 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileBuku((prev) => !prev)}
                  className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between text-sm font-bold text-amber-300"
                >
                  <span className="inline-flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>Alkitab &amp; Lagu</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileBuku ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {mobileBuku && (
                  <div className="px-3 pb-3 pt-1.5 border-t border-white/10 grid grid-cols-1 gap-1.5">
                    {BUKU_DIGITAL_ITEMS.map((buku) => (
                      <Link
                        key={buku.href}
                        href={buku.href}
                        onClick={() => setMenuTerbuka(false)}
                        className="block rounded-xl px-3 py-2.5 bg-white/5 hover:bg-white/15 transition"
                      >
                        <p className="text-sm font-bold text-white">
                          {buku.judul}
                        </p>
                        <p className="text-xs text-blue-100/80">
                          {buku.deskripsi}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Layanan Lainnya */}
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-200 px-1">
                  Layanan &amp; Informasi Lain
                </p>
                {MENU_LAINNYA.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuTerbuka(false)}
                      className="flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 transition"
                    >
                      <Icon className="w-4 h-4 text-amber-300 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-white">
                          {item.judul}
                        </p>
                        <p className="text-xs text-blue-100/80">
                          {item.deskripsi}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <Link
                href="/admin"
                onClick={() => setMenuTerbuka(false)}
                className="flex items-center justify-center min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-sm font-extrabold hover:bg-amber-300 transition mt-2"
              >
                Masuk Portal Admin
              </Link>
            </div>
          )}
        </nav>

        {tampilkanUlos && <MotifUlos />}
        <PelacakPengunjung />
      </header>

      <AsistenGereja />
    </>
  );
}
