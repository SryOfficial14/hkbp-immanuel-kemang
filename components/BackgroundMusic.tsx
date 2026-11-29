"use client";

import { useEffect, useRef, useState } from "react";

interface LaguTema {
  tema: string;
  judul: string;
  src: string;
}

const DEFAULT_LAGU: LaguTema = {
  tema: "Buku Ende",
  judul: "Ringgas Ma Ho Tondingku",
  src: "/audio/ringgas-ma-ho-tondingku.mp3",
};

function getLaguSesuaiTema(): LaguTema {
  const now = new Date();
  const bulan = now.getMonth() + 1; // 1 - 12
  const tanggal = now.getDate();

  // Masa Natal & Tahun Baru (24 Desember - 6 Januari)
  if ((bulan === 12 && tanggal >= 24) || (bulan === 1 && tanggal <= 6)) {
    return {
      tema: "Tema Natal",
      judul: "Sonang Ni Bornginna I",
      src: "/audio/natal.mp3",
    };
  }

  // Masa Advent (25 November - 23 Desember)
  if ((bulan === 11 && tanggal >= 25) || (bulan === 12 && tanggal <= 23)) {
    return {
      tema: "Tema Advent",
      judul: "Hosianna Anak Ni Raja Daud",
      src: "/audio/advent.mp3",
    };
  }

  // Masa Paskah (15 Maret - 30 April)
  if ((bulan === 3 && tanggal >= 15) || bulan === 4) {
    return {
      tema: "Tema Paskah",
      judul: "Nunga Talu Hamatean",
      src: "/audio/paskah.mp3",
    };
  }

  return DEFAULT_LAGU;
}

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [lagu, setLagu] = useState<LaguTema>(DEFAULT_LAGU);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    setLagu(getLaguSesuaiTema());
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.35;

    const tryPlay = () => {
      if (userPaused) return;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    tryPlay();

    const handleFirstInteraction = () => {
      if (!userPaused && audio.paused) {
        tryPlay();
      }
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
    };

    window.addEventListener("click", handleFirstInteraction);
    window.addEventListener("touchstart", handleFirstInteraction);

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
    };
  }, [userPaused, lagu.src]);

  function handleAudioError() {
    // Jika file musiman belum diunggah, otomatis kembali ke Ringgas Ma Ho Tondingku
    if (lagu.src !== DEFAULT_LAGU.src) {
      setLagu(DEFAULT_LAGU);
    }
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      setUserPaused(true);
    } else {
      setUserPaused(false);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={lagu.src}
        onError={handleAudioError}
        loop
        preload="auto"
      />

      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? "Matikan musik latar" : "Putar musik latar"}
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#061c33]/95 text-white border border-amber-400/40 shadow-lg hover:bg-[#0d355e] transition"
      >
        <span
          className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
            isPlaying
              ? "bg-amber-400 text-[#061c33] animate-pulse"
              : "bg-white/15 text-amber-300"
          }`}
        >
          {isPlaying ? "❚❚" : "▶"}
        </span>
        <div className="text-left leading-tight pr-1">
          <p className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
            {isPlaying ? lagu.tema : `Putar • ${lagu.tema}`}
          </p>
          <p className="text-xs font-medium text-white max-w-[160px] truncate">
            {lagu.judul}
          </p>
        </div>
      </button>
    </>
  );
}