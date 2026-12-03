"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

interface AlmanakItem {
  tanggal: string; // YYYY-MM-DD
  namaMinggu?: string | null;
  topik?: string | null;
  warnaLiturgi?: string | null;
  ayatHarianRef?: string | null;
  ayatHarianTeks?: string | null;
  bacaanPagiRef?: string | null;
  bacaanPagiTeks?: string | null;
  bacaanMalamRef?: string | null;
  bacaanMalamTeks?: string | null;
  bukuEnde?: string | null;
  doaSingkat?: string | null;
}

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const NAMA_HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_HARI_LENGKAP = [
  "MINGGU",
  "SENIN",
  "SELASA",
  "RABU",
  "KAMIS",
  "JUMAT",
  "SABTU",
];

function formatKeyTanggal(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

/**
 * Memecah teks ayat yang menyatu dalam satu paragraf (mis. "14. Sebab itu... 15. Karena...")
 * menjadi daftar ayat terpisah agar jauh lebih rapi dan nyaman dibaca.
 */
function pecahAyatPerBaris(teks?: string | null): { nomor: string; isi: string }[] {
  if (!teks) return [];
  const bersih = teks.replace(/\s+/g, " ").trim();
  if (!bersih) return [];

  // Pecah berdasarkan pola nomor ayat di awal atau setelah spasi (mis. "14. " atau "15 ")
  const bagian = bersih.split(/(?=(?:^|\s)\d{1,3}\.\s)/g).map((s) => s.trim()).filter(Boolean);

  if (bagian.length <= 1) {
    return [{ nomor: "", isi: bersih }];
  }

  return bagian.map((item) => {
    const cocok = item.match(/^(\d{1,3})\.\s+([\s\S]+)$/);
    if (cocok) {
      return { nomor: cocok[1], isi: cocok[2].trim() };
    }
    return { nomor: "", isi: item };
  });
}

function normalisasiDataAlmanak(raw: unknown): Record<string, AlmanakItem> {
  const peta: Record<string, AlmanakItem> = {};
  let list: unknown[] = [];

  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) list = obj.data;
    else if (Array.isArray(obj.items)) list = obj.items;
    else if (Array.isArray(obj.almanak)) list = obj.almanak;
  }

  for (const rowRaw of list) {
    if (!rowRaw || typeof rowRaw !== "object") continue;
    const row = rowRaw as Record<string, unknown>;

    const tglRaw = String(row.tanggal ?? row.date ?? row.tgl ?? "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tglRaw)) continue;

    peta[tglRaw] = {
      tanggal: tglRaw,
      namaMinggu: row.namaMinggu ? String(row.namaMinggu) : null,
      topik: row.topik ? String(row.topik) : null,
      warnaLiturgi: row.warnaLiturgi ? String(row.warnaLiturgi) : null,
      ayatHarianRef: String(
        row.ayatHarianRef ?? row.nats ?? row.ayatHarian ?? row.evangelium ?? ""
      ).trim() || null,
      ayatHarianTeks: String(
        row.ayatHarianTeks ?? row.isiAyatHarian ?? row.teksNats ?? ""
      ).trim() || null,
      bacaanPagiRef: String(
        row.bacaanPagiRef ?? row.bacaanPagi ?? row.manogot ?? ""
      ).trim() || null,
      bacaanPagiTeks: String(
        row.bacaanPagiTeks ?? row.isiBacaanPagi ?? ""
      ).trim() || null,
      bacaanMalamRef: String(
        row.bacaanMalamRef ?? row.bacaanMalam ?? row.bodari ?? ""
      ).trim() || null,
      bacaanMalamTeks: String(
        row.bacaanMalamTeks ?? row.isiBacaanMalam ?? ""
      ).trim() || null,
      bukuEnde: String(
        row.bukuEnde ?? row.ende ?? row.nyanyian ?? ""
      ).trim() || null,
      doaSingkat: String(
        row.doaSingkat ?? row.doa ?? "Tuhan, tuntunlah langkah dan keluarga kami hari ini oleh firman-Mu. Amin."
      ).trim(),
    };
  }

  return peta;
}

export default function KalenderAlmanak() {
  const hariIni = useMemo(() => new Date(), []);
  const keyHariIni = formatKeyTanggal(
    hariIni.getFullYear(),
    hariIni.getMonth(),
    hariIni.getDate()
  );

  const [tahunTampil, setTahunTampil] = useState<number>(hariIni.getFullYear());
  const [bulanTampil, setBulanTampil] = useState<number>(hariIni.getMonth());
  const [tanggalDipilih, setTanggalDipilih] = useState<string>(keyHariIni);
  const [tabBacaan, setTabBacaan] = useState<"semua" | "pagi" | "malam">("semua");

  const [dataBulan, setDataBulan] = useState<Record<string, AlmanakItem>>({});
  const [memuat, setMemuat] = useState<boolean>(false);

  // Muat data Almanak HKBP per bulan
  useEffect(() => {
    let aktif = true;
    async function muatAlmanak() {
      setMemuat(true);
      try {
        const bulanAngka = bulanTampil + 1;
        const res = await fetch(
          `https://api.hkbp.or.id/api/v1/almanak?month=${bulanAngka}&year=${tahunTampil}`
        );
        if (res.ok) {
          const json = await res.json();
          if (aktif) {
            setDataBulan(normalisasiDataAlmanak(json));
          }
        }
      } catch {
        /* Tetap tampilkan kerangka tanggal jika jaringan sibuk */
      } finally {
        if (aktif) setMemuat(false);
      }
    }

    muatAlmanak();
    return () => {
      aktif = false;
    };
  }, [bulanTampil, tahunTampil]);

  const gridHari = useMemo(() => {
    const hariPertama = new Date(tahunTampil, bulanTampil, 1).getDay();
    const jumlahHari = new Date(tahunTampil, bulanTampil + 1, 0).getDate();
    const sel: (number | null)[] = [];

    for (let i = 0; i < hariPertama; i++) {
      sel.push(null);
    }
    for (let d = 1; d <= jumlahHari; d++) {
      sel.push(d);
    }
    return sel;
  }, [tahunTampil, bulanTampil]);

  const infoTanggalDipilih = useMemo(() => {
    const [y, m, d] = tanggalDipilih.split("-").map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return {
      tahun: y || tahunTampil,
      bulanNama: (NAMA_BULAN[(m || 1) - 1] || "").toUpperCase(),
      hariAngka: d || 1,
      hariNama: NAMA_HARI_LENGKAP[dt.getDay()] || "",
    };
  }, [tanggalDipilih, tahunTampil]);

  const almanakAktif: AlmanakItem | null = dataBulan[tanggalDipilih] || null;
  const ayatPagiList = useMemo(
    () => pecahAyatPerBaris(almanakAktif?.bacaanPagiTeks),
    [almanakAktif?.bacaanPagiTeks]
  );
  const ayatMalamList = useMemo(
    () => pecahAyatPerBaris(almanakAktif?.bacaanMalamTeks),
    [almanakAktif?.bacaanMalamTeks]
  );

  function gantiBulan(selisih: number) {
    const dt = new Date(tahunTampil, bulanTampil + selisih, 1);
    setTahunTampil(dt.getFullYear());
    setBulanTampil(dt.getMonth());
  }

  function kembaliKeHariIni() {
    setTahunTampil(hariIni.getFullYear());
    setBulanTampil(hariIni.getMonth());
    setTanggalDipilih(keyHariIni);
  }

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* =================================================================
            KOLOM KIRI: SIDEBAR KALENDER (STICKY & PROPORSIONAL)
           ================================================================= */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-[#061c33] text-white rounded-2xl border border-white/10 shadow-xl p-5 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              ALMANAK HKBP &bull; {tahunTampil}
            </p>
            <h1 className="text-xl font-extrabold mt-1">
              Renungan &amp; Ayat Harian
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Hanya menampilkan hari ini dan tanggal sebelumnya.
            </p>
          </div>

          {/* Kontrol Navigasi Bulan */}
          <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-3 py-2">
            <button
              type="button"
              onClick={() => gantiBulan(-1)}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-200 font-bold transition"
              aria-label="Bulan sebelumnya"
            >
              &lsaquo;
            </button>
            <span className="text-sm font-bold tracking-wide">
              {NAMA_BULAN[bulanTampil]} {tahunTampil}
            </span>
            <button
              type="button"
              onClick={() => gantiBulan(1)}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-200 font-bold transition"
              aria-label="Bulan berikutnya"
            >
              &rsaquo;
            </button>
          </div>

          {/* Grid Tanggal */}
          <div>
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {NAMA_HARI_SINGKAT.map((h) => (
                <span
                  key={h}
                  className="text-[11px] font-bold text-amber-400/90 py-1"
                >
                  {h}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {gridHari.map((tgl, idx) => {
                if (tgl === null) {
                  return <span key={`kosong-${idx}`} className="h-9" />;
                }

                const key = formatKeyTanggal(tahunTampil, bulanTampil, tgl);
                const terkunci = key > keyHariIni;
                const dipilih = key === tanggalDipilih;
                const adalahHariIni = key === keyHariIni;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={terkunci}
                    onClick={() => setTanggalDipilih(key)}
                    className={`h-9 rounded-lg text-xs font-bold transition flex items-center justify-center ${
                      dipilih
                        ? "bg-amber-400 text-[#061c33] shadow-sm"
                        : terkunci
                        ? "text-slate-600 cursor-not-allowed"
                        : adalahHariIni
                        ? "border border-amber-400 text-amber-300 hover:bg-white/10"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {tgl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tombol Kembali & Legenda */}
          <div className="pt-2 border-t border-white/10 space-y-3">
            <button
              type="button"
              onClick={kembaliKeHariIni}
              className="w-full py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-sm"
            >
              Kembali ke Hari Ini
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-300 px-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                Dipilih
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-amber-400" />
                Hari Ini
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                Terkunci
              </span>
            </div>
          </div>
        </aside>

        {/* =================================================================
            KOLOM KANAN: HERO AYAT HARIAN + BACAAN PAGI & MALAM TERSTRUKTUR
           ================================================================= */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. KARTU ATAS (BIRU DONGKER): TANGGAL + AYAT HARIAN RINGKAS */}
          <section className="bg-[#061c33] text-white rounded-2xl border border-white/10 shadow-xl p-6 sm:p-7 space-y-5">
            {/* Baris Header Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                HORAS &bull; ALMANAK HKBP IMMANUEL KEMANG
              </p>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {almanakAktif?.warnaLiturgi || "Na Rata"} &bull; ALMANAK HKBP
              </span>
            </div>

            {/* Konten Utama Hero: Kotak Tanggal + Ayat Harian */}
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {/* Kotak Tanggal Vertikal */}
              <div className="w-full sm:w-28 shrink-0 rounded-2xl bg-white/5 border border-white/10 py-4 px-3 text-center flex sm:flex-col items-center justify-center gap-2 sm:gap-0.5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                  {infoTanggalDipilih.bulanNama}
                </span>
                <span className="text-4xl font-extrabold leading-none sm:my-1">
                  {infoTanggalDipilih.hariAngka}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  {infoTanggalDipilih.hariNama}
                </span>
                <span className="text-[11px] text-slate-400">
                  {infoTanggalDipilih.tahun}
                </span>
              </div>

              {/* Teks Nats / Ayat Harian */}
              <div className="flex-1 space-y-3 min-w-0">
                {almanakAktif?.namaMinggu && (
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {almanakAktif.namaMinggu}
                  </p>
                )}

                <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  {memuat
                    ? "Memuat Almanak..."
                    : almanakAktif?.ayatHarianRef || "Ayat Harian HKBP"}
                </h2>

                {almanakAktif?.topik && (
                  <p className="text-xs sm:text-sm text-amber-200/90 font-medium">
                    Topik: {almanakAktif.topik}
                  </p>
                )}

                {almanakAktif?.ayatHarianTeks && (
                  <blockquote className="text-sm sm:text-base italic text-slate-200 leading-relaxed border-l-2 border-amber-400/70 pl-3.5">
                    &ldquo;{almanakAktif.ayatHarianTeks}&rdquo;
                  </blockquote>
                )}

                {/* Lencana Referensi Cepat (Nats, Bacaan, Buku Ende) */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {almanakAktif?.bacaanPagiRef && (
                    <span className="px-3 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-bold">
                      Pagi: {almanakAktif.bacaanPagiRef}
                    </span>
                  )}
                  {almanakAktif?.bacaanMalamRef && (
                    <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold">
                      Malam: {almanakAktif.bacaanMalamRef}
                    </span>
                  )}
                  {almanakAktif?.bukuEnde && (
                    <Link
                      href="/buku-digital?kategori=buku-ende"
                      className="px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-slate-200 hover:bg-amber-400 hover:text-[#061c33] text-xs font-bold transition"
                    >
                      {almanakAktif.bukuEnde}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 2. KARTU BAWAH (PUTIH): SUSUNAN RAPI SEPERTI ALMANAK HKBP */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            {/* Header & Filter Tab Bacaan */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
                  RENUNGAN &amp; BACAAN HARIAN
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                  Realtime hkbp.or.id
                </span>
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-bold">
                {(
                  [
                    { id: "semua", label: "Semua" },
                    { id: "pagi", label: "Pagi" },
                    { id: "malam", label: "Malam" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTabBacaan(t.id)}
                    className={`px-3 py-1 rounded-md transition ${
                      tabBacaan === t.id
                        ? "bg-[#061c33] text-amber-300 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {memuat ? (
              <div className="py-10 flex items-center gap-3 text-sm text-slate-500">
                <span className="w-5 h-5 border-2 border-slate-300 border-t-[#061c33] rounded-full animate-spin" />
                <span>Memuat bacaan harian dari Almanak HKBP...</span>
              </div>
            ) : (
              <div className="space-y-6">
                {/* BACAAN PAGI */}
                {(tabBacaan === "semua" || tabBacaan === "pagi") && (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#061c33]">
                        Bacaan Pagi (Manogot)
                      </span>
                      {almanakAktif?.bacaanPagiRef && (
                        <span className="text-xs font-bold text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-md">
                          {almanakAktif.bacaanPagiRef}
                        </span>
                      )}
                    </div>

                    {ayatPagiList.length > 0 ? (
                      <div className="space-y-2.5">
                        {ayatPagiList.map((a, idx) => (
                          <p
                            key={idx}
                            className="text-sm sm:text-[15px] text-slate-700 leading-relaxed flex items-baseline gap-2.5"
                          >
                            {a.nomor && (
                              <span className="text-xs font-bold text-[#061c33]/60 w-5 shrink-0 text-right select-none">
                                {a.nomor}
                              </span>
                            )}
                            <span>{a.isi}</span>
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 italic">
                        Referensi bacaan pagi tersedia di Almanak resmi HKBP.
                      </p>
                    )}
                  </div>
                )}

                {/* BACAAN MALAM */}
                {(tabBacaan === "semua" || tabBacaan === "malam") && (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#061c33]">
                        Bacaan Malam (Bodari)
                      </span>
                      {almanakAktif?.bacaanMalamRef && (
                        <span className="text-xs font-bold text-[#061c33] bg-slate-200/80 px-2.5 py-0.5 rounded-md">
                          {almanakAktif.bacaanMalamRef}
                        </span>
                      )}
                    </div>

                    {ayatMalamList.length > 0 ? (
                      <div className="space-y-2.5">
                        {ayatMalamList.map((a, idx) => (
                          <p
                            key={idx}
                            className="text-sm sm:text-[15px] text-slate-700 leading-relaxed flex items-baseline gap-2.5"
                          >
                            {a.nomor && (
                              <span className="text-xs font-bold text-[#061c33]/60 w-5 shrink-0 text-right select-none">
                                {a.nomor}
                              </span>
                            )}
                            <span>{a.isi}</span>
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 italic">
                        Referensi bacaan malam tersedia di Almanak resmi HKBP.
                      </p>
                    )}
                  </div>
                )}

                {/* DOA SINGKAT */}
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-800">
                    Doa Singkat
                  </p>
                  <p className="text-sm text-slate-700 italic leading-relaxed">
                    {almanakAktif?.doaSingkat ||
                      "Tuhan, tuntunlah langkah dan keluarga kami hari ini oleh firman-Mu. Amin."}
                  </p>
                </div>

                {/* TOMBOL AKSI BAWAH */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href="https://hkbp.or.id/almanak"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-xs"
                  >
                    Baca Lengkap di Almanak Resmi HKBP &rarr;
                  </a>

                  <Link
                    href="/pelayanan"
                    className="px-4 py-2.5 rounded-xl bg-[#061c33] text-amber-300 text-xs font-extrabold hover:bg-slate-800 transition shadow-xs"
                  >
                    Buka Pelayanan &amp; Pendaftaran &rarr;
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}