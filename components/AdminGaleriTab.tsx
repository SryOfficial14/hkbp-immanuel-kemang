"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const BATAS_UKURAN_MB = 2;
const BATAS_UKURAN_BYTE = BATAS_UKURAN_MB * 1024 * 1024;

interface GaleriItem {
  id: number;
  judul: string;
  tanggal?: string;
  deskripsi?: string;
  url_foto: string;
  created_at?: string;
}

export default function AdminGaleriTab({
  onUpdateCount,
}: {
  onUpdateCount?: (count: number) => void;
}) {
  const [galeriList, setGaleriList] = useState<GaleriItem[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [fileFoto, setFileFoto] = useState<File | null>(null);
  const [urlLama, setUrlLama] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [isError, setIsError] = useState(false);

  async function muatGaleri() {
    const { data } = await supabase
      .from("galeri")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setGaleriList(data as GaleriItem[]);
      if (onUpdateCount) onUpdateCount(data.length);
    }
  }

  useEffect(() => {
    muatGaleri();
  }, []);

  function resetForm() {
    setEditId(null);
    setJudul("");
    setTanggal("");
    setDeskripsi("");
    setFileFoto(null);
    setUrlLama("");
  }

  function handlePilihFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files ? e.target.files[0] : null;
    setPesan("");
    setIsError(false);

    if (!file) {
      setFileFoto(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setIsError(true);
      setPesan("File harus berupa gambar (JPG, PNG, WEBP).");
      e.target.value = "";
      setFileFoto(null);
      return;
    }

    if (file.size > BATAS_UKURAN_BYTE) {
      setIsError(true);
      setPesan(
        `Ukuran gambar terlalu besar (${(file.size / (1024 * 1024)).toFixed(
          2
        )} MB). Maksimal ${BATAS_UKURAN_MB} MB.`
      );
      e.target.value = "";
      setFileFoto(null);
      return;
    }

    setFileFoto(file);
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan("");
    setIsError(false);

    if (!judul.trim()) return;
    if (!editId && !fileFoto) {
      setIsError(true);
      setPesan("Silakan pilih file foto terlebih dahulu.");
      return;
    }

    if (fileFoto && fileFoto.size > BATAS_UKURAN_BYTE) {
      setIsError(true);
      setPesan(`Ukuran gambar melebihi batas maksimal ${BATAS_UKURAN_MB} MB.`);
      return;
    }

    setMenyimpan(true);
    let finalUrl = urlLama;

    if (fileFoto) {
      const ext = fileFoto.name.split(".").pop() || "jpg";
      const filePath = `kegiatan-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("galeri")
        .upload(filePath, fileFoto, { upsert: true });

      if (uploadError) {
        setMenyimpan(false);
        setIsError(true);
        setPesan(`Gagal upload foto ke Supabase: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("galeri")
        .getPublicUrl(filePath);
      finalUrl = publicUrlData.publicUrl;
    }

    const payload = {
      judul: judul.trim(),
      tanggal: tanggal || null,
      deskripsi: deskripsi.trim() || null,
      url_foto: finalUrl,
    };

    const { error } = editId
      ? await supabase.from("galeri").update(payload).eq("id", editId)
      : await supabase.from("galeri").insert(payload);

    setMenyimpan(false);

    if (error) {
      setIsError(true);
      setPesan(`Gagal menyimpan data galeri: ${error.message}`);
    } else {
      setIsError(false);
      setPesan(
        editId
          ? "Foto galeri berhasil diperbarui."
          : "Foto galeri berhasil disimpan."
      );
      resetForm();
      muatGaleri();
    }
  }

  async function handleHapus(id: number) {
    if (!confirm("Hapus foto galeri ini?")) return;
    const { error } = await supabase.from("galeri").delete().eq("id", id);
    if (error) {
      setIsError(true);
      setPesan(`Gagal menghapus: ${error.message}`);
    } else {
      setIsError(false);
      setPesan("Foto galeri berhasil dihapus.");
      muatGaleri();
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSimpan}
        className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg space-y-3.5 shadow-sm"
      >
        <h2 className="text-lg font-bold text-[#061c33]">
          {editId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
        </h2>

        {pesan && (
          <p
            className={`text-xs font-medium rounded-lg p-3 border ${
              isError
                ? "text-red-800 bg-red-50 border-red-200"
                : "text-emerald-800 bg-emerald-50 border-emerald-200"
            }`}
          >
            {pesan}
          </p>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Judul Kegiatan *
          </label>
          <input
            type="text"
            required
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Contoh: Ibadah Perayaan Natal 2026"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Tanggal Kegiatan
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Deskripsi / Info Kegiatan
          </label>
          <textarea
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Tuliskan keterangan singkat mengenai foto atau kegiatan ini..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            {editId
              ? `Ganti File Foto (Opsional, maks. ${BATAS_UKURAN_MB} MB)`
              : `Pilih File Foto * (maks. ${BATAS_UKURAN_MB} MB)`}
          </label>
          <input
            type="file"
            accept="image/*"
            required={!editId}
            onChange={handlePilihFile}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#061c33] file:text-white file:font-semibold"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={menyimpan}
            className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300 disabled:opacity-60"
          >
            {menyimpan
              ? "Mengunggah..."
              : editId
              ? "Update Foto"
              : "Simpan Foto"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {/* Daftar Foto Galeri */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {galeriList.map((foto) => (
          <div
            key={foto.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="aspect-video bg-slate-100">
                <img
                  src={foto.url_foto}
                  alt={foto.judul}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                {foto.tanggal && (
                  <p className="text-xs text-slate-400">{foto.tanggal}</p>
                )}
                <h3 className="font-bold text-[#061c33]">{foto.judul}</h3>
                {foto.deskripsi && (
                  <p className="text-xs text-slate-600 line-clamp-3">
                    {foto.deskripsi}
                  </p>
                )}
              </div>
            </div>
            <div className="px-4 pb-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditId(foto.id);
                  setJudul(foto.judul);
                  setTanggal(foto.tanggal || "");
                  setDeskripsi(foto.deskripsi || "");
                  setUrlLama(foto.url_foto);
                  setFileFoto(null);
                  setPesan("");
                }}
                className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleHapus(foto.id)}
                className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}