"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type StatusPelayanan = "Diverifikasi" | "Berkas Lengkap" | "Dikonfirmasi";

interface FieldBerkas {
  id: string;
  label: string;
  wajib: boolean;
}

interface LayananMeta {
  id: string;
  nama: string;
  berkas: FieldBerkas[];
}

const DAFTAR_LAYANAN: LayananMeta[] = [
  {
    id: "baptis",
    nama: "Pendaftaran Baptis Kudus (Tardidi)",
    berkas: [
      { id: "kk", label: "Kartu Keluarga (KK)", wajib: true },
      { id: "akta_lahir", label: "Akta Kelahiran Anak", wajib: true },
      { id: "surat_nikah", label: "Surat Nikah Gereja Orang Tua", wajib: true },
    ],
  },
  {
    id: "sidi",
    nama: "Pendaftaran Naik Sidi (Malua)",
    berkas: [
      { id: "kk", label: "Kartu Keluarga (KK)", wajib: true },
      { id: "surat_baptis", label: "Surat Baptis", wajib: true },
      { id: "pas_foto", label: "Pas Foto 3x4 Terbaru", wajib: true },
    ],
  },
  {
    id: "pemberkatan",
    nama: "Pendaftaran Pemberkatan Nikah (Pamasumasuon)",
    berkas: [
      { id: "ktp_mempelai", label: "KTP Kedua Mempelai", wajib: true },
      { id: "surat_sidi", label: "Surat Sidi Kedua Mempelai", wajib: true },
      { id: "surat_pengantar", label: "Surat Pengantar Sintua Wijik", wajib: true },
    ],
  },
  {
    id: "jemaat_baru",
    nama: "Pendaftaran Jemaat Baru / Pindah (Huria)",
    berkas: [
      { id: "kk", label: "Kartu Keluarga (KK)", wajib: true },
      { id: "surat_pindah", label: "Surat Keterangan Pindah dari Gereja Asal", wajib: false },
    ],
  },
];

const DAFTAR_WIJIK = [
  "Wijik I",
  "Wijik II",
  "Wijik III",
  "Wijik IV",
  "Wijik V",
  "Wijik VI",
];

const TAHAPAN_STATUS: StatusPelayanan[] = [
  "Diverifikasi",
  "Berkas Lengkap",
  "Dikonfirmasi",
];

export default function FormPelayanan() {
  const [layananId, setLayananId] = useState<string>(DAFTAR_LAYANAN[0].id);
  const [namaPemohon, setNamaPemohon] = useState<string>("");
  const [noHp, setNoHp] = useState<string>("");
  const [emailPemohon, setEmailPemohon] = useState<string>("");
  const [wijik, setWijik] = useState<string>(DAFTAR_WIJIK[0]);
  const [tanggalRencana, setTanggalRencana] = useState<string>("");
  const [keterangan, setKeterangan] = useState<string>("");

  const [fileMap, setFileMap] = useState<Record<string, File | null>>({});
  const [previewUrlMap, setPreviewUrlMap] = useState<Record<string, string>>({});
  const [modalPreview, setModalPreview] = useState<{
    label: string;
    namaFile: string;
    url: string;
    tipe: string;
  } | null>(null);

  const [sedangKirim, setSedangKirim] = useState<boolean>(false);
  const [pesanError, setPesanError] = useState<string>("");
  const [statusTerkirim, setStatusTerkirim] = useState<StatusPelayanan | null>(
    null
  );

  const layananAktif =
    DAFTAR_LAYANAN.find((l) => l.id === layananId) || DAFTAR_LAYANAN[0];

  // Bersihkan ObjectURL saat komponen ditutup agar tidak boros memori
  useEffect(() => {
    return () => {
      Object.values(previewUrlMap).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [previewUrlMap]);

  function handlePilihFile(fieldId: string, file: File | null) {
    if (previewUrlMap[fieldId]) {
      URL.revokeObjectURL(previewUrlMap[fieldId]);
    }

    if (!file) {
      setFileMap((prev) => ({ ...prev, [fieldId]: null }));
      setPreviewUrlMap((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setFileMap((prev) => ({ ...prev, [fieldId]: file }));
    setPreviewUrlMap((prev) => ({ ...prev, [fieldId]: objectUrl }));
  }

  function bukaPreview(field: FieldBerkas) {
    const file = fileMap[field.id];
    const url = previewUrlMap[field.id];
    if (!file || !url) return;

    setModalPreview({
      label: field.label,
      namaFile: file.name,
      url,
      tipe: file.type,
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPesanError("");

    if (!namaPemohon.trim() || !noHp.trim()) {
      setPesanError("Nama pemohon dan nomor WhatsApp wajib diisi.");
      return;
    }

    for (const berkas of layananAktif.berkas) {
      if (berkas.wajib && !fileMap[berkas.id]) {
        setPesanError(`Berkas "${berkas.label}" wajib diunggah.`);
        return;
      }
    }

    setSedangKirim(true);

    try {
      const berkasTerunggah: {
        label: string;
        namaFile: string;
        url: string;
      }[] = [];

      // 1. Upload berkas ke Supabase Storage (bucket: berkas-pelayanan)
      for (const berkas of layananAktif.berkas) {
        const file = fileMap[berkas.id];
        if (!file) continue;

        const ekstensi = file.name.split(".").pop() || "bin";
        const pathFile = `${layananAktif.id}/${Date.now()}-${berkas.id}.${ekstensi}`;

        const { error: uploadErr } = await supabase.storage
          .from("berkas-pelayanan")
          .upload(pathFile, file, { upsert: true });

        if (uploadErr) {
          throw new Error(`Gagal mengunggah ${berkas.label}: ${uploadErr.message}`);
        }

        const { data: publicData } = supabase.storage
          .from("berkas-pelayanan")
          .getPublicUrl(pathFile);

        berkasTerunggah.push({
          label: berkas.label,
          namaFile: file.name,
          url: publicData.publicUrl,
        });
      }

      const statusAwal: StatusPelayanan = "Diverifikasi";

      // 2. Simpan ke tabel Supabase (opsional jika tabel tersedia)
      await supabase.from("pendaftaran_pelayanan").insert({
        jenis_pelayanan: layananAktif.nama,
        nama_pemohon: namaPemohon.trim(),
        no_hp: noHp.trim(),
        email: emailPemohon.trim() || null,
        wijik,
        tanggal_rencana: tanggalRencana || null,
        keterangan: keterangan.trim() || null,
        berkas: berkasTerunggah,
        status: statusAwal,
      });

      // 3. Kirim otomatis Email HTML tema HKBP & Notifikasi WA singkat
      const resApi = await fetch("/api/pelayanan/kirim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenisPelayanan: layananAktif.nama,
          namaPemohon: namaPemohon.trim(),
          noHp: noHp.trim(),
          emailPemohon: emailPemohon.trim() || undefined,
          wijik,
          tanggalRencana: tanggalRencana || undefined,
          keterangan: keterangan.trim() || undefined,
          status: statusAwal,
          berkas: berkasTerunggah,
        }),
      });

      if (!resApi.ok) {
        const errJson = await resApi.json().catch(() => ({}));
        throw new Error(
          errJson.message || "Data tersimpan, namun pengiriman notifikasi gagal."
        );
      }

      setStatusTerkirim(statusAwal);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim pendaftaran."
      );
    } finally {
      setSedangKirim(false);
    }
  }

  function resetForm() {
    setNamaPemohon("");
    setNoHp("");
    setEmailPemohon("");
    setTanggalRencana("");
    setKeterangan("");
    setFileMap({});
    setStatusTerkirim(null);
    setPesanError("");
  }

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Form */}
        <div className="bg-[#061c33] text-white px-6 sm:px-8 py-6 border-b border-amber-400/30">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
            HKBP Immanuel Kemang &bull; Pelayanan Jemaat
          </p>
          <h1 className="text-2xl font-extrabold mt-1">
            Formulir Pelayanan &amp; Pendaftaran
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Lengkapi data dan periksa berkas Anda menggunakan tombol Preview
            sebelum mengirim. Pengiriman diproses otomatis ke sekretariat gereja.
          </p>
        </div>

        {/* Tampilan Sukses: Hanya Status 3 Tahap (Tanpa Tombol WA/Gmail/Salin) */}
        {statusTerkirim ? (
          <div className="p-6 sm:p-10 space-y-6 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center text-2xl font-extrabold">
              &#10003;
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#061c33]">
                Pendaftaran Berhasil Dikirim Otomatis
              </h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto">
                Data dan berkas Anda untuk{" "}
                <strong className="text-[#061c33]">{layananAktif.nama}</strong>{" "}
                telah diteruskan otomatis ke email sekretariat dan pemberitahuan
                pengurus gereja.
              </p>
            </div>

            {/* Indikator 3 Status Resmi */}
            <div className="max-w-lg mx-auto grid grid-cols-3 gap-2 pt-2">
              {TAHAPAN_STATUS.map((tahap, idx) => {
                const aktif = tahap === statusTerkirim;
                return (
                  <div
                    key={tahap}
                    className={`rounded-xl p-3 border text-center ${
                      aktif
                        ? "bg-[#061c33] text-amber-300 border-[#061c33] font-extrabold"
                        : "bg-slate-50 text-slate-400 border-slate-200 font-semibold"
                    }`}
                  >
                    <p className="text-[10px] uppercase tracking-wider opacity-80">
                      Tahap {idx + 1}
                    </p>
                    <p className="text-xs sm:text-sm mt-0.5">{tahap}</p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition"
              >
                Buat Pendaftaran Lainnya
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {pesanError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700 font-semibold">
                {pesanError}
              </div>
            )}

            {/* 1. Pilih Jenis Pelayanan */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#061c33]">
                Jenis Pelayanan
              </label>
              <select
                value={layananId}
                onChange={(e) => {
                  setLayananId(e.target.value);
                  setFileMap({});
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 font-semibold focus:outline-none focus:border-[#061c33]"
              >
                {DAFTAR_LAYANAN.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nama}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Identitas Pemohon */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Nama Lengkap Pemohon <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaPemohon}
                  onChange={(e) => setNamaPemohon(e.target.value)}
                  placeholder="Nama sesuai KTP / KK"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061c33]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Nomor WhatsApp / HP <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  placeholder="Contoh: 0812xxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061c33]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Email Pemohon (Opsional)
                </label>
                <input
                  type="email"
                  value={emailPemohon}
                  onChange={(e) => setEmailPemohon(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061c33]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Wijik / Lingkungan
                </label>
                <select
                  value={wijik}
                  onChange={(e) => setWijik(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#061c33]"
                >
                  {DAFTAR_WIJIK.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Rencana Tanggal Pelaksanaan (Opsional)
                </label>
                <input
                  type="date"
                  value={tanggalRencana}
                  onChange={(e) => setTanggalRencana(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061c33]"
                />
              </div>
            </div>

            {/* 3. Upload Berkas dengan Tombol Preview di Setiap Input */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#061c33]">
                  Unggah Berkas Persyaratan
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Format yang didukung: JPG, PNG, WebP, atau PDF. Klik tombol{" "}
                  <strong>Preview</strong> untuk memastikan berkas sudah benar.
                </p>
              </div>

              <div className="space-y-3">
                {layananAktif.berkas.map((berkas) => {
                  const fileTerpilih = fileMap[berkas.id];
                  return (
                    <div
                      key={berkas.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <label className="block text-xs sm:text-sm font-bold text-[#061c33]">
                          {berkas.label}{" "}
                          {berkas.wajib && (
                            <span className="text-red-500">*</span>
                          )}
                        </label>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) =>
                            handlePilihFile(
                              berkas.id,
                              e.target.files?.[0] || null
                            )
                          }
                          className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#061c33] file:text-amber-300 hover:file:bg-slate-800 cursor-pointer"
                        />
                        {fileTerpilih && (
                          <p className="text-[11px] text-emerald-700 font-semibold truncate">
                            File terpilih: {fileTerpilih.name} (
                            {(fileTerpilih.size / 1024).toFixed(0)} KB)
                          </p>
                        )}
                      </div>

                      {fileTerpilih && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => bukaPreview(berkas)}
                            className="px-3.5 py-2 rounded-lg bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition shadow-xs"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePilihFile(berkas.id, null)}
                            className="px-3 py-2 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-bold hover:bg-red-50 transition"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. Keterangan Tambahan */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Keterangan Tambahan (Opsional)
              </label>
              <textarea
                rows={3}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Tuliskan catatan khusus untuk sekretariat gereja jika ada..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061c33]"
              />
            </div>

            {/* Tombol Kirim Otomatis */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={sedangKirim}
                className="w-full py-3.5 rounded-xl bg-[#061c33] text-amber-300 text-sm font-extrabold hover:bg-slate-800 transition disabled:opacity-50 shadow-sm"
              >
                {sedangKirim
                  ? "Mengunggah Berkas & Mengirim Otomatis..."
                  : "Kirim Pendaftaran Sekarang"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* =====================================================================
          MODAL PREVIEW BERKAS (GAMBAR & PDF)
         ===================================================================== */}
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
                  Preview Berkas
                </p>
                <p className="text-sm font-bold truncate">
                  {modalPreview.label} &mdash; {modalPreview.namaFile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalPreview(null)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition shrink-0"
              >
                Tutup
              </button>
            </div>

            <div className="p-4 flex-1 overflow-auto bg-slate-100 flex items-center justify-center">
              {modalPreview.tipe === "application/pdf" ? (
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