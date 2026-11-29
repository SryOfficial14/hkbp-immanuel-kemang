"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import AdminPelayananTab from "@/components/AdminPelayananTab";

type TabAktif =
  | "jadwal"
  | "warta"
  | "wijik"
  | "galeri"
  | "doa"
  | "pendaftaran";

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

export default function HalamanAdmin() {
  const tahunBerjalan = new Date().getFullYear();
  const [tabAktif, setTabAktif] = useState<TabAktif>("galeri");

  const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
  const [wartaList, setWartaList] = useState<WartaItem[]>([]);
  const [wijikList, setWijikList] = useState<WijikItem[]>([]);
  const [galeriList, setGaleriList] = useState<GaleriItem[]>([]);
  const [doaList, setDoaList] = useState<DoaItem[]>([]);
  const [jumlahPendaftaran, setJumlahPendaftaran] = useState<number>(0);

  const [judulGaleri, setJudulGaleri] = useState("");
  const [tanggalGaleri, setTanggalGaleri] = useState("");
  const [fileGaleri, setFileGaleri] = useState<File | null>(null);
  const [urlFotoGaleri, setUrlFotoGaleri] = useState("");
  const [menyimpanGaleri, setMenyimpanGaleri] = useState(false);
  const [pesanGaleri, setPesanGaleri] = useState("");

  async function muatSemuaData() {
    const [resJadwal, resWarta, resWijik, resGaleri, resDoa] =
      await Promise.all([
        supabase.from("jadwal_ibadah").select("*").order("id", { ascending: true }),
        supabase
          .from("warta_jemaat")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("wijik").select("*").order("id", { ascending: true }),
        supabase
          .from("galeri")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("permohonan_doa")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

    if (resJadwal.data) setJadwalList(resJadwal.data as JadwalItem[]);
    if (resWarta.data) setWartaList(resWarta.data as WartaItem[]);
    if (resWijik.data) setWijikList(resWijik.data as WijikItem[]);
    if (resGaleri.data) setGaleriList(resGaleri.data as GaleriItem[]);
    if (resDoa.data) setDoaList(resDoa.data as DoaItem[]);

    try {
      const { data: resDaftar } = await supabase
        .from("pendaftaran_pelayanan")
        .select("id");
      if (Array.isArray(resDaftar)) {
        setJumlahPendaftaran(resDaftar.length);
      }
    } catch {
      // Abaikan jika tabel belum dibuat
    }
  }

  useEffect(() => {
    muatSemuaData();
  }, []);

  async function handleSimpanGaleri(e: React.FormEvent) {
    e.preventDefault();
    setPesanGaleri("");
    if (!judulGaleri.trim()) return;

    setMenyimpanGaleri(true);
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
      setMenyimpanGaleri(false);
      setPesanGaleri("Pilih file foto atau masukkan URL foto terlebih dahulu.");
      return;
    }

    const { error } = await supabase.from("galeri").insert({
      judul: judulGaleri.trim(),
      tanggal: tanggalGaleri || null,
      url_foto: finalUrl,
    });

    setMenyimpanGaleri(false);

    if (error) {
      setPesanGaleri(`Gagal menyimpan foto: ${error.message}`);
      return;
    }

    setJudulGaleri("");
    setTanggalGaleri("");
    setFileGaleri(null);
    setUrlFotoGaleri("");
    setPesanGaleri("Foto galeri berhasil disimpan.");
    muatSemuaData();
  }

  const daftarTab: { key: TabAktif; label: string; count: number }[] = [
    { key: "jadwal", label: "Jadwal Ibadah", count: jadwalList.length },
    { key: "warta", label: "Warta Jemaat", count: wartaList.length },
    { key: "wijik", label: "Wijik & Pelayan", count: wijikList.length },
    { key: "galeri", label: "Galeri", count: galeriList.length },
    { key: "doa", label: "Permohonan Doa", count: doaList.length },
    { key: "pendaftaran", label: "Pendaftaran", count: jumlahPendaftaran },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* Header Admin */}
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
        {/* Navigasi Tab */}
        <div className="flex flex-wrap gap-2.5">
          {daftarTab.map((tab) => {
            const aktif = tabAktif === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTabAktif(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                  aktif
                    ? "bg-[#061c33] text-white border-[#061c33] shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    aktif
                      ? "bg-amber-400 text-[#061c33]"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Konten Tab Pendaftaran Sidi, Nikah & Baptis / Lainnya */}
        {tabAktif === "pendaftaran" && <AdminPelayananTab />}

        {/* Konten Tab Galeri */}
        {tabAktif === "galeri" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 max-w-md space-y-4">
              <h2 className="text-lg font-bold text-[#061c33]">
                Tambah Foto Galeri
              </h2>

              {pesanGaleri && (
                <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  {pesanGaleri}
                </p>
              )}

              <form onSubmit={handleSimpanGaleri} className="space-y-3.5">
                <input
                  type="text"
                  required
                  value={judulGaleri}
                  onChange={(e) => setJudulGaleri(e.target.value)}
                  placeholder="Judul Kegiatan"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
                />

                <input
                  type="date"
                  value={tanggalGaleri}
                  onChange={(e) => setTanggalGaleri(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
                />

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">
                    Pilih Foto dari HP / Komputer
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setFileGaleri(e.target.files ? e.target.files[0] : null)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-700 bg-white"
                  />
                </div>

                <input
                  type="url"
                  value={urlFotoGaleri}
                  onChange={(e) => setUrlFotoGaleri(e.target.value)}
                  placeholder="Atau tempel Link URL Foto (opsional)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
                />

                <button
                  type="submit"
                  disabled={menyimpanGaleri}
                  className="w-full py-2.5 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300 transition disabled:opacity-60"
                >
                  {menyimpanGaleri ? "Menyimpan..." : "Simpan Foto"}
                </button>
              </form>
            </div>

            {galeriList.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {galeriList.map((foto) => (
                  <div
                    key={foto.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
                  >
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
                ))}
              </div>
            )}
          </div>
        )}

        {/* Konten Tab Jadwal Ibadah */}
        {tabAktif === "jadwal" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#061c33]">
              Daftar Jadwal Ibadah ({jadwalList.length})
            </h2>
            {jadwalList.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada jadwal ibadah.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jadwalList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1"
                  >
                    <p className="font-bold text-[#061c33]">
                      {item.nama_ibadah}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.hari}, {item.waktu}
                      {item.bahasa ? ` • ${item.bahasa}` : ""}
                    </p>
                    {item.keterangan && (
                      <p className="text-xs text-slate-500">{item.keterangan}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Konten Tab Warta Jemaat */}
        {tabAktif === "warta" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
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
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1"
                  >
                    <p className="font-bold text-[#061c33]">{item.judul}</p>
                    {item.tanggal && (
                      <p className="text-xs text-slate-400">{item.tanggal}</p>
                    )}
                    <p className="text-sm text-slate-600 whitespace-pre-line">
                      {item.isi}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Konten Tab Wijik & Pelayan */}
        {tabAktif === "wijik" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#061c33]">
              Daftar Wijik &amp; Pelayan ({wijikList.length})
            </h2>
            {wijikList.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada data wijik atau pelayan.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wijikList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1"
                  >
                    <p className="font-bold text-[#061c33]">{item.nama_wijik}</p>
                    {item.pelayan && (
                      <p className="text-xs text-slate-600">
                        Pelayan: {item.pelayan}
                      </p>
                    )}
                    {item.wilayah && (
                      <p className="text-xs text-slate-500">
                        Wilayah: {item.wilayah}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Konten Tab Permohonan Doa */}
        {tabAktif === "doa" && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#061c33]">
              Daftar Permohonan Doa ({doaList.length})
            </h2>
            {doaList.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada permohonan doa yang masuk.
              </p>
            ) : (
              <div className="space-y-3">
                {doaList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1"
                  >
                    <p className="font-bold text-[#061c33]">
                      {item.nama || "Jemaat"}
                      {item.wijik ? ` (${item.wijik})` : ""}
                    </p>
                    <p className="text-sm text-slate-600 whitespace-pre-line">
                      {item.pokok_doa}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}