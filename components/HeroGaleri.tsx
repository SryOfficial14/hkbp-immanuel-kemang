"use client";

import { useEffect, useState } from "react";

interface GaleriHeroItem {
  id: number;
  judul: string;
  url_foto: string;
}

interface HeroGaleriProps {
  items: GaleriHeroItem[];
  tahunBerjalan: number;
}

export default function HeroGaleri({ items, tahunBerjalan }: HeroGaleriProps) {
  const slides =
    items && items.length > 0
      ? items
      : [
          {
            id: 0,
            judul: "HKBP Immanuel Kemang",
            url_foto: "/images/gereja.jpg",
          },
        ];

  const [indexAktif, setIndexAktif] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setIndexAktif((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const slideAktif = slides[indexAktif];

  return (
    <section className="relative bg-[#041424] text-white overflow-hidden">
      {/* Lapisan Foto Galeri dengan Transisi Redup (Crossfade) */}
      <div className="absolute inset-0">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
              idx === indexAktif ? "opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url('${slide.url_foto}')` }}
          />
        ))}

        {/* Overlay Gelap agar Teks Tetap Jelas */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#041424]/95 via-[#082442]/75 to-[#041424]/45" />
      </div>

      {/* Konten Utama Hero */}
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
          Pelalawan. Mari bersekutu, bersaksi, dan melayani bersama dalam kasih
          Kristus.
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

        {/* Indikator Slide & Judul Foto Aktif */}
        {slides.length > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndexAktif(idx)}
                  aria-label={`Tampilkan slide ${idx + 1}: ${slide.judul}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === indexAktif
                      ? "w-8 bg-amber-400"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            <p className="text-xs text-slate-300/90 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
              {slideAktif.judul}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}