"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  hapusBanyakFileStorage,
  hapusRowDanVerifikasi,
} from "@/lib/supabase-cleanup";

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
  catatanAdmin: string;
  berkas: BerkasItem[];
  dibuatPada: string;
  status: StatusVerifikasi;
  sumber: "Database" | "Lokal";
}

interface AdminPelayananTabProps {
  onUpdateCount?: (count: number) => void;
}

function normalisasiStatus(raw: unknown): StatusVerifikasi {
  const s = String(raw || "").toLowerCase();
  if (s.includes("konfirmasi")) return "Dikonfirmasi";
  if (s.includes("lengkap")) return "Berkas Lengkap";
  return "Menunggu Verifikasi";
}

function deteksiMimeType(namaFile: string, url?: string): string {
  const target = (namaFile || url || "").toLowerCase();
  if (target.endsWith(".pdf")) return "application/pdf";
  return "image/jpeg";
}

async function hapusBerkasDiStorage(berkas?: BerkasItem[]) {
  if (!Array.isArray(berkas) || berkas.length === 0) {
    return { ok: true, errors: [] as string[] };
  }
  return hapusBanyakFileStorage(
    berkas.map((b) => b.urlFile),
    "berkas-pelayanan"
  );
}

export default function AdminPelayananTab({
  onUpdateCount,
}: AdminPelayananTabProps) {
  const tahunBerjalan = new Date().getFullYear();
  const storageKey = `hkbp_pendaftaran_pelayanan_${tahunBerjalan}`;

  const [daftar, setDaftar] = useState<PendaftaranAdminItem[]>([]);
  const [filterJenis, setFilterJenis] = useState<string>("semua");
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");
  const [draftCatatanAdmin, setDraftCatatanAdmin] = useState<
    Record<string, string>
  >({});

  const [modalPreview, setModalPreview] = useState<{
    label: string;
    namaFile: string;
    url: string;
    mimeType: string;
  } | null>(null);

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
              catatanAdmin: item.catatanAdmin || "",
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
          catatanAdmin: row.catatan_admin || "",
          berkas: Array.isArray(row.berkas) ? row.berkas : [],
          dibuatPada: row.created_at
            ? new Date(row.created_at).toLocaleString("id-ID")
            : "-",
          status: normalisasiStatus(row.status),
          sumber: "Database",
        }));

        const gabungan = [...dariDb, ...hasilGabungan];
        setDaftar(gabungan);
        onUpdateCount?.(gabungan.length);

        const initCatatan: Record<string, string> = {};
        gabungan.forEach((g) => {
          initCatatan[g.id] = g.catatanAdmin;
        });
        setDraftCatatanAdmin(initCatatan);

        setMemuat(false);
        return;
      }
    } catch {
      /* Gunakan hasil lokal bila tabel belum dibuat */
    }

    setDaftar(hasilGabungan);
    onUpdateCount?.(hasilGabungan.length);
    setMemuat(false);
  }, [storageKey, onUpdateCount]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const hitungRiwayatKeluarga = useMemo(() => {
    const peta = new Map<string, number>();
    for (const item of daftar) {
      const kunciWa = item.noWa.replace(/[^0-9]/g, "");
      if (!kunciWa) continue;
      peta.set(kunciWa, (peta.get(kunciWa) || 0) + 1);
    }
    return peta;
  }, [daftar]);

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

  async function simpanCatatanAdmin(item: PendaftaranAdminItem) {
    setPesan("");
    const teksCatatan = (draftCatatanAdmin[item.id] || "").trim();

    if (item.sumber === "Database" && item.dbId) {
      const { error } = await supabase
        .from("pendaftaran_pelayanan")
        .update({ catatan_admin: teksCatatan || null })
        .eq("id", item.dbId);

      if (error) {
        setPesan(`Gagal menyimpan catatan admin: ${error.message}`);
        return;
      }
    }

    setDaftar((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, catatanAdmin: teksCatatan } : row
      )
    );
    setPesan(
      teksCatatan
        ? `Catatan perbaikan untuk "${item.namaUtama}" berhasil disimpan.`
        : `Catatan perbaikan untuk "${item.namaUtama}" dikosongkan.`
    );
  }

  async function handleHapus(item: PendaftaranAdminItem) {
    if (!confirm(`Hapus data pendaftaran atas nama "${item.namaUtama}"?`)) return;
    setPesan("");

    if (item.sumber === "Database" && item.dbId) {
      const hasilDb = await hapusRowDanVerifikasi(
        "pendaftaran_pelayanan",
        item.dbId
      );

      if (!hasilDb.ok) {
        setPesan(`Gagal menghapus data: ${hasilDb.error}`);
        return;
      }
    } else if (item.sumber === "Lokal") {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const tersisa = parsed.filter((row) => String(row.id) !== item.id);
            if (tersisa.length === 0) localStorage.removeItem(storageKey);
            else localStorage.setItem(storageKey, JSON.stringify(tersisa));
          }
        }
      } catch {
        /* Abaikan jika gagal update localStorage */
      }
    }

    const hasilStorage = await hapusBerkasDiStorage(item.berkas);

    setDaftar((prev) => {
      const next = prev.filter((row) => row.id !== item.id);
      onUpdateCount?.(next.length);
      return next;
    });
    setPesan(
      hasilStorage.ok
        ? "Data pendaftaran dan berkas lampiran berhasil dihapus tuntas dari Supabase."
        : `Data pendaftaran terhapus, namun berkas storage gagal dihapus: ${hasilStorage.errors.join(
            "; "
          )}`
    );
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
          {dataTersaring.map((item) => {
            const kunciWa = item.noWa.replace(/[^0-9]/g, "");
            const totalPengajuanKeluarga =
              (kunciWa && hitungRiwayatKeluarga.get(kunciWa)) || 1;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"
              >
                <div className="space-y-2 text-sm flex-1 min-w-0">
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
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-semibold">
                      Riwayat Keluarga: {totalPengajuanKeluarga} Pengajuan
                    </span>
                  </div>

                  <p className="font-bold text-[#061c33] pt-0.5">
                    {item.namaUtama}
                    {item.namaPasanganAtauOrtu
                      ? ` & ${item.namaPasanganAtauOrtu}`
                      : ""}
                  </p>

                  <p className="text-xs text-slate-600">
                    Wijik: <strong>{item.wijik}</strong> • WA:{" "}
                    <strong>{item.noWa}</strong>
                    {item.tanggalTarget
                      ? ` • Rencana: ${item.tanggalTarget}`
                      : ""}
                  </p>

                  {item.catatan && (
                    <p className="text-xs text-slate-600">
                      Catatan Jemaat: {item.catatan}
                    </p>
                  )}

                  {item.berkas.length > 0 && (
                    <div className="pt-1 space-y-1">
                      <p className="text-xs font-semibold text-slate-700">
                        Berkas Lampiran ({item.berkas.length}) &mdash; Klik
                        untuk Preview:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.berkas.map((b, idx) =>
                          b.urlFile ? (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setModalPreview({
                                  label: b.label,
                                  namaFile: b.namaFile,
                                  url: b.urlFile!,
                                  mimeType: deteksiMimeType(
                                    b.namaFile,
                                    b.urlFile
                                  ),
                                })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#061c33] text-amber-300 hover:bg-slate-800 transition cursor-pointer"
                            >
                              👁️ {b.label} ({b.ukuranKb} KB)
                            </button>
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

                  <div className="pt-2 flex flex-col sm:flex-row gap-2 max-w-xl">
                    <input
                      type="text"
                      value={draftCatatanAdmin[item.id] ?? item.catatanAdmin}
                      onChange={(e) =>
                        setDraftCatatanAdmin((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="Tulis catatan jika ada berkas salah/buram (tampil di perangkat jemaat)..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#061c33]"
                    />
                    <button
                      type="button"
                      onClick={() => simpanCatatanAdmin(item)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition shrink-0"
                    >
                      Simpan Catatan
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400 pt-0.5">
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
            );
          })}
        </div>
      )}

      {modalPreview && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalPreview(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#061c33] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Preview Berkas Admin
                </p>
                <p className="text-sm font-bold truncate">
                  {modalPreview.label} &mdash; {modalPreview.namaFile}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={modalPreview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#061c33] hover:bg-amber-300 text-xs font-bold transition"
                >
                  Buka Tab Baru
                </a>
                <button
                  type="button"
                  onClick={() => setModalPreview(null)}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 overflow-auto bg-slate-100 flex items-center justify-center">
              {modalPreview.mimeType === "application/pdf" ? (
                <iframe
                  src={modalPreview.url}
                  title={modalPreview.namaFile}
                  className="w-full h-[68vh] rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <img
                  src={modalPreview.url}
                  alt={modalPreview.namaFile}
                  className="max-w-full max-h-[68vh] object-contain rounded-lg shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}