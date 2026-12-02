"use client";

import { useEffect, useRef, useState } from "react";

type MasaHKBP = "advent" | "natal" | "paskah" | "basic";

interface KonfigurasiMasa {
  masa: MasaHKBP;
  labelMasa: string;
  judulAlbum: string;
  src: string;
}

const PUTAR_OTOMATIS_SAAT_KLIK_PERTAMA = true;

// Hitung tanggal Paskah Gregorian untuk tahun tertentu (Anonymous Gregorian algorithm)
function tanggalPaskah(tahun: number): Date {
  const a = tahun % 19;
  const b = Math.floor(tahun / 100);
  const c = tahun % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const bulan = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const hari = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(tahun, bulan, hari);
}

function deteksiMasaHKBP(sekarang: Date = new Date()): KonfigurasiMasa {
  const tahun = sekarang.getFullYear();
  const bulan = sekarang.getMonth() + 1; // 1 - 12
  const hari = sekarang.getDate();

  // 1. Masa Advent: 1 - 24 Desember
  if (bulan === 12 && hari >= 1 && hari <= 24) {
    return {
      masa: "advent",
      labelMasa: "Masa Advent",
      judulAlbum: "Kumpulan Lagu Advent HKBP",
      src: "/audio/advent.mp3",
    };
  }

  // 2. Masa Natal: 25 Desember - 6 Januari (Epifani)
  if ((bulan === 12 && hari >= 25) || (bulan === 1 && hari <= 6)) {
    return {
      masa: "natal",
      labelMasa: "Masa Natal",
      judulAlbum: "Kumpulan Lagu Natal HKBP",
      src: "/audio/natal.mp3",
    };
  }

  // 3. Masa Pra-Paskah & Paskah: H-40 sebelum Paskah sampai H+7 setelah Paskah
  const paskah = tanggalPaskah(tahun);
  const mulaiPraPaskah = new Date(paskah);
  mulaiPraPaskah.setDate(paskah.getDate() - 40);
  const akhirPaskah = new Date(paskah);
  akhirPaskah.setDate(paskah.getDate() + 7);

  const waktuHariIni = new Date(tahun, sekarang.getMonth(), hari).getTime();
  if (
    waktuHariIni >= mulaiPraPaskah.getTime() &&
    waktuHariIni <= akhirPaskah.getTime()
  ) {
    return {
      masa: "paskah",
      labelMasa: "Masa Paskah",
      judulAlbum: "Kumpulan Lagu Paskah HKBP",
      src: "/audio/paskah.mp3",
    };
  }

  // 4. Masa Biasa / Tahun Gerejawi
  return {
    masa: "basic",
    labelMasa: "Tahun Gerejawi",
    judulAlbum: "Kumpulan Lagu Ibadah HKBP",
    src: "/audio/basic.mp3",
  };
}

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const infoMasa = deteksiMasaHKBP();

  const [muted, setMuted] = useState(true);
  const [memutar, setMemutar] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = muted;
  }, [muted]);

  async function mulaiPutarDenganSuara() {
    const el = audioRef.current;
    if (!el) return;

    try {
      el.muted = false;
      setMuted(false);
      await el.play();
      setMemutar(true);
    } catch {
      setMemutar(false);
    }
  }

  useEffect(() => {
    if (!PUTAR_OTOMATIS_SAAT_KLIK_PERTAMA) return;

    let sudahDipicu = false;

    function handleInteraksiPertama() {
      if (sudahDipicu) return;
      sudahDipicu = true;
      mulaiPutarDenganSuara();
      window.removeEventListener("pointerdown", handleInteraksiPertama);
      window.removeEventListener("keydown", handleInteraksiPertama);
    }

    window.addEventListener("pointerdown", handleInteraksiPertama, { once: true });
    window.addEventListener("keydown", handleInteraksiPertama, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleInteraksiPertama);
      window.removeEventListener("keydown", handleInteraksiPertama);
    };
  }, []);

  async function toggleMute(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const el = audioRef.current;
    if (!el) return;

    if (muted) {
      await mulaiPutarDenganSuara();
    } else {
      el.muted = true;
      setMuted(true);
    }
  }

  return (
    <div className="fixed bottom-16 left-4 z-40">
      <audio
        ref={audioRef}
        src={infoMasa.src}
        preload="none"
        loop
        muted={muted}
        onError={() => {
          setMemutar(false);
        }}
      />

      <button
        type="button"
        onClick={toggleMute}
        className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#061c33]/95 text-white border border-white/15 shadow-xl backdrop-blur-sm hover:bg-[#0a294a] transition text-left"
        aria-label={muted ? "Aktifkan suara musik latar" : "Bisukan musik latar"}
      >
        <span className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 text-xs shrink-0">
          {muted || !memutar ? "🔇" : "🎵"}
        </span>
        <div className="leading-tight max-w-[195px]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            {infoMasa.labelMasa} &bull; {muted ? "SENYAP" : "AKTIF"}
          </p>
          <p className="text-xs font-semibold text-white truncate">
            {infoMasa.judulAlbum}
          </p>
          <p className="text-[10px] text-slate-300 truncate">
            HKBP Immanuel Kemang
          </p>
        </div>
      </button>
    </div>
  );
}