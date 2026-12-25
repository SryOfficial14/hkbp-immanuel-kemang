"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface DataStatistik {
  total_jiwa: number;
  total_kk: number;
  total_wijik: number;
  ama: number;
  ina: number;
  naposobulung: number;
  remaja: number;
  sekolah_minggu: number;
  diperbarui_pada?: string;
}

const DEFAULT_STATISTIK: DataStatistik = {
  total_jiwa: 450,
  total_kk: 120,
  total_wijik: 4,
  ama: 110,
  ina: 125,
  naposobulung: 85,
  remaja: 55,
  sekolah_minggu: 75,
};

export default function StatistikJemaat() {
  const [data, setData] = useState<DataStatistik>(DEFAULT_STATISTIK);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;

    async function ambilStatistik() {
      try {
        const { data: row, error } = await supabase
          .from("statistik_jemaat")
          .select("*")
          .eq("id", 1)
          .single();

        if (aktif && !error && row) {
          setData({
            total_jiwa: Number(row.total_jiwa) ? Number(row.total_jiwa) : 0,
            total_kk: Number(row.total_kk) ? Number(row.total_kk) : 0,
            total_wijik: Number(row.total_wijik) ? Number(row.total_wijik) : 4,
            ama: Number(row.ama) ? Number(row.ama) : 0,
            ina: Number(row.ina) ? Number(row.ina) : 0,
            naposobulung: Number(row.naposobulung)
              ? Number(row.naposobulung)
              : 0,
            remaja: Number(row.remaja) ? Number(row.remaja) : 0,
            sekolah_minggu: Number(row.sekolah_minggu)
              ? Number(row.sekolah_minggu)
              : 0,
            diperbarui_pada: row.diperbarui_pada
              ? new Date(row.diperbarui_pada).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : undefined,
          });
        }
      } catch {
        /* Gunakan angka bawaan jika tabel belum tersedia */
      }

      if (aktif) setMemuat(false);
    }

    ambilStatistik();
    return () => {
      aktif = false;
    };
  }, []);

  const ringkasanUtama = [
    { label: "Total Jemaat", nilai: data.total_jiwa, satuan: "Jiwa" },
    { label: "Kepala Keluarga", nilai: data.total_kk, satuan: "KK" },
    { label: "Wilayah Pelayanan", nilai: data.total_wijik, satuan: "Wijik" },
  ];

  const rincianKategorial = [
    { label: "Ama (Bapak)", nilai: data.ama },
    { label: "Ina (Ibu)", nilai: data.ina },
    { label: "Naposobulung (NHKBP)", nilai: data.naposobulung },
    { label: "Remaja", nilai: data.remaja },
    { label: "Sekolah Minggu", nilai: data.sekolah_minggu },
  ];

  return (
    <section
      id="jumlah-jemaat"
      className="py-12 sm:py-14 px-4 sm:px-6 max-w-6xl mx-auto"
    >
      <div className="bg-gradient-to-br from-[#041424] via-[#061c33] to-[#0d335f] text-white rounded-3xl p-6 sm:p-10 shadow-md border border-blue-400/20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Data Jemaat HKBP Immanuel Kemang
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Jumlah &amp; Sebaran Jemaat
            </h2>
          </div>
          {data.diperbarui_pada && (
            <p className="text-xs text-slate-300">
              Pembaruan terakhir: {data.diperbarui_pada}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {ringkasanUtama.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-white/10 border border-white/15 p-5 flex flex-col justify-between"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                {item.label}
              </span>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-white">
                  {memuat ? "..." : item.nilai.toLocaleString("id-ID")}
                </span>
                <span className="text-sm font-medium text-slate-300">
                  {item.satuan}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-white/10 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Rincian Per Kategorial
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {rincianKategorial.map((kat) => (
              <div
                key={kat.label}
                className="rounded-xl bg-white/5 border border-white/10 p-4 text-center"
              >
                <p className="text-2xl font-extrabold text-amber-300">
                  {memuat ? "-" : kat.nilai.toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-slate-200 mt-1 font-medium">
                  {kat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}