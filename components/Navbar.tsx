"use client";

import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#061c33]/95 backdrop-blur border-b border-white/10 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo & Nama Gereja */}
        <a href="/" className="flex items-center gap-3">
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
        </a>

        {/* Menu Desktop */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
          <a href="/#jadwal" className="hover:text-amber-400 transition">
            Jadwal Ibadah
          </a>
          <a href="/#warta" className="hover:text-amber-400 transition">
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

        {/* Tombol Hamburger (HP) */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 focus:outline-none"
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

      {/* Dropdown Menu Versi HP */}
      {menuOpen && (
        <nav className="md:hidden bg-[#041424] border-t border-white/10 px-4 py-4 space-y-2 text-sm font-medium">
          <a
            href="/#jadwal"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Jadwal Ibadah
          </a>
          <a
            href="/#warta"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Warta Jemaat
          </a>
          <a
            href="/wijk"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Wijk &amp; Pelayan
          </a>
          <a
            href="/galeri"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Galeri Kegiatan
          </a>
          <a
            href="/doa"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg text-slate-200 hover:bg-white/10 hover:text-amber-400"
          >
            Permohonan Doa
          </a>
          <a
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="block py-2.5 px-3 mt-2 text-center rounded-lg bg-amber-400 text-[#061c33] font-bold"
          >
            Login Admin
          </a>
        </nav>
      )}
    </header>
  );
}