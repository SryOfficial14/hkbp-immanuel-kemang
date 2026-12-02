"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MotifUlos from "@/components/MotifUlos";
import PelacakPengunjung from "@/components/PelacakPengunjung";
import AsistenGereja from "@/components/AsistenGereja";

const MENU_LINKS = [
  { href: "/profil", label: "Profil" },
  { href: "/#jadwal", label: "Jadwal" },
  { href: "/warta", label: "Warta" },
  { href: "/wijik", label: "Wijik" },
  { href: "/galeri", label: "Galeri" },
  { href: "/doa", label: "Doa" },
  { href: "/kalender", label: "Kalender" },
];

export default function Navbar() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const pathname = usePathname();
  const tampilkanUlos = pathname !== "/";

  return (
    <>
      <header className="sticky top-0 z-50">
        <nav className="bg-[#061c33] text-white border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <img
                src="/images/logo-hkbp.png"
                alt="Logo HKBP"
                className="w-9 h-9 object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="leading-tight">
                <p className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                  HKBP Immanuel Kemang
                </p>
                <p className="text-[11px] text-slate-300">
                  Resort Agape Pangkalan Kerinci
                </p>
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-5">
              {MENU_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-slate-200 hover:text-amber-400 transition"
                >
                  {item.label}
                </Link>
              ))}

              <Link
                href="/pelayanan"
                className="px-3.5 py-2 rounded-xl border border-amber-400/50 bg-amber-400/10 text-amber-300 text-xs font-bold hover:bg-amber-400/20 transition"
              >
                Pelayanan &amp; Pendaftaran
              </Link>

              <Link
                href="/admin"
                className="px-4 py-2 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-sm"
              >
                Admin
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMenuTerbuka((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 transition"
              aria-label="Toggle menu navigasi"
            >
              {menuTerbuka ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>

          {menuTerbuka && (
            <div className="lg:hidden bg-[#041424] border-t border-white/10 px-4 py-4 space-y-2">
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