"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface EntriAlmanak {
  warnaLiturgis: string;
  warnaBadgeClass: string;
  namaHariGerejawi: string;
  tema: string;
  natsReferensi: string;
  bukuEnde: string;
  ringkasanAyat: string;
  renungan: string;
  doaSingkat: string;
  sumber?: "live" | "db" | "fallback";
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

const NAMA_HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_HARI_PANJANG = [
  "MINGGU",
  "SENIN",
  "SELASA",
  "RABU",
  "KAMIS",
  "JUMAT",
  "SABTU",
];

function formatTanggalKey(tahun: number, bulan0: number, hari: number): string {
  const mm = String(bulan0 + 1).padStart(2, "0");
  const dd = String(hari).padStart(2, "0");
  return tahun + "-" + mm + "-" + dd;
}

function getHariKeDalamTahun(tahun: number, bulan0: number, hari: number): number {
  const awal = new Date(tahun, 0, 1);
  const target = new Date(tahun, bulan0, hari);
  const selisihMs = target.getTime() - awal.getTime();
  return Math.floor(selisihMs / (1000 * 60 * 60 * 24)) + 1;
}

function getBadgeClassDariWarna(warna: string): string {
  const w = warna.toLowerCase();
  if (w.includes("violet") ? true : w.includes("ungu")) {
    return "bg-purple-600/30 text-purple-100 border-purple-400/50";
  }
  if (w.includes("bontar") ? true : w.includes("putih")) {
    return "bg-white/20 text-white border-white/40";
  }
  if (w.includes("rara") ? true : w.includes("merah")) {
    return "bg-red-600/30 text-red-100 border-red-400/50";
  }
  if (w.includes("birong") ? true : w.includes("hitam")) {
    return "bg-slate-900/70 text-slate-100 border-slate-400/50";
  }
  return "bg-emerald-600/30 text-emerald-100 border-emerald-400/50";
}

function pecahParagrafRenungan(teks: string): string[] {
  const bersih = teks.replace(/\s+/g, " ").trim();
  if (!bersih) return [];
  const bagian = bersih
    .split(/(?=(?:^|\s)\d{1,3}\.\s)/g)
    .map((b) => b.trim())
    .filter(Boolean);
  return bagian.length > 0 ? bagian : [bersih];
}

const BANK_RENUNGAN_HARIAN: Omit<
  EntriAlmanak,
  "warnaLiturgis" | "warnaBadgeClass" | "namaHariGerejawi" | "sumber"
>[] = [
  {
    tema: "Berjalan dalam Terang dan Kebenaran Tuhan",
    natsReferensi: "Mazmur 119 : 105",
    bukuEnde: "BE. No. 565 : 1",
    ringkasanAyat:
      "Firman Tuhan menjadi penuntun langkah kita di tengah pergumulan hidup sehari-hari.",
    renungan:
      "Setiap hari kita dihadapkan pada berbagai pilihan, pekerjaan, dan tanggung jawab keluarga. Ketika kita mengawali hari dengan merenungkan firman Tuhan, hati kita diarahkan untuk mengambil keputusan yang bijaksana, jujur, dan penuh kasih.",
    doaSingkat:
      "Tuhan, tuntunlah langkah kami hari ini agar hidup kami memuliakan nama-Mu. Amin.",
  },
  {
    tema: "Mengucap Syukur dalam Segala Keadaan",
    natsReferensi: "1 Tesalonika 5 : 18",
    bukuEnde: "BE. No. 6 : 1",
    ringkasanAyat:
      "Hati yang bersyukur memampukan kita melihat pemeliharaan Tuhan bahkan di saat keadaan tidak mudah.",
    renungan:
      "Ucapan syukur bukan berarti kita menutup mata terhadap kesulitan, melainkan bentuk pengakuan bahwa penyertaan Tuhan jauh lebih besar daripada kekhawatiran kita. Mari menyapa keluarga dan sesama dengan sukacita hari ini.",
    doaSingkat:
      "Terima kasih Tuhan atas napas kehidupan dan berkat-Mu yang selalu baru setiap pagi. Amin.",
  },
  {
    tema: "Kasih yang Nyata dalam Pelayanan",
    natsReferensi: "Galatia 6 : 2",
    bukuEnde: "BE. No. 697 : 1",
    ringkasanAyat:
      "Saling menopang dalam kasih adalah wujud nyata persekutuan jemaat yang hidup di dalam Kristus.",
    renungan:
      "Pelayanan tidak selalu dimulai dari hal besar. Mendengarkan keluh kesah saudara seiman, mendoakan yang sakit, dan membantu tetangga yang membutuhkan adalah kesaksian iman yang paling mudah dirasakan.",
    doaSingkat:
      "Ajarlah kami memiliki hati yang peka dan tangan yang ringan untuk menolong sesama. Amin.",
  },
  {
    tema: "Berjaga-jaga dan Tekun dalam Doa",
    natsReferensi: "Matius 24 : 42",
    bukuEnde: "BE. No. 858 : 3",
    ringkasanAyat:
      "Menantikan Tuhan berarti menjaga kesetiaan iman dan tetap tekun melakukan kebaikan setiap waktu.",
    renungan:
      "Kesibukan sering membuat kita lupa berhenti sejenak untuk berdoa. Melalui saat teduh hari ini, kita diingatkan untuk memperbarui komitmen iman, menjaga kekudusan hidup, dan setia dalam persekutuan gereja.",
    doaSingkat:
      "Kuatkan iman kami ya Tuhan agar tetap setia dan berjaga-jaga menantikan kehendak-Mu. Amin.",
  },
  {
    tema: "Damai Sejahtera yang Melampaui Akal",
    natsReferensi: "Filipi 4 : 6 - 7",
    bukuEnde: "BE. No. 213 : 1",
    ringkasanAyat:
      "Serahkan setiap kekhawatiran kepada Tuhan dalam doa, maka damai sejahtera-Nya menjaga hati kita.",
    renungan:
      "Beban pikiran sering datang silih berganti, namun kita tidak berjalan sendirian. Saat kita membawa segala rencana dan pergumulan ke dalam doa, Tuhan memberikan ketenangan dan kekuatan baru untuk melangkah.",
    doaSingkat:
      "Bapa di surga, kami serahkan seluruh rencana dan pergumulan kami hari ini ke dalam tangan-Mu. Amin.",
  },
  {
    tema: "Setia dalam Perkara Kecil",
    natsReferensi: "Lukas 16 : 10",
    bukuEnde: "BE. No. 720 : 1",
    ringkasanAyat:
      "Kesetiaan pada tugas sederhana setiap hari melatih kita siap dipercaya dalam tanggung jawab yang lebih besar.",
    renungan:
      "Di rumah, di tempat kerja, maupun di lingkungan wijik, Tuhan melihat ketulusan hati kita. Kerjakan setiap bagian kita dengan sungguh-sungguh seperti melakukannya untuk Tuhan sendiri.",
    doaSingkat:
      "Mampukan kami menjadi hamba yang setia dan bertanggung jawab dalam setiap tugas hari ini. Amin.",
  },
  {
    tema: "Pengharapan yang Tidak Mengecewakan",
    natsReferensi: "Roma 5 : 5",
    bukuEnde: "BE. No. 753 : 1",
    ringkasanAyat:
      "Kasih Allah yang dicurahkan ke dalam hati kita memberi pengharapan yang teguh di setiap musim kehidupan.",
    renungan:
      "Apa pun tantangan yang sedang dihadapi keluarga atau jemaat, pengharapan di dalam Kristus memberi kita keberanian untuk terus bangkit. Tuhan bekerja mendatangkan kebaikan bagi orang yang mengasihi Dia.",
    doaSingkat:
      "Penuhi hati kami dengan pengharapan dan sukacita oleh kuasa Roh Kudus-Mu. Amin.",
  },
];

const DATA_ALMANAK_KHUSUS: Record<string, Partial<EntriAlmanak>> = {
  "2026-11-29": {
    warnaLiturgis: "Na Violet",
    warnaBadgeClass: "bg-purple-600/30 text-purple-100 border-purple-400/50",
    namaHariGerejawi: "ADVENT I",
    tema: "Berjaga-jaga Menyongsong Hari Tuhan",
    natsReferensi: "Yesaya 56 : 1",
    bukuEnde: "BE. No. 858 : 3",
    ringkasanAyat:
      "Beginilah firman TUHAN: Taatilah hukum dan tegakkanlah keadilan, sebab sebentar lagi akan datang keselamatan yang dari pada-Ku, dan keadilan-Ku akan dinyatakan.",
    renungan:
      "Memasuki Minggu Advent I, kita diajak menyiapkan hati menyambut kedatangan Tuhan dengan hidup yang adil, jujur, dan penuh kasih kepada sesama.",
    doaSingkat:
      "Tuhan, siapkanlah hati dan keluarga kami memasuki masa Advent dengan iman yang teguh. Amin.",
    sumber: "db",
  },
};

function getWarnaLiturgisDefault(bulan0: number, hariDalamMinggu: number) {
  if (bulan0 === 11 ? true : bulan0 === 10) {
    return {
      warnaLiturgis: "Na Violet",
      warnaBadgeClass: "bg-purple-600/30 text-purple-100 border-purple-400/50",
      namaHariGerejawi:
        hariDalamMinggu === 0 ? "MINGGU ADVENT" : "HARIAN ADVENT",
    };
  }
  if (bulan0 === 0) {
    return {
      warnaLiturgis: "Na Bontar",
      warnaBadgeClass: "bg-white/20 text-white border-white/40",
      namaHariGerejawi:
        hariDalamMinggu === 0 ? "EPIPHANIAS" : "HARIAN EPIPHANIAS",
    };
  }
  return {
    warnaLiturgis: "Na Rata",
    warnaBadgeClass: "bg-emerald-600/30 text-emerald-100 border-emerald-400/50",
    namaHariGerejawi:
      hariDalamMinggu === 0 ? "MINGGU TRINITATIS" : "RENUNGAN HARIAN",
  };
}

function getEntriFallback(tanggalKey: string): EntriAlmanak {
  const bagian = tanggalKey.split("-").map(Number);
  const y = bagian[0];
  const m = bagian[1];
  const d = bagian[2];
  const dt = new Date(y, m - 1, d);
  const hariKe = getHariKeDalamTahun(y, m - 1, d);
  const dasar = BANK_RENUNGAN_HARIAN[hariKe % BANK_RENUNGAN_HARIAN.length];
  const liturgis = getWarnaLiturgisDefault(m - 1, dt.getDay());
  const khusus = DATA_ALMANAK_KHUSUS[tanggalKey];

  return {
    warnaLiturgis:
      khusus && khusus.warnaLiturgis
        ? khusus.warnaLiturgis
        : liturgis.warnaLiturgis,
    warnaBadgeClass:
      khusus && khusus.warnaBadgeClass
        ? khusus.warnaBadgeClass
        : liturgis.warnaBadgeClass,
    namaHariGerejawi:
      khusus && khusus.namaHariGerejawi
        ? khusus.namaHariGerejawi
        : liturgis.namaHariGerejawi,
    tema: khusus && khusus.tema ? khusus.tema : dasar.tema,
    natsReferensi:
      khusus && khusus.natsReferensi
        ? khusus.natsReferensi
        : dasar.natsReferensi,
    bukuEnde: khusus && khusus.bukuEnde ? khusus.bukuEnde : dasar.bukuEnde,
    ringkasanAyat:
      khusus && khusus.ringkasanAyat
        ? khusus.ringkasanAyat
        : dasar.ringkasanAyat,
    renungan: khusus && khusus.renungan ? khusus.renungan : dasar.renungan,
    doaSingkat:
      khusus && khusus.doaSingkat ? khusus.doaSingkat : dasar.doaSingkat,
    sumber: khusus && khusus.sumber ? khusus.sumber : "fallback",
  };
}

export default function KalenderAlmanak() {
  const hariIni = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const tahunSekarang = hariIni.getFullYear();
  const bulanSekarang0 = hariIni.getMonth();
  const keyHariIni = formatTanggalKey(
    tahunSekarang,
    bulanSekarang0,
    hariIni.getDate()
  );

  const [bulanTampil, setBulanTampil] = useState<{
    tahun: number;
    bulan0: number;
  }>({
    tahun: tahunSekarang,
    bulan0: bulanSekarang0,
  });

  const [tanggalDipilih, setTanggalDipilih] = useState<string>(keyHariIni);
  const [entriDbMap, setEntriDbMap] = useState<Record<string, EntriAlmanak>>(
    {}
  );
  const [entriLive, setEntriLive] = useState<EntriAlmanak | null>(null);
  const [memuatLive, setMemuatLive] = useState(false);

  /* Ambil data realtime dari API /api/almanak saat tanggal berubah */
  useEffect(() => {
    let aktif = true;
    async function ambilAlmanakRealtime() {
      setMemuatLive(true);
      setEntriLive(null);

      try {
        const res = await fetch(
          "/api/almanak?tanggal=" + encodeURIComponent(tanggalDipilih)
        );
        const json = await res.json();

        if (aktif && json && json.ok && json.data) {
          const warna = json.data.warnaLiturgis
            ? String(json.data.warnaLiturgis)
            : "Na Rata";

          setEntriLive({
            warnaLiturgis: warna,
            warnaBadgeClass: getBadgeClassDariWarna(warna),
            namaHariGerejawi: json.data.namaHariGerejawi
              ? String(json.data.namaHariGerejawi)
              : "ALMANAK HKBP",
            tema: json.data.tema
              ? String(json.data.tema)
              : "Renungan Harian HKBP",
            natsReferensi: json.data.natsReferensi
              ? String(json.data.natsReferensi)
              : "Almanak HKBP",
            bukuEnde: json.data.bukuEnde
              ? String(json.data.bukuEnde)
              : "BE. HKBP",
            ringkasanAyat: json.data.ringkasanAyat
              ? String(json.data.ringkasanAyat)
              : "",
            renungan: json.data.renungan ? String(json.data.renungan) : "",
            doaSingkat:
              "Tuhan, tuntunlah langkah dan keluarga kami hari ini oleh firman-Mu. Amin.",
            sumber: "live",
          });
        }
      } catch {
        /* Gunakan data Supabase atau fallback jika server HKBP tidak merespons */
      }

      if (aktif) setMemuatLive(false);
    }

    ambilAlmanakRealtime();
    return () => {
      aktif = false;
    };
  }, [tanggalDipilih]);

  /* Ambil data cadangan dari Supabase almanak_harian per bulan */
  useEffect(() => {
    let aktif = true;
    async function muatAlmanakBulan() {
      const tahun = bulanTampil.tahun;
      const bulan0 = bulanTampil.bulan0;
      const awalBulan = formatTanggalKey(tahun, bulan0, 1);
      const jumlahHari = new Date(tahun, bulan0 + 1, 0).getDate();
      const akhirBulan = formatTanggalKey(tahun, bulan0, jumlahHari);

      try {
        const { data, error } = await supabase
          .from("almanak_harian")
          .select("*")
          .gte("tanggal", awalBulan)
          .lte("tanggal", akhirBulan);

        if (aktif && !error && Array.isArray(data)) {
          const petaBaru: Record<string, EntriAlmanak> = {};
          for (const row of data) {
            const key = String(row.tanggal).slice(0, 10);
            const warna = row.warna_liturgis
              ? String(row.warna_liturgis)
              : "Na Rata";
            petaBaru[key] = {
              warnaLiturgis: warna,
              warnaBadgeClass: getBadgeClassDariWarna(warna),
              namaHariGerejawi: row.hari_gerejawi
                ? String(row.hari_gerejawi)
                : "RENUNGAN HARIAN",
              tema: row.tema ? String(row.tema) : "Renungan Harian HKBP",
              natsReferensi: row.nats ? String(row.nats) : "-",
              bukuEnde: row.buku_ende ? String(row.buku_ende) : "BE. HKBP",
              ringkasanAyat: row.isi_ayat ? String(row.isi_ayat) : "",
              renungan: row.renungan ? String(row.renungan) : "",
              doaSingkat: row.doa_singkat
                ? String(row.doa_singkat)
                : "Tuhan memberkati langkah kita hari ini. Amin.",
              sumber: "db",
            };
          }
          setEntriDbMap((prev) => ({ ...prev, ...petaBaru }));
        }
      } catch {
        /* Gunakan fallback jika tabel almanak_harian belum dibuat */
      }
    }

    muatAlmanakBulan();
    return () => {
      aktif = false;
    };
  }, [bulanTampil]);

  const bisaBulanBerikutnya =
    bulanTampil.tahun < tahunSekarang
      ? true
      : bulanTampil.tahun === tahunSekarang &&
        bulanTampil.bulan0 < bulanSekarang0;

  const selKalender = useMemo(() => {
    const tahun = bulanTampil.tahun;
    const bulan0 = bulanTampil.bulan0;
    const hariPertamaIndex = new Date(tahun, bulan0, 1).getDay();
    const jumlahHari = new Date(tahun, bulan0 + 1, 0).getDate();
    const sel: { key: string; hari: number; masaDepan: boolean }[] = [];

    for (let i = 0; i < hariPertamaIndex; i++) {
      sel.push({ key: "empty-" + i, hari: 0, masaDepan: false });
    }
    for (let d = 1; d <= jumlahHari; d++) {
      const tglObj = new Date(tahun, bulan0, d);
      sel.push({
        key: formatTanggalKey(tahun, bulan0, d),
        hari: d,
        masaDepan: tglObj.getTime() > hariIni.getTime(),
      });
    }
    return sel;
  }, [bulanTampil, hariIni]);

  const detailTanggalObj = useMemo(() => {
    const bagian = tanggalDipilih.split("-").map(Number);
    const y = bagian[0];
    const m = bagian[1];
    const d = bagian[2];
    const dt = new Date(y, m - 1, d);
    return {
      tanggalLabel: String(d),
      bulanLabel: NAMA_BULAN[m - 1] ? NAMA_BULAN[m - 1].toUpperCase() : "",
      hariLabel: NAMA_HARI_PANJANG[dt.getDay()]
        ? NAMA_HARI_PANJANG[dt.getDay()]
        : "",
      tahunLabel: y,
    };
  }, [tanggalDipilih]);

  const entriAktif = useMemo(() => {
    if (entriLive) return entriLive;
    if (entriDbMap[tanggalDipilih]) return entriDbMap[tanggalDipilih];
    return getEntriFallback(tanggalDipilih);
  }, [entriLive, entriDbMap, tanggalDipilih]);

  const paragrafRenungan = useMemo(
    () => pecahParagrafRenungan(entriAktif.renungan),
    [entriAktif.renungan]
  );

  const linkResmiHkbp =
    "https://hkbp.or.id/almanak?tanggal=" + encodeURIComponent(tanggalDipilih);

  function geserBulan(delta: number) {
    if (delta > 0 && !bisaBulanBerikutnya) return;
    setBulanTampil((prev) => {
      const nextDate = new Date(prev.tahun, prev.bulan0 + delta, 1);
      return { tahun: nextDate.getFullYear(), bulan0: nextDate.getMonth() };
    });
  }

  function kembaliKeHariIni() {
    setBulanTampil({ tahun: tahunSekarang, bulan0: bulanSekarang0 });
    setTanggalDipilih(keyHariIni);
  }

  return (
    <section className="py-10 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start">
          {/* Kolom Kiri: Kalender Bulanan Almanak HKBP */}
          <div className="lg:col-span-4 bg-[#061c33] text-white p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                  Almanak HKBP &bull; {tahunSekarang}
                </p>
                <h2 className="text-lg font-extrabold mt-0.5">
                  Renungan &amp; Ayat Harian
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Hanya menampilkan hari ini dan tanggal sebelumnya.
                </p>
              </div>

              <div className="flex items-center justify-between bg-white/10 rounded-xl px-3 py-2">
                <button
                  type="button"
                  onClick={() => geserBulan(-1)}
                  className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-amber-300 font-bold transition"
                  aria-label="Bulan Sebelumnya"
                >
                  &lsaquo;
                </button>
                <span className="text-sm font-bold tracking-wide">
                  {NAMA_BULAN[bulanTampil.bulan0]} {bulanTampil.tahun}
                </span>
                <button
                  type="button"
                  disabled={!bisaBulanBerikutnya}
                  onClick={() => geserBulan(1)}
                  className={
                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold transition " +
                    (bisaBulanBerikutnya
                      ? "hover:bg-white/15 text-amber-300"
                      : "text-slate-500 cursor-not-allowed")
                  }
                  aria-label="Bulan Berikutnya"
                >
                  &rsaquo;
                </button>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-amber-300">
                {NAMA_HARI_PENDEK.map((h) => (
                  <div key={h} className="py-1">
                    {h}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {selKalender.map((item) => {
                  if (item.hari === 0) {
                    return <div key={item.key} className="h-9" />;
                  }

                  const terpilih = tanggalDipilih === item.key;
                  const adalahHariIni = keyHariIni === item.key;

                  if (item.masaDepan) {
                    return (
                      <div
                        key={item.key}
                        title="Tanggal mendatang belum tersedia"
                        className="h-9 rounded-lg flex items-center justify-center text-slate-500/60 cursor-not-allowed select-none"
                      >
                        {item.hari}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTanggalDipilih(item.key)}
                      className={
                        "relative h-9 rounded-lg font-semibold flex flex-col items-center justify-center transition " +
                        (terpilih
                          ? "bg-amber-400 text-[#061c33] font-extrabold shadow"
                          : adalahHariIni
                            ? "border border-amber-400 text-amber-300 hover:bg-white/10"
                            : "text-slate-200 hover:bg-white/10")
                      }
                    >
                      <span>{item.hari}</span>
                      <span
                        className={
                          "w-1 h-1 rounded-full mt-0.5 " +
                          (terpilih ? "bg-[#061c33]" : "bg-amber-400/80")
                        }
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={kembaliKeHariIni}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition"
              >
                Kembali ke Hari Ini
              </button>
              <div className="flex items-center justify-between text-[11px] text-slate-300 px-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Dipilih
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full border border-amber-400" />
                  Hari Ini
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                  Terkunci
                </span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Banner Almanak + Renungan Harian */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="bg-gradient-to-r from-[#041424] via-[#0c2d52] to-[#1a3a63] text-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                <span className="text-xs font-bold tracking-widest uppercase text-amber-300">
                  Horas! &bull; Almanak HKBP Immanuel Kemang
                </span>
                <span
                  className={
                    "text-xs font-bold px-3 py-1 rounded-full border " +
                    entriAktif.warnaBadgeClass
                  }
                >
                  {entriAktif.warnaLiturgis} &bull;{" "}
                  {entriAktif.namaHariGerejawi}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-stretch">
                <div className="sm:w-32 rounded-2xl bg-white/10 border border-white/15 p-4 flex flex-col items-center justify-center text-center shrink-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    {detailTanggalObj.bulanLabel}
                  </span>
                  <span className="text-4xl font-extrabold text-white leading-none my-1.5">
                    {detailTanggalObj.tanggalLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300">
                    {detailTanggalObj.hariLabel}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    {detailTanggalObj.tahunLabel}
                  </span>
                </div>

                <div className="flex-1 space-y-3 min-w-0">
                  <h3 className="text-xl sm:text-2xl font-extrabold leading-snug text-white">
                    {entriAktif.tema}
                  </h3>
                  {entriAktif.ringkasanAyat && (
                    <p className="text-sm text-slate-200 italic leading-relaxed border-l-2 border-amber-400/70 pl-3">
                      &ldquo;{entriAktif.ringkasanAyat}&rdquo;
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-200 text-xs font-bold">
                      Nats: {entriAktif.natsReferensi}
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-slate-100 text-xs font-semibold">
                      {entriAktif.bukuEnde}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6 flex-1 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                  Renungan Harian
                </p>
                {memuatLive ? (
                  <span className="text-[11px] text-amber-700 font-medium">
                    Mengambil data Almanak HKBP...
                  </span>
                ) : entriAktif.sumber === "live" ? (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Realtime hkbp.or.id
                  </span>
                ) : entriAktif.sumber === "db" ? (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Data Almanak Tersimpan
                  </span>
                ) : (
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Renungan Harian Jemaat
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {paragrafRenungan.map((bagian, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-slate-700 leading-relaxed"
                  >
                    {bagian}
                  </p>
                ))}
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#061c33]">
                  Doa Singkat
                </p>
                <p className="text-sm text-slate-600 italic leading-relaxed">
                  {entriAktif.doaSingkat}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={linkResmiHkbp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition"
                >
                  Baca Lengkap di Almanak Resmi HKBP &rarr;
                </a>
                <Link
                  href="/pelayanan"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-[#0c2e54] transition"
                >
                  Buka Pelayanan &amp; Pendaftaran &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}