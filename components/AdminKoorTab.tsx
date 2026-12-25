"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  hapusBanyakFileStorage,
  hapusRowDanVerifikasi,
} from "@/lib/supabase-cleanup";

const SEKSI_KOOR_OPSI = [
  "Gabungan",
  "Ama",
  "Ina",
  "Naposo (NHKBP)",
  "Remaja",
  "Sekolah Minggu",
  "Lansia",
  "Lainnya",
];

const BATAS_PARTITUR_KB = 500;
const BATAS_AUDIO_MB = 20;

export interface KoorLaguItem {
  id: number;
  judul: string;
  seksi: string;
  pengarang?: string | null;
  nada_dasar?: string | null;
  lirik?: string | null;
  file_partitur_url?: string | null;
  file_partitur_tipe?: "pdf" | "image" | null;
  file_audio_url?: string | null;
  keterangan?: string | null;
  created_at?: string;
}

export default function AdminKoorTab({
  onUpdateCount,
}: {
  onUpdateCount?: (count: number) => void;
}) {
  const [daftarKoor, setDaftarKoor] = useState<KoorLaguItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [isError, setIsError] = useState(false);

  const [filterSeksi, setFilterSeksi] = useState("Semua");
  const [cari, setCari] = useState("");

  // Form state
  const [editId, setEditId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [seksi, setSeksi] = useState("Gabungan");
  const [pengarang, setPengarang] = useState("");
  const [nadaDasar, setNadaDasar] = useState("");
  const [lirik, setLirik] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const [filePartitur, setFilePartitur] = useState<File | null>(null);
  const [partiturUrlLama, setPartiturUrlLama] = useState<string | null>(null);
  const [partiturTipeLama, setPartiturTipeLama] = useState<"pdf" | "image" | null>(
    null
  );

  const [fileAudio, setFileAudio] = useState<File | null>(null);
  const [audioUrlLama, setAudioUrlLama] = useState<string | null>(null);

  async function muatKoor() {
    setMemuat(true);
    const { data, error } = await supabase
      .from("koor_lagu")
      .select("*")
      .order("created_at", { ascending: false });

    setMemuat(false);
    if (error) {
      setIsError(true);
      setPesan(
        `Tabel koor_lagu belum siap atau gagal dimuat (${error.message}). Pastikan SQL di supabase/koor_setup.sql sudah dijalankan.`
      );
      return;
    }

    const items = (data || []) as KoorLaguItem[];
    setDaftarKoor(items);
    if (onUpdateCount) onUpdateCount(items.length);
  }

  useEffect(() => {
    muatKoor();
  }, []);

  function resetForm() {
    setEditId(null);
    setJudul("");
    setSeksi("Gabungan");
    setPengarang("");
    setNadaDasar("");
    setLirik("");
    setKeterangan("");
    setFilePartitur(null);
    setPartiturUrlLama(null);
    setPartiturTipeLama(null);
    setFileAudio(null);
    setAudioUrlLama(null);
  }

  function handlePilihPartitur(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setPesan("");
    setIsError(false);
    if (!file) {
      setFilePartitur(null);
      return;
    }

    const isPdf = file.type === "application/pdf";
    const isImage = file.type.startsWith("image/");
    if (!isPdf && !isImage) {
      setIsError(true);
      setPesan("File partitur harus berupa PDF atau Gambar (JPG, PNG, WEBP).");
      e.target.value = "";
      setFilePartitur(null);
      return;
    }

    if (file.size > BATAS_PARTITUR_KB * 1024) {
      setIsError(true);
      setPesan(`Ukuran partitur maksimal ${BATAS_PARTITUR_KB} KB.`);
      e.target.value = "";
      setFilePartitur(null);
      return;
    }

    setFilePartitur(file);
  }

  function handlePilihAudio(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setPesan("");
    setIsError(false);
    if (!file) {
      setFileAudio(null);
      return;
    }

    if (!file.type.startsWith("audio/")) {
      setIsError(true);
      setPesan("File audio harus berformat audio (MP3, WAV, M4A, OGG).");
      e.target.value = "";
      setFileAudio(null);
      return;
    }

    if (file.size > BATAS_AUDIO_MB * 1024 * 1024) {
      setIsError(true);
      setPesan(`Ukuran file audio maksimal ${BATAS_AUDIO_MB} MB.`);
      e.target.value = "";
      setFileAudio(null);
      return;
    }

    setFileAudio(file);
  }

  async function uploadKeStorage(folder: string, file: File): Promise<string> {
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `${folder}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("koor-media")
      .upload(filePath, file, {
        contentType: file.type || undefined,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Gagal mengunggah ${folder}: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from("koor-media").getPublicUrl(filePath);
    return data.publicUrl;
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    if (!judul.trim()) return;

    setMenyimpan(true);
    setPesan("");
    setIsError(false);

    try {
      let finalPartiturUrl = partiturUrlLama;
      let finalPartiturTipe = partiturTipeLama;
      let finalAudioUrl = audioUrlLama;

      const partiturSebelumnya = itemUrlLamaRef(editId, "partitur");
      const audioSebelumnya = itemUrlLamaRef(editId, "audio");

      if (filePartitur) {
        finalPartiturUrl = await uploadKeStorage("partitur", filePartitur);
        finalPartiturTipe =
          filePartitur.type === "application/pdf" ? "pdf" : "image";
      }

      if (fileAudio) {
        finalAudioUrl = await uploadKeStorage("audio", fileAudio);
      }

      const payload = {
        judul: judul.trim(),
        seksi: seksi.trim() || "Gabungan",
        pengarang: pengarang.trim() || null,
        nada_dasar: nadaDasar.trim() || null,
        lirik: lirik.trim() || null,
        keterangan: keterangan.trim() || null,
        file_partitur_url: finalPartiturUrl,
        file_partitur_tipe: finalPartiturTipe,
        file_audio_url: finalAudioUrl,
      };

      const { error } = editId
        ? await supabase.from("koor_lagu").update(payload).eq("id", editId)
        : await supabase.from("koor_lagu").insert([payload]);

      if (error) {
        const cleanupUrls: Array<string | null> = [];
        if (filePartitur && finalPartiturUrl !== partiturSebelumnya) {
          cleanupUrls.push(finalPartiturUrl);
        }
        if (fileAudio && finalAudioUrl !== audioSebelumnya) {
          cleanupUrls.push(finalAudioUrl);
        }
        if (cleanupUrls.length > 0) {
          await hapusBanyakFileStorage(cleanupUrls, "koor-media");
        }
        throw new Error(error.message);
      }

      if (editId) {
        const fileLamaDihapus: Array<string | null | undefined> = [];
        if (partiturSebelumnya && partiturSebelumnya !== finalPartiturUrl) {
          fileLamaDihapus.push(partiturSebelumnya);
        }
        if (audioSebelumnya && audioSebelumnya !== finalAudioUrl) {
          fileLamaDihapus.push(audioSebelumnya);
        }
        if (fileLamaDihapus.length > 0) {
          await hapusBanyakFileStorage(fileLamaDihapus, "koor-media");
        }
      }

      setPesan(
        editId
          ? "Data lagu koor berhasil diperbarui."
          : "Lagu koor baru berhasil ditambahkan."
      );
      resetForm();
      await muatKoor();
    } catch (err: unknown) {
      setIsError(true);
      setPesan(
        err instanceof Error ? err.message : "Gagal menyimpan lagu koor."
      );
    } finally {
      setMenyimpan(false);
    }
  }

  function mulaiEdit(item: KoorLaguItem) {
    setEditId(item.id);
    setJudul(item.judul);
    setSeksi(item.seksi || "Gabungan");
    setPengarang(item.pengarang || "");
    setNadaDasar(item.nada_dasar || "");
    setLirik(item.lirik || "");
    setKeterangan(item.keterangan || "");
    setFilePartitur(null);
    setPartiturUrlLama(item.file_partitur_url || null);
    setPartiturTipeLama(item.file_partitur_tipe || null);
    setFileAudio(null);
    setAudioUrlLama(item.file_audio_url || null);
    setPesan("");
    setIsError(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function itemUrlLamaRef(
    id: number | null,
    jenis: "partitur" | "audio"
  ): string | null {
    if (!id) return null;
    const found = daftarKoor.find((k) => k.id === id);
    if (!found) return null;
    return jenis === "partitur"
      ? found.file_partitur_url || null
      : found.file_audio_url || null;
  }

  async function handleHapus(id: number) {
    if (!confirm("Hapus lagu koor beserta file partitur & audio?")) return;
    const target = daftarKoor.find((k) => k.id === id);

    const hasilDb = await hapusRowDanVerifikasi("koor_lagu", id);
    if (!hasilDb.ok) {
      setIsError(true);
      setPesan(`Gagal menghapus: ${hasilDb.error}`);
      return;
    }

    const hasilStorage = await hapusBanyakFileStorage(
      [target?.file_partitur_url, target?.file_audio_url],
      "koor-media"
    );

    setIsError(!hasilStorage.ok);
    setPesan(
      hasilStorage.ok
        ? "Lagu koor dan file lampiran berhasil dihapus tuntas dari Supabase."
        : `Data koor terhapus, namun file lampiran gagal dihapus: ${hasilStorage.errors.join(
            "; "
          )}`
    );
    if (editId === id) resetForm();
    await muatKoor();
  }

  const daftarTersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return daftarKoor.filter((item) => {
      const cocokSeksi =
        filterSeksi === "Semua" || item.seksi === filterSeksi;
      const cocokCari =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        (item.pengarang || "").toLowerCase().includes(q);
      return cocokSeksi && cocokCari;
    });
  }, [daftarKoor, filterSeksi, cari]);

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSimpan}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#061c33]">
            {editId ? "Edit Lagu Koor" : "Tambah Lagu & Partitur Koor"}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        {pesan && (
          <div
            className={`p-3 rounded-xl text-sm border ${
              isError
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {pesan}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Lagu Koor *
            </label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Sai Puji Ma Jahowa"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kategori Seksi Koor *
            </label>
            <select
              value={seksi}
              onChange={(e) => setSeksi(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            >
              {SEKSI_KOOR_OPSI.map((opsi) => (
                <option key={opsi} value={opsi}>
                  {opsi}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pengarang / Arranger (Opsional)
            </label>
            <input
              type="text"
              value={pengarang}
              onChange={(e) => setPengarang(e.target.value)}
              placeholder="Contoh: NN / Pdt. ..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nada Dasar / Tempo (Opsional)
            </label>
            <input
              type="text"
              value={nadaDasar}
              onChange={(e) => setNadaDasar(e.target.value)}
              placeholder="Contoh: Do = G, 4/4"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              File Partitur (PDF atau Gambar Notasi, maks {BATAS_PARTITUR_KB} KB)
            </label>
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={handlePilihPartitur}
              className="w-full text-sm text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#061c33] file:text-white hover:file:bg-[#0d355e]"
            />
            {partiturUrlLama && !filePartitur && (
              <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-600">
                <a
                  href={partiturUrlLama}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  Lihat partitur saat ini ({partiturTipeLama || "file"})
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setPartiturUrlLama(null);
                    setPartiturTipeLama(null);
                  }}
                  className="text-rose-600 hover:underline"
                >
                  Hapus lampiran
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              File Audio Latihan (MP3/WAV/M4A, maks {BATAS_AUDIO_MB} MB)
            </label>
            <input
              type="file"
              accept="audio/*"
              onChange={handlePilihAudio}
              className="w-full text-sm text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#061c33] file:text-white hover:file:bg-[#0d355e]"
            />
            {audioUrlLama && !fileAudio && (
              <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-600">
                <a
                  href={audioUrlLama}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  Dengarkan audio saat ini
                </a>
                <button
                  type="button"
                  onClick={() => setAudioUrlLama(null)}
                  className="text-rose-600 hover:underline"
                >
                  Hapus audio
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Lirik Lagu (Opsional)
          </label>
          <textarea
            rows={5}
            value={lirik}
            onChange={(e) => setLirik(e.target.value)}
            placeholder="Tempelkan atau ketik lirik lagu koor di sini..."
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Keterangan Tambahan (Opsional)
          </label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Misal: Jadwal tampil Minggu Paskah / Latihan setiap Kamis"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={menyimpan}
          className="px-5 py-2.5 rounded-xl bg-[#061c33] text-amber-300 text-sm font-bold hover:bg-[#0d355e] transition disabled:opacity-50"
        >
          {menyimpan
            ? "Menyimpan..."
            : editId
            ? "Simpan Perubahan"
            : "Tambah Lagu Koor"}
        </button>
      </form>

      {/* Daftar Lagu Koor */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#061c33]">
            Daftar Lagu Koor ({daftarTersaring.length})
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterSeksi}
              onChange={(e) => setFilterSeksi(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700"
            >
              <option value="Semua">Semua Seksi</option>
              {SEKSI_KOOR_OPSI.map((opsi) => (
                <option key={opsi} value={opsi}>
                  {opsi}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari judul..."
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800"
            />
          </div>
        </div>

        {memuat ? (
          <p className="text-sm text-slate-500 py-4">Memuat data koor...</p>
        ) : daftarTersaring.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Belum ada lagu koor yang sesuai.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {daftarTersaring.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                      {item.seksi}
                    </span>
                    <p className="font-bold text-sm text-[#061c33]">
                      {item.judul}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    {item.pengarang && <span>Pengarang: {item.pengarang}</span>}
                    {item.nada_dasar && <span>Nada: {item.nada_dasar}</span>}
                    {item.file_partitur_url && (
                      <span className="text-blue-600 font-medium">
                        Partitur ({item.file_partitur_tipe || "file"})
                      </span>
                    )}
                    {item.file_audio_url && (
                      <span className="text-emerald-600 font-medium">
                        Audio MP3
                      </span>
                    )}
                    {item.lirik && <span>Ada lirik</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => mulaiEdit(item)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHapus(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
