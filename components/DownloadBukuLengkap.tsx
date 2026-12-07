"use client";

import { BookOpen, Download, FileText } from "lucide-react";

interface BukuItem {
  id: string;
  judul: string;
  subjudul: string;
  jumlahLagu: string;
  warnaBadge: string;
  coverImg: string;
  fileHtml: string;
  fileDocx: string;
}

const DAFTAR_BUKU_LENGKAP: BukuItem[] = [
  {
    id: "buku-ende",
    judul: "Buku Ende HKBP",
    subjudul: "Edisi Lengkap Bahasa Batak Toba",
    jumlahLagu: "872 Lagu",
    warnaBadge: "bg-amber-100 text-amber-800 border-amber-200",
    coverImg: "/buku-cetak/covers/cover-buku-ende.jpg",
    fileHtml: "/buku-cetak/Buku-Ende-HKBP-Lengkap.html",
    fileDocx: "/buku-cetak/Buku-Ende-HKBP-Lengkap.docx",
  },
  {
    id: "buku-nyanyian",
    judul: "Buku Nyanyian HKBP",
    subjudul: "Edisi Lengkap Bahasa Indonesia",
    jumlahLagu: "865 Lagu",
    warnaBadge: "bg-blue-100 text-blue-800 border-blue-200",
    coverImg: "/buku-cetak/covers/cover-buku-nyanyian.jpg",
    fileHtml: "/buku-cetak/Buku-Nyanyian-HKBP-Lengkap.html",
    fileDocx: "/buku-cetak/Buku-Nyanyian-HKBP-Lengkap.docx",
  },
  {
    id: "kidung-jemaat",
    judul: "Kidung Jemaat",
    subjudul: "Kompilasi Nyanyian Jemaat Lengkap",
    jumlahLagu: "478 Lagu",
    warnaBadge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    coverImg: "/buku-cetak/covers/cover-kidung-jemaat.jpg",
    fileHtml: "/buku-cetak/Kidung-Jemaat-Lengkap.html",
    fileDocx: "/buku-cetak/Kidung-Jemaat-Lengkap.docx",
  },
  {
    id: "ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu HKBP",
    subjudul: "Kumpulan Lagu Anak & Sekolah Minggu",
    jumlahLagu: "348 Lagu",
    warnaBadge: "bg-purple-100 text-purple-800 border-purple-200",
    coverImg: "/buku-cetak/covers/cover-ende-sekolah-minggu.jpg",
    fileHtml: "/buku-cetak/Ende-Sekolah-Minggu-HKBP-Lengkap.html",
    fileDocx: "/buku-cetak/Ende-Sekolah-Minggu-HKBP-Lengkap.docx",
  },
];

export default function DownloadBukuLengkap() {
  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-1 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
            <BookOpen className="h-5 w-5 text-blue-700" />
            Unduh Edisi Lengkap Buku Nyanyian (Offline)
          </h2>
          <p className="text-sm text-slate-600">
            Rangkuman seluruh syair & daftar isi lengkap siap cetak atau dibaca secara offline.
          </p>
        </div>
        <span className="mt-2 inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 sm:mt-0">
          Total 2.563 Lagu
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DAFTAR_BUKU_LENGKAP.map((buku) => (
          <div
            key={buku.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-blue-300 hover:bg-white hover:shadow-md"
          >
            <div>
              <div className="mb-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-[3/4]">
                <img
                  src={buku.coverImg}
                  alt={`Cover ${buku.judul}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <span
                className={`inline-block rounded-md border px-2.5 py-0.5 text-xs font-semibold ${buku.warnaBadge}`}
              >
                {buku.jumlahLagu}
              </span>
              <h3 className="mt-2.5 text-base font-bold text-slate-900">
                {buku.judul}
              </h3>
              <p className="mt-1 text-xs text-slate-500">{buku.subjudul}</p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <a
                href={buku.fileHtml}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-800"
              >
                <Download className="h-3.5 w-3.5" />
                Baca &amp; Cetak PDF
              </a>

              <a
                href={buku.fileDocx}
                download
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <FileText className="h-3.5 w-3.5" />
                Unduh Word (.DOCX)
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}