"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import MotifUlos from "@/components/MotifUlos";
import PelacakPengunjung from "@/components/PelacakPengunjung";
import AsistenGereja from "@/components/AsistenGereja";
import { isMasaNatal } from "@/components/NatalAtmosphere";

const MENU_LINKS = [
  { href: "/profil", label: "Profil" },
  { href: "/#jadwal", label: "Jadwal" },
  { href: "/warta", label: "Warta" },
  { href: "/wijik", label: "Pengurus" },
  { href: "/galeri", label: "Galeri" },
  { href: "/doa", label: "Doa" },
  { href: "/donasi", label: "Donasi" },
  { href: "/kalender", label: "Kalender" },
];

const BUKU_DIGITAL_ITEMS = [
  {
    href: "/buku-digital?kategori=alkitab",
    judul: "Alkitab",
    deskripsi: "Baca TB, Batak Toba & NKJV",
  },
  {
    href: "/buku-digital?kategori=buku-ende",
    judul: "Buku Ende",
    deskripsi: "Nyanyian rohani Batak",
  },
  {
    href: "/buku-digital?kategori=buku-nyanyian",
    judul: "Buku Nyanyian",
    deskripsi: "Kidung jemaat HKBP",
  },
  {
    href: "/buku-digital?kategori=kidung-jemaat",
    judul: "Kidung Jemaat",
    deskripsi: "Lagu pujian & ibadah",
  },
  {
    href: "/buku-digital?kategori=ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu",
    deskripsi: "Nyanyian anak sekolah minggu",
  },
  {
    href: "/buku-digital?kategori=koor",
    judul: "Koor",
    deskripsi: "Lagu & partitur paduan suara",
  },
];

export default function Navbar() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [dropdownBukuTerbuka, setDropdownBukuTerbuka] = useState(false);
  const [mobileBukuTerbuka, setMobileBukuTerbuka] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const tampilkanUlos = pathname !== "/";
  const masaNatal = isMasaNatal();

  useEffect(() => {
    setMenuTerbuka(false);
    setDropdownBukuTerbuka(false);
    setMobileBukuTerbuka(false);
  }, [pathname]);

  useEffect(() => {
    function handleKlikLuar(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownBukuTerbuka(false);
      }
    }
    document.addEventListener("mousedown", handleKlikLuar);
    return () => document.removeEventListener("mousedown", handleKlikLuar);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50">
        {masaNatal && (
          <div className="bg-gradient-to-r from-[#041424] via-[#0e3564] to-[#041424] border-b border-amber-400/25 text-center px-3 py-1">
            <p className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wide text-amber-200">
              <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
              <span>
                Selamat Hari Natal &amp; Tahun Baru &bull; Damai Kristus
                Menyertai Kita Semua
              </span>
              <Sparkles className="w-3 h-3 text-amber-300 shrink-0 hidden sm:inline" />
            </p>
          </div>
        )}
        <nav className="bg-gradient-to-r from-[#041424] via-[#061c33] to-[#082446] text-white border-b border-blue-300/15 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 xl:gap-4">
            {/* Logo & Identitas */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <img
                src="/images/logo-hkbp.png"
                alt="Logo HKBP"
                className="w-9 h-9 object-contain drop-shadow-[0_0_8px_rgba(96,165,250,0.35)]"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="leading-tight">
                <p className="text-sm sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                  HKBP Immanuel Kemang
                </p>
                <p className="text-[10px] sm:text-[11px] text-blue-200/80 whitespace-nowrap">
                  Resort Agape Pangkalan Kerinci
                </p>
              </div>
            </Link>

            {/* Navigasi Desktop */}
            <div className="hidden lg:flex items-center gap-2.5 xl:gap-4">
              {MENU_LINKS.map((item) => {
                const aktif =
                  item.href !== "/#jadwal" &&
                  (pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-[13px] xl:text-sm font-medium whitespace-nowrap px-1 py-1 transition border-b-2 ${
                      aktif
                        ? "text-amber-300 border-amber-400"
                        : "text-slate-200 border-transparent hover:text-amber-300"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Dropdown Buku Digital */}
              <div
                ref={dropdownRef}
                className="relative"
                onMouseEnter={() => setDropdownBukuTerbuka(true)}
                onMouseLeave={() => setDropdownBukuTerbuka(false)}
              >
                <button
                  type="button"
                  onClick={() => setDropdownBukuTerbuka((prev) => !prev)}
                  aria-expanded={dropdownBukuTerbuka}
                  className={`inline-flex items-center gap-1 text-[13px] xl:text-sm font-medium transition py-2 whitespace-nowrap ${
                    pathname?.startsWith("/buku-digital") || dropdownBukuTerbuka
                      ? "text-amber-300"
                      : "text-slate-200 hover:text-amber-300"
                  }`}
                >
                  <span>Buku Digital</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      dropdownBukuTerbuka ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {dropdownBukuTerbuka && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1 w-[440px] z-50">
                    <div className="bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200/90 p-5">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                        {BUKU_DIGITAL_ITEMS.map((buku) => (
                          <Link
                            key={buku.href}
                            href={buku.href}
                            onClick={() => setDropdownBukuTerbuka(false)}
                            className="group rounded-xl p-2.5 hover:bg-slate-50 transition block"
                          >
                            <p className="text-sm font-bold text-[#061c33] group-hover:text-amber-600 transition">
                              {buku.judul}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {buku.deskripsi}
                            </p>
                          </Link>
                        ))}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <Link
                          href="/buku-digital"
                          onClick={() => setDropdownBukuTerbuka(false)}
                          className="font-bold text-[#061c33] hover:text-amber-600 transition"
                        >
                          Buka Semua Buku Digital &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/pelayanan"
                title="Pelayanan & Pendaftaran"
                className="px-3 xl:px-3.5 py-2 rounded-xl border border-amber-400/50 bg-amber-400/10 text-amber-300 text-xs font-bold hover:bg-amber-400/20 transition whitespace-nowrap"
              >
                <span className="xl:hidden">Pendaftaran</span>
                <span className="hidden xl:inline">
                  Pelayanan &amp; Pendaftaran
                </span>
              </Link>

              <Link
                href="/admin"
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-sm whitespace-nowrap"
              >
                Admin
              </Link>
            </div>

            {/* Tombol Menu Mobile */}
            <button
              type="button"
              onClick={() => setMenuTerbuka((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 transition"
              aria-label="Toggle menu navigasi"
            >
              {menuTerbuka ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>

          {/* Drawer Navigasi Mobile */}
          {menuTerbuka && (
            <div className="lg:hidden bg-[#041424] border-t border-white/10 px-4 py-4 space-y-1.5 max-h-[82vh] overflow-y-auto">
              {MENU_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuTerbuka(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-amber-400 transition"
                >
                  {item.label}
                </Link>
              ))}

              {/* Submenu Buku Digital Mobile */}
              <div className="rounded-xl bg-white/5 border border-white/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileBukuTerbuka((prev) => !prev)}
                  className="w-full px-3 py-2.5 flex items-center justify-between text-sm font-semibold text-amber-300"
                >
                  <span>Buku Digital</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      mobileBukuTerbuka ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {mobileBukuTerbuka && (
                  <div className="px-3 pb-3 space-y-1.5 border-t border-white/10 pt-2">
                    {BUKU_DIGITAL_ITEMS.map((buku) => (
                      <Link
                        key={buku.href}
                        href={buku.href}
                        onClick={() => setMenuTerbuka(false)}
                        className="block rounded-lg px-2.5 py-2 hover:bg-white/10 transition"
                      >
                        <p className="text-xs font-bold text-white">
                          {buku.judul}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {buku.deskripsi}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/pelayanan"
                  onClick={() => setMenuTerbuka(false)}
                  className="block text-center px-4 py-2.5 rounded-xl border border-amber-400/50 bg-amber-400/10 text-amber-300 text-xs font-bold hover:bg-amber-400/20 transition"
                >
                  Pelayanan &amp; Pendaftaran
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMenuTerbuka(false)}
                  className="block text-center px-4 py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition"
                >
                  Admin
                </Link>
              </div>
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