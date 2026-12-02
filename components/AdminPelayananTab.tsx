"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface BerkasItem {
  syaratId?: string;
  label: string;
  namaFile: string;
  ukuranKb: number;
  urlFile?: string;
}

type StatusVerifikasi =
  | "Menunggu Verifikasi"
  | "Berkas Lengkap"
  | "Dikonfirmasi";

interface PendaftaranAdminItem {
  id: string;
  dbId?: number;
  jenis: "sidi" | "nikah" | "lainnya" | string;
  modeLainnya?: string;
  namaUtama: string;
  namaPasanganAtauOrtu: string;
  wijik: string;
  tanggalTarget: string;
  noWa: string;
  catatan: string;
  berkas: BerkasItem[];
  dibuatPada: string;
  status: StatusVerifikasi;
  sumber: "Database" | "Lokal";
}

export default function AdminPelayananTab() {
  const tahunBerjalan = new Date().getFullYear();
  const storageKey = `hkbp_pendaftaran_pelayanan_${tahunBerjalan}`;

  const [daftar, setDaftar] = useState<PendaftaranAdminItem[]>([]);
  const [filterJenis, setFilterJenis] = useState<string>("semua");
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");

  const muatData = useCallback(async () => {
    setMemuat(true);
    const hasilGabungan: PendaftaranAdminItem[] = [];

    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item.tersimpanDb) continue;
            hasilGabungan.push({
              id: String(item.id || Math.random()),
              jenis: item.jenis || "sidi",
              modeLainnya: item.modeLainnya,
              namaUtama: item.namaUtama || "-",
              namaPasanganAtauOrtu: item.namaPasanganAtauOrtu || "",
              wijik: item.wijik || "-",
              tanggalTarget: item.tanggalTarget || "",
              noWa: item.noWa || "-",
              catatan: item.catatan || "",
              berkas: Array.isArray(item.berkas) ? item.berkas : [],
              dibuatPada: item.dibuatPada || "-",
              status: "Menunggu Verifikasi",
              sumber: "Lokal",
            });
          }
        }
      } catch {
        /* Abaikan data lokal yang tidak valid */
      }
    }

    try {
      const { data, error } = await supabase
        .from("pendaftaran_pelayanan")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        const dariDb: PendaftaranAdminItem[] = data.map((row) => ({
          id: `db-${row.id}`,
          dbId: Number(row.id),
          jenis: row.jenis || "sidi",
          modeLainnya: row.mode_lainnya || undefined,
          namaUtama: row.nama_utama || "-",
          namaPasanganAtauOrtu: row.nama_pasangan_atau_ortu || "",
          wijik: row.wijik || "-",
          tanggalTarget: row.tanggal_target || "",
          noWa: row.no_wa || "-",
          catatan: row.catatan || "",
          berkas: Array.isArray(row.berkas) ? row.berkas : [],
          dibuatPada: row.created_at
            ? new Date(row.created_at).toLocaleString("id-ID")
            : "-",
          status: (row.status as StatusVerifikasi) || "Menunggu Verifikasi",
          sumber: "Database",
        }));

        setDaftar([...dariDb, ...hasilGabungan]);
        setMemuat(false);
        return;
      }
    } catch {
      /* Gunakan hasil lokal bila tabel belum dibuat */
    }

    setDaftar(hasilGabungan);
    setMemuat(false);
  }, [storageKey]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  async function ubahStatus(
    item: PendaftaranAdminItem,
    statusBaru: StatusVerifikasi
  ) {
    setPesan("");
    setDaftar((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, status: statusBaru } : row
      )
    );

    if (item.sumber === "Database" && item.dbId) {
      const { error } = await supabase
        .from("pendaftaran_pelayanan")
        .update({ status: statusBaru })
        .eq("id", item.dbId);

      if (error) {
        setPesan(`Gagal memperbarui status: ${error.message}`);
      } else {
        setPesan(`Status pendaftaran "${item.namaUtama}" diubah ke ${statusBaru}.`);
      }
    }
  }

  async function handleHapus(item: PendaftaranAdminItem) {
    if (!confirm(`Hapus data pendaftaran atas nama "${item.namaUtama}"?`)) return;
    setPesan("");

    if (item.sumber === "Database" && item.dbId) {
      const { error } = await supabase
        .from("pendaftaran_pelayanan")
        .delete()
        .eq("id", item.dbId);

      if (error) {
        setPesan(`Gagal menghapus data: ${error.message}`);
        return;
      }
    }

    setDaftar((prev) => prev.filter((row) => row.id !== item.id));
    setPesan("Data pendaftaran berhasil dihapus.");
  }

  function labelLayanan(jenis: string, mode?: string) {
    if (jenis === "sidi") return `Pendaftaran Sidi ${tahunBerjalan}`;
    if (jenis === "nikah") return `Pendaftaran Nikah ${tahunBerjalan}`;
    if (mode === "baptis_anak") return `Baptis Anak ${tahunBerjalan}`;
    if (mode === "baptis_dewasa") return `Baptis Dewasa ${tahunBerjalan}`;
    return `Baptis & Lainnya ${tahunBerjalan}`;
  }

  const dataTersaring =
    filterJenis === "semua"
      ? daftar
      : daftar.filter((item) => item.jenis === filterJenis);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Administrasi Jemaat {tahunBerjalan}
          </p>
          <h2 className="text-xl font-bold text-[#061c33] mt-0.5">
            Daftar Pendaftaran Sidi, Nikah &amp; Baptis / Lainnya{" "}
            {tahunBerjalan} ({dataTersaring.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "semua", label: "Semua" },
            { key: "sidi", label: "Sidi" },
            { key: "nikah", label: "Nikah" },
            { key: "lainnya", label: "Baptis & Lainnya" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterJenis(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterJenis === tab.key
                  ? "bg-[#061c33] text-amber-300"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={muatData}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-[#061c33] hover:bg-amber-300 transition"
          >
            Muat Ulang
          </button>
        </div>
      </div>

      {pesan && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium">
          {pesan}
        </div>
      )}

      {memuat ? (
        <p className="text-sm text-slate-500 py-6 text-center">
          Memuat data pendaftaran {tahunBerjalan}...
        </p>
      ) : dataTersaring.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center space-y-1">
          <p className="text-sm font-semibold text-[#061c33]">
            Belum ada data pendaftaran pada kategori ini.
          </p>
          <p className="text-xs text-slate-500">
            Data yang dikirim melalui halaman <strong>/pelayanan</strong> akan
            muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {dataTersaring.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"
            >
              <div className="space-y-1.5 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-amber-400/20 text-amber-900 border border-amber-400/40">
                    {labelLayanan(item.jenis, item.modeLainnya)}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 font-medium">
                    {item.sumber}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-semibold">
                    {item.status}
                  </span>
                </div>

                <p className="font-bold text-[#061c33] pt-1">
                  {item.namaUtama}
                  {item.namaPasanganAtauOrtu
                    ? ` & ${item.namaPasanganAtauOrtu}`
                    : ""}
                </p>

                <p className="text-xs text-slate-600">
                  Wijik: <strong>{item.wijik}</strong> • WA:{" "}
                  <strong>{item.noWa}</strong>
                  {item.tanggalTarget ? ` • Rencana: ${item.tanggalTarget}` : ""}
                </p>

                {item.catatan && (
                  <p className="text-xs text-slate-600">
                    Catatan: {item.catatan}
                  </p>
                )}

                {item.berkas.length > 0 && (
                  <div className="pt-1 space-y-1">
                    <p className="text-xs font-semibold text-slate-700">
                      Berkas Lampiran ({item.berkas.length}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.berkas.map((b, idx) =>
                        b.urlFile ? (
                          <a
                            key={idx}
                            href={b.urlFile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#061c33] text-amber-300 hover:bg-slate-800 transition"
                          >
                            📄 {b.label} ({b.ukuranKb} KB)
                          </a>
                        ) : (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700"
                          >
                            {b.label} ({b.namaFile}, {b.ukuranKb} KB)
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-slate-400 pt-1">
                  Terdaftar: {item.dibuatPada}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {(
                  [
                    "Menunggu Verifikasi",
                    "Berkas Lengkap",
                    "Dikonfirmasi",
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => ubahStatus(item, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      item.status === st
                        ? "bg-[#061c33] text-amber-300 border-[#061c33]"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleHapus(item)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}