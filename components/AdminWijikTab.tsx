"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { SintuaInfo, WijikItem } from "./WijikList";

export default function AdminWijikTab() {
  const [daftarWijik, setDaftarWijik] = useState<WijikItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesanStatus, setPesanStatus] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const [namaWijik, setNamaWijik] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [kontakWijik, setKontakWijik] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [sintuaList, setSintuaList] = useState<SintuaInfo[]>([
    { nama: "", nomor: "" },
  ]);

  async function muatDataWijik() {
    setMemuat(true);
    const { data, error } = await supabase
      .from("wijik")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setPesanStatus({
        tipe: "error",
        teks: `Gagal memuat data wijik: ${error.message}`,
      });
    } else {
      setDaftarWijik((data as WijikItem[]) || []);
    }
    setMemuat(false);
  }

  useEffect(() => {
    muatDataWijik();
  }, []);

  function tambahBarisSintua() {
    setSintuaList((prev) => [...prev, { nama: "", nomor: "" }]);
  }

  function hapusBarisSintua(index: number) {
    setSintuaList((prev) =>
      prev.length <= 1 ? [{ nama: "", nomor: "" }] : prev.filter((_, i) => i !== index)
    );
  }

  function ubahSintua(index: number, field: keyof SintuaInfo, nilai: string) {
    setSintuaList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: nilai } : item))
    );
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setPesanStatus(null);

    const namaBersih = namaWijik.trim();
    if (!namaBersih) {
      setPesanStatus({
        tipe: "error",
        teks: "Nama Wijik wajib diisi (contoh: Wijik 1).",
      });
      return;
    }

    const sintuaBersih = sintuaList
      .map((s) => ({
        nama: s.nama.trim(),
        nomor: (s.nomor || "").trim(),
      }))
      .filter((s) => Boolean(s.nama));

    const ringkasanTeksSintua = sintuaBersih
      .map((s) => (s.nomor ? `${s.nama} (${s.nomor})` : s.nama))
      .join(", ");

    setMenyimpan(true);

    const { error } = await supabase.from("wijik").insert([
      {
        nama_wijik: namaBersih,
        wilayah: wilayah.trim() || null,
        sintua: ringkasanTeksSintua || null,
        pelayan: ringkasanTeksSintua || null,
        daftar_sintua: sintuaBersih,
        kontak: kontakWijik.trim() || null,
        keterangan: keterangan.trim() || null,
        urutan: daftarWijik.length + 1,
      },
    ]);

    setMenyimpan(false);

    if (error) {
      setPesanStatus({
        tipe: "error",
        teks: `Gagal menyimpan wijik: ${error.message}`,
      });
      return;
    }

    setNamaWijik("");
    setWilayah("");
    setKontakWijik("");
    setKeterangan("");
    setSintuaList([{ nama: "", nomor: "" }]);
    setPesanStatus({
      tipe: "sukses",
      teks: `${namaBersih} beserta ${sintuaBersih.length} sintua berhasil disimpan.`,
    });

    await muatDataWijik();
  }

  async function handleHapusWijik(id: number | string) {
    const { error } = await supabase.from("wijik").delete().eq("id", id);
    if (error) {
      setPesanStatus({
        tipe: "error",
        teks: `Gagal menghapus wijik: ${error.message}`,
      });
      return;
    }
    await muatDataWijik();
  }

  return (
    <div className="space-y-6">
      {pesanStatus && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border ${
            pesanStatus.tipe === "sukses"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-amber-50 border-amber-300 text-amber-900"
          }`}
        >
          {pesanStatus.teks}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSimpan}
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-900">
            Tambah Wijik & Daftar Sintua
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Wijik *
            </label>
            <input
              type="text"
              value={namaWijik}
              onChange={(e) => setNamaWijik(e.target.value)}
              placeholder="Contoh: Wijik 1"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Wilayah (opsional)
              </label>
              <input
                type="text"
                value={wilayah}
                onChange={(e) => setWilayah(e.target.value)}
                placeholder="Contoh: Kemang / Sekitar Gereja"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kontak Wijik (opsional)
              </label>
              <input
                type="text"
                value={kontakWijik}
                onChange={(e) => setKontakWijik(e.target.value)}
                placeholder="Contoh: 0812..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Daftar Sintua & Nomor HP/WA
              </label>
              <button
                type="button"
                onClick={tambahBarisSintua}
                className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
              >
                + Tambah Sintua
              </button>
            </div>

            <div className="space-y-2">
              {sintuaList.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={s.nama}
                    onChange={(e) => ubahSintua(idx, "nama", e.target.value)}
                    placeholder={`Nama Sintua ${idx + 1} (contoh: St. J. Sinaga)`}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={s.nomor || ""}
                    onChange={(e) => ubahSintua(idx, "nomor", e.target.value)}
                    placeholder="No. HP / WA"
                    className="w-36 sm:w-44 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  {sintuaList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => hapusBarisSintua(idx)}
                      className="px-2.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
                      title="Hapus baris sintua"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Keterangan (opsional)
            </label>
            <textarea
              rows={2}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Catatan tambahan..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={menyimpan}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm transition disabled:opacity-60"
          >
            {menyimpan ? "Menyimpan..." : "Simpan Wijik & Sintua"}
          </button>
        </form>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">
            Daftar Wijik Tersimpan ({daftarWijik.length})
          </h3>

          {memuat ? (
            <p className="text-sm text-slate-500">Memuat data wijik...</p>
          ) : daftarWijik.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada data wijik.</p>
          ) : (
            <div className="space-y-3">
              {daftarWijik.map((w) => (
                <div
                  key={w.id}
                  className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-slate-900">
                      {w.nama_wijik || w.nama}
                      {w.wilayah ? (
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          ({w.wilayah})
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-slate-700">
                      Sintua: {w.sintua || w.pelayan || "-"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleHapusWijik(w.id)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition shrink-0"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}