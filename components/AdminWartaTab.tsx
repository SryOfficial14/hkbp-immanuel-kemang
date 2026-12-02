"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface WartaItem {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  file_url?: string;
  created_at?: string;
}

export default function AdminWartaTab({
  onUpdateCount,
}: {
  onUpdateCount?: (count: number) => void;
}) {
  const [wartaList, setWartaList] = useState<WartaItem[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [isi, setIsi] = useState("");
  const [fileWarta, setFileWarta] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");

  async function muatWarta() {
    const { data } = await supabase
      .from("warta_jemaat")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setWartaList(data as WartaItem[]);
      if (onUpdateCount) onUpdateCount(data.length);
    }
  }

  useEffect(() => {
    muatWarta();
  }, []);

  function resetForm() {
    setEditId(null);
    setJudul("");
    setTanggal("");
    setIsi("");
    setFileWarta(null);
    setFileUrl("");
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setMenyimpan(true);
    setPesan("");

    let finalFileUrl = fileUrl.trim() || null;

    if (fileWarta) {
      const ext = fileWarta.name.split(".").pop() || "pdf";
      const namaBersih = fileWarta.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .toLowerCase();
      const filePath = `warta-${Date.now()}-${namaBersih}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("warta")
        .upload(filePath, fileWarta, { upsert: true });

      if (uploadError) {
        setMenyimpan(false);
        setPesan(`Gagal upload file: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("warta")
        .getPublicUrl(filePath);
      finalFileUrl = publicUrlData.publicUrl;
    }

    const payload = {
      judul: judul.trim(),
      tanggal: tanggal || null,
      isi: isi.trim(),
      file_url: finalFileUrl,
    };

    const { error } = editId
      ? await supabase.from("warta_jemaat").update(payload).eq("id", editId)
      : await supabase.from("warta_jemaat").insert(payload);

    setMenyimpan(false);

    if (error) {
      setPesan(`Gagal menyimpan warta: ${error.message}`);
    } else {
      setPesan(editId ? "Warta berhasil diperbarui." : "Warta berhasil ditambahkan.");
      resetForm();
      muatWarta();
    }
  }

  async function handleHapus(id: number) {
    if (!confirm("Hapus warta jemaat ini?")) return;
    const { error } = await supabase.from("warta_jemaat").delete().eq("id", id);
    if (error) setPesan(`Gagal menghapus: ${error.message}`);
    else {
      setPesan("Warta berhasil dihapus.");
      muatWarta();
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Form Tambah / Edit Warta */}
      <form
        onSubmit={handleSimpan}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 h-fit"
      >
        <h2 className="text-lg font-bold text-[#061c33]">
          {editId ? "Edit Warta Jemaat" : "Tambah Warta Jemaat"}
        </h2>

        {pesan && (
          <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
            {pesan}
          </p>
        )}

        <input
          type="text"
          required
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder="Judul Warta (mis. Warta Minggu, 6 Des 2026)"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />

        <input
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />

        <textarea
          rows={5}
          required
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          placeholder="Ringkasan atau isi Warta Jemaat..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600">
            Upload File Warta (PDF / Word / Gambar - Opsional)
          </label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,image/*"
            onChange={(e) =>
              setFileWarta(e.target.files ? e.target.files[0] : null)
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          />
          {fileUrl && !fileWarta && (
            <p className="text-[11px] text-emerald-700 truncate">
              File terpasang:{" "}
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold"
              >
                Lihat File
              </a>
            </p>
          )}
        </div>

        <input
          type="url"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          placeholder="Atau tempel Link Google Drive / PDF (opsional)"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={menyimpan}
            className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300 disabled:opacity-60"
          >
            {menyimpan ? "Menyimpan..." : editId ? "Update Warta" : "Simpan Warta"}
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

      {/* Daftar Warta */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#061c33]">
          Daftar Warta Jemaat ({wartaList.length})
        </h2>

        {wartaList.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada warta jemaat.</p>
        ) : (
          <div className="space-y-3">
            {wartaList.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#061c33]">{item.judul}</p>
                    {item.tanggal && (
                      <p className="text-xs text-slate-400">{item.tanggal}</p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditId(item.id);
                        setJudul(item.judul);
                        setTanggal(item.tanggal || "");
                        setIsi(item.isi);
                        setFileUrl(item.file_url || "");
                        setFileWarta(null);
                      }}
                      className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleHapus(item.id)}
                      className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-600 whitespace-pre-line line-clamp-3">
                  {item.isi}
                </p>

                {item.file_url && (
                  <div className="pt-1">
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#061c33] text-amber-300 text-xs font-semibold hover:bg-slate-800 transition"
                    >
                      📄 Lihat / Unduh Lampiran Warta
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}