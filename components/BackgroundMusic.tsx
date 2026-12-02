"use client";

import { useEffect, useRef, useState } from "react";

type MasaLagu = "advent" | "natal" | "paskah" | "umum";

interface LaguItem {
  judul: string;
  album: string;
  masa: MasaLagu;
  src: string;
}

const PUTAR_OTOMATIS_SAAT_KLIK_PERTAMA = true;

const KOLEKSI_LAGU: LaguItem[] = [
  // Masa Advent (awal Desember - sebelum 25 Desember)
  {
    judul: "Ringgas Ma Ho Tondingku",
    album: "Masa Advent HKBP",
    masa: "advent",
    src: "/audio/ringgas-ma-ho-tondingku.mp3",
  },
  {
    judul: "Barita Na Uli",
    album: "Masa Advent HKBP",
    masa: "advent",
    src: "/audio/barita-na-uli.mp3",
  },

  // Masa Natal (25 Desember - awal Januari)
  {
    judul: "Sonang Ni Bornginna I",
    album: "Masa Natal HKBP",
    masa: "natal",
    src: "/audio/sonang-ni-bornginna-i.mp3",
  },
  {
    judul: "O Betlehem Etkata",
    album: "Masa Natal HKBP",
    masa: "natal",
    src: "/audio/o-betlehem-etkata.mp3",
  },

  // Masa Paskah / Umum
  {
    judul: "Sai Topat Ma Hamu Tuhan",
    album: "Kidung Pujian HKBP",
    masa: "umum",
    src: "/audio/sai-topat-ma-hamu-tuhan.mp3",
  },
];

function deteksiMasaSekarang(tanggal: Date = new Date()): {
  masa: MasaLagu;
  labelMasa: string;
} {
  const bulan = tanggal.getMonth() + 1; // 1 - 12
  const hari = tanggal.getDate();

  // Masa Advent: 1 - 24 Desember
  if (bulan === 12 && hari >= 1 && hari <= 24) {
    return { masa: "advent", labelMasa: "Masa Advent" };
  }

  // Masa Natal: 25 Desember - 6 Januari
  if ((bulan === 12 && hari >= 25) || (bulan === 1 && hari <= 6)) {
    return { masa: "natal", labelMasa: "Masa Natal" };
  }

  // Selain itu: Masa Umum / Tahun Gerejawi
  return { masa: "umum", labelMasa: "Masa Ibadah" };
}

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const infoMasa = deteksiMasaSekarang();
  const daftarLaguMasa = KOLEKSI_LAGU.filter((item) => item.masa === infoMasa.masa);
  const daftarAktif =
    daftarLaguMasa.length > 0 ? daftarLaguMasa : KOLEKSI_LAGU;

  const [indexLagu, setIndexLagu] = useState(0);
  const [muted, setMuted] = useState(true);
  const [memutar, setMemutar] = useState(false);

  const laguAktif = daftarAktif[indexLagu % daftarAktif.length] || daftarAktif[0];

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

  function gantiLaguBerikutnya() {
    setIndexLagu((prev) => (prev + 1) % daftarAktif.length);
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
        <div className="leading-tight max-w-[190px]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            {infoMasa.labelMasa} &bull; {muted ? "SENYAP" : "AKTIF"}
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