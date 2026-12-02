"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface PesanChat {
  pengirim: "asisten" | "user";
  teks: string;
  tautan?: { label: string; href: string };
}

interface DataGereja {
  jadwal: { nama_ibadah: string; hari: string; waktu: string; bahasa?: string }[];
  warta: { id: number; judul: string; tanggal?: string }[];
  wijik: { nama_wijik: string; wilayah?: string; pelayan?: string; sintua?: string }[];
  statistik: {
    total_jiwa?: number;
    total_kk?: number;
    total_wijik?: number;
    ama?: number;
    ina?: number;
    naposobulung?: number;
    remaja?: number;
    sekolah_minggu?: number;
  } | null;
}

const PESAN_AWAL: PesanChat[] = [
  {
    pengirim: "asisten",
    teks: "Horas! Selamat datang di HKBP Immanuel Kemang.\nSaya bisa membantu menjawab informasi seputar jadwal ibadah, warta terbaru, jumlah jemaat, daftar wijik, permohonan doa, pendaftaran pelayanan, almanak, maupun lokasi gereja. Silakan ketik pertanyaan Anda atau pilih menu cepat di bawah.",
  },
];

const TOMBOL_CEPAT = [
  "Jadwal Ibadah",
  "Warta Terbaru",
  "Jumlah Jemaat",
  "Daftar Wijik",
  "Permohonan Doa",
  "Pendaftaran Pelayanan",
  "Almanak HKBP",
  "Lokasi Gereja",
];

function buatJawaban(input: string, data: DataGereja): PesanChat {
  const q = input.toLowerCase();

  // Sapaan
  if (/^(halo|hai|horas|selamat|pagi|siang|sore|malam|syalom|shalom)\b/.test(q)) {
    return {
      pengirim: "asisten",
      teks: "Horas dan Syalom! Ada informasi gereja yang sedang Anda cari hari ini? Anda bisa menanyakan jadwal ibadah, warta jemaat, permohonan doa, pendaftaran baptis/sidi/nikah, atau lokasi gereja.",
    };
  }

  // Jadwal Ibadah (ambil data langsung dari Supabase)
  if (q.includes("jadwal") || q.includes("ibadah") || q.includes("jam") || q.includes("minggu") || q.includes("kebaktian")) {
    if (data.jadwal.length > 0) {
      const daftar = data.jadwal
        .map(
          (j) =>
            `• ${j.nama_ibadah}: ${j.hari}, ${j.waktu}${j.bahasa ? ` (${j.bahasa})` : ""}`
        )
        .join("\n");
      return {
        pengirim: "asisten",
        teks: `Berikut Jadwal Ibadah HKBP Immanuel Kemang:\n\n${daftar}`,
        tautan: { label: "Lihat Detail Jadwal", href: "/#jadwal" },
      };
    }
    return {
      pengirim: "asisten",
      teks: "Jadwal ibadah dapat dilihat pada halaman Beranda bagian Jadwal Ibadah.",
      tautan: { label: "Buka Jadwal Ibadah", href: "/#jadwal" },
    };
  }

  // Warta Jemaat (ambil 3 warta terbaru)
  if (q.includes("warta") || q.includes("tingting") || q.includes("pengumuman") || q.includes("berita")) {
    if (data.warta.length > 0) {
      const daftar = data.warta
        .slice(0, 3)
        .map((w) => `• ${w.judul}${w.tanggal ? ` (${w.tanggal})` : ""}`)
        .join("\n");
      return {
        pengirim: "asisten",
        teks: `Warta Jemaat terbaru di HKBP Immanuel Kemang:\n\n${daftar}\n\nAnda dapat membaca detail atau mengunduh PDF lengkapnya di halaman Warta.`,
        tautan: { label: "Buka Halaman Warta", href: "/warta" },
      };
    }
    return {
      pengirim: "asisten",
      teks: "Anda dapat melihat pengumuman dan mengunduh file PDF Warta Jemaat & Tingting di halaman Warta.",
      tautan: { label: "Buka Warta Jemaat", href: "/warta" },
    };
  }

  // Statistik / Jumlah Jemaat
  if (q.includes("jumlah") || q.includes("jemaat") || q.includes("statistik") || q.includes("kk") || q.includes("berapa")) {
    if (data.statistik) {
      const s = data.statistik;
      return {
        pengirim: "asisten",
        teks:
          `Data Jemaat HKBP Immanuel Kemang saat ini:\n` +
          `• Total Jemaat: ${s.total_jiwa ?? 0} Jiwa\n` +
          `• Kepala Keluarga: ${s.total_kk ?? 0} KK\n` +
          `• Jumlah Wijik: ${s.total_wijik ?? 0} Wijik\n` +
          `• Ama: ${s.ama ?? 0} | Ina: ${s.ina ?? 0}\n` +
          `• NHKBP: ${s.naposobulung ?? 0} | Remaja: ${s.remaja ?? 0} | SM: ${s.sekolah_minggu ?? 0}`,
        tautan: { label: "Lihat Statistik di Beranda", href: "/" },
      };
    }
    return {
      pengirim: "asisten",
      teks: "Informasi jumlah dan sebaran jemaat dapat dilihat pada bagian Statistik Jemaat di halaman Beranda.",
      tautan: { label: "Ke Beranda", href: "/" },
    };
  }

  // Wijik & Sintua / Pelayan
  if (q.includes("wijik") || q.includes("sintua") || q.includes("pelayan") || q.includes("sektor") || q.includes("lingkungan")) {
    if (data.wijik.length > 0) {
      const daftar = data.wijik
        .slice(0, 5)
        .map((w) => {
          const pelayan = w.pelayan || w.sintua;
          return `• ${w.nama_wijik}${w.wilayah ? ` (${w.wilayah})` : ""}${pelayan ? ` – ${pelayan}` : ""}`;
        })
        .join("\n");
      return {
        pengirim: "asisten",
        teks: `Daftar wilayah pelayanan (Wijik) HKBP Immanuel Kemang:\n\n${daftar}`,
        tautan: { label: "Lihat Semua Wijik", href: "/wijik" },
      };
    }
    return {
      pengirim: "asisten",
      teks: "Informasi wilayah pelayanan (Wijik) dan daftar Sintua dapat dilihat di halaman Wijik.",
      tautan: { label: "Buka Halaman Wijik", href: "/wijik" },
    };
  }

  // Permohonan Doa
  if (q.includes("doa") || q.includes("syukur") || q.includes("sakit") || q.includes("pergumulan")) {
    return {
      pengirim: "asisten",
      teks: "Kami siap mendoakan Anda dan keluarga. Silakan tuliskan pokok doa atau ucapan syukur melalui halaman Permohonan Doa—data akan masuk ke gereja dan bisa langsung diteruskan ke WhatsApp.",
      tautan: { label: "Isi Permohonan Doa", href: "/doa" },
    };
  }

  // Pendaftaran Pelayanan (Baptis, Sidi, Nikah, Pindah)
  if (
    q.includes("daftar") ||
    q.includes("sidi") ||
    q.includes("baptis") ||
    q.includes("nikah") ||
    q.includes("pemberkatan") ||
    q.includes("martumpol") ||
    q.includes("pelayanan") ||
    q.includes("surat")
  ) {
    return {
      pengirim: "asisten",
      teks: "Untuk pendaftaran Baptis Kudus, Naik Sidi (Malua), Martumpol / Pemberkatan Nikah, atau layanan gerejawi lainnya, silakan isi formulir online di halaman Pelayanan & Pendaftaran.",
      tautan: { label: "Buka Pendaftaran Pelayanan", href: "/pelayanan" },
    };
  }

  // Almanak / Kalender / Ayat
  if (q.includes("almanak") || q.includes("kalender") || q.includes("ayat") || q.includes("liturgi") || q.includes("nyanyian") || q.includes("buku ende")) {
    return {
      pengirim: "asisten",
      teks: "Anda dapat mengecek Almanak HKBP harian secara realtime (warna liturgi, topik minggu, nyanyian, serta nats Evangelium & Epistel lengkap dengan ayat Alkitab) di halaman Kalender.",
      tautan: { label: "Buka Almanak HKBP", href: "/kalender" },
    };
  }

  // Galeri / Foto
  if (q.includes("galeri") || q.includes("foto") || q.includes("dokumentasi") || q.includes("kegiatan")) {
    return {
      pengirim: "asisten",
      teks: "Dokumentasi foto kegiatan dan ibadah HKBP Immanuel Kemang dapat Anda lihat di halaman Galeri.",
      tautan: { label: "Lihat Galeri Foto", href: "/galeri" },
    };
  }

  // Lokasi / Alamat / Peta
  if (q.includes("lokasi") || q.includes("alamat") || q.includes("dimana") || q.includes("di mana") || q.includes("peta") || q.includes("maps")) {
    return {
      pengirim: "asisten",
      teks: "HKBP Immanuel Kemang beralamat di wilayah Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan, Riau. Anda dapat membuka penunjuk arah Google Maps langsung di halaman Beranda.",
      tautan: { label: "Buka Peta Lokasi", href: "/#lokasi" },
    };
  }

  // Kontak / WA / Uluan
  if (q.includes("kontak") || q.includes("wa") || q.includes("whatsapp") || q.includes("hubungi") || q.includes("uluan") || q.includes("pendeta")) {
    return {
      pengirim: "asisten",
      teks: "Untuk menghubungi Uluan atau Sekretariat Gereja secara langsung, Anda dapat menekan tombol hijau 'Hubungi Uluan' di pojok kiri bawah layar.",
    };
  }

  // Fallback
  return {
    pengirim: "asisten",
    teks: "Maaf, saya belum menangkap maksud pertanyaan tersebut. Anda bisa menanyakan tentang Jadwal Ibadah, Warta Terbaru, Jumlah Jemaat, Daftar Wijik, Permohonan Doa, Pendaftaran Pelayanan, Almanak HKBP, atau Lokasi Gereja.",
  };
}

export default function AsistenGereja() {
  const [terbuka, setTerbuka] = useState(false);
  const [pesanList, setPesanList] = useState<PesanChat[]>(PESAN_AWAL);
  const [input, setInput] = useState("");
  const [dataGereja, setDataGereja] = useState<DataGereja>({
    jadwal: [],
    warta: [],
    wijik: [],
    statistik: null,
  });
  const sudahMuatRef = useRef(false);
  const bawahChatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!terbuka || sudahMuatRef.current) return;
    sudahMuatRef.current = true;

    async function muatDataAsisten() {
      const [resJadwal, resWarta, resWijik, resStat] = await Promise.all([
        supabase.from("jadwal_ibadah").select("nama_ibadah, hari, waktu, bahasa").order("id", { ascending: true }),
        supabase.from("warta_jemaat").select("id, judul, tanggal").order("created_at", { ascending: false }).limit(3),
        supabase.from("wijik").select("nama_wijik, wilayah, pelayan, sintua").order("id", { ascending: true }),
        supabase.from("statistik_jemaat").select("*").limit(1).maybeSingle(),
      ]);

      setDataGereja({
        jadwal: resJadwal.data || [],
        warta: resWarta.data || [],
        wijik: resWijik.data || [],
        statistik: resStat.data || null,
      });
    }

    muatDataAsisten();
  }, [terbuka]);

  useEffect(() => {
    if (terbuka) {
      bawahChatRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [pesanList, terbuka]);

  function kirimPesan(teks: string) {
    const bersih = teks.trim();
    if (!bersih) return;

    const balasan = buatJawaban(bersih, dataGereja);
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
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[520px]">
          {/* Header */}
          <div className="bg-[#061c33] text-white px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold leading-tight">
                Asisten Gereja
              </p>
              <p className="text-[11px] text-amber-300">
                HKBP Immanuel Kemang &bull; Online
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
                  className={`rounded-2xl px-3.5 py-2.5 max-w-[88%] leading-relaxed whitespace-pre-line ${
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
                      className="inline-block mt-2.5 px-3 py-1.5 rounded-lg bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition"
                    >
                      {p.tautan.label} &rarr;
                    </Link>
                  )}
                </div>
              </div>
            ))}
            <div ref={bawahChatRef} />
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
              placeholder="Tanya jadwal, warta, jumlah jemaat..."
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