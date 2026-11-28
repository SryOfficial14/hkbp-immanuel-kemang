"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type TabType = "jadwal" | "warta" | "wijk" | "galeri" | "doa";

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Tab & Data State
  const [activeTab, setActiveTab] = useState<TabType>("jadwal");
  const [jadwalList, setJadwalList] = useState<any[]>([]);
  const [wartaList, setWartaList] = useState<any[]>([]);
  const [wijkList, setWijkList] = useState<any[]>([]);
  const [galeriList, setGaleriList] = useState<any[]>([]);
  const [doaList, setDoaList] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  // Form Jadwal
  const [namaIbadah, setNamaIbadah] = useState("");
  const [hari, setHari] = useState("Minggu");
  const [waktu, setWaktu] = useState("");
  const [bahasa, setBahasa] = useState("Bahasa Indonesia");
  const [keterangan, setKeterangan] = useState("");

  // Form Warta
  const [judulWarta, setJudulWarta] = useState("");
  const [tanggalWarta, setTanggalWarta] = useState("");
  const [isiWarta, setIsiWarta] = useState("");

  // Form Wijk
  const [namaWijk, setNamaWijk] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [sintua, setSintua] = useState("");
  const [kontakWijk, setKontakWijk] = useState("");

  // Form Galeri
  const [judulGaleri, setJudulGaleri] = useState("");
  const [tanggalGaleri, setTanggalGaleri] = useState("");
  const [urlFoto, setUrlFoto] = useState("");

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

  async function fetchAllData() {
    const [jadwal, warta, wijk, galeri, doa] = await Promise.all([
      supabase.from("jadwal_ibadah").select("*").order("id", { ascending: true }),
      supabase.from("warta_jemaat").select("*").order("created_at", { ascending: false }),
      supabase.from("wijk").select("*").order("id", { ascending: true }),
      supabase.from("galeri").select("*").order("created_at", { ascending: false }),
      supabase.from("permohonan_doa").select("*").order("created_at", { ascending: false }),
    ]);

    if (jadwal.data) setJadwalList(jadwal.data);
    if (warta.data) setWartaList(warta.data);
    if (wijk.data) setWijkList(wijk.data);
    if (galeri.data) setGaleriList(galeri.data);
    if (doa.data) setDoaList(doa.data);
  }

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
  async function tambahJadwal(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("jadwal_ibadah")
      .insert([{ nama_ibadah: namaIbadah, hari, waktu, bahasa, keterangan }]);
    if (error) setStatusMsg(`Error: ${error.message}`);
    else {
      setNamaIbadah("");
      setWaktu("");
      setKeterangan("");
      setStatusMsg("Jadwal ibadah berhasil ditambahkan.");
      fetchAllData();
    }
  }

  // --- CRUD WARTA ---
  async function tambahWarta(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("warta_jemaat")
      .insert([{ judul: judulWarta, tanggal: tanggalWarta, isi: isiWarta }]);
    if (error) setStatusMsg(`Error: ${error.message}`);
    else {
      setJudulWarta("");
      setTanggalWarta("");
      setIsiWarta("");
      setStatusMsg("Warta jemaat berhasil dipublikasikan.");
      fetchAllData();
    }
  }

  // --- CRUD WIJK ---
  async function tambahWijk(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("wijk")
      .insert([{ nama_wijk: namaWijk, wilayah, sintua, kontak: kontakWijk }]);
    if (error) setStatusMsg(`Error: ${error.message}`);
    else {
      setNamaWijk("");
      setWilayah("");
      setSintua("");
      setKontakWijk("");
      setStatusMsg("Data Wijk berhasil ditambahkan.");
      fetchAllData();
    }
  }

  // --- CRUD GALERI ---
  async function tambahGaleri(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("galeri")
      .insert([{ judul: judulGaleri, tanggal: tanggalGaleri, url_foto: urlFoto }]);
    if (error) setStatusMsg(`Error: ${error.message}`);
    else {
      setJudulGaleri("");
      setTanggalGaleri("");
      setUrlFoto("");
      setStatusMsg("Foto kegiatan berhasil ditambahkan.");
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
      <div className="min-h-screen bg-[#061c33] flex items-center justify-center p-4">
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
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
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
    { key: "wijk", label: "Wijk & Pelayan", count: wijkList.length },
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
        {/* Tab Navigasi */}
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
          <div className="mb-6 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {statusMsg}
          </div>
        )}

        {/* 1. TAB JADWAL */}
        {activeTab === "jadwal" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={tambahJadwal} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">Tambah Jadwal</h2>
              <input type="text" required value={namaIbadah} onChange={(e) => setNamaIbadah(e.target.value)} placeholder="Nama Ibadah" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={hari} onChange={(e) => setHari(e.target.value)} placeholder="Hari" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                <input type="text" required value={waktu} onChange={(e) => setWaktu(e.target.value)} placeholder="08.00 WIB" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <input type="text" value={bahasa} onChange={(e) => setBahasa(e.target.value)} placeholder="Bahasa" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" value={keterangan} onChange={(e) => setKeterangan(e.target.value)} placeholder="Keterangan" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300">Simpan Jadwal</button>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {jadwalList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center gap-4">
                  <div>
                    <p className="font-bold text-[#061c33]">{item.nama_ibadah}</p>
                    <p className="text-xs text-slate-500">{item.hari}, {item.waktu} • {item.bahasa}</p>
                    {item.keterangan && <p className="text-xs text-slate-400 mt-1">{item.keterangan}</p>}
                  </div>
                  <button onClick={() => hapusItem("jadwal_ibadah", item.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold">Hapus</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. TAB WARTA */}
        {activeTab === "warta" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={tambahWarta} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">Tulis Warta Baru</h2>
              <input type="text" required value={judulWarta} onChange={(e) => setJudulWarta(e.target.value)} placeholder="Judul Warta" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="date" required value={tanggalWarta} onChange={(e) => setTanggalWarta(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <textarea rows={5} required value={isiWarta} onChange={(e) => setIsiWarta(e.target.value)} placeholder="Isi Warta Jemaat..." className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300">Publikasikan</button>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {wartaList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-start gap-4">
                  <div>
                    <p className="text-xs text-slate-400">{item.tanggal}</p>
                    <p className="font-bold text-[#061c33]">{item.judul}</p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.isi}</p>
                  </div>
                  <button onClick={() => hapusItem("warta_jemaat", item.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold shrink-0">Hapus</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. TAB WIJK */}
        {activeTab === "wijk" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={tambahWijk} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">Tambah Wijk</h2>
              <input type="text" required value={namaWijk} onChange={(e) => setNamaWijk(e.target.value)} placeholder="Contoh: Wijk 1" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" required value={wilayah} onChange={(e) => setWilayah(e.target.value)} placeholder="Wilayah / Alamat" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" required value={sintua} onChange={(e) => setSintua(e.target.value)} placeholder="Nama Sintua / Koordinator" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" value={kontakWijk} onChange={(e) => setKontakWijk(e.target.value)} placeholder="No. HP / WhatsApp (Opsional)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300">Simpan Wijk</button>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {wijkList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center gap-4">
                  <div>
                    <p className="font-bold text-[#061c33]">{item.nama_wijk} — {item.wilayah}</p>
                    <p className="text-xs text-slate-500">Sintua: {item.sintua} {item.kontak ? `• ${item.kontak}` : ""}</p>
                  </div>
                  <button onClick={() => hapusItem("wijk", item.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold">Hapus</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. TAB GALERI */}
        {activeTab === "galeri" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={tambahGaleri} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">Tambah Foto Galeri</h2>
              <input type="text" required value={judulGaleri} onChange={(e) => setJudulGaleri(e.target.value)} placeholder="Judul Kegiatan" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="date" value={tanggalGaleri} onChange={(e) => setTanggalGaleri(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="url" required value={urlFoto} onChange={(e) => setUrlFoto(e.target.value)} placeholder="Link URL Foto (https://...)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300">Simpan Foto</button>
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
                    <button onClick={() => hapusItem("galeri", item.id)} className="px-2.5 py-1 rounded bg-red-50 text-red-600 text-xs font-semibold">Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. TAB PERMOHONAN DOA */}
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
                      {item.nama} {item.wijk ? <span className="text-xs font-normal text-amber-700 bg-amber-50 px-2 py-0.5 rounded ml-1">{item.wijk}</span> : ""}
                    </p>
                    <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">{item.pokok_doa}</p>
                  </div>
                  <button onClick={() => hapusItem("permohonan_doa", item.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold shrink-0">Hapus</button>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}