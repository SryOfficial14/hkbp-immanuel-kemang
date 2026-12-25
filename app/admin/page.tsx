"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  hapusRowDanVerifikasi,
  hapusSatuFileStorage,
} from "@/lib/supabase-cleanup";
import AdminPelayananTab from "@/components/AdminPelayananTab";
import AdminStatistikTab from "@/components/AdminStatistikTab";
import AdminWartaPdfForm from "@/components/AdminWartaPdfForm";
import AdminGaleriTab from "@/components/AdminGaleriTab";
import AdminWijikTab from "@/components/AdminWijikTab";
import AdminKoorTab from "@/components/AdminKoorTab";
import AdminDonasiTab from "@/components/AdminDonasiTab";

type TabAktif =
  | "statistik"
  | "jadwal"
  | "warta"
  | "wijik"
  | "galeri"
  | "koor"
  | "donasi"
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

const KUNCI_SESI_ADMIN = "hkbp_admin_terautentikasi";
const PASSWORD_ADMIN_DEFAULT =
  process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "hkbpkemang2026";

export default function HalamanAdmin() {
  const tahunBerjalan = new Date().getFullYear();

  const [sudahLogin, setSudahLogin] = useState(false);
  const [cekSesiSelesai, setCekSesiSelesai] = useState(false);
  const [inputPassword, setInputPassword] = useState("");
  const [errorLogin, setErrorLogin] = useState("");

  const [tabAktif, setTabAktif] = useState<TabAktif>("statistik");

  const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
  const [wartaList, setWartaList] = useState<WartaItem[]>([]);
  const [jumlahWijik, setJumlahWijik] = useState<number>(0);
  const [jumlahGaleri, setJumlahGaleri] = useState<number>(0);
  const [doaList, setDoaList] = useState<DoaItem[]>([]);
  const [pengunjungList, setPengunjungList] = useState<PengunjungItem[]>([]);
  const [jumlahPendaftaran, setJumlahPendaftaran] = useState<number>(0);
  const [jumlahKoor, setJumlahKoor] = useState<number>(0);
  const [jumlahDonasi, setJumlahDonasi] = useState<number>(0);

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

  useEffect(() => {
    const tersimpan = sessionStorage.getItem(KUNCI_SESI_ADMIN);
    if (tersimpan === "1") {
      setSudahLogin(true);
    }
    setCekSesiSelesai(true);
  }, []);

  async function muatSemuaData() {
    const [resJadwal, resWarta, resWijik, resGaleri, resDoa, resPengunjung] =
      await Promise.all([
        supabase.from("jadwal_ibadah").select("*").order("id", { ascending: true }),
        supabase.from("warta_jemaat").select("*").order("created_at", { ascending: false }),
        supabase.from("wijik").select("id"),
        supabase.from("galeri").select("id"),
        supabase.from("permohonan_doa").select("*").order("created_at", { ascending: false }),
        supabase
          .from("pengunjung_web")
          .select("*")
          .order("waktu_kunjung", { ascending: false })
          .limit(100),
      ]);

    if (resJadwal.data) setJadwalList(resJadwal.data as JadwalItem[]);
    if (resWarta.data) setWartaList(resWarta.data as WartaItem[]);
    if (resWijik.data) setJumlahWijik(resWijik.data.length);
    if (resGaleri.data) setJumlahGaleri(resGaleri.data.length);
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

    try {
      const { data: resKoor } = await supabase
        .from("koor_lagu")
        .select("id");
      if (Array.isArray(resKoor)) setJumlahKoor(resKoor.length);
    } catch {
      /* Abaikan jika tabel belum ada */
    }

    try {
      const { data: resDonasi } = await supabase
        .from("donasi")
        .select("id");
      if (Array.isArray(resDonasi)) setJumlahDonasi(resDonasi.length);
    } catch {
      /* Abaikan jika tabel belum ada */
    }
  }

  useEffect(() => {
    if (sudahLogin) {
      muatSemuaData();
    }
  }, [sudahLogin]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorLogin("");
    if (inputPassword.trim() === PASSWORD_ADMIN_DEFAULT) {
      sessionStorage.setItem(KUNCI_SESI_ADMIN, "1");
      setSudahLogin(true);
      setInputPassword("");
    } else {
      setErrorLogin("Kata sandi admin salah. Silakan coba lagi.");
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(KUNCI_SESI_ADMIN);
    setSudahLogin(false);
    setInputPassword("");
  }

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
    const hasil = await hapusRowDanVerifikasi("jadwal_ibadah", id);
    if (!hasil.ok) setPesanGlobal(`Gagal menghapus jadwal: ${hasil.error}`);
    else {
      setPesanGlobal("Jadwal berhasil dihapus dari Supabase.");
      void muatSemuaData();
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
    if (!confirm("Hapus warta jemaat beserta file PDF-nya?")) return;
    const target = wartaList.find((w) => w.id === id);

    const hasilDb = await hapusRowDanVerifikasi("warta_jemaat", id);
    if (!hasilDb.ok) {
      setPesanGlobal(`Gagal menghapus warta: ${hasilDb.error}`);
      return;
    }

    const hasilStorage = await hapusSatuFileStorage(
      target?.file_pdf_url,
      "warta-pdf"
    );
    setPesanGlobal(
      hasilStorage.ok
        ? "Warta jemaat dan file PDF berhasil dihapus tuntas dari Supabase."
        : `Warta terhapus dari database, namun file PDF gagal dihapus: ${hasilStorage.errors.join(
            "; "
          )}`
    );
    void muatSemuaData();
  }

  // --- DOA & PENGUNJUNG ---
  async function handleHapusDoa(id: number) {
    if (!confirm("Hapus permohonan doa ini?")) return;
    const hasil = await hapusRowDanVerifikasi("permohonan_doa", id);
    if (!hasil.ok) {
      setPesanGlobal(`Gagal menghapus permohonan doa: ${hasil.error}`);
    } else {
      setPesanGlobal("Permohonan doa berhasil dihapus dari Supabase.");
      void muatSemuaData();
    }
  }

  async function handleHapusSemuaPengunjung() {
    if (!confirm("Kosongkan semua riwayat pengunjung?")) return;
    const { data, error } = await supabase
      .from("pengunjung_web")
      .delete()
      .neq("id", 0)
      .select("id");

    if (error) {
      setPesanGlobal(`Gagal menghapus riwayat pengunjung: ${error.message}`);
      return;
    }

    if (!Array.isArray(data) || data.length === 0) {
      setPesanGlobal(
        'Riwayat pengunjung tidak terhapus di Supabase (kemungkinan diblokir RLS DELETE policy). Jalankan supabase/fix_delete_policies.sql di Supabase SQL Editor.'
      );
      return;
    }

    setPesanGlobal(
      `${data.length} riwayat pengunjung berhasil dihapus dari Supabase.`
    );
    void muatSemuaData();
  }

  if (!cekSesiSelesai) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#061c33] rounded-full animate-spin" />
      </div>
    );
  }

  if (!sudahLogin) {
    return (
      <div className="min-h-screen bg-[#041424] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-7 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-hkbp.png"
              alt="Logo HKBP"
              className="w-10 h-10 object-contain"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Portal Administrasi
              </p>
              <h1 className="text-lg font-extrabold text-[#061c33]">
                Login Admin HKBP Immanuel Kemang
              </h1>
            </div>
          </div>

          {errorLogin && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorLogin}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kata Sandi Admin
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={inputPassword}
                onChange={(e) => setInputPassword(e.target.value)}
                placeholder="Masukkan kata sandi sekretariat/admin..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#061c33] text-amber-300 font-bold text-sm hover:bg-slate-800 transition"
            >
              Masuk ke Dashboard
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-500 hover:text-[#061c33] transition"
            >
              &larr; Kembali ke Halaman Utama
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const daftarTab: { key: TabAktif; label: string; count?: number }[] = [
    { key: "statistik", label: "Jumlah Jemaat" },
    { key: "jadwal", label: "Jadwal Ibadah", count: jadwalList.length },
    { key: "warta", label: "Warta Jemaat", count: wartaList.length },
    { key: "wijik", label: "Pengurus & Wijik", count: jumlahWijik },
    { key: "galeri", label: "Galeri", count: jumlahGaleri },
    { key: "koor", label: "Koor", count: jumlahKoor },
    { key: "donasi", label: "Donasi", count: jumlahDonasi },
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
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg bg-rose-950 text-rose-100 text-xs font-semibold hover:bg-rose-900 transition"
            >
              Keluar
            </button>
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
        {tabAktif === "galeri" && (
          <AdminGaleriTab onUpdateCount={(c) => setJumlahGaleri(c)} />
        )}
        {tabAktif === "pendaftaran" && <AdminPelayananTab />}
        {tabAktif === "wijik" && (
          <AdminWijikTab onUpdateCount={(c) => setJumlahWijik(c)} />
        )}
        {tabAktif === "koor" && (
          <AdminKoorTab onUpdateCount={(c) => setJumlahKoor(c)} />
        )}
        {tabAktif === "donasi" && (
          <AdminDonasiTab onUpdateCount={(c) => setJumlahDonasi(c)} />
        )}

        {/* TAB WARTA JEMAAT */}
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