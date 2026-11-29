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
  const bulan = now.getMonth() + 1;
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
  const [isMuted, setIsMuted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    setLagu(getLaguSesuaiTema());
    const savedMute = localStorage.getItem("hkbp_bgm_muted");
    if (savedMute === "true") {
      setIsMuted(true);
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.35;
    audio.muted = isMuted;

    // Lanjutkan dari detik terakhir jika pengunjung pindah halaman / refresh
    const savedTime = sessionStorage.getItem("hkbp_bgm_time");
    if (savedTime && !isNaN(parseFloat(savedTime))) {
      audio.currentTime = parseFloat(savedTime);
    }

    const saveInterval = setInterval(() => {
      if (!audio.paused && audio.currentTime > 0) {
        sessionStorage.setItem("hkbp_bgm_time", String(audio.currentTime));
      }
    }, 1000);

    const tryPlay = () => {
      if (userPaused) return;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    // Langsung coba putar saat masuk web
    tryPlay();

    // Jika diblokir browser, langsung putar saat ada interaksi pertama apa pun
    const handleFirstInteraction = () => {
      if (!userPaused && audio.paused) {
        tryPlay();
      }
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("pointerdown", handleFirstInteraction);
    window.addEventListener("keydown", handleFirstInteraction);

    return () => {
      clearInterval(saveInterval);
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [userPaused, lagu.src, isMuted]);

  function handleAudioError() {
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

  function toggleMute() {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    localStorage.setItem("hkbp_bgm_muted", String(nextMute));

    const audio = audioRef.current;
    if (audio) {
      audio.muted = nextMute;
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={lagu.src}
        onError={handleAudioError}
        autoPlay
        loop
        preload="auto"
      />

      <div
        style={{ bottom: "84px", left: "20px" }}
        className="fixed z-40 flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-[#061c33]/95 text-white border border-amber-400/40 shadow-lg"
      >
        {/* Tombol Play / Pause */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Jeda musik latar" : "Putar musik latar"}
          className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition ${
            isPlaying && !isMuted
              ? "bg-amber-400 text-[#061c33] animate-pulse"
              : "bg-white/15 text-amber-300 hover:bg-white/25"
          }`}
        >
          {isPlaying ? "❚❚" : "▶"}
        </button>

        {/* Info Lagu */}
        <div className="text-left leading-tight px-1">
          <p className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
            {isMuted ? "Mode Senyap (Mute)" : lagu.tema}
          </p>
          <p className="text-xs font-medium text-white max-w-[140px] truncate">
            {lagu.judul}
          </p>
        </div>

        {/* Tombol Mute / Unmute */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "Aktifkan suara" : "Matikan suara (Mute)"}
          title={isMuted ? "Unmute" : "Mute"}
          className={`flex items-center justify-center w-8 h-8 rounded-full text-sm transition ${
            isMuted
              ? "bg-red-500/25 text-red-300 hover:bg-red-500/35"
              : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          {isMuted ? "🔇" : "🔊"}
        </button>
      </div>
    </>
  );
}