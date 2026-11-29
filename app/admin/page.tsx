"use client";

import { useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type TabType = "jadwal" | "warta" | "wijik" | "galeri" | "doa";

interface Jadwal {
  id: number;
  nama_ibadah: string;
  hari: string;
  waktu: string;
  bahasa?: string;
  keterangan?: string;
}

interface Warta {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  file_pdf_url?: string | null;
}

interface Wijik {
  id: number;
  nama_wijik: string;
  wilayah: string;
  sintua: string;
  kontak?: string;
}

interface Galeri {
  id: number;
  judul: string;
  tanggal?: string;
  url_foto: string;
}

interface Doa {
  id: number;
  nama: string;
  wijik?: string;
  pokok_doa: string;
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Tab & Data State
  const [activeTab, setActiveTab] = useState<TabType>("jadwal");
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [wartaList, setWartaList] = useState<Warta[]>([]);
  const [wijikList, setWijikList] = useState<Wijik[]>([]);
  const [galeriList, setGaleriList] = useState<Galeri[]>([]);
  const [doaList, setDoaList] = useState<Doa[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  // Form Jadwal + Edit State
  const [editJadwalId, setEditJadwalId] = useState<number | null>(null);
  const [namaIbadah, setNamaIbadah] = useState("");
  const [hari, setHari] = useState("Minggu");
  const [waktu, setWaktu] = useState("");
  const [bahasa, setBahasa] = useState("Bahasa Indonesia");
  const [keterangan, setKeterangan] = useState("");

  // Form Warta + Edit + PDF State
  const [editWartaId, setEditWartaId] = useState<number | null>(null);
  const [judulWarta, setJudulWarta] = useState("");
  const [tanggalWarta, setTanggalWarta] = useState("");
  const [isiWarta, setIsiWarta] = useState("");
  const [filePdfWarta, setFilePdfWarta] = useState<File | null>(null);
  const [existingPdfUrl, setExistingPdfUrl] = useState<string | null>(null);
  const [uploadingWarta, setUploadingWarta] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Form Wijik + Edit State
  const [editWijikId, setEditWijikId] = useState<number | null>(null);
  const [namaWijik, setNamaWijik] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [sintua, setSintua] = useState("");
  const [kontakWijik, setKontakWijik] = useState("");

  // Form Galeri (Upload File & URL)
  const [judulGaleri, setJudulGaleri] = useState("");
  const [tanggalGaleri, setTanggalGaleri] = useState("");
  const [urlFoto, setUrlFoto] = useState("");
  const [fileFoto, setFileFoto] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function fetchAllData() {
    const [jadwal, warta, wijik, galeri, doa] = await Promise.all([
      supabase.from("jadwal_ibadah").select("*").order("id", { ascending: true }),
      supabase.from("warta_jemaat").select("*").order("created_at", { ascending: false }),
      supabase.from("wijik").select("*").order("id", { ascending: true }),
      supabase.from("galeri").select("*").order("created_at", { ascending: false }),
      supabase.from("permohonan_doa").select("*").order("created_at", { ascending: false }),
    ]);

    if (jadwal.data) setJadwalList(jadwal.data as Jadwal[]);
    if (warta.data) setWartaList(warta.data as Warta[]);
    if (wijik.data) setWijikList(wijik.data as Wijik[]);
    if (galeri.data) setGaleriList(galeri.data as Galeri[]);
    if (doa.data) setDoaList(doa.data as Doa[]);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
      if (session) fetchAllData();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchAllData();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(`Gagal login: ${error.message}`);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  // --- CRUD JADWAL ---
  function mulaiEditJadwal(item: Jadwal) {
    setEditJadwalId(item.id);
    setNamaIbadah(item.nama_ibadah);
    setHari(item.hari);
    setWaktu(item.waktu);
    setBahasa(item.bahasa || "Bahasa Indonesia");
    setKeterangan(item.keterangan || "");
    setStatusMsg("");
  }

  function batalEditJadwal() {
    setEditJadwalId(null);
    setNamaIbadah("");
    setHari("Minggu");
    setWaktu("");
    setBahasa("Bahasa Indonesia");
    setKeterangan("");
  }

  async function simpanJadwal(e: React.FormEvent) {
    e.preventDefault();
    if (editJadwalId !== null) {
      const { error } = await supabase
        .from("jadwal_ibadah")
        .update({ nama_ibadah: namaIbadah, hari, waktu, bahasa, keterangan })
        .eq("id", editJadwalId);

      if (error) setStatusMsg(`Error: ${error.message}`);
      else {
        batalEditJadwal();
        setStatusMsg("Jadwal ibadah berhasil diperbarui.");
        fetchAllData();
      }
    } else {
      const { error } = await supabase
        .from("jadwal_ibadah")
        .insert([{ nama_ibadah: namaIbadah, hari, waktu, bahasa, keterangan }]);

      if (error) setStatusMsg(`Error: ${error.message}`);
      else {
        batalEditJadwal();
        setStatusMsg("Jadwal ibadah berhasil ditambahkan.");
        fetchAllData();
      }
    }
  }

  // --- CRUD WARTA (TERMASUK UPLOAD PDF) ---
  function mulaiEditWarta(item: Warta) {
    setEditWartaId(item.id);
    setJudulWarta(item.judul);
    setTanggalWarta(item.tanggal || "");
    setIsiWarta(item.isi);
    setExistingPdfUrl(item.file_pdf_url || null);
    setFilePdfWarta(null);
    if (pdfInputRef.current) pdfInputRef.current.value = "";
    setStatusMsg("");
  }

  function batalEditWarta() {
    setEditWartaId(null);
    setJudulWarta("");
    setTanggalWarta("");
    setIsiWarta("");
    setFilePdfWarta(null);
    setExistingPdfUrl(null);
    if (pdfInputRef.current) pdfInputRef.current.value = "";
  }

  async function simpanWarta(e: React.FormEvent) {
    e.preventDefault();
    setUploadingWarta(true);
    setStatusMsg("");

    let finalPdfUrl: string | null = existingPdfUrl;

    if (filePdfWarta) {
      if (filePdfWarta.type !== "application/pdf") {
        setStatusMsg("Error: File Warta yang diunggah harus berformat PDF (.pdf).");
        setUploadingWarta(false);
        return;
      }

      const safeName = filePdfWarta.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const filePath = `${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("warta-pdf")
        .upload(filePath, filePdfWarta, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        setStatusMsg(`Gagal upload PDF: ${uploadError.message}`);
        setUploadingWarta(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("warta-pdf")
        .getPublicUrl(filePath);

      finalPdfUrl = urlData.publicUrl;
    }

    const isiFinal =
      isiWarta.trim() ||
      (finalPdfUrl
        ? "Silakan baca atau unduh dokumen Warta Jemaat & Tingting lengkap pada tampilan PDF di bawah ini."
        : "");

    if (!isiFinal && !finalPdfUrl) {
      setStatusMsg("Error: Isi ringkasan warta atau unggah file PDF terlebih dahulu.");
      setUploadingWarta(false);
      return;
    }

    if (editWartaId !== null) {
      const { error } = await supabase
        .from("warta_jemaat")
        .update({
          judul: judulWarta,
          tanggal: tanggalWarta,
          isi: isiFinal,
          file_pdf_url: finalPdfUrl,
        })
        .eq("id", editWartaId);

      setUploadingWarta(false);
      if (error) setStatusMsg(`Error: ${error.message}`);
      else {
        batalEditWarta();
        setStatusMsg("Warta jemaat berhasil diperbarui.");
        fetchAllData();
      }
    } else {
      const { error } = await supabase.from("warta_jemaat").insert([
        {
          judul: judulWarta,
          tanggal: tanggalWarta,
          isi: isiFinal,
          file_pdf_url: finalPdfUrl,
        },
      ]);

      setUploadingWarta(false);
      if (error) setStatusMsg(`Error: ${error.message}`);
      else {
        batalEditWarta();
        setStatusMsg("Warta jemaat berhasil dipublikasikan.");
        fetchAllData();
      }
    }
  }

  // --- CRUD WIJIK ---
  function mulaiEditWijik(item: Wijik) {
    setEditWijikId(item.id);
    setNamaWijik(item.nama_wijik);
    setWilayah(item.wilayah);
    setSintua(item.sintua);
    setKontakWijik(item.kontak || "");
    setStatusMsg("");
  }

  function batalEditWijik() {
    setEditWijikId(null);
    setNamaWijik("");
    setWilayah("");
    setSintua("");
    setKontakWijik("");
  }

  async function simpanWijik(e: React.FormEvent) {
    e.preventDefault();
    if (editWijikId !== null) {
      const { error } = await supabase
        .from("wijik")
        .update({
          nama_wijik: namaWijik,
          wilayah,
          sintua,
          kontak: kontakWijik,
        })
        .eq("id", editWijikId);

      if (error) setStatusMsg(`Error: ${error.message}`);
      else {
        batalEditWijik();
        setStatusMsg("Data Wijik berhasil diperbarui.");
        fetchAllData();
      }
    } else {
      const { error } = await supabase
        .from("wijik")
        .insert([{ nama_wijik: namaWijik, wilayah, sintua, kontak: kontakWijik }]);

      if (error) setStatusMsg(`Error: ${error.message}`);
      else {
        batalEditWijik();
        setStatusMsg("Data Wijik berhasil ditambahkan.");
        fetchAllData();
      }
    }
  }

  // --- CRUD GALERI ---
  async function tambahGaleri(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    setStatusMsg("");

    let finalUrl = urlFoto;

    if (fileFoto) {
      const fileExt = fileFoto.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("galeri-foto")
        .upload(fileName, fileFoto);

      if (uploadError) {
        setStatusMsg(`Gagal upload foto: ${uploadError.message}`);
        setUploading(false);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("galeri-foto")
        .getPublicUrl(fileName);

      finalUrl = publicData.publicUrl;
    }

    if (!finalUrl) {
      setStatusMsg("Pilih file foto dari perangkat atau masukkan link URL foto.");
      setUploading(false);
      return;
    }

    const { error } = await supabase
      .from("galeri")
      .insert([{ judul: judulGaleri, tanggal: tanggalGaleri, url_foto: finalUrl }]);

    setUploading(false);

    if (error) {
      setStatusMsg(`Error: ${error.message}`);
    } else {
      setJudulGaleri("");
      setTanggalGaleri("");
      setUrlFoto("");
      setFileFoto(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStatusMsg("Foto kegiatan berhasil diunggah dan disimpan.");
      fetchAllData();
    }
  }

  // --- HAPUS UMUM ---
  async function hapusItem(table: string, id: number) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (!error) {
      setStatusMsg("Data berhasil dihapus.");
      fetchAllData();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        Memuat...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#061c33] flex items-center justify-center p-4 text-slate-800">
        <div className="bg-white w-full max-w-md rounded-2xl p-8 shadow-xl">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-[#061c33]">Login Admin Gereja</h1>
            <p className="text-sm text-slate-500 mt-1">HKBP Immanuel Kemang</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Admin"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
            />
            {authError && <p className="text-sm text-red-600">{authError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#061c33] text-white font-semibold text-sm hover:bg-[#0d355e]"
            >
              Masuk
            </button>
          </form>
          <div className="mt-6 text-center">
            <a href="/" className="text-xs text-slate-500 hover:underline">
              &larr; Kembali ke Beranda
            </a>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: "jadwal", label: "Jadwal Ibadah", count: jadwalList.length },
    { key: "warta", label: "Warta Jemaat", count: wartaList.length },
    { key: "wijik", label: "Wijik & Pelayan", count: wijikList.length },
    { key: "galeri", label: "Galeri", count: galeriList.length },
    { key: "doa", label: "Permohonan Doa", count: doaList.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-[#061c33] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div>
            <p className="font-bold text-base">Dashboard Admin</p>
            <p className="text-xs text-slate-300">HKBP Immanuel Kemang</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" className="text-slate-300 hover:text-amber-400">
              Lihat Web
            </a>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/30 text-xs font-semibold"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setStatusMsg("");
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2 ${
                activeTab === tab.key
                  ? "bg-[#061c33] text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key
                    ? "bg-amber-400 text-[#061c33]"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {statusMsg && (
          <div
            className={`mb-6 p-3.5 rounded-lg text-sm border ${
              statusMsg.startsWith("Error") || statusMsg.startsWith("Gagal")
                ? "bg-red-50 border-red-200 text-red-800"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            {statusMsg}
          </div>
        )}

        {/* TAB 1: JADWAL IBADAH */}
        {activeTab === "jadwal" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={simpanJadwal} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">
                {editJadwalId !== null ? "Edit Jadwal Ibadah" : "Tambah Jadwal"}
              </h2>
              <input
                type="text"
                required
                value={namaIbadah}
                onChange={(e) => setNamaIbadah(e.target.value)}
                placeholder="Nama Ibadah"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={hari}
                  onChange={(e) => setHari(e.target.value)}
                  placeholder="Hari"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  value={waktu}
                  onChange={(e) => setWaktu(e.target.value)}
                  placeholder="08.00 WIB"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <input
                type="text"
                value={bahasa}
                onChange={(e) => setBahasa(e.target.value)}
                placeholder="Bahasa"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Keterangan"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300"
                >
                  {editJadwalId !== null ? "Simpan Perubahan" : "Simpan Jadwal"}
                </button>
                {editJadwalId !== null && (
                  <button
                    type="button"
                    onClick={batalEditJadwal}
                    className="px-4 py-2.5 rounded-lg bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {jadwalList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center gap-4">
                  <div>
                    <p className="font-bold text-[#061c33]">{item.nama_ibadah}</p>
                    <p className="text-xs text-slate-500">
                      {item.hari}, {item.waktu} • {item.bahasa}
                    </p>
                    {item.keterangan && <p className="text-xs text-slate-400 mt-1">{item.keterangan}</p>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => mulaiEditJadwal(item)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => hapusItem("jadwal_ibadah", item.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: WARTA JEMAAT (TEXT & PDF) */}
        {activeTab === "warta" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={simpanWarta} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">
                {editWartaId !== null ? "Edit Warta Jemaat" : "Tambah / Upload Warta"}
              </h2>
              <input
                type="text"
                required
                value={judulWarta}
                onChange={(e) => setJudulWarta(e.target.value)}
                placeholder="Judul Warta (cth: Minggu XXV Dung Trinitatis)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="date"
                required
                value={tanggalWarta}
                onChange={(e) => setTanggalWarta(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload File PDF Warta (.pdf)
                </label>
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setFilePdfWarta(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-slate-50"
                />
                {existingPdfUrl && !filePdfWarta && (
                  <p className="text-[11px] text-emerald-700 mt-1">
                    PDF saat ini sudah terlampir. Pilih file baru jika ingin menggantinya.
                  </p>
                )}
              </div>
              <textarea
                rows={4}
                value={isiWarta}
                onChange={(e) => setIsiWarta(e.target.value)}
                placeholder="Ringkasan / Catatan Warta (opsional jika mengunggah PDF)..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={uploadingWarta}
                  className="flex-1 py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 disabled:opacity-50"
                >
                  {uploadingWarta
                    ? "Mengunggah..."
                    : editWartaId !== null
                    ? "Simpan Perubahan"
                    : "Publikasikan"}
                </button>
                {editWartaId !== null && (
                  <button
                    type="button"
                    onClick={batalEditWarta}
                    className="px-4 py-2.5 rounded-lg bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {wartaList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-slate-400">{item.tanggal}</p>
                      {item.file_pdf_url && (
                        <a
                          href={item.file_pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold hover:bg-red-100"
                        >
                          PDF
                        </a>
                      )}
                    </div>
                    <p className="font-bold text-[#061c33] mt-0.5">{item.judul}</p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.isi}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => mulaiEditWarta(item)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => hapusItem("warta_jemaat", item.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: WIJIK & PELAYAN */}
        {activeTab === "wijik" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={simpanWijik} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">
                {editWijikId !== null ? "Edit Data Wijik" : "Tambah Wijik"}
              </h2>
              <input
                type="text"
                required
                value={namaWijik}
                onChange={(e) => setNamaWijik(e.target.value)}
                placeholder="Contoh: Wijik 1"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={wilayah}
                onChange={(e) => setWilayah(e.target.value)}
                placeholder="Wilayah / Alamat"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={sintua}
                onChange={(e) => setSintua(e.target.value)}
                placeholder="Nama Sintua / Koordinator"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={kontakWijik}
                onChange={(e) => setKontakWijik(e.target.value)}
                placeholder="No. HP / WhatsApp (Opsional)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300"
                >
                  {editWijikId !== null ? "Simpan Perubahan" : "Simpan Wijik"}
                </button>
                {editWijikId !== null && (
                  <button
                    type="button"
                    onClick={batalEditWijik}
                    className="px-4 py-2.5 rounded-lg bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {wijikList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center gap-4">
                  <div>
                    <p className="font-bold text-[#061c33]">
                      {item.nama_wijik} — {item.wilayah}
                    </p>
                    <p className="text-xs text-slate-500">
                      Sintua: {item.sintua} {item.kontak ? `• ${item.kontak}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => mulaiEditWijik(item)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => hapusItem("wijik", item.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: GALERI (UPLOAD FILE & URL) */}
        {activeTab === "galeri" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={tambahGaleri} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">Tambah Foto Galeri</h2>
              <input
                type="text"
                required
                value={judulGaleri}
                onChange={(e) => setJudulGaleri(e.target.value)}
                placeholder="Judul Kegiatan"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="date"
                value={tanggalGaleri}
                onChange={(e) => setTanggalGaleri(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Pilih Foto dari HP / Komputer
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFileFoto(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-slate-50"
                />
              </div>
              <input
                type="url"
                value={urlFoto}
                onChange={(e) => setUrlFoto(e.target.value)}
                placeholder="Atau tempel Link URL Foto (opsional)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                disabled={uploading}
                className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 disabled:opacity-50"
              >
                {uploading ? "Mengunggah Foto..." : "Simpan Foto"}
              </button>
            </form>
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {galeriList.map((item) => (
                <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <img src={item.url_foto} alt={item.judul} className="w-full h-36 object-cover bg-slate-100" />
                  <div className="p-3 flex justify-between items-center gap-2">
                    <div>
                      <p className="font-bold text-sm text-[#061c33]">{item.judul}</p>
                      <p className="text-xs text-slate-400">{item.tanggal}</p>
                    </div>
                    <button
                      onClick={() => hapusItem("galeri", item.id)}
                      className="px-2.5 py-1 rounded bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PERMOHONAN DOA */}
        {activeTab === "doa" && (
          <div className="space-y-3">
            {doaList.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
                Belum ada permohonan doa yang masuk.
              </div>
            ) : (
              doaList.map((item) => (
                <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 flex justify-between items-start gap-4">
                  <div>
                    <p className="font-bold text-[#061c33]">
                      {item.nama}{" "}
                      {item.wijik ? (
                        <span className="text-xs font-normal text-amber-700 bg-amber-50 px-2 py-0.5 rounded ml-1">
                          {item.wijik}
                        </span>
                      ) : (
                        ""
                      )}
                    </p>
                    <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">{item.pokok_doa}</p>
                  </div>
                  <button
                    onClick={() => hapusItem("permohonan_doa", item.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold shrink-0 hover:bg-red-100"
                  >
                    Hapus
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}