"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type KategoriBuku =
  | "alkitab"
  | "buku-ende"
  | "buku-nyanyian"
  | "kidung-jemaat"
  | "ende-sekolah-minggu";

interface InfoKategori {
  id: KategoriBuku;
  judul: string;
  subjudul: string;
  kodeSingkat: string;
  ringkasan: string;
  rentangNomor: string;
  bahasa: string;
  kegunaanIbadah: string;
  labelInput: string;
  placeholderInput: string;
  urlPortalResmi: string;
}

const DAFTAR_KATEGORI: InfoKategori[] = [
  {
    id: "alkitab",
    judul: "Alkitab",
    subjudul: "Baca TB, Batak Toba & NKJV",
    kodeSingkat: "Bibel / TB / NKJV",
    ringkasan:
      "Akses pembacaan Firman Tuhan dalam Terjemahan Baru (Bahasa Indonesia), Bibel Bahasa Batak Toba, serta New King James Version (NKJV) untuk kebaktian dan saat teduh.",
    rentangNomor: "66 Kitab (Perjanjian Lama & Perjanjian Baru)",
    bahasa: "Indonesia, Batak Toba & Inggris",
    kegunaanIbadah: "Pembacaan Epistel, Evangelium & Saat Teduh Harian",
    labelInput: "Cari Kitab / Pasal",
    placeholderInput: "Contoh: Mazmur 23 atau Mateus 5:1-12",
    urlPortalResmi: "https://hkbp.or.id",
  },
  {
    id: "buku-ende",
    judul: "Buku Ende",
    subjudul: "Nyanyian rohani Batak",
    kodeSingkat: "BE. HKBP",
    ringkasan:
      "Kumpulan nyanyian pujian rohani berbahasa Batak Toba yang digunakan dalam kebaktian Minggu, Partangiangan Wijik, maupun ibadah kategorial HKBP.",
    rentangNomor: "BE. No. 1 – 864",
    bahasa: "Bahasa Batak Toba",
    kegunaanIbadah: "Kebaktian Berbahasa Batak & Partangiangan Wijik",
    labelInput: "Masukkan Nomor Buku Ende (BE)",
    placeholderInput: "Contoh: 565 atau 697",
    urlPortalResmi: "https://hkbp.or.id",
  },
  {
    id: "buku-nyanyian",
    judul: "Buku Nyanyian",
    subjudul: "Kidung jemaat HKBP",
    kodeSingkat: "BN. HKBP",
    ringkasan:
      "Terjemahan resmi Buku Ende ke dalam Bahasa Indonesia yang selaras dengan melodi dan tata liturgi ibadah Huria Kristen Batak Protestan.",
    rentangNomor: "BN. No. 1 – 864",
    bahasa: "Bahasa Indonesia",
    kegunaanIbadah: "Kebaktian Umum Berbahasa Indonesia & Remaja/NHKBP",
    labelInput: "Masukkan Nomor Buku Nyanyian (BN)",
    placeholderInput: "Contoh: 565 atau 753",
    urlPortalResmi: "https://hkbp.or.id",
  },
  {
    id: "kidung-jemaat",
    judul: "Kidung Jemaat",
    subjudul: "Lagu pujian & ibadah",
    kodeSingkat: "KJ",
    ringkasan:
      "Himpunan lagu-lagu pujian oikumenis yang sering dinyanyikan pada kebaktian umum, persekutuan pemuda, maupun perayaan hari besar gerejawi.",
    rentangNomor: "KJ. No. 1 – 478",
    bahasa: "Bahasa Indonesia",
    kegunaanIbadah: "Kebaktian Umum, Kategorial & Persekutuan",
    labelInput: "Masukkan Nomor Kidung Jemaat (KJ)",
    placeholderInput: "Contoh: 64 atau 392",
    urlPortalResmi: "https://hkbp.or.id",
  },
  {
    id: "ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu",
    subjudul: "Nyanyian anak sekolah minggu",
    kodeSingkat: "ESM",
    ringkasan:
      "Kumpulan lagu pujian rohani ceria dan mendidik iman anak-anak Sekolah Minggu HKBP dalam Bahasa Batak maupun Bahasa Indonesia.",
    rentangNomor: "Koleksi Nyanyian Sekolah Minggu HKBP",
    bahasa: "Bahasa Batak & Indonesia",
    kegunaanIbadah: "Kebaktian Anak Sekolah Minggu & Perayaan Natal Anak",
    labelInput: "Cari Judul / Nomor Ende Sekolah Minggu",
    placeholderInput: "Contoh: No. 12 atau judul lagu...",
    urlPortalResmi: "https://hkbp.or.id",
  },
];

export default function BukuDigitalContent() {
  const searchParams = useSearchParams();
  const paramKategori = searchParams.get("kategori") as KategoriBuku | null;

  const [aktif, setAktif] = useState<KategoriBuku>("alkitab");
  const [kataCari, setKataCari] = useState("");

  useEffect(() => {
    if (
      paramKategori &&
      DAFTAR_KATEGORI.some((item) => item.id === paramKategori)
    ) {
      setAktif(paramKategori);
      setKataCari("");
    }
  }, [paramKategori]);

  const kategoriTerpilih =
    DAFTAR_KATEGORI.find((k) => k.id === aktif) || DAFTAR_KATEGORI[0];

  const linkPencarianResmi = kataCari.trim()
    ? `https://hkbp.or.id/?s=${encodeURIComponent(
        `${kategoriTerpilih.judul} ${kataCari.trim()}`
      )}`
    : kategoriTerpilih.urlPortalResmi;

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Tab Pilihan 5 Buku Digital */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {DAFTAR_KATEGORI.map((item) => {
          const sedangAktif = item.id === aktif;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAktif(item.id);
                setKataCari("");
              }}
              className={`text-left rounded-2xl p-4 border transition ${
                sedangAktif
                  ? "bg-[#061c33] text-white border-[#061c33] shadow-md"
                  : "bg-white text-slate-800 border-slate-200 hover:border-amber-400 hover:bg-amber-50/30"
              }`}
            >
              <span
                className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md mb-2 ${
                  sedangAktif
                    ? "bg-amber-400 text-[#061c33]"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.kodeSingkat}
              </span>
              <p
                className={`text-base font-extrabold ${
                  sedangAktif ? "text-white" : "text-[#061c33]"
                }`}
              >
                {item.judul}
              </p>
              <p
                className={`text-xs mt-0.5 ${
                  sedangAktif ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {item.subjudul}
              </p>
            </button>
          );
        })}
      </div>

      {/* Kartu Detail & Pencarian Cepat */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              {kategoriTerpilih.kodeSingkat}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {kategoriTerpilih.bahasa}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#061c33]">
            {kategoriTerpilih.judul}
          </h2>
          <p className="text-sm font-semibold text-amber-600">
            {kategoriTerpilih.subjudul}
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {kategoriTerpilih.ringkasan}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Cakupan Koleksi
              </p>
              <p className="text-sm font-bold text-[#061c33] mt-1">
                {kategoriTerpilih.rentangNomor}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Penggunaan Ibadah
              </p>
              <p className="text-sm font-bold text-[#061c33] mt-1">
                {kategoriTerpilih.kegunaanIbadah}
              </p>
            </div>
          </div>
        </div>

        {/* Panel Akses & Pencarian Nomor/Kitab */}
        <div className="lg:col-span-5 rounded-2xl bg-[#061c33] text-white p-6 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Akses Digital Resmi HKBP
            </p>
            <h3 className="text-lg font-bold mt-1">
              Buka {kategoriTerpilih.judul}
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Masukkan nomor nyanyian atau nama kitab untuk mencari langsung di
              portal resmi HKBP.
            </p>
          </div>

          <div>
            <label
              htmlFor="cari-buku-digital"
              className="block text-xs font-semibold text-amber-300 mb-1.5"
            >
              {kategoriTerpilih.labelInput}
            </label>
            <input
              id="cari-buku-digital"
              type="text"
              value={kataCari}
              onChange={(e) => setKataCari(e.target.value)}
              placeholder={kategoriTerpilih.placeholderInput}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <a
              href={linkPencarianResmi}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center px-5 py-3 rounded-xl bg-amber-400 text-[#061c33] font-extrabold text-sm hover:bg-amber-300 transition"
            >
              Buka di Portal Resmi HKBP.or.id &rarr;
            </a>

            <Link className="w-full text-center px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-xs hover:bg-white/20 transition" href="/kalender">
              Lihat Nats &amp; Buku Ende Harian (Almanak)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}