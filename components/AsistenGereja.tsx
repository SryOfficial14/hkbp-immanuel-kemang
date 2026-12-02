"use client";

import { useState } from "react";
import Link from "next/link";

interface PesanChat {
  pengirim: "asisten" | "user";
  teks: string;
  tautan?: { label: string; href: string };
}

const PESAN_AWAL: PesanChat[] = [
  {
    pengirim: "asisten",
    teks: "Horas! Saya Asisten Virtual HKBP Immanuel Kemang. Ada yang bisa saya bantu hari ini?",
  },
];

const TOMBOL_CEPAT = [
  "Jadwal Ibadah",
  "Warta Jemaat",
  "Permohonan Doa",
  "Almanak HKBP",
  "Pendaftaran Pelayanan",
  "Lokasi Gereja",
];

function jawabPertanyaan(input: string): PesanChat {
  const q = input.toLowerCase();

  if (q.includes("jadwal") || q.includes("ibadah") || q.includes("minggu")) {
    return {
      pengirim: "asisten",
      teks: "Jadwal ibadah mingguan HKBP Immanuel Kemang dapat Anda lihat langsung di halaman Beranda bagian Jadwal Ibadah.",
      tautan: { label: "Lihat Jadwal Ibadah", href: "/#jadwal" },
    };
  }

  if (q.includes("warta") || q.includes("tingting") || q.includes("pengumuman")) {
    return {
      pengirim: "asisten",
      teks: "Anda dapat membaca ringkasan serta mengunduh dokumen PDF Warta Jemaat & Tingting terbaru di halaman Warta.",
      tautan: { label: "Buka Warta Jemaat", href: "/warta" },
    };
  }

  if (q.includes("doa") || q.includes("syukur") || q.includes("sakit")) {
    return {
      pengirim: "asisten",
      teks: "Silakan sampaikan pokok doa atau ucapan syukur Anda melalui formulir Permohonan Doa. Pesan juga bisa langsung diteruskan ke WhatsApp sekretariat.",
      tautan: { label: "Kirim Permohonan Doa", href: "/doa" },
    };
  }

  if (q.includes("almanak") || q.includes("kalender") || q.includes("ayat") || q.includes("liturgi")) {
    return {
      pengirim: "asisten",
      teks: "Almanak HKBP realtime (warna liturgi, topik, nyanyian, dan ayat bacaan harian) tersedia di halaman Kalender.",
      tautan: { label: "Buka Almanak HKBP", href: "/kalender" },
    };
  }

  if (q.includes("daftar") || q.includes("sidi") || q.includes("baptis") || q.includes("nikah") || q.includes("pelayanan")) {
    return {
      pengirim: "asisten",
      teks: "Untuk pendaftaran Baptis, Naik Sidi, Pemberkatan Nikah, atau layanan gerejawi lainnya, silakan isi formulir di halaman Pelayanan & Pendaftaran.",
      tautan: { label: "Buka Pendaftaran Pelayanan", href: "/pelayanan" },
    };
  }

  if (q.includes("lokasi") || q.includes("alamat") || q.includes("peta") || q.includes("maps")) {
    return {
      pengirim: "asisten",
      teks: "HKBP Immanuel Kemang berlokasi di Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan. Anda dapat membuka peta langsung di Beranda.",
      tautan: { label: "Lihat Peta Lokasi", href: "/#lokasi" },
    };
  }

  if (q.includes("wijik") || q.includes("sintua") || q.includes("pelayan")) {
    return {
      pengirim: "asisten",
      teks: "Informasi wilayah pelayanan (Wijik) dan daftar Sintua/Pelayan tersedia di halaman Wijik.",
      tautan: { label: "Lihat Daftar Wijik", href: "/wijik" },
    };
  }

  return {
    pengirim: "asisten",
    teks: "Terima kasih atas pertanyaannya. Anda bisa memilih topik cepat di bawah (Jadwal, Warta, Doa, Almanak, Pelayanan, atau Lokasi) agar saya arahkan langsung.",
  };
}

export default function AsistenGereja() {
  const [terbuka, setTerbuka] = useState(false);
  const [pesanList, setPesanList] = useState<PesanChat[]>(PESAN_AWAL);
  const [input, setInput] = useState("");

  function kirimPesan(teks: string) {
    const bersih = teks.trim();
    if (!bersih) return;

    const balasan = jawabPertanyaan(bersih);
    setPesanList((prev) => [
      ...prev,
      { pengirim: "user", teks: bersih },
      balasan,
    ]);
    setInput("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {terbuka && (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[500px]">
          {/* Header */}
          <div className="bg-[#061c33] text-white px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold leading-tight">
                Asisten Gereja
              </p>
              <p className="text-[11px] text-amber-300">
                HKBP Immanuel Kemang
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTerbuka(false)}
              className="text-slate-300 hover:text-white text-lg font-bold px-1.5"
              aria-label="Tutup asisten"
            >
              &times;
            </button>
          </div>

          {/* Daftar Pesan */}
          <div className="p-4 space-y-3 overflow-y-auto flex-1 bg-slate-50 text-xs sm:text-sm">
            {pesanList.map((p, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  p.pengirim === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`rounded-2xl px-3.5 py-2.5 max-w-[85%] leading-relaxed ${
                    p.pengirim === "user"
                      ? "bg-[#061c33] text-white rounded-br-sm"
                      : "bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-sm"
                  }`}
                >
                  <p>{p.teks}</p>
                  {p.tautan && (
                    <Link
                      href={p.tautan.href}
                      onClick={() => setTerbuka(false)}
                      className="inline-block mt-2 px-3 py-1.5 rounded-lg bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition"
                    >
                      {p.tautan.label} &rarr;
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Tombol Cepat */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {TOMBOL_CEPAT.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => kirimPesan(item)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-amber-100 text-[#061c33] text-[11px] font-semibold transition"
              >
                {item}
              </button>
            ))}
          </div>

          {/* Input Chat */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              kirimPesan(input);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya jadwal, warta, doa..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#061c33]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#061c33] text-amber-400 text-xs font-bold hover:bg-slate-800 transition"
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      {/* Tombol Buka Asisten */}
      <button
        type="button"
        onClick={() => setTerbuka((prev) => !prev)}
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#061c33] text-white border border-amber-400/50 shadow-lg hover:bg-slate-900 transition"
        aria-label="Buka Asisten Gereja"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
        <span className="text-xs font-extrabold tracking-wide">
          {terbuka ? "Tutup Asisten" : "Asisten Gereja"}
        </span>
      </button>
    </div>
  );
}