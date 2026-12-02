"use client";

import { useEffect, useRef, useState } from "react";

interface LaguItem {
  judul: string;
  album: string;
  src: string;
}

const DAFTAR_LAGU: LaguItem[] = [
  {
    judul: "Ringgas Ma Ho Tondingku",
    album: "Album Advent HKBP",
    src: "/audio/ringgas-ma-ho-tondingku.mp3",
  },
  {
    judul: "Barita Na Uli",
    album: "Album Advent HKBP",
    src: "/audio/barita-na-uli.mp3",
  },
];

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [indexLagu, setIndexLagu] = useState(0);
  const [muted, setMuted] = useState(true);
  const [memutar, setMemutar] = useState(false);

  const laguAktif = DAFTAR_LAGU[indexLagu] || DAFTAR_LAGU[0];

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = muted;
  }, [muted]);

  async function toggleMute(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const el = audioRef.current;
    if (!el) return;

    if (muted) {
      try {
        el.muted = false;
        setMuted(false);
        await el.play();
        setMemutar(true);
      } catch {
        setMemutar(false);
      }
    } else {
      el.muted = true;
      setMuted(true);
    }
  }

  function gantiLaguBerikutnya() {
    setIndexLagu((prev) => (prev + 1) % DAFTAR_LAGU.length);
  }

  return (
    <div className="fixed bottom-16 left-4 z-40">
      <audio
        ref={audioRef}
        src={laguAktif.src}
        preload="none"
        muted={muted}
        onEnded={gantiLaguBerikutnya}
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
        <div className="leading-tight max-w-[180px]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            {muted ? "MODE SENYAP (MUTE)" : "SEDANG DIPUTAR"}
          </p>
          <p className="text-xs font-semibold text-white truncate">
            {laguAktif.judul}
          </p>
          <p className="text-[10px] text-slate-300 truncate">
            {laguAktif.album}
          </p>
        </div>
      </button>
    </div>
  );
}