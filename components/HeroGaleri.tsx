"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { isMasaNatal } from "@/components/NatalAtmosphere";
import { PohonNatalSvg } from "@/components/NatalMeriahSection";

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
  const masaNatal = isMasaNatal();

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setIndexAktif((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const slideAktif = slides[indexAktif];

  return (
    <section className="relative bg-[#041424] text-white overflow-hidden border-b border-amber-400/20">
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

        {/* Overlay Biru HKBP + Nuansa Malam Natal */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#041424]/95 via-[#0a2c54]/82 to-[#0e3a6e]/48" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 82% 22%, rgba(245, 185, 66, 0.14), transparent 40%), radial-gradient(circle at 18% 82%, rgba(56, 189, 248, 0.12), transparent 45%)",
          }}
        />
      </div>

      {/* Dekorasi Pohon Natal & Bintang Betlehem (hanya saat masa Natal) */}
      {masaNatal && (
        <div
          className="absolute bottom-2 right-6 xl:right-14 hidden md:flex flex-col items-center pointer-events-none select-none z-10"
          aria-hidden="true"
        >
          <PohonNatalSvg className="w-44 h-56 xl:w-52 xl:h-64 drop-shadow-[0_0_28px_rgba(251,191,36,0.28)]" />
        </div>
      )}

      {/* Konten Utama Hero */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative z-10">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-amber-400/40 text-amber-200 text-xs font-semibold tracking-wider uppercase mb-5 backdrop-blur-xs">
          {masaNatal ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Selamat Hari Natal &bull; HKBP {tahunBerjalan}</span>
            </>
          ) : (
            <span>Huria Kristen Batak Protestan &bull; {tahunBerjalan}</span>
          )}
        </span>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl">
          Selamat Datang di <br />
          <span className="text-amber-300 drop-shadow-[0_2px_12px_rgba(251,191,36,0.2)]">
            HKBP Immanuel Kemang
          </span>
        </h1>

        <p className="mt-4 text-blue-50 text-base sm:text-lg max-w-xl leading-relaxed">
          {masaNatal
            ? "Di tengah terang kasih Natal, mari bersekutu, bersaksi, dan melayani bersama di Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan."
            : "Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan. Mari bersekutu, bersaksi, dan melayani bersama dalam kasih Kristus."}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#jadwal"
            className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-amber-400 text-[#041424] font-extrabold text-sm sm:text-base hover:bg-amber-300 transition shadow-lg shadow-amber-400/20"
          >
            Lihat Jadwal Ibadah
          </a>
          <Link
            href="/warta"
            className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-white/15 border border-white/35 text-white font-bold text-sm sm:text-base hover:bg-white/25 transition backdrop-blur-xs"
          >
            Baca Warta Jemaat
          </Link>
          <Link
            href="/donasi"
            className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-[#0b2c52]/90 border border-amber-300/50 text-amber-200 font-bold text-sm sm:text-base hover:bg-[#123d70] transition backdrop-blur-xs"
          >
            Kirim Donasi
          </Link>
          {masaNatal && (
            <a
              href="#cerita-natal"
              className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700/85 border border-amber-300/40 text-amber-100 font-bold text-sm sm:text-base hover:bg-emerald-600 transition"
            >
              Cerita Natal ✨
            </a>
          )}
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

            <p className="text-xs text-blue-100/90 bg-[#041424]/50 backdrop-blur-sm px-3.5 py-1 rounded-full border border-white/15">
              {slideAktif.judul}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
