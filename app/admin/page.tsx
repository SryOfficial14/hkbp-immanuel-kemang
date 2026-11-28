"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // State Login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // State Tab & Data
  const [activeTab, setActiveTab] = useState<"jadwal" | "warta">("jadwal");
  const [jadwalList, setJadwalList] = useState<any[]>([]);
  const [wartaList, setWartaList] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  // Form Jadwal Ibadah
  const [namaIbadah, setNamaIbadah] = useState("");
  const [hari, setHari] = useState("Minggu");
  const [waktu, setWaktu] = useState("");
  const [bahasa, setBahasa] = useState("Bahasa Indonesia");
  const [keterangan, setKeterangan] = useState("");

  // Form Warta Jemaat
  const [judulWarta, setJudulWarta] = useState("");
  const [tanggalWarta, setTanggalWarta] = useState("");
  const [isiWarta, setIsiWarta] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
      if (session) fetchData();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchData();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchData() {
    const { data: jadwal } = await supabase
      .from("jadwal_ibadah")
      .select("*")
      .order("id", { ascending: true });
    const { data: warta } = await supabase
      .from("warta_jemaat")
      .select("*")
      .order("created_at", { ascending: false });

    if (jadwal) setJadwalList(jadwal);
    if (warta) setWartaList(warta);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setAuthError("Email atau password salah.");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  async function tambahJadwal(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const { error } = await supabase.from("jadwal_ibadah").insert([
      {
        nama_ibadah: namaIbadah,
        hari,
        waktu,
        bahasa,
        keterangan,
      },
    ]);

    if (error) {
      setStatusMsg(`Gagal menambah jadwal: ${error.message}`);
    } else {
      setNamaIbadah("");
      setWaktu("");
      setKeterangan("");
      setStatusMsg("Jadwal ibadah berhasil ditambahkan.");
      fetchData();
    }
  }

  async function hapusJadwal(id: number) {
    const { error } = await supabase.from("jadwal_ibadah").delete().eq("id", id);
    if (!error) fetchData();
  }

  async function tambahWarta(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const { error } = await supabase.from("warta_jemaat").insert([
      {
        judul: judulWarta,
        tanggal: tanggalWarta,
        isi: isiWarta,
      },
    ]);

    if (error) {
      setStatusMsg(`Gagal menambah warta: ${error.message}`);
    } else {
      setJudulWarta("");
      setTanggalWarta("");
      setIsiWarta("");
      setStatusMsg("Warta jemaat berhasil dipublikasikan.");
      fetchData();
    }
  }

  async function hapusWarta(id: number) {
    const { error } = await supabase.from("warta_jemaat").delete().eq("id", id);
    if (!error) fetchData();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        Memuat...
      </div>
    );
  }

  // Tampilan Login
  if (!session) {
    return (
      <div className="min-h-screen bg-[#061c33] flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl p-8 shadow-xl">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-400 text-[#061c33] font-bold flex items-center justify-center text-sm mb-3">
              HKBP
            </div>
            <h1 className="text-xl font-bold text-[#061c33]">
              Login Admin Gereja
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              HKBP Immanuel Kemang
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                placeholder="admin@hkbpimmanuelkemang.web.id"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <p className="text-sm text-red-600 font-medium">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#061c33] text-white font-semibold text-sm hover:bg-[#0d355e] transition"
            >
              Masuk
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" className="text-xs text-slate-500 hover:underline">
              &larr; Kembali ke Halaman Utama
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Tampilan Dashboard Admin
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-[#061c33] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
              className="px-3.5 py-1.5 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/30 transition text-xs font-semibold"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Pilihan Tab */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => {
              setActiveTab("jadwal");
              setStatusMsg("");
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === "jadwal"
                ? "bg-[#061c33] text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            Kelola Jadwal Ibadah
          </button>
          <button
            onClick={() => {
              setActiveTab("warta");
              setStatusMsg("");
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === "warta"
                ? "bg-[#061c33] text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            Kelola Warta Jemaat
          </button>
        </div>

        {statusMsg && (
          <div className="mb-6 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {statusMsg}
          </div>
        )}

        {/* TAB JADWAL IBADAH */}
        {activeTab === "jadwal" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={tambahJadwal}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="font-bold text-[#061c33]">Tambah Jadwal Baru</h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nama Ibadah
                </label>
                <input
                  type="text"
                  required
                  value={namaIbadah}
                  onChange={(e) => setNamaIbadah(e.target.value)}
                  placeholder="Contoh: Ibadah Minggu Pagi"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Hari
                  </label>
                  <input
                    type="text"
                    required
                    value={hari}
                    onChange={(e) => setHari(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Waktu
                  </label>
                  <input
                    type="text"
                    required
                    value={waktu}
                    onChange={(e) => setWaktu(e.target.value)}
                    placeholder="08.00 WIB"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Bahasa
                </label>
                <select
                  value={bahasa}
                  onChange={(e) => setBahasa(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option>Bahasa Indonesia</option>
                  <option>Bahasa Batak</option>
                  <option>Sekolah Minggu</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Keterangan (Opsional)
                </label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Contoh: Gedung Utama"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition"
              >
                Simpan Jadwal
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {jadwalList.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-[#061c33]">
                      {item.nama_ibadah || item.judul}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.hari}, {item.waktu || item.jam} • {item.bahasa}
                    </p>
                  </div>
                  <button
                    onClick={() => hapusJadwal(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB WARTA JEMAAT */}
        {activeTab === "warta" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={tambahWarta}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="font-bold text-[#061c33]">Tulis Warta Baru</h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Judul Warta
                </label>
                <input
                  type="text"
                  required
                  value={judulWarta}
                  onChange={(e) => setJudulWarta(e.target.value)}
                  placeholder="Contoh: Warta Minggu 29 November 2026"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={tanggalWarta}
                  onChange={(e) => setTanggalWarta(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Isi Pengumuman
                </label>
                <textarea
                  rows={5}
                  required
                  value={isiWarta}
                  onChange={(e) => setIsiWarta(e.target.value)}
                  placeholder="Tulis isi warta jemaat di sini..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition"
              >
                Publikasikan Warta
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {wartaList.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-400">{item.tanggal}</p>
                    <p className="font-bold text-[#061c33] mt-0.5">
                      {item.judul}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {item.isi}
                    </p>
                  </div>
                  <button
                    onClick={() => hapusWarta(item.id)}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}