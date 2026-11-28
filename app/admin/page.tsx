"use client";

import { useEffect, useState } from "react";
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

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<TabType>("jadwal");
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [wartaList, setWartaList] = useState<Warta[]>([]);
  const [wijikList, setWijikList] = useState<Wijik[]>([]);
  const [galeriList, setGaleriList] = useState<Galeri[]>([]);
  const [doaList, setDoaList] = useState<Doa[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  const [namaIbadah, setNamaIbadah] = useState("");
  const [hari, setHari] = useState("Minggu");
  const [waktu, setWaktu] = useState("");
  const [bahasa, setBahasa] = useState("Bahasa Indonesia");
  const [keterangan, setKeterangan] = useState("");

  const [judulWarta, setJudulWarta] = useState("");
  const [tanggalWarta, setTanggalWarta] = useState("");
  const [isiWarta, setIsiWarta] = useState("");

  const [namaWijik, setNamaWijik] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [sintua, setSintua] = useState("");
  const [kontakWijik, setKontakWijik] = useState("");

  const [judulGaleri, setJudulGaleri] = useState("");
  const [tanggalGaleri, setTanggalGaleri] = useState("");
  const [urlFoto, setUrlFoto] = useState("");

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

  async function tambahWijik(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("wijik")
      .insert([{ nama_wijik: namaWijik, wilayah, sintua, kontak: kontakWijik }]);
    if (error) setStatusMsg(`Error: ${error.message}`);
    else {
      setNamaWijik("");
      setWilayah("");
      setSintua("");
      setKontakWijik("");
      setStatusMsg("Data Wijik berhasil ditambahkan.");
      fetchAllData();
    }
  }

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
          <div className="mb-6 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {statusMsg}
          </div>
        )}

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

        {activeTab === "wijik" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={tambahWijik} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h2 className="font-bold text-[#061c33]">Tambah Wijik</h2>
              <input type="text" required value={namaWijik} onChange={(e) => setNamaWijik(e.target.value)} placeholder="Contoh: Wijik 1" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" required value={wilayah} onChange={(e) => setWilayah(e.target.value)} placeholder="Wilayah / Alamat" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" required value={sintua} onChange={(e) => setSintua(e.target.value)} placeholder="Nama Sintua / Koordinator" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input type="text" value={kontakWijik} onChange={(e) => setKontakWijik(e.target.value)} placeholder="No. HP / WhatsApp (Opsional)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300">Simpan Wijik</button>
            </form>
            <div className="lg:col-span-2 space-y-3">
              {wijikList.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center gap-4">
                  <div>
                    <p className="font-bold text-[#061c33]">{item.nama_wijik} — {item.wilayah}</p>
                    <p className="text-xs text-slate-500">Sintua: {item.sintua} {item.kontak ? `• ${item.kontak}` : ""}</p>
                  </div>
                  <button onClick={() => hapusItem("wijik", item.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold">Hapus</button>
                </div>
              ))}
            </div>
          </div>
        )}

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
                      {item.nama} {item.wijik ? <span className="text-xs font-normal text-amber-700 bg-amber-50 px-2 py-0.5 rounded ml-1">{item.wijik}</span> : ""}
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