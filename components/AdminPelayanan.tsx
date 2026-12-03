"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type StatusPelayanan = "Diverifikasi" | "Berkas Lengkap" | "Dikonfirmasi";

interface BerkasItem {
  syaratId?: string;
  label: string;
  namaFile: string;
  ukuranKb?: number;
  urlFile?: string;
}

interface RowPendaftaran {
  id: string;
  jenis: string;
  mode_lainnya?: string | null;
  nama_utama: string;
  nama_pasangan_atau_ortu?: string | null;
  wijik: string;
  tanggal_target?: string | null;
  no_wa: string;
  catatan?: string | null;
  berkas: BerkasItem[];
  status: StatusPelayanan;
  created_at: string;
}

const TAHAPAN_STATUS: StatusPelayanan[] = [
  "Diverifikasi",
  "Berkas Lengkap",
  "Dikonfirmasi",
];

function normalisasiStatus(raw: unknown): StatusPelayanan {
  const s = String(raw || "").toLowerCase();
  if (s.includes("konfirmasi")) return "Dikonfirmasi";
  if (s.includes("lengkap")) return "Berkas Lengkap";
  return "Diverifikasi";
}

function getStyleStatus(status: StatusPelayanan): string {
  if (status === "Dikonfirmasi") {
    return "bg-emerald-100 text-emerald-800 border-emerald-300";
  }
  if (status === "Berkas Lengkap") {
    return "bg-blue-100 text-blue-800 border-blue-300";
  }
  return "bg-amber-100 text-amber-900 border-amber-300";
}

function labelJenisLayanan(jenis: string, modeLainnya?: string | null): string {
  if (jenis === "sidi") return "Pendaftaran Sidi";
  if (jenis === "nikah") return "Pemberkatan Nikah";
  if (modeLainnya === "baptis_anak") return "Baptis Anak";
  if (modeLainnya === "baptis_dewasa") return "Baptis Dewasa";
  return "Pelayanan Lainnya";
}

export default function AdminPelayanan() {
  const [daftar, setDaftar] = useState<RowPendaftaran[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [filterStatus, setFilterStatus] = useState<"Semua" | StatusPelayanan>(
    "Semua"
  );
  const [kataKunci, setKataKunci] = useState("");
  const [sedangProsesId, setSedangProsesId] = useState<string | null>(null);

  async function muatData() {
    setMemuat(true);
    setPesanError("");

    const { data, error } = await supabase
      .from("pendaftaran_pelayanan")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setPesanError("Gagal memuat data pendaftaran: " + error.message);
      setMemuat(false);
      return;
    }

    const hasil: RowPendaftaran[] = (data || []).map((row) => ({
      id: String(row.id),
      jenis: String(row.jenis || "sidi"),
      mode_lainnya: row.mode_lainnya ? String(row.mode_lainnya) : null,
      nama_utama: String(row.nama_utama || "-"),
      nama_pasangan_atau_ortu: row.nama_pasangan_atau_ortu
        ? String(row.nama_pasangan_atau_ortu)
        : null,
      wijik: String(row.wijik || "-"),
      tanggal_target: row.tanggal_target ? String(row.tanggal_target) : null,
      no_wa: String(row.no_wa || "-"),
      catatan: row.catatan ? String(row.catatan) : null,
      berkas: Array.isArray(row.berkas) ? (row.berkas as BerkasItem[]) : [],
      status: normalisasiStatus(row.status),
      created_at: row.created_at
        ? new Date(row.created_at).toLocaleString("id-ID")
        : "-",
    }));

    setDaftar(hasil);
    setMemuat(false);
  }

  useEffect(() => {
    muatData();
  }, []);

  async function handleUbahStatus(id: string, statusBaru: StatusPelayanan) {
    setSedangProsesId(id);
    setPesanError("");

    const { error } = await supabase
      .from("pendaftaran_pelayanan")
      .update({ status: statusBaru })
      .eq("id", id);

    if (error) {
      setPesanError("Gagal mengubah status: " + error.message);
      setSedangProsesId(null);
      return;
    }

    setDaftar((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: statusBaru } : item
      )
    );
    setSedangProsesId(null);
  }

  async function handleHapusPendaftaran(id: string, nama: string) {
    const konfirmasi = window.confirm(
      `Yakin ingin menghapus permanen data pendaftaran "${nama}"?`
    );
    if (!konfirmasi) return;

    setSedangProsesId(id);
    setPesanError("");

    const { error } = await supabase
      .from("pendaftaran_pelayanan")
      .delete()
      .eq("id", id);

    if (error) {
      setPesanError("Gagal menghapus dari database: " + error.message);
      setSedangProsesId(null);
      return;
    }

    setDaftar((prev) => prev.filter((item) => item.id !== id));
    setSedangProsesId(null);
  }

  const daftarTersaring = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    return daftar.filter((item) => {
      if (filterStatus !== "Semua" && item.status !== filterStatus) {
        return false;
      }
      if (!q) return true;
      return (
        item.nama_utama.toLowerCase().includes(q) ||
        (item.nama_pasangan_atau_ortu || "").toLowerCase().includes(q) ||
        item.wijik.toLowerCase().includes(q) ||
        item.no_wa.toLowerCase().includes(q)
      );
    });
  }, [daftar, filterStatus, kataKunci]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Dashboard Admin &bull; HKBP Immanuel Kemang
          </p>
          <h2 className="text-2xl font-extrabold text-[#061c33] mt-0.5">
            Manajemen Pendaftaran Pelayanan ({daftar.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={muatData}
          disabled={memuat}
          className="px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-[#0c2e54] transition disabled:opacity-50 self-start sm:self-auto"
        >
          {memuat ? "Memuat..." : "Muat Ulang Data"}
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["Semua", ...TAHAPAN_STATUS] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                filterStatus === st
                  ? "bg-amber-400 text-[#061c33] border-amber-400"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
          placeholder="Cari nama, wijik, atau WA..."
          className="w-full md:w-64 px-3.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#061c33]"
        />
      </div>

      {pesanError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
          {pesanError}
        </div>
      )}

      {memuat ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Memuat data pendaftaran dari Supabase...
        </div>
      ) : daftarTersaring.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-sm text-slate-500">
          Belum ada data pendaftaran yang sesuai.
        </div>
      ) : (
        <div className="space-y-4">
          {daftarTersaring.map((item) => {
            const sibuk = sedangProsesId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-5"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#061c33] text-amber-300 text-[11px] font-bold">
                      {labelJenisLayanan(item.jenis, item.mode_lainnya)}
                    </span>
                    <span
                      className={
                        "px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border " +
                        getStyleStatus(item.status)
                      }
                    >
                      {item.status}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {item.created_at}
                    </span>
                  </div>

                  <p className="text-base font-extrabold text-[#061c33]">
                    {item.nama_utama}
                    {item.nama_pasangan_atau_ortu
                      ? ` & ${item.nama_pasangan_atau_ortu}`
                      : ""}
                  </p>

                  <p className="text-xs text-slate-600">
                    <strong>{item.wijik}</strong>
                    {item.tanggal_target
                      ? ` • Rencana: ${item.tanggal_target}`
                      : ""}{" "}
                    &bull; WA:{" "}
                    <a
                      href={`https://wa.me/${item.no_wa.replace(/[^0-9]/g, "").replace(/^0/, "62")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 font-semibold hover:underline"
                    >
                      {item.no_wa}
                    </a>
                  </p>

                  {item.catatan && (
                    <p className="text-xs text-slate-600 italic">
                      Catatan: &ldquo;{item.catatan}&rdquo;
                    </p>
                  )}

                  {item.berkas.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.berkas.map((b, idx) =>
                        b.urlFile ? (
                          <a
                            key={idx}
                            href={b.urlFile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition"
                          >
                            {b.label} &rarr;
                          </a>
                        ) : (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-200 text-slate-700"
                          >
                            {b.label} ({b.namaFile})
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                  <div className="flex flex-wrap gap-1.5">
                    {TAHAPAN_STATUS.map((tahap) => (
                      <button
                        key={tahap}
                        type="button"
                        disabled={sibuk || item.status === tahap}
                        onClick={() => handleUbahStatus(item.id, tahap)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                          item.status === tahap
                            ? "bg-[#061c33] text-amber-300 border-[#061c33] cursor-default"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-amber-50 hover:border-amber-400"
                        } disabled:opacity-60`}
                      >
                        {tahap}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={sibuk}
                    onClick={() =>
                      handleHapusPendaftaran(item.id, item.nama_utama)
                    }
                    className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-100 transition disabled:opacity-50"
                  >
                    {sibuk ? "Memproses..." : "Hapus Permanen"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}