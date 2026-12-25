"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";

/** Pohon Natal SVG meriah dengan bintang Betlehem berkilau & lampu berkelip */
export function PohonNatalSvg({
  className = "w-36 h-44",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 220"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Ilustrasi Pohon Natal"
    >
      {/* Cahaya Bintang Betlehem */}
      <circle
        cx="90"
        cy="24"
        r="19"
        fill="rgba(251, 191, 36, 0.25)"
        className="natal-glow"
      />
      {/* Bintang puncak */}
      <path
        d="M90 6 L94.5 18 L107 18 L97 25.5 L100.8 38 L90 30.5 L79.2 38 L83 25.5 L73 18 L85.5 18 Z"
        fill="#fbbf24"
        stroke="#fef3c7"
        strokeWidth="1"
        className="natal-twinkle"
      />

      {/* Lapisan Pohon Atas */}
      <polygon points="90,34 56,82 124,82" fill="#0f5c43" />
      <polygon points="90,34 72,82 124,82" fill="#137352" opacity="0.65" />

      {/* Lapisan Pohon Tengah */}
      <polygon points="90,64 42,126 138,126" fill="#0c4d3a" />
      <polygon points="90,64 66,126 138,126" fill="#12664c" opacity="0.65" />

      {/* Lapisan Pohon Bawah */}
      <polygon points="90,102 26,174 154,174" fill="#083d2e" />
      <polygon points="90,102 60,174 154,174" fill="#0f5942" opacity="0.65" />

      {/* Garis Salju Tipis di Ranting */}
      <path
        d="M66 69 Q78 76 90 70 Q102 76 114 69"
        stroke="#dbeafe"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M52 114 Q71 124 90 115 Q109 124 128 114"
        stroke="#dbeafe"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Untaian Pita Emas */}
      <path
        d="M60 76 Q90 92 120 76"
        stroke="#fbbf24"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M46 118 Q90 140 134 118"
        stroke="#fbbf24"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M34 162 Q90 186 146 162"
        stroke="#fbbf24"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Batang Pohon */}
      <rect x="78" y="174" width="24" height="24" rx="4" fill="#7c4a2d" />

      {/* Kado Natal Kiri & Kanan */}
      <rect x="44" y="178" width="28" height="22" rx="3" fill="#1d4ed8" />
      <rect x="56" y="178" width="4" height="22" fill="#fbbf24" />
      <rect x="44" y="187" width="28" height="4" fill="#fbbf24" />

      <rect x="108" y="180" width="28" height="20" rx="3" fill="#be123c" />
      <rect x="120" y="180" width="4" height="20" fill="#fde68a" />
      <rect x="108" y="188" width="28" height="4" fill="#fde68a" />

      {/* Lampu / Bola Natal Berkelip */}
      <circle cx="80" cy="60" r="4" fill="#fde68a" className="natal-twinkle" />
      <circle cx="101" cy="70" r="3.8" fill="#60a5fa" className="natal-twinkle-slow" />
      <circle cx="68" cy="100" r="4.2" fill="#fb7185" className="natal-twinkle" />
      <circle cx="93" cy="96" r="4" fill="#fde047" className="natal-twinkle-slow" />
      <circle cx="114" cy="112" r="4.2" fill="#93c5fd" className="natal-twinkle" />
      <circle cx="56" cy="144" r="4.5" fill="#fbbf24" className="natal-twinkle-slow" />
      <circle cx="84" cy="138" r="4.2" fill="#f43f5e" className="natal-twinkle" />
      <circle cx="109" cy="150" r="4.5" fill="#fde68a" className="natal-twinkle-slow" />
      <circle cx="130" cy="156" r="4" fill="#60a5fa" className="natal-twinkle" />
      <circle cx="44" cy="164" r="3.8" fill="#93c5fd" className="natal-twinkle-slow" />
    </svg>
  );
}

interface AdeganCerita {
  nomor: number;
  judul: string;
  ayat: string;
  teks: string;
  badge: string;
  ilustrasi: "malaikat" | "perjalanan" | "palungan" | "gembala" | "majus" | "tahunbaru";
}

const DAFTAR_ADEGAN: AdeganCerita[] = [
  {
    nomor: 1,
    badge: "Adegan 1 • Nazareth",
    judul: "Kabar Sukacita dari Malaikat Gabriel",
    ayat: "Lukas 1 : 30–31",
    teks: "Malaikat Tuhan datang membawa kabar gembira kepada Maria: jangan takut, sebab engkau akan melahirkan seorang Anak laki-laki, dan namakanlah Dia Yesus.",
    ilustrasi: "malaikat",
  },
  {
    nomor: 2,
    badge: "Adegan 2 • Menuju Betlehem",
    judul: "Perjalanan Yusuf & Maria",
    ayat: "Lukas 2 : 4–5",
    teks: "Di bawah cahaya bintang malam yang tenang, Yusuf dan Maria menempuh perjalanan jauh menuju Betlehem dengan penuh iman dan pengharapan.",
    ilustrasi: "perjalanan",
  },
  {
    nomor: 3,
    badge: "Adegan 3 • Kandang Betlehem",
    judul: "Lahir di Palungan yang Sederhana",
    ayat: "Lukas 2 : 6–7",
    teks: "Di sebuah palungan sederhana, Sang Juruselamat dunia lahir. Cahaya Bintang Betlehem bersinar terang menyinari malam yang kudus.",
    ilustrasi: "palungan",
  },
  {
    nomor: 4,
    badge: "Adegan 4 • Padang Efrata",
    judul: "Nyanyian Bala Tentara Sorga",
    ayat: "Lukas 2 : 14",
    teks: "“Kemuliaan bagi Allah di tempat yang mahatinggi dan damai sejahtera di bumi.” Para gembala bergegas datang dengan hati penuh sukacita.",
    ilustrasi: "gembala",
  },
  {
    nomor: 5,
    badge: "Adegan 5 • Orang Majus",
    judul: "Persembahan dari Timur",
    ayat: "Matius 2 : 11",
    teks: "Orang Majus mengikuti bintang sampai tiba di tempat Anak itu berada. Mereka sujud menyembah dan mempersembahkan emas, kemenyan, serta mur.",
    ilustrasi: "majus",
  },
  {
    nomor: 6,
    badge: "Adegan 6 • Natal & Tahun Baru",
    judul: "Terang Kristus Menyertai Tahun Baru",
    ayat: "Yohanes 1 : 5",
    teks: "Terang itu bercahaya di dalam kegelapan. Selamat Hari Natal dan selamat menyongsong Tahun Baru bersama seluruh jemaat HKBP Immanuel Kemang!",
    ilustrasi: "tahunbaru",
  },
];

function IlustrasiAdegan({ tipe }: { tipe: AdeganCerita["ilustrasi"] }) {
  if (tipe === "tahunbaru") {
    return (
      <div className="relative flex items-center justify-center h-56 sm:h-64 w-full">
        {/* Kembang Api Halus Biru & Emas */}
        <span className="absolute top-6 left-10 w-10 h-10 rounded-full border-2 border-dashed border-amber-300/70 natal-twinkle" />
        <span className="absolute top-10 right-10 w-12 h-12 rounded-full border-2 border-dashed border-sky-300/70 natal-twinkle-slow" />
        <span className="absolute bottom-12 left-14 w-3 h-3 rounded-full bg-amber-300 natal-twinkle" />
        <span className="absolute bottom-16 right-16 w-2.5 h-2.5 rounded-full bg-blue-300 natal-twinkle-slow" />
        <PohonNatalSvg className="w-40 h-52 sm:w-44 sm:h-56 drop-shadow-[0_0_24px_rgba(251,191,36,0.28)]" />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center h-56 sm:h-64 w-full">
      <svg
        viewBox="0 0 320 220"
        className="w-full max-w-[320px] h-full drop-shadow-[0_8px_24px_rgba(4,20,36,0.45)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bintang-bintang latar */}
        <circle cx="38" cy="34" r="2.2" fill="#fde68a" className="natal-twinkle" />
        <circle cx="282" cy="40" r="2.4" fill="#bfdbfe" className="natal-twinkle-slow" />
        <circle cx="96" cy="24" r="1.8" fill="#ffffff" className="natal-twinkle" />
        <circle cx="232" cy="26" r="2" fill="#fde68a" className="natal-twinkle-slow" />
        <circle cx="52" cy="84" r="1.8" fill="#93c5fd" className="natal-twinkle-slow" />
        <circle cx="268" cy="92" r="2" fill="#fde68a" className="natal-twinkle" />

        {/* Bintang Betlehem Utama */}
        <circle
          cx="160"
          cy="44"
          r="26"
          fill="rgba(251, 191, 36, 0.2)"
          className="natal-glow"
        />
        <path
          d="M160 16 L165 34 L183 39 L165 44 L160 64 L155 44 L137 39 L155 34 Z"
          fill="#fbbf24"
          className="natal-twinkle"
        />

        {/* Sinar emas turun ke adegan */}
        <polygon
          points="160,46 92,188 228,188"
          fill="url(#sinarNatal)"
          opacity="0.45"
        />
        <defs>
          <linearGradient id="sinarNatal" x1="160" y1="46" x2="160" y2="188" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fde68a" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Bukit biru malam */}
        <path d="M0 176 Q80 144 160 170 Q240 144 320 176 L320 220 L0 220 Z" fill="#0b2c52" />
        <path d="M0 190 Q160 164 320 190 L320 220 L0 220 Z" fill="#061c33" />

        {tipe === "malaikat" && (
          <g className="natal-float">
            {/* Sayap */}
            <path d="M160 118 Q112 96 108 134 Q132 142 156 132 Z" fill="#dbeafe" opacity="0.95" />
            <path d="M160 118 Q208 96 212 134 Q188 142 164 132 Z" fill="#dbeafe" opacity="0.95" />
            {/* Halo */}
            <ellipse cx="160" cy="96" rx="14" ry="4" stroke="#fbbf24" strokeWidth="2.5" />
            {/* Tubuh Malaikat */}
            <circle cx="160" cy="108" r="10" fill="#fef3c7" />
            <path d="M144 156 Q160 118 176 156 Z" fill="#f8fafc" />
            <path d="M148 156 L172 156 L176 178 L144 178 Z" fill="#bfdbfe" />
          </g>
        )}

        {tipe === "perjalanan" && (
          <g className="natal-float">
            {/* Yusuf */}
            <circle cx="136" cy="126" r="9" fill="#fde68a" />
            <path d="M124 182 Q136 134 148 182 Z" fill="#1e40af" />
            <line x1="120" y1="122" x2="116" y2="184" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
            {/* Maria */}
            <circle cx="176" cy="132" r="8.5" fill="#fef3c7" />
            <path d="M164 182 Q176 138 188 182 Z" fill="#38bdf8" />
            <path d="M167 132 Q176 118 185 132" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
            {/* Jalan menuju Betlehem */}
            <ellipse cx="160" cy="186" rx="68" ry="8" fill="#fbbf24" opacity="0.22" />
          </g>
        )}

        {tipe === "palungan" && (
          <g>
            {/* Atap Kandang */}
            <path d="M84 128 L160 76 L236 128" stroke="#d97706" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="100" y1="120" x2="100" y2="186" stroke="#92400e" strokeWidth="5" />
            <line x1="220" y1="120" x2="220" y2="186" stroke="#92400e" strokeWidth="5" />
            {/* Maria & Yusuf */}
            <circle cx="122" cy="136" r="8.5" fill="#fef3c7" />
            <path d="M110 184 Q122 142 134 184 Z" fill="#38bdf8" />
            <circle cx="198" cy="132" r="9" fill="#fde68a" />
            <path d="M186 184 Q198 138 210 184 Z" fill="#1e40af" />
            {/* Palungan & Bayi Yesus */}
            <ellipse cx="160" cy="168" rx="22" ry="12" fill="rgba(251,191,36,0.35)" className="natal-glow" />
            <path d="M140 164 L180 164 L172 184 L148 184 Z" fill="#b45309" />
            <line x1="145" y1="184" x2="175" y2="164" stroke="#d97706" strokeWidth="2.5" />
            <ellipse cx="160" cy="164" rx="14" ry="6" fill="#fef3c7" />
            <circle cx="154" cy="160" r="6" fill="#fde68a" />
          </g>
        )}

        {tipe === "gembala" && (
          <g>
            {/* Dua Malaikat bernyanyi di atas */}
            <g className="natal-float">
              <circle cx="116" cy="96" r="6" fill="#fef3c7" />
              <path d="M108 118 Q116 100 124 118 Z" fill="#f8fafc" />
              <circle cx="204" cy="96" r="6" fill="#fef3c7" />
              <path d="M196 118 Q204 100 212 118 Z" fill="#f8fafc" />
            </g>
            {/* Gembala & Tongkat */}
            <circle cx="136" cy="142" r="8" fill="#fde68a" />
            <path d="M126 184 Q136 148 146 184 Z" fill="#0f766e" />
            <line x1="122" y1="138" x2="122" y2="184" stroke="#d97706" strokeWidth="2.5" />
            <circle cx="182" cy="144" r="7.5" fill="#fef3c7" />
            <path d="M173 184 Q182 150 191 184 Z" fill="#2563eb" />
            {/* Domba-domba */}
            <ellipse cx="102" cy="180" rx="10" ry="7" fill="#f1f5f9" />
            <ellipse cx="218" cy="178" rx="11" ry="7.5" fill="#f8fafc" />
            <ellipse cx="160" cy="183" rx="9" ry="6" fill="#e2e8f0" />
          </g>
        )}

        {tipe === "majus" && (
          <g>
            {/* Tiga Orang Majus */}
            <circle cx="114" cy="134" r="8" fill="#fde68a" />
            <path d="M102 184 Q114 140 126 184 Z" fill="#7c3aed" />
            <rect x="106" y="160" width="12" height="10" rx="2" fill="#fbbf24" />

            <circle cx="160" cy="128" r="8.5" fill="#fef3c7" />
            <path d="M148 184 Q160 134 172 184 Z" fill="#be123c" />
            <rect x="154" y="156" width="12" height="10" rx="2" fill="#fde68a" />

            <circle cx="206" cy="134" r="8" fill="#fed7aa" />
            <path d="M194 184 Q206 140 218 184 Z" fill="#0369a1" />
            <rect x="200" y="160" width="12" height="10" rx="2" fill="#93c5fd" />

            {/* Mahkota kecil */}
            <path d="M107 126 L111 120 L114 125 L117 120 L121 126 Z" fill="#fbbf24" />
            <path d="M153 120 L157 114 L160 119 L163 114 L167 120 Z" fill="#fbbf24" />
            <path d="M199 126 L203 120 L206 125 L209 120 L213 126 Z" fill="#fbbf24" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function NatalMeriahSection() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % DAFTAR_ADEGAN.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [autoplay]);

  const adegan = DAFTAR_ADEGAN[index];

  function geser(delta: number) {
    setIndex(
      (prev) => (prev + delta + DAFTAR_ADEGAN.length) % DAFTAR_ADEGAN.length
    );
  }

  return (
    <section
      id="cerita-natal"
      className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-2"
    >
      <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#041424] via-[#0a2c54] to-[#13427a] border-2 border-amber-400/40 shadow-xl text-white">
        {/* Header Meriah Natal & Tahun Baru (Rata Tengah Sempurna) */}
        <div className="relative px-5 pt-7 pb-5 text-center border-b border-white/10 bg-[#041424]/35">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/45 text-amber-200 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 natal-twinkle" />
            <span>Cerita Natal &amp; Tahun Baru</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 natal-twinkle-slow" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Kisah Kelahiran Tuhan Yesus Kristus
          </h2>
          <p className="text-sm sm:text-base text-blue-100/90 mt-1.5 max-w-2xl mx-auto">
            Selamat Hari Natal &amp; menyongsong Tahun Baru dalam damai kasih
            Kristus bersama seluruh keluarga jemaat HKBP Immanuel Kemang.
          </p>

          {/* Untaian Lampu Natal Hias */}
          <div
            className="flex items-center justify-center gap-3 sm:gap-5 mt-4"
            aria-hidden="true"
          >
            {["bg-amber-300", "bg-sky-300", "bg-rose-400", "bg-emerald-300", "bg-amber-300", "bg-sky-300", "bg-rose-400", "bg-amber-300", "bg-emerald-300"].map(
              (warna, i) => (
                <span
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full shadow-sm ${warna} ${
                    i % 2 === 0 ? "natal-twinkle" : "natal-twinkle-slow"
                  }`}
                />
              )
            )}
          </div>
        </div>

        {/* Isi Cerita Beranimasi */}
        <div
          key={adegan.nomor}
          className="natal-story-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 sm:p-8"
        >
          {/* Ilustrasi Animasi */}
          <div className="lg:col-span-5 rounded-2xl bg-[#041424]/55 border border-blue-200/15 p-3 flex items-center justify-center">
            <IlustrasiAdegan tipe={adegan.ilustrasi} />
          </div>

          {/* Teks Cerita (Besar, Jelas & Ramah Semua Usia) */}
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-400 text-[#041424] text-xs font-extrabold">
                {adegan.badge}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-blue-100 text-xs font-semibold">
                {adegan.ayat}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-200 leading-snug">
              {adegan.judul}
            </h3>

            <p className="text-base sm:text-lg text-blue-50 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {adegan.teks}
            </p>

            {/* Kontrol Putar Cerita */}
            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <button
                type="button"
                onClick={() => geser(-1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 border border-white/25 text-white text-sm font-bold hover:bg-white/20 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoplay((prev) => !prev)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-xl bg-amber-400 text-[#041424] text-sm font-extrabold hover:bg-amber-300 transition shadow"
              >
                {autoplay ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Jeda Cerita</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Putar Cerita</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => geser(1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 border border-white/25 text-white text-sm font-bold hover:bg-white/20 transition"
              >
                <span>Lanjut</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Indikator Titik Adegan */}
            <div className="flex items-center justify-center lg:justify-start gap-2 pt-1">
              {DAFTAR_ADEGAN.map((item, idx) => (
                <button
                  key={item.nomor}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Lihat adegan ${item.nomor}: ${item.judul}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === index
                      ? "w-8 bg-amber-400"
                      : "w-2.5 bg-white/35 hover:bg-white/65"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
