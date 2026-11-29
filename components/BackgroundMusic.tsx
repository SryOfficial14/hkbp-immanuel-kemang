"use client";

import { useEffect, useRef, useState } from "react";

interface LaguItem {
  judul: string;
  src: string;
}

interface AlbumTema {
  tema: string;
  daftarLagu: LaguItem[];
}

const ALBUM_DEFAULT: AlbumTema = {
  tema: "Buku Ende",
  daftarLagu: [
    {
      judul: "Ringgas Ma Ho Tondingku",
      src: "/audio/ringgas-ma-ho-tondingku.mp3",
    },
  ],
};

function getAlbumSesuaiTema(): AlbumTema {
  const now = new Date();
  const bulan = now.getMonth() + 1;
  const tanggal = now.getDate();

  // Masa Natal & Tahun Baru (24 Desember - 6 Januari)
  if ((bulan === 12 && tanggal >= 24) || (bulan === 1 && tanggal <= 6)) {
    return {
      tema: "Album Natal",
      daftarLagu: [
        { judul: "Album Natal HKBP", src: "/audio/natal.mp3" },
      ],
    };
  }

  // Masa Advent (25 November - 23 Desember)
  if ((bulan === 11 && tanggal >= 25) || (bulan === 12 && tanggal <= 23)) {
    return {
      tema: "Album Advent",
      daftarLagu: [
        { judul: "Album Advent HKBP", src: "/audio/advent.mp3" },
      ],
    };
  }

  // Masa Paskah (15 Maret - 30 April)
  if ((bulan === 3 && tanggal >= 15) || bulan === 4) {
    return {
      tema: "Album Paskah",
      daftarLagu: [
        { judul: "Album Paskah HKBP", src: "/audio/paskah.mp3" },
      ],
    };
  }

  return ALBUM_DEFAULT;
}

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [album, setAlbum] = useState<AlbumTema>(() => getAlbumSesuaiTema());
  const [trackIndex, setTrackIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const laguAktif =
    album.daftarLagu[trackIndex] || ALBUM_DEFAULT.daftarLagu[0];

  function syncToLiveTime(audio: HTMLAudioElement) {
    if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
      const liveTime = (Date.now() / 1000) % audio.duration;
      if (Math.abs(audio.currentTime - liveTime) > 1.5) {
        audio.currentTime = liveTime;
      }
    }
  }

  useEffect(() => {
    const savedMute = localStorage.getItem("hkbp_bgm_muted");
    if (savedMute === "true") {
      setIsMuted(true);
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "hkbp_bgm_muted") {
        setIsMuted(event.newValue === "true");
      }
    };

    const temaTimer = setInterval(() => {
      const terbaru = getAlbumSesuaiTema();
      setAlbum((prev) => {
        if (
          prev.tema !== terbaru.tema ||
          prev.daftarLagu[0]?.src !== terbaru.daftarLagu[0]?.src
        ) {
          setTrackIndex(0);
          setAudioError(false);
          return terbaru;
        }
        return prev;
      });
    }, 60000);

    window.addEventListener("storage", handleStorageChange);
    return () => {
      clearInterval(temaTimer);
      window.removeEventListener("storage", handleStorageChange);
    };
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
  }, [laguAktif.src, isMuted]);

  function handleAudioError() {
    if (album.tema !== ALBUM_DEFAULT.tema) {
      setAlbum(ALBUM_DEFAULT);
      setTrackIndex(0);
      setAudioError(false);
    } else {
      setAudioError(true);
      setIsPlaying(false);
    }
  }

  function handleEnded() {
    if (album.daftarLagu.length > 1) {
      setTrackIndex((prev) => (prev + 1) % album.daftarLagu.length);
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current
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
      syncToLiveTime(audio);
      if (!nextMute && audio.paused && !audioError) {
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
        src={laguAktif.src}
        onError={handleAudioError}
        onEnded={handleEnded}
        autoPlay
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
            {isMuted
              ? "Mode Senyap (Mute)"
              : audioError
                ? "Audio Tidak Tersedia"
                : `Live • ${album.tema}`}
          </p>
          <p className="text-xs font-medium text-white max-w-[150px] truncate">
            {laguAktif.judul}
          </p>
        </div>
      </button>
    </>
  );
}