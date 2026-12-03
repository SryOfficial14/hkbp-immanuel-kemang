"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import alkitabMetadata from "@/data/alkitab-metadata.json";

type KategoriBuku =
  | "alkitab"
  | "buku-ende"
  | "buku-nyanyian"
  | "kidung-jemaat"
  | "ende-sekolah-minggu";

type KategoriNyanyian = Exclude<KategoriBuku, "alkitab">;
type VersiAlkitab = "toba" | "tb" | "nkjv";

interface KitabJsonItem {
  nomor_urut: number;
  indonesia: string;
  batak: string;
  inggris: string;
  ibrani: string;
  yunani: string;
  bahasa_asli: string;
  jumlah_chapter: number;
  jumlah_ayat_per_pasal: number[];
}

interface KitabDenganPerjanjian extends KitabJsonItem {
  perjanjian: "PL" | "PB";
}

interface AyatItem {
  nomor: number;
  teks: string;
}

interface LirikBlok {
  type: string;
  lines: string[];
}

interface LaguRingkas {
  nomorLagu: string;
  judul: string;
  tonalitas?: string | null;
  nomorBukuLagu?: string | null;
  notasiUrl?: string | null;
}

interface LaguDetail {
  nomorLagu: string;
  judul: string;
  lirik: LirikBlok[];
  tonalitas?: string | null;
  nomorBukuLagu?: string | null;
  tahun?: string | number | null;
  pengarang?: string | null;
  sumber?: string | null;
  keterangan?: string | null;
  audioOleh?: string | null;
  lirikOleh?: string | null;
  notasiUrl?: string | null;
  midiUrl?: string | null;
}

const SEMUA_KITAB: KitabDenganPerjanjian[] = [
  ...(alkitabMetadata.perjanjian_lama as KitabJsonItem[]).map((k) => ({
    ...k,
    perjanjian: "PL" as const,
  })),
  ...(alkitabMetadata.perjanjian_baru as KitabJsonItem[]).map((k) => ({
    ...k,
    perjanjian: "PB" as const,
  })),
];

const META_NYANYIAN: Record<
  KategoriNyanyian,
  { judul: string; singkatan: string; totalBawaan: number }
> = {
  "buku-ende": {
    judul: "Buku Ende",
    singkatan: "BE",
    totalBawaan: 864,
  },
  "buku-nyanyian": {
    judul: "Buku Nyanyian",
    singkatan: "BN",
    totalBawaan: 865,
  },
  "kidung-jemaat": {
    judul: "Kidung Jemaat",
    singkatan: "KJ",
    totalBawaan: 478,
  },
  "ende-sekolah-minggu": {
    judul: "Ende Sekolah Minggu",
    singkatan: "ESM",
    totalBawaan: 348,
  },
};

const TAB_KOLEKSI: { id: KategoriBuku; label: string }[] = [
  { id: "alkitab", label: "Alkitab" },
  { id: "buku-ende", label: "Buku Ende" },
  { id: "buku-nyanyian", label: "Buku Nyanyian" },
  { id: "kidung-jemaat", label: "Kidung Jemaat" },
  { id: "ende-sekolah-minggu", label: "Ende Sekolah Minggu" },
];

export default function BukuDigitalContent() {
  const searchParams = useSearchParams();
  const paramKategori = searchParams.get("kategori") as KategoriBuku | null;

  const [kategoriAktif, setKategoriAktif] = useState<KategoriBuku>("alkitab");

  // --- STATE ALKITAB ---
  const [versiAlkitab, setVersiAlkitab] = useState<VersiAlkitab>("toba");
  const [kitabAktif, setKitabAktif] = useState<KitabDenganPerjanjian>(
    SEMUA_KITAB[0]
  );
  const [pasalAktif, setPasalAktif] = useState<number>(1);
  const [cariKitab, setCariKitab] = useState<string>("");
  const [memuatAyat, setMemuatAyat] = useState<boolean>(false);
  const [perikopAktif, setPerikopAktif] = useState<string>("");
  const [daftarAyat, setDaftarAyat] = useState<AyatItem[]>([]);
  const [tersalinBacaan, setTersalinBacaan] = useState<boolean>(false);
  const [pemicuMuatAlkitab, setPemicuMuatAlkitab] = useState<number>(0);

  // --- STATE BUKU NYANYIAN ---
  const [cariLagu, setCariLagu] = useState<string>("");
  const [daftarLagu, setDaftarLagu] = useState<LaguRingkas[]>([]);
  const [memuatDaftarLagu, setMemuatDaftarLagu] = useState<boolean>(false);
  const [laguAktif, setLaguAktif] = useState<LaguRingkas | null>(null);
  const [detailLagu, setDetailLagu] = useState<LaguDetail | null>(null);
  const [memuatDetailLagu, setMemuatDetailLagu] = useState<boolean>(false);
  const [tampilkanNotasi, setTampilkanNotasi] = useState<boolean>(true);
  const [notasiError, setNotasiError] = useState<boolean>(false);
  const [tersalinLirik, setTersalinLirik] = useState<boolean>(false);

  useEffect(() => {
    if (
      paramKategori &&
      TAB_KOLEKSI.some((tab) => tab.id === paramKategori)
    ) {
      setKategoriAktif(paramKategori);
    }
  }, [paramKategori]);

  // Muat ayat Alkitab saat kitab, pasal, atau versi berubah
  useEffect(() => {
    if (kategoriAktif !== "alkitab") return;

    let aktif = true;
    async function muatAyat() {
      setMemuatAyat(true);
      setDaftarAyat([]);
      setPerikopAktif("");

      try {
        const params = new URLSearchParams({
          kategori: "alkitab",
          bookId: String(kitabAktif.nomor_urut),
          kitab: kitabAktif.indonesia,
          kitabEn: kitabAktif.inggris,
          pasal: String(pasalAktif),
          versi: versiAlkitab,
        });

        const res = await fetch(`/api/buku-digital?${params.toString()}`);
        const data = await res.json();

        if (!aktif) return;
        setPerikopAktif(data.perikop || "");
        setDaftarAyat(Array.isArray(data.ayat) ? data.ayat : []);
      } catch {
        if (aktif) {
          setPerikopAktif("");
          setDaftarAyat([]);
        }
      } finally {
        if (aktif) setMemuatAyat(false);
      }
    }

    muatAyat();
    return () => {
      aktif = false;
    };
  }, [kategoriAktif, kitabAktif, pasalAktif, versiAlkitab, pemicuMuatAlkitab]);

  // Muat daftar lagu resmi dari API HKBP saat pindah tab nyanyian
  useEffect(() => {
    if (kategoriAktif === "alkitab") return;

    const kategoriNow: KategoriNyanyian = kategoriAktif;
    const meta = META_NYANYIAN[kategoriNow];

    setCariLagu("");
    setLaguAktif(null);
    setDetailLagu(null);
    setNotasiError(false);

    let aktif = true;
    async function muatDaftar() {
      setMemuatDaftarLagu(true);
      try {
        const res = await fetch(
          `/api/buku-digital?kategori=${encodeURIComponent(
            kategoriNow
          )}&mode=daftar`
        );
        const data = await res.json();
        if (!aktif) return;

        if (data.ok && Array.isArray(data.daftar) && data.daftar.length > 0) {
          setDaftarLagu(data.daftar as LaguRingkas[]);
        } else {
          // Cadangan daftar bernomor bila daftar awal gagal dimuat
          const cadangan: LaguRingkas[] = Array.from(
            { length: meta.totalBawaan },
            (_, idx) => ({
              nomorLagu: String(idx + 1),
              judul: `${meta.judul.toUpperCase()} NO. ${idx + 1}`,
            })
          );
          setDaftarLagu(cadangan);
        }
      } catch {
        if (aktif) {
          const cadangan: LaguRingkas[] = Array.from(
            { length: meta.totalBawaan },
            (_, idx) => ({
              nomorLagu: String(idx + 1),
              judul: `${meta.judul.toUpperCase()} NO. ${idx + 1}`,
            })
          );
          setDaftarLagu(cadangan);
        }
      } finally {
        if (aktif) setMemuatDaftarLagu(false);
      }
    }

    muatDaftar();
    return () => {
      aktif = false;
    };
  }, [kategoriAktif]);

  async function bukaDetailLagu(item: LaguRingkas) {
    if (kategoriAktif === "alkitab") return;
    setLaguAktif(item);
    setDetailLagu(null);
    setMemuatDetailLagu(true);
    setNotasiError(false);

    try {
      const params = new URLSearchParams({
        kategori: kategoriAktif,
        mode: "detail",
        nomor: item.nomorLagu,
      });
      const res = await fetch(`/api/buku-digital?${params.toString()}`);
      const data = await res.json();

      if (data.ok && data.detail) {
        setDetailLagu(data.detail as LaguDetail);
      } else {
        setDetailLagu(null);
      }
    } catch {
      setDetailLagu(null);
    } finally {
      setMemuatDetailLagu(false);
    }
  }

  function namaKitabSesuaiVersi(kitab: KitabDenganPerjanjian): string {
    if (versiAlkitab === "toba") return kitab.batak;
    if (versiAlkitab === "tb") return kitab.indonesia;
    return kitab.inggris;
  }

  const kitabTersaring = useMemo(() => {
    const q = cariKitab.trim().toLowerCase();
    if (!q) return SEMUA_KITAB;
    return SEMUA_KITAB.filter(
      (k) =>
        k.batak.toLowerCase().includes(q) ||
        k.indonesia.toLowerCase().includes(q) ||
        k.inggris.toLowerCase().includes(q) ||
        k.bahasa_asli.toLowerCase().includes(q)
    );
  }, [cariKitab]);

  const kitabPL = useMemo(
    () => kitabTersaring.filter((k) => k.perjanjian === "PL"),
    [kitabTersaring]
  );
  const kitabPB = useMemo(
    () => kitabTersaring.filter((k) => k.perjanjian === "PB"),
    [kitabTersaring]
  );

  const laguTersaring = useMemo(() => {
    const q = cariLagu.trim().toLowerCase();
    if (!q) return daftarLagu;
    return daftarLagu.filter(
      (l) =>
        l.nomorLagu.toLowerCase().includes(q) ||
        l.judul.toLowerCase().includes(q) ||
        (l.nomorBukuLagu && l.nomorBukuLagu.toLowerCase().includes(q))
    );
  }, [daftarLagu, cariLagu]);

  const indeksLaguAktif = useMemo(() => {
    if (!laguAktif) return -1;
    return daftarLagu.findIndex((l) => l.nomorLagu === laguAktif.nomorLagu);
  }, [daftarLagu, laguAktif]);

  async function salinTeksBacaan() {
    if (daftarAyat.length === 0) return;
    const namaKitab = namaKitabSesuaiVersi(kitabAktif);
    const isi =
      `${namaKitab} ${pasalAktif}\n\n` +
      daftarAyat.map((a) => `${a.nomor}. ${a.teks}`).join("\n");

    try {
      await navigator.clipboard.writeText(isi);
      setTersalinBacaan(true);
      setTimeout(() => setTersalinBacaan(false), 2000);
    } catch {
      /* Abaikan */
    }
  }

  async function salinLirikLagu() {
    if (!detailLagu || kategoriAktif === "alkitab") return;
    const singkatan = META_NYANYIAN[kategoriAktif].singkatan;
    let nomorBait = 0;

    const blokTeks = detailLagu.lirik.map((blok) => {
      if (blok.type === "reff" || blok.type === "chorus") {
        return `Reff:\n${blok.lines.join("\n")}`;
      }
      nomorBait += 1;
      return `${nomorBait}.\n${blok.lines.join("\n")}`;
    });

    const isi = `${singkatan}. No. ${detailLagu.nomorLagu} - ${detailLagu.judul}\n\n${blokTeks.join(
      "\n\n"
    )}`;

    try {
      await navigator.clipboard.writeText(isi);
      setTersalinLirik(true);
      setTimeout(() => setTersalinLirik(false), 2000);
    } catch {
      /* Abaikan */
    }
  }

  const jumlahAyatPasalIni =
    kitabAktif.jumlah_ayat_per_pasal[pasalAktif - 1] || 0;

  const urlNotasiAktif =
    detailLagu?.notasiUrl || laguAktif?.notasiUrl || null;
  const tonalitasAktif =
    detailLagu?.tonalitas || laguAktif?.tonalitas || null;
  const nomorBlAktif =
    detailLagu?.nomorBukuLagu || laguAktif?.nomorBukuLagu || null;

  return (
    <div className="w-full bg-white flex-1 flex flex-col">
      {/* Bar Navigasi Cepat 5 Koleksi Buku Digital */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
          {TAB_KOLEKSI.map((tab) => {
            const aktif = tab.id === kategoriAktif;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKategoriAktif(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  aktif
                    ? "bg-[#1d4ed8] text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          TAMPILAN 1: PEMBACA ALKITAB (BATAK TOBA, INDONESIA TB, ENGLISH NKJV)
         ===================================================================== */}
      {kategoriAktif === "alkitab" && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar Kiri */}
          <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col">
            <div className="p-4 border-b border-slate-200 space-y-3">
              <h1 className="text-xl font-extrabold text-slate-900">Alkitab</h1>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "toba", label: "Batak Toba" },
                    { id: "tb", label: "Indonesia (TB)" },
                    { id: "nkjv", label: "English (NKJV)" },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVersiAlkitab(v.id)}
                    className={`px-2 py-2 rounded-lg text-[11px] font-bold transition text-center leading-tight ${
                      versiAlkitab === v.id
                        ? "bg-[#1d4ed8] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={cariKitab}
                onChange={(e) => setCariKitab(e.target.value)}
                placeholder="Cari kitab..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>

            <div className="overflow-y-auto max-h-[260px] lg:max-h-[calc(100vh-240px)]">
              {kitabPL.length > 0 && (
                <div>
                  <p className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-white sticky top-0 border-b border-slate-100">
                    PERJANJIAN LAMA
                  </p>
                  {kitabPL.map((kitab) => {
                    const terpilih =
                      kitab.nomor_urut === kitabAktif.nomor_urut;
                    return (
                      <button
                        key={kitab.nomor_urut}
                        type="button"
                        onClick={() => {
                          setKitabAktif(kitab);
                          setPasalAktif(1);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition border-b border-slate-100/80 ${
                          terpilih
                            ? "bg-blue-50/90 text-[#1d4ed8] font-semibold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {namaKitabSesuaiVersi(kitab)}
                      </button>
                    );
                  })}
                </div>
              )}

              {kitabPB.length > 0 && (
                <div>
                  <p className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-white sticky top-0 border-b border-slate-100">
                    PERJANJIAN BARU
                  </p>
                  {kitabPB.map((kitab) => {
                    const terpilih =
                      kitab.nomor_urut === kitabAktif.nomor_urut;
                    return (
                      <button
                        key={kitab.nomor_urut}
                        type="button"
                        onClick={() => {
                          setKitabAktif(kitab);
                          setPasalAktif(1);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition border-b border-slate-100/80 ${
                          terpilih
                            ? "bg-blue-50/90 text-[#1d4ed8] font-semibold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {namaKitabSesuaiVersi(kitab)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Kolom Kanan: Bar Pasal & Teks Ayat */}
          <div className="lg:col-span-9 xl:col-span-10 flex flex-col bg-white">
            <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200 flex items-center gap-3 bg-white">
              <div className="font-bold text-sm text-slate-900 shrink-0 leading-tight">
                {namaKitabSesuaiVersi(kitabAktif)}
              </div>

              <div className="flex-1 overflow-x-auto flex items-center gap-1.5 py-1">
                {Array.from(
                  { length: kitabAktif.jumlah_chapter },
                  (_, idx) => idx + 1
                ).map((noPasal) => {
                  const aktif = noPasal === pasalAktif;
                  return (
                    <button
                      key={noPasal}
                      type="button"
                      onClick={() => setPasalAktif(noPasal)}
                      className={`min-w-[34px] h-8 px-2 rounded-lg text-xs font-semibold transition shrink-0 ${
                        aktif
                          ? "bg-[#1d4ed8] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {noPasal}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 text-slate-500">
                <button
                  type="button"
                  disabled={pasalAktif <= 1}
                  onClick={() => setPasalAktif((p) => Math.max(1, p - 1))}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center font-bold"
                  aria-label="Pasal sebelumnya"
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  disabled={pasalAktif >= kitabAktif.jumlah_chapter}
                  onClick={() =>
                    setPasalAktif((p) =>
                      Math.min(kitabAktif.jumlah_chapter, p + 1)
                    )
                  }
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center font-bold"
                  aria-label="Pasal berikutnya"
                >
                  &rsaquo;
                </button>
                {daftarAyat.length > 0 && (
                  <button
                    type="button"
                    onClick={salinTeksBacaan}
                    className="px-2.5 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    title="Salin ayat pasal ini"
                  >
                    {tersalinBacaan ? "Tersalin" : "Salin"}
                  </button>
                )}
              </div>
            </div>

            <div className="p-6 sm:p-12 flex-1 overflow-y-auto max-h-[calc(100vh-220px)]">
              <div className="max-w-3xl mx-auto space-y-6">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-900">
                    {namaKitabSesuaiVersi(kitabAktif)} {pasalAktif}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {kitabAktif.bahasa_asli} &bull; {jumlahAyatPasalIni} Ayat
                  </p>
                  {perikopAktif && (
                    <p className="text-sm sm:text-base italic text-slate-600 mt-4 leading-relaxed">
                      {perikopAktif}
                    </p>
                  )}
                </div>

                {memuatAyat ? (
                  <div className="py-10 flex items-center gap-3 text-sm text-slate-500">
                    <span className="w-5 h-5 border-2 border-slate-300 border-t-[#1d4ed8] rounded-full animate-spin" />
                    <span>
                      Memuat {namaKitabSesuaiVersi(kitabAktif)} {pasalAktif}...
                    </span>
                  </div>
                ) : daftarAyat.length > 0 ? (
                  <div className="space-y-4 pt-1">
                    {daftarAyat.map((item) => (
                      <p
                        key={item.nomor}
                        className="text-base sm:text-lg text-slate-800 leading-relaxed flex items-baseline gap-4"
                      >
                        <span className="text-xs font-medium text-slate-400 select-none w-5 shrink-0 text-right">
                          {item.nomor}
                        </span>
                        <span>{item.teks}</span>
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                    <p className="text-sm font-semibold text-slate-900">
                      Teks {namaKitabSesuaiVersi(kitabAktif)} Pasal {pasalAktif}{" "}
                      belum termuat.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPemicuMuatAlkitab((n) => n + 1)}
                      className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-blue-700 transition"
                    >
                      Muat Ulang Pasal Ini
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAMPILAN 2: PEMBACA BUKU ENDE / BN / KJ / ENDE SEKOLAH MINGGU
         ===================================================================== */}
      {kategoriAktif !== "alkitab" && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar Kiri: Daftar Lagu */}
          <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col">
            <div className="p-4 border-b border-slate-200 space-y-2.5">
              <h1 className="text-xl font-extrabold text-slate-900">
                {META_NYANYIAN[kategoriAktif].judul}
              </h1>

              <input
                type="text"
                value={cariLagu}
                onChange={(e) => setCariLagu(e.target.value)}
                placeholder={`Cari judul atau nomor ${META_NYANYIAN[kategoriAktif].singkatan}...`}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-[#1d4ed8]"
              />

              <p className="text-xs text-slate-500">
                {memuatDaftarLagu
                  ? "Memuat daftar lagu dari API HKBP..."
                  : `${laguTersaring.length} lagu`}
              </p>
            </div>

            <div className="overflow-y-auto max-h-[300px] lg:max-h-[calc(100vh-250px)] divide-y divide-slate-100">
              {laguTersaring.map((lagu) => {
                const terpilih = laguAktif?.nomorLagu === lagu.nomorLagu;
                return (
                  <button
                    key={lagu.nomorLagu}
                    type="button"
                    onClick={() => bukaDetailLagu(lagu)}
                    className={`w-full text-left px-4 py-3 transition flex items-start gap-3.5 ${
                      terpilih
                        ? "bg-blue-50/90 text-[#1d4ed8] font-bold"
                        : "hover:bg-slate-50 text-slate-800"
                    }`}
                  >
                    <span className="text-xs font-bold text-[#1d4ed8] w-10 shrink-0 pt-0.5">
                      {lagu.nomorLagu}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-semibold uppercase tracking-wide leading-snug">
                        {lagu.judul}
                      </p>
                      {(lagu.tonalitas || lagu.nomorBukuLagu) && (
                        <p className="text-[11px] text-slate-400 mt-0.5 font-normal">
                          {[
                            lagu.tonalitas,
                            lagu.nomorBukuLagu
                              ? `BL ${lagu.nomorBukuLagu}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Kolom Kanan: Notasi & Lirik Terstruktur */}
          <div className="lg:col-span-8 xl:col-span-9 flex flex-col bg-white">
            {!laguAktif ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {META_NYANYIAN[kategoriAktif].judul}
                </h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  Pilih lagu dari daftar di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="p-6 sm:p-12 flex-1 overflow-y-auto max-h-[calc(100vh-190px)]">
                <div className="max-w-3xl mx-auto space-y-6">
                  {/* Header Lagu */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-[#1d4ed8] text-xs font-extrabold">
                          {META_NYANYIAN[kategoriAktif].singkatan}. No.{" "}
                          {laguAktif.nomorLagu}
                        </span>
                        {tonalitasAktif && (
                          <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                            {tonalitasAktif}
                          </span>
                        )}
                        {nomorBlAktif && (
                          <span className="inline-block px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-semibold">
                            BL No. {nomorBlAktif}
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2.5">
                        {detailLagu?.judul || laguAktif.judul}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {urlNotasiAktif && !notasiError && (
                        <button
                          type="button"
                          onClick={() => setTampilkanNotasi((v) => !v)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {tampilkanNotasi ? "Sembunyikan Notasi" : "Tampilkan Notasi"}
                        </button>
                      )}
                      {detailLagu && detailLagu.lirik.length > 0 && (
                        <button
                          type="button"
                          onClick={salinLirikLagu}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {tersalinLirik ? "Tersalin" : "Salin Lirik"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={indeksLaguAktif <= 0}
                        onClick={() => {
                          if (indeksLaguAktif > 0) {
                            bukaDetailLagu(daftarLagu[indeksLaguAktif - 1]);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        &larr; Sebelumnya
                      </button>
                      <button
                        type="button"
                        disabled={
                          indeksLaguAktif === -1 ||
                          indeksLaguAktif >= daftarLagu.length - 1
                        }
                        onClick={() => {
                          if (
                            indeksLaguAktif >= 0 &&
                            indeksLaguAktif < daftarLagu.length - 1
                          ) {
                            bukaDetailLagu(daftarLagu[indeksLaguAktif + 1]);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        Berikutnya &rarr;
                      </button>
                    </div>
                  </div>

                  {/* Gambar Notasi Musik (.webp dari API HKBP) */}
                  {urlNotasiAktif && tampilkanNotasi && !notasiError && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
                      <img
                        src={urlNotasiAktif}
                        alt={`Notasi ${detailLagu?.judul || laguAktif.judul}`}
                        referrerPolicy="no-referrer"
                        onError={() => setNotasiError(true)}
                        className="w-full h-auto rounded-lg mx-auto"
                      />
                    </div>
                  )}

                  {/* Isi Lirik Terstruktur (Verse & Reff) */}
                  {memuatDetailLagu ? (
                    <div className="py-10 flex items-center gap-3 text-sm text-slate-500">
                      <span className="w-5 h-5 border-2 border-slate-300 border-t-[#1d4ed8] rounded-full animate-spin" />
                      <span>
                        Memuat lirik {META_NYANYIAN[kategoriAktif].singkatan}.
                        No. {laguAktif.nomorLagu}...
                      </span>
                    </div>
                  ) : detailLagu && detailLagu.lirik.length > 0 ? (
                    <div className="space-y-6">
                      {(() => {
                        let hitungBait = 0;
                        return detailLagu.lirik.map((blok, idx) => {
                          const isReff =
                            blok.type === "reff" ||
                            blok.type === "chorus" ||
                            blok.type === "koor";

                          if (!isReff) {
                            hitungBait += 1;
                          }

                          if (isReff) {
                            return (
                              <div
                                key={idx}
                                className="pl-4 border-l-4 border-amber-400 bg-amber-50/40 py-2.5 pr-3 rounded-r-xl space-y-1"
                              >
                                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                                  Reff
                                </p>
                                {blok.lines.map((line, lIdx) => (
                                  <p
                                    key={lIdx}
                                    className="text-base sm:text-lg italic text-slate-800 leading-relaxed"
                                  >
                                    {line}
                                  </p>
                                ))}
                              </div>
                            );
                          }

                          return (
                            <div
                              key={idx}
                              className="flex items-start gap-4"
                            >
                              <span className="text-sm font-bold text-[#1d4ed8] w-6 shrink-0 pt-1 text-right">
                                {hitungBait}.
                              </span>
                              <div className="space-y-1 flex-1">
                                {blok.lines.map((line, lIdx) => (
                                  <p
                                    key={lIdx}
                                    className="text-base sm:text-lg text-slate-800 leading-relaxed"
                                  >
                                    {line}
                                  </p>
                                ))}
                              </div>
                            </div>
                          );
                        });
                      })()}

                      {/* Informasi Tambahan / Kredit Lagu */}
                      {(detailLagu.pengarang ||
                        detailLagu.tahun ||
                        detailLagu.sumber ||
                        detailLagu.lirikOleh ||
                        detailLagu.audioOleh ||
                        detailLagu.keterangan) && (
                        <div className="pt-5 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                          {detailLagu.pengarang && (
                            <p>
                              <span className="font-semibold text-slate-700">
                                Pengarang:
                              </span>{" "}
                              {detailLagu.pengarang}
                              {detailLagu.tahun ? ` (${detailLagu.tahun})` : ""}
                            </p>
                          )}
                          {detailLagu.sumber && (
                            <p>
                              <span className="font-semibold text-slate-700">
                                Sumber:
                              </span>{" "}
                              {detailLagu.sumber}
                            </p>
                          )}
                          {detailLagu.lirikOleh && (
                            <p>
                              <span className="font-semibold text-slate-700">
                                Lirik oleh:
                              </span>{" "}
                              {detailLagu.lirikOleh}
                            </p>
                          )}
                          {detailLagu.audioOleh && (
                            <p>
                              <span className="font-semibold text-slate-700">
                                Audio oleh:
                              </span>{" "}
                              {detailLagu.audioOleh}
                            </p>
                          )}
                          {detailLagu.keterangan && (
                            <p>
                              <span className="font-semibold text-slate-700">
                                Keterangan:
                              </span>{" "}
                              {detailLagu.keterangan}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                      <p className="text-sm font-semibold text-slate-900">
                        Lirik {META_NYANYIAN[kategoriAktif].judul} Nomor{" "}
                        {laguAktif.nomorLagu} belum berhasil dimuat dari server
                        HKBP.
                      </p>
                      <button
                        type="button"
                        onClick={() => bukaDetailLagu(laguAktif)}
                        className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-blue-700 transition"
                      >
                        Muat Ulang Lagu Ini
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}