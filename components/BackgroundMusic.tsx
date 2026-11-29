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
      tema: "Album Natal",
      judul: "Album Natal HKBP",
      src: "/audio/natal.mp3",
    };
  }

  // Masa Advent (25 November - 23 Desember)
  if ((bulan === 11 && tanggal >= 25) || (bulan === 12 && tanggal <= 23)) {
    return {
      tema: "Album Advent",
      judul: "Album Advent HKBP",
      src: "/audio/advent.mp3",
    };
  }

  // Masa Paskah (15 Maret - 30 April)
  if ((bulan === 3 && tanggal >= 15) || bulan === 4) {
    return {
      tema: "Album Paskah",
      judul: "Album Paskah HKBP",
      src: "/audio/paskah.mp3",
    };
  }

  return DEFAULT_LAGU;
}

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [lagu, setLagu] = useState<LaguTema>(DEFAULT_LAGU);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sinkronkan detik lagu dengan waktu real-time agar semua HP sama
  function syncToLiveTime(audio: HTMLAudioElement) {
    if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
      const liveTime = (Date.now() / 1000) % audio.duration;
      if (Math.abs(audio.currentTime - liveTime) > 1.5) {
        audio.currentTime = liveTime;
      }
    }
  }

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

    const tryPlaySynced = () => {
      syncToLiveTime(audio);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    const handleLoadedMetadata = () => {
      tryPlaySynced();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncToLiveTime(audio);
        if (audio.paused) {
          tryPlaySynced();
        }
      }
    };

    const handleFirstInteraction = () => {
      syncToLiveTime(audio);
      if (audio.paused) {
        tryPlaySynced();
      }
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointerdown", handleFirstInteraction);
    window.addEventListener("keydown", handleFirstInteraction);

    if (audio.readyState >= 1) {
      tryPlaySynced();
    }

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [lagu.src, isMuted]);

  function handleAudioError() {
    if (lagu.src !== DEFAULT_LAGU.src) {
      setLagu(DEFAULT_LAGU);
    }
  }

  function toggleMute() {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    localStorage.setItem("hkbp_bgm_muted", String(nextMute));

    const audio = audioRef.current;
    if (audio) {
      audio.muted = nextMute;
      syncToLiveTime(audio);
      if (!nextMute && audio.paused) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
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

      <button
        type="button"
        onClick={toggleMute}
        style={{ bottom: "84px", left: "20px" }}
        aria-label={isMuted ? "Aktifkan suara musik" : "Matikan suara (Mute)"}
        className="fixed z-40 flex items-center gap-2 px-3 py-2 rounded-full bg-[#061c33]/95 text-white border border-amber-400/40 shadow-lg hover:bg-[#0d355e] transition"
      >
        <span
          className={`flex items-center justify-center w-8 h-8 rounded-full text-sm transition ${
            isMuted
              ? "bg-red-500/25 text-red-300"
              : isPlaying
                ? "bg-amber-400 text-[#061c33] animate-pulse"
                : "bg-white/15 text-amber-300"
          }`}
        >
          {isMuted ? "🔇" : "🔊"}
        </span>

        <div className="text-left leading-tight pr-1">
          <p className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
            {isMuted ? "Mode Senyap (Mute)" : `Live • ${lagu.tema}`}
          </p>
          <p className="text-xs font-medium text-white max-w-[140px] truncate">
            {lagu.judul}
          </p>
        </div>
      </button>
    </>
  );
}