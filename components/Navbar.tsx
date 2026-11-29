"use client";

import { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#061c33]/95 backdrop-blur border-b border-white/10 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <img
            src="/images/logo-hkbp.png"
            alt="Logo HKBP"
            className="w-10 h-10 object-contain"
          />
          <div>
            <p className="font-bold text-sm sm:text-base leading-tight">
              HKBP Immanuel Kemang
            </p>
            <p className="text-[11px] text-slate-300 leading-tight">
              Resort Agape Pangkalan Kerinci
            </p>
          </div>
        </Link>

        {/* Navigasi Desktop */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-200">
          <Link href="/profil" className="hover:text-amber-400 transition">
            Profil
          </Link>
          <Link href="/#jadwal" className="hover:text-amber-400 transition">
            Jadwal
          </Link>
          <Link href="/warta" className="hover:text-amber-400 transition">
            Warta
          </Link>
          <Link href="/wijik" className="hover:text-amber-400 transition">
            Wijik
          </Link>
          <Link href="/galeri" className="hover:text-amber-400 transition">
            Galeri
          </Link>
          <Link href="/doa" className="hover:text-amber-400 transition">
            Doa
          </Link>
          <Link href="/kalender" className="hover:text-amber-400 transition">
            Kalender
          </Link>
          <Link
            href="/pelayanan"
            className="px-3.5 py-1.5 rounded-lg bg-amber-400/15 border border-amber-400/50 text-amber-300 font-semibold hover:bg-amber-400 hover:text-[#061c33] transition"
          >
            Pelayanan &amp; Pendaftaran
          </Link>
          <Link
            href="/admin"
            className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold hover:bg-amber-300 transition"
          >
            Admin
          </Link>
        </nav>

        {/* Tombol Menu Mobile / Tablet */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 focus:outline-none"
          aria-label="Buka Menu"
        >
          {menuOpen ? (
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

      {/* Navigasi Mobile / Tablet */}
      {menuOpen && (
        <nav className="lg:hidden bg-[#041424] border-t border-white/10 px-4 py-4 space-y-2 text-sm font-medium">
          <Link
            href="/profil"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Profil Gereja
          </Link>
          <Link
            href="/#jadwal"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Jadwal Ibadah
          </Link>
          <Link
            href="/warta"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Warta Jemaat
          </Link>
          <Link
            href="/wijik"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Wijik &amp; Pelayan
          </Link>
          <Link
            href="/galeri"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Galeri Kegiatan
          </Link>
          <Link
            href="/doa"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Permohonan Doa
          </Link>
          <Link
            href="/kalender"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Kalender Gerejawi
          </Link>
          <Link
            href="/pelayanan"
            onClick={() => setMenuOpen(false)}
            className="block py-2.5 px-3 rounded-lg bg-amber-400/15 border border-amber-400/50 text-amber-300 font-bold hover:bg-amber-400 hover:text-[#061c33] transition"
          >
            Pelayanan &amp; Pendaftaran
          </Link>
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="block py-2.5 px-3 mt-2 text-center rounded-lg bg-amber-400 text-[#061c33] font-bold"
          >
            Login Admin
          </Link>
        </nav>
      )}
    </header>
  );
}