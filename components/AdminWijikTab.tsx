"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  hapusBanyakFileStorage,
  hapusRowDanVerifikasi,
} from "@/lib/supabase-cleanup";
import type { SintuaInfo, WijikItem } from "./WijikList";

const BATAS_UKURAN_KB = 500;
const BATAS_UKURAN_BYTE = BATAS_UKURAN_KB * 1024;

interface SintuaFormItem {
  nama: string;
  jabatan: string;
  nomor: string;
  fotoUrl: string;
  fileFoto: File | null;
  previewUrl: string;
}

function buatBarisKosong(): SintuaFormItem {
  return {
    nama: "",
    jabatan: "",
    nomor: "",
    fotoUrl: "",
    fileFoto: null,
    previewUrl: "",
  };
}

function buatTigaBarisAwal(): SintuaFormItem[] {
  return [buatBarisKosong(), buatBarisKosong(), buatBarisKosong()];
}

function ekstrakSintuaDariItem(item: WijikItem): SintuaFormItem[] {
  if (Array.isArray(item.daftar_sintua) && item.daftar_sintua.length > 0) {
    const hasil = item.daftar_sintua
      .map((entry) => {
        if (typeof entry === "string") {
          const [nama, nomor, foto] = entry.split("|");
          return {
            nama: (nama || "").trim(),
            jabatan: "",
            nomor: (nomor || "").trim(),
            fotoUrl: (foto || "").trim(),
            fileFoto: null,
            previewUrl: (foto || "").trim(),
          };
        }
        const foto = String(entry?.foto || "").trim();
        return {
          nama: String(entry?.nama || "").trim(),
          jabatan: String(entry?.jabatan || "").trim(),
          nomor: String(entry?.nomor || "").trim(),
          fotoUrl: foto,
          fileFoto: null,
          previewUrl: foto,
        };
      })
      .filter((s) => Boolean(s.nama));

    if (hasil.length > 0) return hasil;
  }

  const teksLama =
    typeof item.sintua === "string"
      ? item.sintua
      : typeof item.pelayan === "string"
      ? item.pelayan
      : "";

  if (!teksLama.trim()) return buatTigaBarisAwal();

  const potongan = teksLama
    .split(/[\n,]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      return {
        nama: m ? m[1].trim() : p,
        jabatan: "",
        nomor: m ? m[2].trim() : "",
        fotoUrl: "",
        fileFoto: null,
        previewUrl: "",
      };
    });

  return potongan.length > 0 ? potongan : buatTigaBarisAwal();
}

export default function AdminWijikTab({
  onUpdateCount,
}: {
  onUpdateCount?: (count: number) => void;
}) {
  const [daftarWijik, setDaftarWijik] = useState<WijikItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [editId, setEditId] = useState<number | string | null>(null);

  const [pesanStatus, setPesanStatus] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const [namaWijik, setNamaWijik] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [kontakWijik, setKontakWijik] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [urutan, setUrutan] = useState("");
  const [sintuaList, setSintuaList] = useState<SintuaFormItem[]>(
    buatTigaBarisAwal()
  );

  async function muatDataWijik() {
    setMemuat(true);
    const { data, error } = await supabase
      .from("wijik")
      .select("*")
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      setPesanStatus({
        tipe: "error",
        teks: `Gagal memuat data wijik: ${error.message}`,
      });
    } else {
      const list = (data as WijikItem[]) || [];
      setDaftarWijik(list);
      if (onUpdateCount) onUpdateCount(list.length);
    }
    setMemuat(false);
  }

  useEffect(() => {
    muatDataWijik();
  }, []);

  function resetForm() {
    setEditId(null);
    setNamaWijik("");
    setWilayah("");
    setKontakWijik("");
    setKeterangan("");
    setUrutan("");
    setSintuaList(buatTigaBarisAwal());
  }

  function tambahBarisSintua() {
    setSintuaList((prev) => [...prev, buatBarisKosong()]);
  }

  function hapusBarisSintua(index: number) {
    setSintuaList((prev) =>
      prev.length <= 1
        ? [buatBarisKosong()]
        : prev.filter((_, i) => i !== index)
    );
  }

  function ubahTeksSintua(
    index: number,
    field: "nama" | "jabatan" | "nomor",
    nilai: string
  ) {
    setSintuaList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: nilai } : item))
    );
  }

  function handlePilihFotoSintua(
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0] || null;
    setPesanStatus(null);

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPesanStatus({
        tipe: "error",
        teks: "File foto Sintua harus berupa gambar (JPG, PNG, WEBP).",
      });
      e.target.value = "";
      return;
    }

    if (file.size > BATAS_UKURAN_BYTE) {
      setPesanStatus({
        tipe: "error",
        teks: `Ukuran foto "${file.name}" terlalu besar (${Math.round(
          file.size / 1024
        )} KB). Maksimal 500 KB.`,
      });
      e.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);
    setSintuaList((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, fileFoto: file, previewUrl: preview }
          : item
      )
    );
  }

  function hapusFotoSintua(index: number) {
    setSintuaList((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, fotoUrl: "", fileFoto: null, previewUrl: "" }
          : item
      )
    );
  }

  async function uploadFotoKeStorage(file: File, urutan: number): Promise<string> {
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `sintua-${Date.now()}-${urutan}.${ext}`;

    let targetBucket = "sintua";
    let { error } = await supabase.storage
      .from(targetBucket)
      .upload(filePath, file, { upsert: true });

    if (error && error.message.toLowerCase().includes("bucket")) {
      targetBucket = "galeri";
      const retry = await supabase.storage
        .from(targetBucket)
        .upload(`sintua/${filePath}`, file, { upsert: true });
      error = retry.error;
      if (!error) {
        const { data } = supabase.storage
          .from(targetBucket)
          .getPublicUrl(`sintua/${filePath}`);
        return data.publicUrl;
      }
    }

    if (error) {
      throw new Error(`Gagal upload foto sintua: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(targetBucket)
      .getPublicUrl(filePath);
    return publicUrlData.publicUrl;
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

    const kandidatSintua = sintuaList.filter((s) => Boolean(s.nama.trim()));
    if (kandidatSintua.length === 0) {
      setPesanStatus({
        tipe: "error",
        teks: "Minimal isi satu nama Sintua untuk Wijik ini.",
      });
      return;
    }

    setMenyimpan(true);

    try {
      const sintuaFinal: SintuaInfo[] = [];

      for (let i = 0; i < kandidatSintua.length; i++) {
        const s = kandidatSintua[i];
        let finalFoto = s.fotoUrl.trim();

        if (s.fileFoto) {
          finalFoto = await uploadFotoKeStorage(s.fileFoto, i);
        }

        sintuaFinal.push({
          nama: s.nama.trim(),
          jabatan: s.jabatan.trim() || undefined,
          nomor: s.nomor.trim(),
          foto: finalFoto,
        });
      }

      const ringkasanTeksSintua = sintuaFinal
        .map((s) => (s.nomor ? `${s.nama} (${s.nomor})` : s.nama))
        .join(", ");

      const urutanAngka = urutan.trim()
        ? Number(urutan.trim())
        : editId
        ? undefined
        : daftarWijik.length + 1;

      const payload = {
        nama_wijik: namaBersih,
        wilayah: wilayah.trim() || null,
        sintua: ringkasanTeksSintua || null,
        pelayan: ringkasanTeksSintua || null,
        daftar_sintua: sintuaFinal,
        kontak: kontakWijik.trim() || null,
        keterangan: keterangan.trim() || null,
        ...(typeof urutanAngka === "number" && !Number.isNaN(urutanAngka)
          ? { urutan: urutanAngka }
          : {}),
      };

      const { error } = editId
        ? await supabase.from("wijik").update(payload).eq("id", editId)
        : await supabase.from("wijik").insert([payload]);

      if (error) {
        throw new Error(error.message);
      }

      // Hapus foto lama sintua di storage jika diganti atau dihapus saat mode Edit
      if (editId) {
        const lama = daftarWijik.find((w) => w.id === editId);
        if (lama) {
          const fotoLama = ekstrakSintuaDariItem(lama)
            .map((s) => s.fotoUrl)
            .filter(Boolean);
          const fotoBaruSet = new Set(
            sintuaFinal.map((s) => s.foto).filter(Boolean)
          );
          const tidakTerpakai = fotoLama.filter((url) => !fotoBaruSet.has(url));
          if (tidakTerpakai.length > 0) {
            await hapusBanyakFileStorage(tidakTerpakai, "sintua");
          }
        }
      }

      const pesanBerhasil = editId
        ? `${namaBersih} (${sintuaFinal.length} Sintua) berhasil diperbarui.`
        : `${namaBersih} beserta ${sintuaFinal.length} Sintua berhasil disimpan.`;

      resetForm();
      setPesanStatus({ tipe: "sukses", teks: pesanBerhasil });
      await muatDataWijik();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.";
      setPesanStatus({
        tipe: "error",
        teks: `Gagal menyimpan wijik: ${msg}`,
      });
    } finally {
      setMenyimpan(false);
    }
  }

  function mulaiEditWijik(item: WijikItem) {
    setEditId(item.id);
    setNamaWijik(item.nama_wijik || item.nama || "");
    setWilayah(item.wilayah || "");
    setKontakWijik(item.kontak || "");
    setKeterangan(item.keterangan || "");
    setUrutan(
      typeof item.urutan === "number" ? String(item.urutan) : ""
    );
    const existing = ekstrakSintuaDariItem(item);
    // Pastikan minimal tampil 3 baris agar mudah menambah Sintua hingga 3 atau lebih
    while (existing.length < 3) {
      existing.push(buatBarisKosong());
    }
    setSintuaList(existing);
    setPesanStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function mulaiTambahSintuaKeWijik(item: WijikItem) {
    setEditId(item.id);
    setNamaWijik(item.nama_wijik || item.nama || "");
    setWilayah(item.wilayah || "");
    setKontakWijik(item.kontak || "");
    setKeterangan(item.keterangan || "");
    setUrutan(
      typeof item.urutan === "number" ? String(item.urutan) : ""
    );
    const existing = ekstrakSintuaDariItem(item).filter((s) =>
      Boolean(s.nama.trim())
    );
    setSintuaList([...existing, buatBarisKosong()]);
    setPesanStatus({
      tipe: "sukses",
      teks: `Silakan isi data Sintua baru untuk ${
        item.nama_wijik || item.nama
      }, lalu klik "Update Wijik & Sintua".`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleHapusWijik(id: number | string) {
    if (
      !confirm(
        "Hapus data wijik beserta daftar Sintua dan file fotonya dari Supabase?"
      )
    )
      return;
    const target = daftarWijik.find((w) => w.id === id);
    const fotoUntukDihapus = target
      ? ekstrakSintuaDariItem(target)
          .map((s) => s.fotoUrl)
          .filter(Boolean)
      : [];

    const hasilDb = await hapusRowDanVerifikasi("wijik", id);
    if (!hasilDb.ok) {
      setPesanStatus({
        tipe: "error",
        teks: `Gagal menghapus wijik: ${hasilDb.error}`,
      });
      return;
    }

    const hasilStorage = await hapusBanyakFileStorage(
      fotoUntukDihapus,
      "sintua"
    );

    if (editId === id) resetForm();
    setPesanStatus({
      tipe: hasilStorage.ok ? "sukses" : "error",
      teks: hasilStorage.ok
        ? "Data wijik dan foto sintua berhasil dihapus tuntas dari Supabase."
        : `Data wijik terhapus, namun foto gagal dihapus: ${hasilStorage.errors.join(
            "; "
          )}`,
    });
    await muatDataWijik();
  }

  return (
    <div className="space-y-6">
      {pesanStatus && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border font-medium ${
            pesanStatus.tipe === "sukses"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {pesanStatus.teks}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* FORM TAMBAH / EDIT WIJIK & BANYAK SINTUA (3 ATAU LEBIH) */}
        <form
          onSubmit={handleSimpan}
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm h-fit"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#061c33]">
              {editId
                ? "Edit Kelompok Pengurus / Wijik"
                : "Tambah Kelompok Pengurus / Wijik"}
            </h3>
            {editId && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-100 text-amber-900">
                Mode Edit
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Kelompok / Bidang / Wijik *
              </label>
              <input
                type="text"
                value={namaWijik}
                onChange={(e) => setNamaWijik(e.target.value)}
                placeholder="Contoh: Pendeta & Fungsionaris, Pengurus Harian, atau Wijik 1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={1}
                value={urutan}
                onChange={(e) => setUrutan(e.target.value)}
                placeholder="1, 2, 3..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Wilayah / Keterangan Singkat (opsional)
              </label>
              <input
                type="text"
                value={wilayah}
                onChange={(e) => setWilayah(e.target.value)}
                placeholder="Contoh: Pimpinan Jemaat / Kemang Timur"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kontak Koordinator (opsional)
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

          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#061c33]">
                Daftar Pengurus / Pelayan, Jabatan, WA &amp; Foto ({sintuaList.length} Baris)
              </label>
              <button
                type="button"
                onClick={tambahBarisSintua}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#061c33] text-amber-300 hover:bg-slate-800 transition"
              >
                + Tambah Anggota
              </button>
            </div>

            <div className="space-y-3">
              {sintuaList.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Anggota #{idx + 1}
                    </span>
                    {sintuaList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => hapusBarisSintua(idx)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-semibold"
                      >
                        Hapus Baris
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={s.nama}
                      onChange={(e) =>
                        ubahTeksSintua(idx, "nama", e.target.value)
                      }
                      placeholder={`Nama (mis. Pdt. ..., St. ...)`}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="text"
                      value={s.jabatan}
                      onChange={(e) =>
                        ubahTeksSintua(idx, "jabatan", e.target.value)
                      }
                      placeholder="Jabatan (mis. Pendeta, Sintua)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="tel"
                      value={s.nomor}
                      onChange={(e) =>
                        ubahTeksSintua(idx, "nomor", e.target.value)
                      }
                      placeholder="No. WA (0812...)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    {s.previewUrl ? (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-300 shrink-0">
                        <img
                          src={s.previewUrl}
                          alt={s.nama || `Sintua ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-500 text-[10px] font-semibold flex items-center justify-center text-center shrink-0">
                        No Foto
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePilihFotoSintua(idx, e)}
                        className="w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#061c33] file:text-white file:text-xs file:font-semibold hover:file:bg-slate-800 cursor-pointer"
                      />
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        JPG/PNG/WEBP, maks. {BATAS_UKURAN_KB} KB
                      </p>
                    </div>

                    {s.previewUrl && (
                      <button
                        type="button"
                        onClick={() => hapusFotoSintua(idx)}
                        className="text-[11px] font-semibold text-rose-600 hover:underline shrink-0"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={tambahBarisSintua}
              className="w-full py-2 rounded-xl border-2 border-dashed border-slate-300 text-xs font-bold text-[#061c33] hover:border-amber-400 hover:bg-amber-50/50 transition"
            >
              + Tambah Baris Sintua Lainnya (ke-{sintuaList.length + 1})
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Keterangan (opsional)
            </label>
            <textarea
              rows={2}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Catatan tambahan wilayah atau jadwal partangiangan..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={menyimpan}
              className="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#061c33] font-bold text-sm transition disabled:opacity-60"
            >
              {menyimpan
                ? "Menyimpan & Mengunggah..."
                : editId
                ? "Update Pengurus & Wijik"
                : "Simpan Pengurus & Wijik"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* DAFTAR WIJIK TERSIMPAN */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm h-fit">
          <h3 className="text-lg font-bold text-[#061c33]">
            Daftar Pengurus &amp; Wijik Tersimpan ({daftarWijik.length})
          </h3>

          {memuat ? (
            <p className="text-sm text-slate-500">Memuat data wijik...</p>
          ) : daftarWijik.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada data wijik.</p>
          ) : (
            <div className="space-y-3.5">
              {daftarWijik.map((w) => {
                const daftarSintua = ekstrakSintuaDariItem(w);
                return (
                  <div
                    key={w.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#061c33]">
                          {w.nama_wijik || w.nama}
                          {w.wilayah ? (
                            <span className="ml-2 text-xs font-normal text-slate-500">
                              ({w.wilayah})
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-slate-500">
                          {daftarSintua.length} anggota terdaftar
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => mulaiTambahSintuaKeWijik(w)}
                          className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                        >
                          + Anggota
                        </button>
                        <button
                          type="button"
                          onClick={() => mulaiEditWijik(w)}
                          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHapusWijik(w.id)}
                          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {daftarSintua.map((s, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2.5 bg-white border border-slate-200/80 rounded-lg p-2"
                        >
                          {s.previewUrl ? (
                            <img
                              src={s.previewUrl}
                              alt={s.nama}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#061c33] text-amber-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                              ST
                            </div>
                          )}
                          <div className="min-w-0">
                            {s.jabatan && (
                              <p className="text-[10px] font-bold text-amber-700 truncate">
                                {s.jabatan}
                              </p>
                            )}
                            <p className="text-xs font-bold text-slate-800 truncate">
                              {s.nama}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {s.nomor || "Tanpa nomor WA"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}