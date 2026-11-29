"use client";

import { useEffect, useState } from "react";

type JenisLayanan = "sidi" | "nikah" | "lainnya";
type ModeLainnya = "baptis_anak" | "baptis_dewasa" | "pelayanan_lain";

interface AgendaPelayanan {
  id: string;
  tanggal: string;
  kategori: JenisLayanan;
  judul: string;
  lokasi: string;
  keterangan: string;
}

interface SyaratBerkas {
  id: string;
  label: string;
  wajib: boolean;
  petunjuk: string;
}

interface BerkasTerunggah {
  syaratId: string;
  label: string;
  namaFile: string;
  ukuranKb: number;
}

interface DataPendaftaran {
  id: string;
  jenis: JenisLayanan;
  modeLainnya?: ModeLainnya;
  namaUtama: string;
  namaPasanganAtauOrtu: string;
  wijik: string;
  tanggalTarget: string;
  noWa: string;
  catatan: string;
  berkas: BerkasTerunggah[];
  dibuatPada: string;
}

const AGENDA_PELAYANAN: AgendaPelayanan[] = [
  {
    id: "ag-1",
    tanggal: "2026-12-06",
    kategori: "sidi",
    judul: "Pembekalan & Pendataan Peserta Sidi (Katekisasi)",
    lokasi: "Gedung Utama HKBP Immanuel Kemang",
    keterangan:
      "Pendataan peserta sidi, pengecekan akta lahir, surat baptis, KK, pas foto 3×4, dan surat atestasi jika dari gereja lain.",
  },
  {
    id: "ag-2",
    tanggal: "2026-12-19",
    kategori: "nikah",
    judul: "Konsultasi & Pemberkatan Perkawinan Jemaat",
    lokasi: "Gedung Utama HKBP Immanuel Kemang",
    keterangan:
      "Pengumpulan KTP, KK, akta lahir, surat baptis & sidi, sertifikat pra-nikah, berkas sipil (N1/N2/N4), pas foto berdampingan, dan dokumen tambahan.",
  },
  {
    id: "ag-3",
    tanggal: "2026-12-26",
    kategori: "lainnya",
    judul: "Pelayanan Baptis (Anak & Dewasa) serta Administrasi Lainnya",
    lokasi: "Gedung Utama & Lingkungan Wijik",
    keterangan:
      "Pendaftaran Baptis Anak, Baptis Dewasa, atau pelayanan gerejawi lainnya beserta masing-masing berkas terpisah.",
  },
];

const SYARAT_SIDI: SyaratBerkas[] = [
  {
    id: "sidi-akta",
    label: "Scan Akta Kelahiran Calon Peserta Sidi",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "sidi-baptis",
    label: "Scan Surat Baptis dari Gereja Asal",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "sidi-kk",
    label: "Scan Kartu Keluarga (KK) Terbaru",
    wajib: true,
    petunjuk: "Mencantumkan nama calon sidi (maks. 2 MB per file).",
  },
  {
    id: "sidi-foto",
    label: "Pas Foto Formal Berwarna (Ukuran 3×4)",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "sidi-atestasi",
    label: "Scan Surat Pengantar / Atestasi (Jika dari Gereja Lain)",
    wajib: false,
    petunjuk: "Khusus peserta titipan / dari jemaat lain (maks. 2 MB per file).",
  },
];

const SYARAT_NIKAH: SyaratBerkas[] = [
  {
    id: "nikah-ktp",
    label: "Scan KTP Kedua Calon Mempelai",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "nikah-kk",
    label: "Scan Kartu Keluarga (KK) Kedua Calon Mempelai",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "nikah-akta",
    label: "Scan Akta Kelahiran Kedua Calon Mempelai",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "nikah-baptis",
    label: "Scan Surat Baptis Kedua Calon Mempelai",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "nikah-sidi",
    label: "Scan Surat Sidi Kedua Calon Mempelai",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "nikah-pranikah",
    label: "Scan Sertifikat Pra-Nikah / Katekisasi",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "nikah-sipil",
    label: "Scan Berkas Sipil (Formulir N1, N2, N4 / Ket. Belum Menikah)",
    wajib: true,
    petunjuk: "Surat pengantar kelurahan/dukcapil (maks. 2 MB per file).",
  },
  {
    id: "nikah-foto",
    label: "Pas Foto Berdampingan (3×4 atau 4×6)",
    wajib: true,
    petunjuk: "Foto berpasangan formal sesuai ketentuan gereja (maks. 2 MB per file).",
  },
  {
    id: "nikah-pelimpahan",
    label: "Scan Surat Pelimpahan / Izin Gereja Asal (Jika Berbeda Huria)",
    wajib: false,
    petunjuk: "Jika berlaku (maks. 2 MB per file).",
  },
  {
    id: "nikah-saksi",
    label: "Scan KTP 2 Orang Saksi Pernikahan",
    wajib: false,
    petunjuk: "Jika berlaku (maks. 2 MB per file).",
  },
  {
    id: "nikah-izin-atasan",
    label: "Scan Surat Izin Komandan / Atasan (Khusus TNI / Polri)",
    wajib: false,
    petunjuk: "Jika berlaku (maks. 2 MB per file).",
  },
  {
    id: "nikah-cerai-kematian",
    label: "Scan Akta Cerai / Akta Kematian Pasangan Terdahulu",
    wajib: false,
    petunjuk: "Bagi duda / janda (maks. 2 MB per file).",
  },
];

const SYARAT_BAPTIS_ANAK: SyaratBerkas[] = [
  {
    id: "baptis-anak-akta",
    label: "Scan Akta Kelahiran Anak",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-nikah-gereja",
    label: "Scan Surat Nikah Gereja Orang Tua",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-akta-sipil",
    label: "Scan Akta Perkawinan Catatan Sipil Orang Tua",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-baptis-ortu",
    label: "Scan Surat Baptis Orang Tua",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-sidi-ortu",
    label: "Scan Surat Sidi Orang Tua",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-kk",
    label: "Scan Kartu Keluarga (KK)",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-warta-jemaat",
    label: "Scan Kartu Warga Jemaat (Jika Ada)",
    wajib: false,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-anak-foto",
    label: "Pas Foto Anak (Ukuran 3×4)",
    wajib: true,
    petunjuk: "Latar merah/biru sesuai aturan gereja (maks. 2 MB per file).",
  },
];

const SYARAT_BAPTIS_DEWASA: SyaratBerkas[] = [
  {
    id: "baptis-dewasa-akta",
    label: "Scan Akta Kelahiran Calon Baptis",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-dewasa-ktp",
    label: "Scan KTP Calon Baptis",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-dewasa-kk",
    label: "Scan Kartu Keluarga (KK)",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-dewasa-foto",
    label: "Pas Foto Berwarna Terbaru (Ukuran 3×4)",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-dewasa-izin-ortu",
    label: "Scan Surat Pernyataan / Persetujuan Orang Tua",
    wajib: false,
    petunjuk: "Jika calon baptis berusia di bawah 17–21 tahun (maks. 2 MB per file).",
  },
];

const SYARAT_PELAYANAN_LAIN: SyaratBerkas[] = [
  {
    id: "lain-identitas",
    label: "Scan KTP / Akta Lahir / KK",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "lain-pendukung",
    label: "Scan Dokumen Pendukung Pelayanan",
    wajib: false,
    petunjuk: "Maks. 2 MB per file.",
  },
];

function getSyaratAktif(jenis: JenisLayanan, modeLainnya: ModeLainnya): SyaratBerkas[] {
  if (jenis === "sidi") return SYARAT_SIDI;
  if (jenis === "nikah") return SYARAT_NIKAH;
  if (modeLainnya === "baptis_anak") return SYARAT_BAPTIS_ANAK;
  if (modeLainnya === "baptis_dewasa") return SYARAT_BAPTIS_DEWASA;
  return SYARAT_PELAYANAN_LAIN;
}

const DAFTAR_WIJIK = [
  "Wijik 1",
  "Wijik 2",
  "Wijik 3",
  "Wijik 4",
  "Jemaat Luar / Tamu",
];

// Ganti nomor WhatsApp Sekretariat HKBP Immanuel Kemang (format internasional tanpa + atau 0 di depan)
const WA_SEKRETARIAT = "6281234567890";
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export default function PelayananPendaftaran() {
  const [filterKategori, setFilterKategori] = useState<"semua" | JenisLayanan>("semua");
  const [jenisForm, setJenisForm] = useState<JenisLayanan>("sidi");
  const [modeLainnya, setModeLainnya] = useState<ModeLainnya>("baptis_anak");
  const [namaUtama, setNamaUtama] = useState("");
  const [namaPasanganAtauOrtu, setNamaPasanganAtauOrtu] = useState("");
  const [wijik, setWijik] = useState(DAFTAR_WIJIK[0]);
  const [tanggalTarget, setTanggalTarget] = useState("");
  const [noWa, setNoWa] = useState("");
  const [catatan, setCatatan] = useState("");
  const [berkasMap, setBerkasMap] = useState<Record<string, BerkasTerunggah[]>>({});
  const [riwayat, setRiwayat] = useState<DataPendaftaran[]>([]);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    const tersimpan = localStorage.getItem("hkbp_pendaftaran_pelayanan_v5");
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

  const syaratAktif = getSyaratAktif(jenisForm, modeLainnya);

  function labelJenis(jenis: JenisLayanan, subMode?: ModeLainnya) {
    if (jenis === "sidi") return "Pendaftaran Sidi (Katekisasi)";
    if (jenis === "nikah") return "Pendaftaran Pemberkatan Nikah";
    if (subMode === "baptis_anak") return "Pendaftaran Baptis Anak";
    if (subMode === "baptis_dewasa") return "Pendaftaran Baptis Dewasa";
    return "Pendaftaran Pelayanan Lainnya";
  }

  function pilihSubLayanan(jenis: JenisLayanan, nextMode?: ModeLainnya) {
    setJenisForm(jenis);
    if (nextMode) {
      setModeLainnya(nextMode);
    }
    setBerkasMap({});
    setPesanSukses("");
    setPesanError("");
  }

  function handleFileChange(syarat: SyaratBerkas, fileList: FileList | null) {
    setPesanError("");
    if (!fileList || fileList.length === 0) return;

    const filesArr = Array.from(fileList);
    const fileKeberatan = filesArr.find((f) => f.size > MAX_FILE_BYTES);
    if (fileKeberatan) {
      setPesanError(
        `Ukuran berkas "${fileKeberatan.name}" melebihi batas maksimal 2 MB per file.`
      );
      return;
    }

    const daftarBaru: BerkasTerunggah[] = filesArr.map((file) => ({
      syaratId: syarat.id,
      label: syarat.label,
      namaFile: file.name,
      ukuranKb: Math.max(1, Math.round(file.size / 1024)),
    }));

    setBerkasMap((prev) => {
      const eksisting = prev[syarat.id] || [];
      const gabungan = [...eksisting, ...daftarBaru].filter(
        (item, idx, arr) =>
          arr.findIndex(
            (x) => x.namaFile === item.namaFile && x.ukuranKb === item.ukuranKb
          ) === idx
      );
      return {
        ...prev,
        [syarat.id]: gabungan,
      };
    });
  }

  function hapusFileSatuan(syaratId: string, indexFile: number) {
    setBerkasMap((prev) => {
      const daftar = prev[syaratId] || [];
      const tersisa = daftar.filter((_, idx) => idx !== indexFile);
      const salinan = { ...prev };
      if (tersisa.length === 0) {
        delete salinan[syaratId];
      } else {
        salinan[syaratId] = tersisa;
      }
      return salinan;
    });
  }

  function buatLinkWa(data: DataPendaftaran) {
    const daftarBerkasTeks =
      data.berkas.length > 0
        ? data.berkas
            .map((b) => `  • ${b.label} — ${b.namaFile} (${b.ukuranKb} KB)`)
            .join("\n")
        : "  • Belum ada berkas dipilih";

    const teks = [
      `Halo Sekretariat HKBP Immanuel Kemang, saya ingin menyampaikan *${labelJenis(data.jenis, data.modeLainnya)}*:`,
      `- Nama / Calon: ${data.namaUtama}`,
      data.namaPasanganAtauOrtu
        ? `- Pasangan / Orang Tua: ${data.namaPasanganAtauOrtu}`
        : "",
      `- Wijik / Asal: ${data.wijik}`,
      data.tanggalTarget ? `- Rencana Tanggal: ${data.tanggalTarget}` : "",
      `- No. WA: ${data.noWa}`,
      data.catatan ? `- Catatan: ${data.catatan}` : "",
      `- Berkas Terdaftar:\n${daftarBerkasTeks}`,
      `(Catatan: Mohon lampirkan file berkas yang sesuai di chat WhatsApp ini)`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${WA_SEKRETARIAT}?text=${encodeURIComponent(teks)}`;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPesanError("");
    setPesanSukses("");

    if (!namaUtama.trim() || !noWa.trim()) return;

    const berkasWajibKosong = syaratAktif.find(
      (s) => s.wajib && (!berkasMap[s.id] || berkasMap[s.id].length === 0)
    );
    if (berkasWajibKosong) {
      setPesanError(
        `Silakan unggah berkas wajib untuk ${labelJenis(jenisForm, modeLainnya)}: "${berkasWajibKosong.label}".`
      );
      return;
    }

    const semuaBerkas = Object.values(berkasMap).flat();

    const entriBaru: DataPendaftaran = {
      id: String(Date.now()),
      jenis: jenisForm,
      modeLainnya: jenisForm === "lainnya" ? modeLainnya : undefined,
      namaUtama: namaUtama.trim(),
      namaPasanganAtauOrtu: namaPasanganAtauOrtu.trim(),
      wijik,
      tanggalTarget,
      noWa: noWa.trim(),
      catatan: catatan.trim(),
      berkas: semuaBerkas,
      dibuatPada: new Date().toLocaleString("id-ID"),
    };

    const diperbarui = [entriBaru, ...riwayat];
    setRiwayat(diperbarui);
    localStorage.setItem("hkbp_pendaftaran_pelayanan_v5", JSON.stringify(diperbarui));

    setNamaUtama("");
    setNamaPasanganAtauOrtu("");
    setTanggalTarget("");
    setNoWa("");
    setCatatan("");
    setBerkasMap({});
    setPesanSukses(
      `${labelJenis(entriBaru.jenis, entriBaru.modeLainnya)} atas nama "${entriBaru.namaUtama}" berhasil dicatat (${semuaBerkas.length} file berkas). Klik tombol WhatsApp untuk meneruskannya ke Sekretariat.`
    );
  }

  return (
    <section
      id="pelayanan-pendaftaran"
      className="py-12 px-4 sm:px-6 max-w-6xl mx-auto space-y-10"
    >
      {/* Kalender Pelayanan */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Kalender Gerejawi &amp; Pelayanan
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
              Jadwal Sidi, Nikah &amp; Pelayanan
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["semua", "sidi", "nikah", "lainnya"] as const).map((kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => setFilterKategori(kat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  filterKategori === kat
                    ? "bg-amber-400 text-[#061c33] shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {kat === "semua"
                  ? "Semua Jadwal"
                  : kat === "sidi"
                    ? "Kalender Sidi"
                    : kat === "nikah"
                      ? "Kalender Nikah"
                      : "Baptis & Lainnya"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {agendaTersaring.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200/80 p-5 bg-slate-50/70 flex flex-col justify-between gap-4 hover:shadow-md transition"
            >
              <div className="space-y-2">
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-400/15 text-amber-800 border border-amber-400/30">
                  {item.tanggal} &bull;{" "}
                  {item.kategori === "sidi"
                    ? "Sidi / Katekisasi"
                    : item.kategori === "nikah"
                      ? "Pemberkatan Nikah"
                      : "Baptis & Lainnya"}
                </span>
                <h3 className="font-bold text-[#061c33] text-lg leading-snug">
                  {item.judul}
                </h3>
                <p className="text-xs text-slate-500 font-medium">{item.lokasi}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.keterangan}
                </p>
              </div>

              <button
                type="button"
                onClick={() => pilihSubLayanan(item.kategori)}
                className="text-left text-xs font-semibold text-[#061c33] hover:text-amber-600 transition"
              >
                Pilih form &amp; syarat berkas &rarr;
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Form Pendaftaran & Upload Berkas Terpisah */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Layanan Administrasi &amp; Unggah Berkas
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
            Formulir Pendaftaran Sidi, Nikah &amp; Baptis / Lainnya
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["sidi", "nikah", "lainnya"] as const).map((jenis) => (
            <button
              key={jenis}
              type="button"
              onClick={() => pilihSubLayanan(jenis)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
                jenisForm === jenis
                  ? "bg-amber-400 text-[#061c33] border-amber-400 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {jenis === "sidi"
                ? "Pendaftaran Sidi"
                : jenis === "nikah"
                  ? "Pendaftaran Nikah"
                  : "Baptis & Lainnya"}
            </button>
          ))}
        </div>

        {jenisForm === "lainnya" && (
          <div className="flex flex-wrap gap-2 pt-1">
            {(
              [
                { id: "baptis_anak", label: "Baptis Anak" },
                { id: "baptis_dewasa", label: "Baptis Dewasa" },
                { id: "pelayanan_lain", label: "Pelayanan Lainnya" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => pilihSubLayanan("lainnya", opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  modeLainnya === opt.id
                    ? "bg-[#061c33] text-amber-300 border-[#061c33]"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {pesanError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
            {pesanError}
          </div>
        )}

        {pesanSukses && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
            {pesanSukses}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                  ? "Masukkan nama calon mempelai pria"
                  : "Masukkan nama lengkap"
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {jenisForm === "nikah"
                ? "Nama Calon Mempelai Wanita *"
                : jenisForm === "sidi"
                  ? "Nama Orang Tua (Ayah / Ibu)"
                  : "Nama Orang Tua / Pasangan / Pendamping"}
            </label>
            <input
              type="text"
              required={jenisForm === "nikah"}
              value={namaPasanganAtauOrtu}
              onChange={(e) => setNamaPasanganAtauOrtu(e.target.value)}
              placeholder={
                jenisForm === "nikah"
                  ? "Masukkan nama calon mempelai wanita"
                  : "Masukkan nama orang tua / pendamping"
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Wijik / Asal Jemaat
            </label>
            <select
              value={wijik}
              onChange={(e) => setWijik(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:border-[#061c33]"
            >
              {DAFTAR_WIJIK.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Rencana Tanggal Pelayanan
            </label>
            <input
              type="date"
              value={tanggalTarget}
              onChange={(e) => setTanggalTarget(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nomor WhatsApp Aktif *
            </label>
            <input
              type="tel"
              required
              value={noWa}
              onChange={(e) => setNoWa(e.target.value)}
              placeholder="Contoh: 0812xxxxxxxx"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Catatan / Keterangan Tambahan
            </label>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: asal gereja/atestasi, umur peserta, atau keperluan khusus"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#061c33]"
            />
          </div>

          {/* Kotak Upload Terpisah per Berkas */}
          <div className="md:col-span-2 pt-3 space-y-3">
            <div>
              <h3 className="text-base font-bold text-[#061c33]">
                Unggah Berkas Terpisah &mdash; {labelJenis(jenisForm, modeLainnya)}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Setiap jenis dokumen memiliki kolom upload sendiri agar rapi. Pastikan scan jelas dan maksimal 2 MB per file.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {syaratAktif.map((syarat) => {
                const daftarFile = berkasMap[syarat.id] || [];
                return (
                  <div
                    key={syarat.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="text-xs font-bold text-[#061c33]">
                        {syarat.label}
                      </label>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                          syarat.wajib
                            ? "bg-amber-400/20 text-amber-900 border border-amber-400/40"
                            : "bg-slate-200/80 text-slate-600"
                        }`}
                      >
                        {syarat.wajib ? "Wajib" : "Opsional / Bersyarat"}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500">{syarat.petunjuk}</p>

                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileChange(syarat, e.target.files)}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#061c33] file:text-white hover:file:bg-[#0c2e54] cursor-pointer"
                    />

                    {daftarFile.length > 0 && (
                      <ul className="space-y-1 pt-1">
                        {daftarFile.map((fileItem, idx) => (
                          <li
                            key={`${fileItem.namaFile}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                          >
                            <span className="text-emerald-700 font-medium truncate">
                              {fileItem.namaFile} ({fileItem.ukuranKb} KB)
                            </span>
                            <button
                              type="button"
                              onClick={() => hapusFileSatuan(syarat.id, idx)}
                              className="text-[11px] font-semibold text-red-600 hover:text-red-800 shrink-0"
                            >
                              Hapus
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition shadow-sm"
            >
              Simpan Pendaftaran &amp; Berkas
            </button>
          </div>
        </form>

        {/* Daftar Pendaftaran Tercatat */}
        {riwayat.length > 0 && (
          <div className="pt-5 border-t border-slate-200/80 space-y-3">
            <h3 className="text-sm font-bold text-[#061c33]">
              Pendaftaran Tercatat ({riwayat.length})
            </h3>
            <div className="space-y-2.5">
              {riwayat.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl bg-slate-50/70 border border-slate-200/80"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-[#061c33]">
                      [{labelJenis(item.jenis, item.modeLainnya)}] {item.namaUtama}
                      {item.namaPasanganAtauOrtu
                        ? ` & ${item.namaPasanganAtauOrtu}`
                        : ""}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.wijik}
                      {item.tanggalTarget ? ` • Rencana: ${item.tanggalTarget}` : ""}{" "}
                      • WA: {item.noWa}
                    </p>
                    {item.berkas.length > 0 && (
                      <p className="text-xs text-slate-700">
                        Berkas:{" "}
                        {item.berkas
                          .map((b) => `${b.label} — ${b.namaFile}`)
                          .join(", ")}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      Dicatat: {item.dibuatPada}
                    </p>
                  </div>

                  <a
                    href={buatLinkWa(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-semibold hover:bg-[#0c2e54] transition shrink-0"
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