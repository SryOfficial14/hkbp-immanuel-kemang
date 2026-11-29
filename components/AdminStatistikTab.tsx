"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface FormStatistik {
  total_jiwa: string;
  total_kk: string;
  total_wijik: string;
  ama: string;
  ina: string;
  naposobulung: string;
  remaja: string;
  sekolah_minggu: string;
}

const AWAL_FORM: FormStatistik = {
  total_jiwa: "450",
  total_kk: "120",
  total_wijik: "4",
  ama: "110",
  ina: "125",
  naposobulung: "85",
  remaja: "55",
  sekolah_minggu: "75",
};

export default function AdminStatistikTab() {
  const [form, setForm] = useState<FormStatistik>(AWAL_FORM);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let aktif = true;
    async function muatData() {
      try {
        const { data, error } = await supabase
          .from("statistik_jemaat")
          .select("*")
          .eq("id", 1)
          .single();

        if (aktif && !error && data) {
          setForm({
            total_jiwa: String(data.total_jiwa ? data.total_jiwa : 0),
            total_kk: String(data.total_kk ? data.total_kk : 0),
            total_wijik: String(data.total_wijik ? data.total_wijik : 4),
            ama: String(data.ama ? data.ama : 0),
            ina: String(data.ina ? data.ina : 0),
            naposobulung: String(
              data.naposobulung ? data.naposobulung : 0
            ),
            remaja: String(data.remaja ? data.remaja : 0),
            sekolah_minggu: String(
              data.sekolah_minggu ? data.sekolah_minggu : 0
            ),
          });
        }
      } catch {
        /* Tetap tampilkan nilai awal */
      }
      if (aktif) setMemuat(false);
    }

    muatData();
    return () => {
      aktif = false;
    };
  }, []);

  function ubahField(key: keyof FormStatistik, val: string) {
    setPesan("");
    setErrorMsg("");
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function hitungOtomatisKategorial() {
    const jumlahKat =
      (Number(form.ama) ? Number(form.ama) : 0) +
      (Number(form.ina) ? Number(form.ina) : 0) +
      (Number(form.naposobulung) ? Number(form.naposobulung) : 0) +
      (Number(form.remaja) ? Number(form.remaja) : 0) +
      (Number(form.sekolah_minggu) ? Number(form.sekolah_minggu) : 0);

    setForm((prev) => ({
      ...prev,
      total_jiwa: String(jumlahKat),
    }));
    setPesan(
      "Total Jiwa dihitung otomatis dari jumlah kategorial (" +
        jumlahKat +
        " jiwa). Klik Simpan Statistik untuk menerapkan."
    );
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setMenyimpan(true);
    setPesan("");
    setErrorMsg("");

    const payload = {
      id: 1,
      total_jiwa: Math.max(0, Number(form.total_jiwa) || 0),
      total_kk: Math.max(0, Number(form.total_kk) || 0),
      total_wijik: Math.max(1, Number(form.total_wijik) || 4),
      ama: Math.max(0, Number(form.ama) || 0),
      ina: Math.max(0, Number(form.ina) || 0),
      naposobulung: Math.max(0, Number(form.naposobulung) || 0),
      remaja: Math.max(0, Number(form.remaja) || 0),
      sekolah_minggu: Math.max(0, Number(form.sekolah_minggu) || 0),
      diperbarui_pada: new Date().toISOString(),
    };

    try {
      const { error } = await supabase
        .from("statistik_jemaat")
        .upsert(payload, { onConflict: "id" });

      if (error) {
        setErrorMsg("Gagal menyimpan ke Supabase: " + error.message);
      } else {
        setPesan("Jumlah dan sebaran jemaat berhasil diperbarui.");
      }
    } catch {
      setErrorMsg("Terjadi kesalahan koneksi saat menyimpan statistik.");
    }

    setMenyimpan(false);
  }

  const daftarInput: { key: keyof FormStatistik; label: string }[] = [
    { key: "total_jiwa", label: "Total Jemaat (Jiwa)" },
    { key: "total_kk", label: "Total Kepala Keluarga (KK)" },
    { key: "total_wijik", label: "Jumlah Wijik" },
    { key: "ama", label: "Ama (Bapak)" },
    { key: "ina", label: "Ina (Ibu)" },
    { key: "naposobulung", label: "Naposobulung (NHKBP)" },
    { key: "remaja", label: "Remaja" },
    { key: "sekolah_minggu", label: "Sekolah Minggu" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
          Kelola Data Jemaat
        </p>
        <h3 className="text-xl font-extrabold text-[#061c33] mt-1">
          Pengaturan Jumlah &amp; Sebaran Jemaat
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Perubahan akan langsung tampil pada komponen Statistik Jemaat di
          halaman publik.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
          {errorMsg}
        </div>
      )}

      {pesan && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
          {pesan}
        </div>
      )}

      {memuat ? (
        <p className="text-sm text-slate-500">Memuat data statistik...</p>
      ) : (
        <form onSubmit={handleSimpan} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {daftarInput.map((item) => (
              <div key={item.key}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {item.label}
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form[item.key]}
                  onChange={(e) => ubahField(item.key, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={menyimpan}
              className="px-6 py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition shadow-sm disabled:opacity-60"
            >
              {menyimpan ? "Menyimpan..." : "Simpan Statistik"}
            </button>

            <button
              type="button"
              onClick={hitungOtomatisKategorial}
              className="px-4 py-2.5 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition"
            >
              Hitung Total Jiwa dari Kategorial
            </button>
          </div>
        </form>
      )}
    </div>
  );
}