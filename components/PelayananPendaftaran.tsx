"use client";

import { useEffect, useState } from "react";

type JenisLayanan = "sidi" | "nikah" | "lainnya";

interface AgendaPelayanan {
  id: string;
  tanggal: string;
  kategori: JenisLayanan;
  judul: string;
  lokasi: string;
  keterangan: string;
}

interface DataPendaftaran {
  id: string;
  jenis: JenisLayanan;
  namaUtama: string;
  namaPasanganAtauOrtu: string;
  wijik: string;
  tanggalTarget: string;
  noWa: string;
  catatan: string;
  dibuatPada: string;
}

const AGENDA_PELAYANAN: AgendaPelayanan[] = [
  {
    id: "ag-1",
    tanggal: "2026-12-06",
    kategori: "sidi",
    judul: "Pembekalan & Pendataan Peserta Sidi",
    lokasi: "Gedung Utama HKBP Immanuel Kemang",
    keterangan: "Persiapan administrasi, surat baptis, dan jadwal kelas katekisasi/sidi.",
  },
  {
    id: "ag-2",
    tanggal: "2026-12-19",
    kategori: "nikah",
    judul: "Konsultasi & Pemberkatan Perkawinan Jemaat",
    lokasi: "Gedung Utama HKBP Immanuel Kemang",
    keterangan: "Koordinasi jadwal pemberkatan nikah, warta parheheon/partumpolon, dan pendampingan parhalado.",
  },
  {
    id: "ag-3",
    tanggal: "2026-12-26",
    kategori: "lainnya",
    judul: "Pelayanan Baptis Kudus & Kegiatan Natal Wijik",
    lokasi: "Gedung Utama & Lingkungan Wijik",
    keterangan: "Pendaftaran baptis anak, kunjungan wijik, dan pelayanan khusus jemaat.",
  },
];

const DAFTAR_WIJIK = [
  "Wijik 1",
  "Wijik 2",
  "Wijik 3",
  "Wijik 4",
  "Jemaat Luar / Tamu",
];

// Ganti nomor WhatsApp Sekretariat di bawah ini jika perlu (format internasional tanpa + atau 0 di depan)
const WA_SEKRETARIAT = "6281234567890";

export default function PelayananPendaftaran() {
  const [filterKategori, setFilterKategori] = useState<"semua" | JenisLayanan>("semua");
  const [jenisForm, setJenisForm] = useState<JenisLayanan>("sidi");
  const [namaUtama, setNamaUtama] = useState("");
  const [namaPasanganAtauOrtu, setNamaPasanganAtauOrtu] = useState("");
  const [wijik, setWijik] = useState(DAFTAR_WIJIK[0]);
  const [tanggalTarget, setTanggalTarget] = useState("");
  const [noWa, setNoWa] = useState("");
  const [catatan, setCatatan] = useState("");
  const [riwayat, setRiwayat] = useState<DataPendaftaran[]>([]);
  const [pesanSukses, setPesanSukses] = useState("");

  useEffect(() => {
    const tersimpan = localStorage.getItem("hkbp_pendaftaran_pelayanan");
    if (tersimpan) {
      try {
        setRiwayat(JSON.parse(tersimpan));
      } catch {
        setRiwayat([]);
      }
    }
  }, []);

  const agendaTersaring =
    filterKategori === "semua"
      ? AGENDA_PELAYANAN
      : AGENDA_PELAYANAN.filter((item) => item.kategori === filterKategori);

  function labelJenis(jenis: JenisLayanan) {
    if (jenis === "sidi") return "Pendaftaran Sidi";
    if (jenis === "nikah") return "Pendaftaran Nikah";
    return "Pendaftaran Lainnya";
  }

  function buatLinkWa(data: DataPendaftaran) {
    const teks = [
      `Halo Sekretariat HKBP Immanuel Kemang, saya ingin menyampaikan *${labelJenis(data.jenis)}*:`,
      `- Nama / Calon: ${data.namaUtama}`,
      data.namaPasanganAtauOrtu ? `- Pasangan / Orang Tua: ${data.namaPasanganAtauOrtu}` : "",
      `- Wijik / Asal: ${data.wijik}`,
      data.tanggalTarget ? `- Rencana Tanggal: ${data.tanggalTarget}` : "",
      `- No. WA: ${data.noWa}`,
      data.catatan ? `- Catatan: ${data.catatan}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${WA_SEKRETARIAT}?text=${encodeURIComponent(teks)}`;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!namaUtama.trim() || !noWa.trim()) return;

    const entriBaru: DataPendaftaran = {
      id: String(Date.now()),
      jenis: jenisForm,
      namaUtama: namaUtama.trim(),
      namaPasanganAtauOrtu: namaPasanganAtauOrtu.trim(),
      wijik,
      tanggalTarget,
      noWa: noWa.trim(),
      catatan: catatan.trim(),
      dibuatPada: new Date().toLocaleString("id-ID"),
    };

    const diperbarui = [entriBaru, ...riwayat];
    setRiwayat(diperbarui);
    localStorage.setItem("hkbp_pendaftaran_pelayanan", JSON.stringify(diperbarui));

    setNamaUtama("");
    setNamaPasanganAtauOrtu("");
    setTanggalTarget("");
    setNoWa("");
    setCatatan("");
    setPesanSukses(
      `${labelJenis(entriBaru.jenis)} atas nama "${entriBaru.namaUtama}" berhasil dicatat. Anda juga bisa mengirim ringkasannya langsung ke WhatsApp Sekretariat.`
    );
  }

  return (
    <section id="pelayanan-pendaftaran" className="py-12 px-4 max-w-6xl mx-auto space-y-10">
      {/* Kalender Pelayanan */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Kalender Gerejawi & Pelayanan
            </p>
            <h2 className="text-2xl font-bold text-[#061c33]">
              Jadwal Sidi, Nikah & Pelayanan HKBP Immanuel Kemang
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["semua", "sidi", "nikah", "lainnya"] as const).map((kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => setFilterKategori(kat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  filterKategori === kat
                    ? "bg-[#061c33] text-amber-300"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {kat === "semua"
                  ? "Semua Jadwal"
                  : kat === "sidi"
                    ? "Kalender Sidi"
                    : kat === "nikah"
                      ? "Kalender Nikah"
                      : "Lainnya"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {agendaTersaring.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {item.tanggal} • {labelJenis(item.kategori).replace("Pendaftaran ", "")}
                </span>
                <h3 className="font-bold text-[#061c33] text-base">{item.judul}</h3>
                <p className="text-xs text-slate-500 font-medium">{item.lokasi}</p>
                <p className="text-sm text-slate-600">{item.keterangan}</p>
              </div>

              <button
                type="button"
                onClick={() => setJenisForm(item.kategori)}
                className="text-left text-xs font-semibold text-[#061c33] hover:text-amber-700 underline underline-offset-4"
              >
                Daftar pada kategori ini →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Form Pendaftaran */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Layanan Administrasi Jemaat
          </p>
          <h2 className="text-2xl font-bold text-[#061c33]">
            Formulir Pendaftaran Sidi, Nikah & Pelayanan Lainnya
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["sidi", "nikah", "lainnya"] as const).map((jenis) => (
            <button
              key={jenis}
              type="button"
              onClick={() => {
                setJenisForm(jenis);
                setPesanSukses("");
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
                jenisForm === jenis
                  ? "bg-amber-400 text-[#061c33] border-amber-500"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {labelJenis(jenis)}
            </button>
          ))}
        </div>

        {pesanSukses && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
            {pesanSukses}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {jenisForm === "nikah"
                ? "Nama Calon Mempelai Pria *"
                : "Nama Lengkap Peserta / Jemaat *"}
            </label>
            <input
              type="text"
              required
              value={namaUtama}
              onChange={(e) => setNamaUtama(e.target.value)}
              placeholder={
                jenisForm === "nikah"
                  ? "Contoh: Budianto ..."
                  : "Masukkan nama lengkap"
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {jenisForm === "nikah"
                ? "Nama Calon Mempelai Wanita"
                : jenisForm === "sidi"
                  ? "Nama Orang Tua (Ayah / Ibu)"
                  : "Nama Keluarga / Pendamping"}
            </label>
            <input
              type="text"
              value={namaPasanganAtauOrtu}
              onChange={(e) => setNamaPasanganAtauOrtu(e.target.value)}
              placeholder={
                jenisForm === "nikah"
                  ? "Masukkan nama calon mempelai wanita"
                  : "Masukkan nama orang tua / keluarga"
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Wijik / Asal Jemaat
            </label>
            <select
              value={wijik}
              onChange={(e) => setWijik(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
            >
              {DAFTAR_WIJIK.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rencana Tanggal Pelayanan
            </label>
            <input
              type="date"
              value={tanggalTarget}
              onChange={(e) => setTanggalTarget(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nomor WhatsApp Aktif *
            </label>
            <input
              type="tel"
              required
              value={noWa}
              onChange={(e) => setNoWa(e.target.value)}
              placeholder="Contoh: 0812xxxxxxxx"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Keterangan / Keperluan Tambahan
            </label>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder={
                jenisForm === "lainnya"
                  ? "Contoh: Baptis Kudus anak, katekisasi, dll."
                  : "Catatan berkas atau jadwal"
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#061c33] text-white text-sm font-semibold hover:bg-[#0c2e54] transition"
            >
              Simpan & Buat Ringkasan Pendaftaran
            </button>
          </div>
        </form>

        {/* Daftar Pendaftaran Tercatat di Perangkat */}
        {riwayat.length > 0 && (
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-[#061c33]">
              Pendaftaran Tercatat ({riwayat.length})
            </h3>
            <div className="space-y-2.5">
              {riwayat.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="space-y-0.5 text-sm">
                    <p className="font-semibold text-[#061c33]">
                      [{labelJenis(item.jenis)}] {item.namaUtama}
                      {item.namaPasanganAtauOrtu ? ` & ${item.namaPasanganAtauOrtu}` : ""}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.wijik}
                      {item.tanggalTarget ? ` • Rencana: ${item.tanggalTarget}` : ""} • WA: {item.noWa}
                    </p>
                    <p className="text-[11px] text-slate-400">Dicatat: {item.dibuatPada}</p>
                  </div>

                  <a
                    href={buatLinkWa(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition shrink-0"
                  >
                    Kirim ke WA Sekretariat
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}