"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import AdminPelayananTab from "@/components/AdminPelayananTab";
import AdminStatistikTab from "@/components/AdminStatistikTab";
import AdminWartaPdfForm from "@/components/AdminWartaPdfForm";

type TabAktif =
  | "statistik"
  | "jadwal"
  | "warta"
  | "wijik"
  | "galeri"
  | "doa"
  | "pendaftaran"
  | "pengunjung";

interface JadwalItem {
  id: number;
  nama_ibadah: string;
  hari: string;
  waktu: string;
  bahasa?: string;
  keterangan?: string;
}

interface WartaItem {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  file_pdf_url?: string;
  created_at?: string;
}

interface WijikItem {
  id: number;
  nama_wijik: string;
  wilayah?: string;
  pelayan?: string;
  keterangan?: string;
}

interface GaleriItem {
  id: number;
  judul: string;
  tanggal?: string;
  url_foto: string;
  created_at?: string;
}

interface DoaItem {
  id: number;
  nama?: string;
  wijik?: string;
  pokok_doa: string;
  created_at?: string;
}

interface PengunjungItem {
  id: number;
  halaman: string;
  perangkat?: string;
  sistem_operasi?: string;
  browser?: string;
  lokasi?: string;
  ip_address?: string;
  waktu_kunjung?: string;
}

export default function HalamanAdmin() {
  const tahunBerjalan = new Date().getFullYear();
  const [tabAktif, setTabAktif] = useState<TabAktif>("statistik");

  const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
  const [wartaList, setWartaList] = useState<WartaItem[]>([]);
  const [wijikList, setWijikList] = useState<WijikItem[]>([]);
  const [galeriList, setGaleriList] = useState<GaleriItem[]>([]);
  const [doaList, setDoaList] = useState<DoaItem[]>([]);
  const [pengunjungList, setPengunjungList] = useState<PengunjungItem[]>([]);
  const [jumlahPendaftaran, setJumlahPendaftaran] = useState<number>(0);

  const [pesanGlobal, setPesanGlobal] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  // Jadwal
  const [editJadwalId, setEditJadwalId] = useState<number | null>(null);
  const [namaIbadah, setNamaIbadah] = useState("");
  const [hariIbadah, setHariIbadah] = useState("");
  const [waktuIbadah, setWaktuIbadah] = useState("");
  const [bahasaIbadah, setBahasaIbadah] = useState("");
  const [ketIbadah, setKetIbadah] = useState("");

  // Edit Warta
  const [editWartaId, setEditWartaId] = useState<number | null>(null);
  const [judulWarta, setJudulWarta] = useState("");
  const [tanggalWarta, setTanggalWarta] = useState("");
  const [isiWarta, setIsiWarta] = useState("");

  // Wijik
  const [editWijikId, setEditWijikId] = useState<number | null>(null);
  const [namaWijik, setNamaWijik] = useState("");
  const [wilayahWijik, setWilayahWijik] = useState("");
  const [pelayanWijik, setPelayanWijik] = useState("");
  const [ketWijik, setKetWijik] = useState("");

  // Galeri
  const [editGaleriId, setEditGaleriId] = useState<number | null>(null);
  const [judulGaleri, setJudulGaleri] = useState("");
  const [tanggalGaleri, setTanggalGaleri] = useState("");
  const [fileGaleri, setFileGaleri] = useState<File | null>(null);
  const [urlFotoGaleri, setUrlFotoGaleri] = useState("");

  async function muatSemuaData() {
    const [resJadwal, resWarta, resWijik, resGaleri, resDoa, resPengunjung] =
      await Promise.all([
        supabase.from("jadwal_ibadah").select("*").order("id", { ascending: true }),
        supabase.from("warta_jemaat").select("*").order("created_at", { ascending: false }),
        supabase.from("wijik").select("*").order("id", { ascending: true }),
        supabase.from("galeri").select("*").order("created_at", { ascending: false }),
        supabase.from("permohonan_doa").select("*").order("created_at", { ascending: false }),
        supabase
          .from("pengunjung_web")
          .select("*")
          .order("waktu_kunjung", { ascending: false })
          .limit(100),
      ]);

    if (resJadwal.data) setJadwalList(resJadwal.data as JadwalItem[]);
    if (resWarta.data) setWartaList(resWarta.data as WartaItem[]);
    if (resWijik.data) setWijikList(resWijik.data as WijikItem[]);
    if (resGaleri.data) setGaleriList(resGaleri.data as GaleriItem[]);
    if (resDoa.data) setDoaList(resDoa.data as DoaItem[]);
    if (resPengunjung.data) setPengunjungList(resPengunjung.data as PengunjungItem[]);

    try {
      const { data: resDaftar } = await supabase
        .from("pendaftaran_pelayanan")
        .select("id");
      if (Array.isArray(resDaftar)) setJumlahPendaftaran(resDaftar.length);
    } catch {
      /* Abaikan jika tabel belum ada */
    }
  }

  useEffect(() => {
    muatSemuaData();
  }, []);

  // --- JADWAL ---
  function resetFormJadwal() {
    setEditJadwalId(null);
    setNamaIbadah("");
    setHariIbadah("");
    setWaktuIbadah("");
    setBahasaIbadah("");
    setKetIbadah("");
  }

  async function handleSimpanJadwal(e: React.FormEvent) {
    e.preventDefault();
    setMenyimpan(true);
    setPesanGlobal("");
    const payload = {
      nama_ibadah: namaIbadah.trim(),
      hari: hariIbadah.trim(),
      waktu: waktuIbadah.trim(),
      bahasa: bahasaIbadah.trim() || null,
      keterangan: ketIbadah.trim() || null,
    };

    const { error } = editJadwalId
      ? await supabase.from("jadwal_ibadah").update(payload).eq("id", editJadwalId)
      : await supabase.from("jadwal_ibadah").insert(payload);

    setMenyimpan(false);
    if (error) setPesanGlobal(`Gagal menyimpan jadwal: ${error.message}`);
    else {
      setPesanGlobal(editJadwalId ? "Jadwal diperbarui." : "Jadwal ditambahkan.");
      resetFormJadwal();
      muatSemuaData();
    }
  }

  async function handleHapusJadwal(id: number) {
    if (!confirm("Hapus jadwal ibadah ini?")) return;
    const { error } = await supabase.from("jadwal_ibadah").delete().eq("id", id);
    if (error) setPesanGlobal(`Gagal menghapus: ${error.message}`);
    else {
      setPesanGlobal("Jadwal berhasil dihapus.");
      muatSemuaData();
    }
  }

  // --- EDIT & HAPUS WARTA ---
  function resetEditWarta() {
    setEditWartaId(null);
    setJudulWarta("");
    setTanggalWarta("");
    setIsiWarta("");
  }

  async function handleUpdateWarta(e: React.FormEvent) {
    e.preventDefault();
    if (!editWartaId) return;
    setMenyimpan(true);
    setPesanGlobal("");

    const { error } = await supabase
      .from("warta_jemaat")
      .update({
        judul: judulWarta.trim(),
        tanggal: tanggalWarta.trim() || null,
        isi: isiWarta.trim(),
      })
      .eq("id", editWartaId);

    setMenyimpan(false);
    if (error) setPesanGlobal(`Gagal memperbarui warta: ${error.message}`);
    else {
      setPesanGlobal("Warta jemaat berhasil diperbarui.");
      resetEditWarta();
      muatSemuaData();
    }
  }

  async function handleHapusWarta(id: number) {
    if (!confirm("Hapus warta jemaat ini?")) return;
    const { error } = await supabase.from("warta_jemaat").delete().eq("id", id);
    if (error) setPesanGlobal(`Gagal menghapus: ${error.message}`);
    else {
      setPesanGlobal("Warta berhasil dihapus.");
      muatSemuaData();
    }
  }

  // --- WIJIK ---
  function resetFormWijik() {
    setEditWijikId(null);
    setNamaWijik("");
    setWilayahWijik("");
    setPelayanWijik("");
    setKetWijik("");
  }

  async function handleSimpanWijik(e: React.FormEvent) {
    e.preventDefault();
    setMenyimpan(true);
    setPesanGlobal("");
    const payload = {
      nama_wijik: namaWijik.trim(),
      wilayah: wilayahWijik.trim() || null,
      pelayan: pelayanWijik.trim() || null,
      keterangan: ketWijik.trim() || null,
    };

    const { error } = editWijikId
      ? await supabase.from("wijik").update(payload).eq("id", editWijikId)
      : await supabase.from("wijik").insert(payload);

    setMenyimpan(false);
    if (error) setPesanGlobal(`Gagal menyimpan wijik: ${error.message}`);
    else {
      setPesanGlobal(editWijikId ? "Data wijik diperbarui." : "Data wijik ditambahkan.");
      resetFormWijik();
      muatSemuaData();
    }
  }

  async function handleHapusWijik(id: number) {
    if (!confirm("Hapus data wijik ini?")) return;
    const { error } = await supabase.from("wijik").delete().eq("id", id);
    if (error) setPesanGlobal(`Gagal menghapus: ${error.message}`);
    else {
      setPesanGlobal("Data wijik berhasil dihapus.");
      muatSemuaData();
    }
  }

  // --- GALERI ---
  function resetFormGaleri() {
    setEditGaleriId(null);
    setJudulGaleri("");
    setTanggalGaleri("");
    setFileGaleri(null);
    setUrlFotoGaleri("");
  }

  async function handleSimpanGaleri(e: React.FormEvent) {
    e.preventDefault();
    setPesanGlobal("");
    if (!judulGaleri.trim()) return;

    setMenyimpan(true);
    let finalUrl = urlFotoGaleri.trim();

    if (fileGaleri) {
      const ext = fileGaleri.name.split(".").pop() || "jpg";
      const filePath = `kegiatan-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("galeri")
        .upload(filePath, fileGaleri);

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from("galeri")
          .getPublicUrl(filePath);
        finalUrl = publicUrlData.publicUrl;
      }
    }

    if (!finalUrl) {
      setMenyimpan(false);
      setPesanGlobal("Pilih file foto atau masukkan URL foto terlebih dahulu.");
      return;
    }

    const payload = {
      judul: judulGaleri.trim(),
      tanggal: tanggalGaleri || null,
      url_foto: finalUrl,
    };

    const { error } = editGaleriId
      ? await supabase.from("galeri").update(payload).eq("id", editGaleriId)
      : await supabase.from("galeri").insert(payload);

    setMenyimpan(false);
    if (error) setPesanGlobal(`Gagal menyimpan foto: ${error.message}`);
    else {
      setPesanGlobal(editGaleriId ? "Foto galeri diperbarui." : "Foto galeri disimpan.");
      resetFormGaleri();
      muatSemuaData();
    }
  }

  async function handleHapusGaleri(id: number) {
    if (!confirm("Hapus foto galeri ini?")) return;
    const { error } = await supabase.from("galeri").delete().eq("id", id);
    if (error) setPesanGlobal(`Gagal menghapus: ${error.message}`);
    else {
      setPesanGlobal("Foto galeri berhasil dihapus.");
      muatSemuaData();
    }
  }

  // --- DOA & PENGUNJUNG ---
  async function handleHapusDoa(id: number) {
    if (!confirm("Hapus permohonan doa ini?")) return;
    const { error } = await supabase.from("permohonan_doa").delete().eq("id", id);
    if (!error) muatSemuaData();
  }

  async function handleHapusSemuaPengunjung() {
    if (!confirm("Kosongkan semua riwayat pengunjung?")) return;
    await supabase.from("pengunjung_web").delete().neq("id", 0);
    muatSemuaData();
  }

  const daftarTab: { key: TabAktif; label: string; count?: number }[] = [
    { key: "statistik", label: "Jumlah Jemaat" },
    { key: "jadwal", label: "Jadwal Ibadah", count: jadwalList.length },
    { key: "warta", label: "Warta Jemaat", count: wartaList.length },
    { key: "wijik", label: "Wijik & Pelayan", count: wijikList.length },
    { key: "galeri", label: "Galeri", count: galeriList.length },
    { key: "doa", label: "Permohonan Doa", count: doaList.length },
    { key: "pendaftaran", label: "Pendaftaran", count: jumlahPendaftaran },
    { key: "pengunjung", label: "Pengunjung", count: pengunjungList.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      <header className="bg-[#061c33] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold leading-tight">
              Dashboard Admin &bull; {tahunBerjalan}
            </h1>
            <p className="text-xs text-slate-300">HKBP Immanuel Kemang</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs sm:text-sm font-medium text-slate-200 hover:text-amber-400 transition"
            >
              Lihat Web
            </Link>
            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-lg bg-rose-950 text-rose-100 text-xs font-semibold hover:bg-rose-900 transition"
            >
              Keluar
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="flex flex-wrap gap-2.5">
          {daftarTab.map((tab) => {
            const aktif = tabAktif === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setTabAktif(tab.key);
                  setPesanGlobal("");
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                  aktif
                    ? "bg-[#061c33] text-white border-[#061c33] shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      aktif
                        ? "bg-amber-400 text-[#061c33]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {pesanGlobal && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
            {pesanGlobal}
          </div>
        )}

        {tabAktif === "statistik" && <AdminStatistikTab />}
        {tabAktif === "pendaftaran" && <AdminPelayananTab />}

        {/* TAB WARTA JEMAAT (UPLOAD PDF + EDIT + HAPUS) */}
        {tabAktif === "warta" && (
          <div className="space-y-6">
            <AdminWartaPdfForm onSuccess={muatSemuaData} />

            {editWartaId && (
              <form
                onSubmit={handleUpdateWarta}
                className="bg-amber-50/70 rounded-2xl border border-amber-200 p-6 space-y-3.5"
              >
                <h3 className="text-base font-bold text-[#061c33]">
                  Edit Teks Warta Jemaat
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={judulWarta}
                    onChange={(e) => setJudulWarta(e.target.value)}
                    placeholder="Judul Warta"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={tanggalWarta}
                    onChange={(e) => setTanggalWarta(e.target.value)}
                    placeholder="Tanggal Minggu"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={isiWarta}
                  onChange={(e) => setIsiWarta(e.target.value)}
                  placeholder="Ringkasan / Isi Warta"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={menyimpan}
                    className="px-5 py-2 rounded-lg bg-[#061c33] text-amber-300 font-bold text-xs hover:bg-slate-800"
                  >
                    {menyimpan ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                  <button
                    type="button"
                    onClick={resetEditWarta}
                    className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold text-xs"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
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
                              setEditWartaId(item.id);
                              setJudulWarta(item.judul);
                              setTanggalWarta(item.tanggal || "");
                              setIsiWarta(item.isi);
                            }}
                            className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHapusWarta(item.id)}
                            className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 whitespace-pre-line line-clamp-3">
                        {item.isi}
                      </p>
                      {item.file_pdf_url && (
                        <div className="pt-1">
                          <a
                            href={item.file_pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#061c33] text-amber-300 text-xs font-semibold hover:bg-slate-800 transition"
                          >
                            📄 Lihat / Unduh PDF Warta
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB JADWAL IBADAH */}
        {tabAktif === "jadwal" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSimpanJadwal}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 h-fit"
            >
              <h2 className="text-lg font-bold text-[#061c33]">
                {editJadwalId ? "Edit Jadwal Ibadah" : "Tambah Jadwal Ibadah"}
              </h2>
              <input
                type="text"
                required
                value={namaIbadah}
                onChange={(e) => setNamaIbadah(e.target.value)}
                placeholder="Nama Ibadah"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={hariIbadah}
                onChange={(e) => setHariIbadah(e.target.value)}
                placeholder="Hari (mis. Minggu)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={waktuIbadah}
                onChange={(e) => setWaktuIbadah(e.target.value)}
                placeholder="Waktu (mis. 09:00 WIB)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={bahasaIbadah}
                onChange={(e) => setBahasaIbadah(e.target.value)}
                placeholder="Bahasa (opsional)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={ketIbadah}
                onChange={(e) => setKetIbadah(e.target.value)}
                placeholder="Keterangan (opsional)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300"
                >
                  {menyimpan ? "Menyimpan..." : editJadwalId ? "Update" : "Simpan"}
                </button>
                {editJadwalId && (
                  <button
                    type="button"
                    onClick={resetFormJadwal}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#061c33]">
                Daftar Jadwal Ibadah ({jadwalList.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jadwalList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-[#061c33]">{item.nama_ibadah}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {item.hari}, {item.waktu}
                        {item.bahasa ? ` • ${item.bahasa}` : ""}
                      </p>
                      {item.keterangan && (
                        <p className="text-xs text-slate-500 mt-1">{item.keterangan}</p>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => {
                          setEditJadwalId(item.id);
                          setNamaIbadah(item.nama_ibadah);
                          setHariIbadah(item.hari);
                          setWaktuIbadah(item.waktu);
                          setBahasaIbadah(item.bahasa || "");
                          setKetIbadah(item.keterangan || "");
                        }}
                        className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleHapusJadwal(item.id)}
                        className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB WIJIK & PELAYAN */}
        {tabAktif === "wijik" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSimpanWijik}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 h-fit"
            >
              <h2 className="text-lg font-bold text-[#061c33]">
                {editWijikId ? "Edit Wijik & Pelayan" : "Tambah Wijik & Pelayan"}
              </h2>
              <input
                type="text"
                required
                value={namaWijik}
                onChange={(e) => setNamaWijik(e.target.value)}
                placeholder="Nama Wijik"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={wilayahWijik}
                onChange={(e) => setWilayahWijik(e.target.value)}
                placeholder="Wilayah"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={pelayanWijik}
                onChange={(e) => setPelayanWijik(e.target.value)}
                placeholder="Nama Pelayan / Sintua"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={ketWijik}
                onChange={(e) => setKetWijik(e.target.value)}
                placeholder="Keterangan (opsional)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300"
                >
                  {menyimpan ? "Menyimpan..." : editWijikId ? "Update" : "Simpan"}
                </button>
                {editWijikId && (
                  <button
                    type="button"
                    onClick={resetFormWijik}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#061c33]">
                Daftar Wijik &amp; Pelayan ({wijikList.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wijikList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-[#061c33]">{item.nama_wijik}</p>
                      {item.pelayan && (
                        <p className="text-xs text-slate-600 mt-0.5">
                          Pelayan: {item.pelayan}
                        </p>
                      )}
                      {item.wilayah && (
                        <p className="text-xs text-slate-500">
                          Wilayah: {item.wilayah}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => {
                          setEditWijikId(item.id);
                          setNamaWijik(item.nama_wijik);
                          setWilayahWijik(item.wilayah || "");
                          setPelayanWijik(item.pelayan || "");
                          setKetWijik(item.keterangan || "");
                        }}
                        className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleHapusWijik(item.id)}
                        className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB GALERI */}
        {tabAktif === "galeri" && (
          <div className="space-y-6">
            <form
              onSubmit={handleSimpanGaleri}
              className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md space-y-3.5"
            >
              <h2 className="text-lg font-bold text-[#061c33]">
                {editGaleriId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
              </h2>
              <input
                type="text"
                required
                value={judulGaleri}
                onChange={(e) => setJudulGaleri(e.target.value)}
                placeholder="Judul Kegiatan"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="date"
                value={tanggalGaleri}
                onChange={(e) => setTanggalGaleri(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFileGaleri(e.target.files ? e.target.files[0] : null)
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              />
              <input
                type="url"
                value={urlFotoGaleri}
                onChange={(e) => setUrlFotoGaleri(e.target.value)}
                placeholder="Atau tempel Link URL Foto"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300"
                >
                  {menyimpan ? "Menyimpan..." : editGaleriId ? "Update Foto" : "Simpan Foto"}
                </button>
                {editGaleriId && (
                  <button
                    type="button"
                    onClick={resetFormGaleri}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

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
                    <div className="p-4">
                      {foto.tanggal && (
                        <p className="text-xs text-slate-400">{foto.tanggal}</p>
                      )}
                      <h3 className="font-bold text-[#061c33] mt-0.5">
                        {foto.judul}
                      </h3>
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditGaleriId(foto.id);
                        setJudulGaleri(foto.judul);
                        setTanggalGaleri(foto.tanggal || "");
                        setUrlFotoGaleri(foto.url_foto);
                      }}
                      className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleHapusGaleri(foto.id)}
                      className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB DOA */}
        {tabAktif === "doa" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#061c33]">
              Daftar Permohonan Doa ({doaList.length})
            </h2>
            {doaList.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada permohonan doa.</p>
            ) : (
              <div className="space-y-3">
                {doaList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-[#061c33]">
                        {item.nama || "Jemaat"}
                        {item.wijik ? ` (${item.wijik})` : ""}
                      </p>
                      <p className="text-sm text-slate-600 whitespace-pre-line">
                        {item.pokok_doa}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleHapusDoa(item.id)}
                      className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB PENGUNJUNG */}
        {tabAktif === "pengunjung" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#061c33]">
                  Riwayat Pengunjung Website ({pengunjungList.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Menampilkan 100 kunjungan terakhir beserta perangkat dan lokasi.
                </p>
              </div>
              {pengunjungList.length > 0 && (
                <button
                  type="button"
                  onClick={handleHapusSemuaPengunjung}
                  className="px-3.5 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                >
                  Bersihkan Riwayat
                </button>
              )}
            </div>

            {pengunjungList.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada data pengunjung yang tercatat.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                      <th className="py-2.5 pr-4">Waktu</th>
                      <th className="py-2.5 pr-4">Halaman</th>
                      <th className="py-2.5 pr-4">Perangkat</th>
                      <th className="py-2.5 pr-4">OS / Browser</th>
                      <th className="py-2.5 pr-4">Lokasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pengunjungList.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-4 whitespace-nowrap text-slate-600">
                          {p.waktu_kunjung
                            ? new Date(p.waktu_kunjung).toLocaleString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "-"}
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-[#061c33]">
                          {p.halaman}
                        </td>
                        <td className="py-2.5 pr-4">{p.perangkat || "-"}</td>
                        <td className="py-2.5 pr-4 text-slate-600">
                          {p.sistem_operasi || "-"} / {p.browser || "-"}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {p.lokasi || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}