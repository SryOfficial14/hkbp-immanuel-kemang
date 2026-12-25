"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type MasaHKBP = "advent" | "natal" | "paskah" | "basic";

interface KonfigurasiMasa {
  masa: MasaHKBP;
  labelMasa: string;
  judulAlbum: string;
  src: string;
  perkiraanDurasiDetik: number;
}

const PUTAR_OTOMATIS_SAAT_INTERAKSI = true;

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
  const bulan = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const hari = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(tahun, bulan, hari);
}

function deteksiMasaHKBP(sekarang: Date = new Date()): KonfigurasiMasa {
  const tahun = sekarang.getFullYear();
  const bulan = sekarang.getMonth() + 1;
  const hari = sekarang.getDate();

  if (bulan === 12 && hari >= 1 && hari <= 24) {
    return {
      masa: "advent",
      labelMasa: "Masa Advent",
      judulAlbum: "Kumpulan Lagu Advent HKBP",
      src: "/audio/advent.mp3",
      perkiraanDurasiDetik: 600,
    };
  }

  if ((bulan === 12 && hari >= 25) || (bulan === 1 && hari <= 6)) {
    return {
      masa: "natal",
      labelMasa: "Masa Natal",
      judulAlbum: "Kumpulan Lagu Natal HKBP",
      src: "/audio/natal.mp3",
      perkiraanDurasiDetik: 600,
    };
  }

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
      perkiraanDurasiDetik: 600,
    };
  }

  return {
    masa: "basic",
    labelMasa: "Tahun Gerejawi",
    judulAlbum: "Kumpulan Lagu Ibadah HKBP",
    src: "/audio/basic.mp3",
    perkiraanDurasiDetik: 600,
  };
}

function hitungDetikRealtime(durasiDetik: number, sekarangMs: number = Date.now()): number {
  const durasiValid =
    Number.isFinite(durasiDetik) && durasiDetik > 1 ? durasiDetik : 600;
  const detikBerjalan = Math.floor(sekarangMs / 1000);
  return detikBerjalan % durasiValid;
}

export default function BackgroundMusic() {
  const pathname = usePathname();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [infoMasa, setInfoMasa] = useState<KonfigurasiMasa>(() => deteksiMasaHKBP());
  const [durasiAudio, setDurasiAudio] = useState<number>(
    infoMasa.perkiraanDurasiDetik
  );

  const [muted, setMuted] = useState<boolean>(true);
  const [memutar, setMemutar] = useState<boolean>(false);
  const [diaktifkanUser, setDiaktifkanUser] = useState<boolean>(false);

  function sinkronkanKeWaktuRealtime(paksa: boolean = false) {
    const el = audioRef.current;
    if (!el) return;

    const durasiAktual =
      Number.isFinite(el.duration) && el.duration > 1 ? el.duration : durasiAudio;
    const targetDetik = hitungDetikRealtime(durasiAktual);

    if (
      paksa ||
      !Number.isFinite(el.currentTime) ||
      Math.abs(el.currentTime - targetDetik) > 2
    ) {
      try {
        el.currentTime = targetDetik;
      } catch {
        /* Menunggu metadata siap */
      }
    }
  }

  // Pantau pergantian masa gerejawi secara berkala
  useEffect(() => {
    const intervalMasa = setInterval(() => {
      const terbaru = deteksiMasaHKBP(new Date());
      setInfoMasa((prev) => (prev.masa !== terbaru.masa ? terbaru : prev));
    }, 60000);

    return () => clearInterval(intervalMasa);
  }, []);

  // Jaga sinkronisasi waktu realtime antar pengguna secara berkala
  useEffect(() => {
    const timerSinkron = setInterval(() => {
      sinkronkanKeWaktuRealtime(false);
    }, 5000);

    return () => clearInterval(timerSinkron);
  }, [durasiAudio, infoMasa.src]);

  // Saat berpindah halaman atau metadata audio siap, samakan ke detik realtime
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const handleLoadedMetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 1) {
        setDurasiAudio(el.duration);
        sinkronkanKeWaktuRealtime(true);
      } else {
        sinkronkanKeWaktuRealtime(true);
      }
    };

    if (el.readyState >= 1) {
      handleLoadedMetadata();
    } else {
      el.addEventListener("loadedmetadata", handleLoadedMetadata, { once: true });
    }

    if (diaktifkanUser && !muted) {
      el.muted = false;
      el.play()
        .then(() => setMemutar(true))
        .catch(() => setMemutar(false));
    }

    return () => {
      el.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [pathname, infoMasa.src, diaktifkanUser, muted]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = muted;
  }, [muted]);

  async function lanjutkanPemutaran(tanpaSuara: boolean = false) {
    const el = audioRef.current;
    if (!el) return;

    try {
      sinkronkanKeWaktuRealtime(true);
      el.muted = tanpaSuara;
      setMuted(tanpaSuara);
      await el.play();
      setMemutar(true);
    } catch {
      setMemutar(false);
    }
  }

  // Lanjutkan otomatis pada interaksi pertama jika sebelumnya diaktifkan pengguna
  useEffect(() => {
    if (!PUTAR_OTOMATIS_SAAT_INTERAKSI) return;

    let diproses = false;

    function handleInteraksi() {
      if (diproses) return;
      diproses = true;
      setDiaktifkanUser(true);
      lanjutkanPemutaran(false);
      window.removeEventListener("pointerdown", handleInteraksi);
      window.removeEventListener("keydown", handleInteraksi);
    }

    window.addEventListener("pointerdown", handleInteraksi, { once: true });
    window.addEventListener("keydown", handleInteraksi, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleInteraksi);
      window.removeEventListener("keydown", handleInteraksi);
    };
  }, [pathname]);

  async function toggleMute(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const el = audioRef.current;
    if (!el) return;

    if (muted || !memutar) {
      setDiaktifkanUser(true);
      await lanjutkanPemutaran(false);
    } else {
      el.muted = true;
      setMuted(true);
    }
  }

  return (
    <div className="fixed bottom-[68px] left-4 z-40">
      <audio
        ref={audioRef}
        src={infoMasa.src}
        preload="metadata"
        loop
        muted={muted}
        onLoadedMetadata={() => {
          const el = audioRef.current;
          if (el && Number.isFinite(el.duration) && el.duration > 1) {
            setDurasiAudio(el.duration);
          }
          sinkronkanKeWaktuRealtime(true);
        }}
        onPlay={() => setMemutar(true)}
        onPause={() => setMemutar(false)}
        onError={() => {
          setMemutar(false);
        }}
      />

      <button
        type="button"
        onClick={toggleMute}
        className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-[#061c33]/95 text-white border border-amber-400/35 shadow-xl backdrop-blur-sm hover:bg-[#0a294a] transition text-left"
        aria-label={muted ? "Aktifkan suara musik latar" : "Bisukan musik latar"}
      >
        <span className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 text-xs shrink-0">
          {muted || !memutar ? "🔇" : "🎵"}
        </span>
        <div className="hidden sm:block leading-tight max-w-[180px]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            {infoMasa.labelMasa} &bull; {muted || !memutar ? "SENYAP" : "LIVE"}
          </p>
          <p className="text-xs font-semibold text-white truncate">
            {infoMasa.judulAlbum}
          </p>
          <p className="text-[10px] text-blue-200/80 truncate">
            HKBP Immanuel Kemang
          </p>
        </div>
        <span className="sm:hidden text-[11px] font-bold text-amber-200 pr-1">
          {muted || !memutar ? "Musik" : "Live"}
        </span>
      </button>
    </div>
  );
}