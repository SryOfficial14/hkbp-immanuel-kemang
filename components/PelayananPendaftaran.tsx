"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type JenisLayanan = "sidi" | "nikah" | "lainnya";
type ModeLainnya = "baptis_anak" | "baptis_dewasa" | "pelayanan_lain";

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
  urlFile?: string;
}

interface BerkasDraftItem extends BerkasTerunggah {
  fileAsli: File;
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
  tersimpanDb?: boolean;
}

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
    label: "Pas Foto Formal Berwarna (Ukuran 3x4)",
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
    label: "Pas Foto Berdampingan (3x4 atau 4x6)",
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
    label: "Pas Foto Anak (Ukuran 3x4)",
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
    label: "Pas Foto Berwarna Terbaru (Ukuran 3x4)",
    wajib: true,
    petunjuk: "Maks. 2 MB per file.",
  },
  {
    id: "baptis-dewasa-izin-ortu",
    label: "Scan Surat Pernyataan / Persetujuan Orang Tua",
    wajib: false,
    petunjuk: "Jika calon baptis berusia di bawah 17-21 tahun (maks. 2 MB per file).",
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

function getSyaratAktif(
  jenis: JenisLayanan,
  modeLainnya: ModeLainnya
): SyaratBerkas[] {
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

const EMAIL_SEKRETARIAT = "suryaadipratamasianturi@gmail.com";
const NOMOR_WA_ULUAN = "6281373673023";
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export default function PelayananPendaftaran() {
  const tahunBerjalan = new Date().getFullYear();
  const storageKey = "hkbp_pendaftaran_pelayanan_" + tahunBerjalan;

  const [jenisForm, setJenisForm] = useState<JenisLayanan>("sidi");
  const [modeLainnya, setModeLainnya] = useState<ModeLainnya>("baptis_anak");
  const [namaUtama, setNamaUtama] = useState("");
  const [namaPasanganAtauOrtu, setNamaPasanganAtauOrtu] = useState("");
  const [wijik, setWijik] = useState(DAFTAR_WIJIK[0]);
  const [tanggalTarget, setTanggalTarget] = useState("");
  const [noWa, setNoWa] = useState("");
  const [catatan, setCatatan] = useState("");
  const [berkasMap, setBerkasMap] = useState<Record<string, BerkasDraftItem[]>>(
    {}
  );
  const [riwayat, setRiwayat] = useState<DataPendaftaran[]>([]);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [tersalinId, setTersalinId] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    const tersimpan = localStorage.getItem(storageKey);
    if (tersimpan) {
      try {
        setRiwayat(JSON.parse(tersimpan));
      } catch {
        setRiwayat([]);
      }
    }

    supabase
      .from("pendaftaran_pelayanan")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data && Array.isArray(data) && data.length > 0) {
          const dipetakan: DataPendaftaran[] = data.map((row) => ({
            id: String(row.id),
            jenis: row.jenis ? (row.jenis as JenisLayanan) : "sidi",
            modeLainnya: row.mode_lainnya
              ? (row.mode_lainnya as ModeLainnya)
              : undefined,
            namaUtama: row.nama_utama ? String(row.nama_utama) : "",
            namaPasanganAtauOrtu: row.nama_pasangan_atau_ortu
              ? String(row.nama_pasangan_atau_ortu)
              : "",
            wijik: row.wijik ? String(row.wijik) : DAFTAR_WIJIK[0],
            tanggalTarget: row.tanggal_target
              ? String(row.tanggal_target)
              : "",
            noWa: row.no_wa ? String(row.no_wa) : "",
            catatan: row.catatan ? String(row.catatan) : "",
            berkas: Array.isArray(row.berkas) ? row.berkas : [],
            dibuatPada: row.created_at
              ? new Date(row.created_at).toLocaleString("id-ID")
              : new Date().toLocaleString("id-ID"),
            tersimpanDb: true,
          }));
          setRiwayat(dipetakan);
          localStorage.setItem(storageKey, JSON.stringify(dipetakan));
        }
      });
  }, [storageKey]);

  const syaratAktif = getSyaratAktif(jenisForm, modeLainnya);

  function labelJenis(jenis: JenisLayanan, subMode?: ModeLainnya) {
    if (jenis === "sidi") return "Pendaftaran Sidi (Katekisasi) " + tahunBerjalan;
    if (jenis === "nikah")
      return "Pendaftaran Pemberkatan Nikah " + tahunBerjalan;
    if (subMode === "baptis_anak")
      return "Pendaftaran Baptis Anak " + tahunBerjalan;
    if (subMode === "baptis_dewasa")
      return "Pendaftaran Baptis Dewasa " + tahunBerjalan;
    return "Pendaftaran Pelayanan Lainnya " + tahunBerjalan;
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
    if (!fileList) return;
    if (fileList.length === 0) return;

    const filesArr = Array.from(fileList);
    const fileKeberatan = filesArr.find((f) => f.size > MAX_FILE_BYTES);
    if (fileKeberatan) {
      setPesanError(
        'Ukuran berkas "' +
          fileKeberatan.name +
          '" melebihi batas maksimal 2 MB per file.'
      );
      return;
    }

    const daftarBaru: BerkasDraftItem[] = filesArr.map((file) => ({
      syaratId: syarat.id,
      label: syarat.label,
      namaFile: file.name,
      ukuranKb: Math.max(1, Math.round(file.size / 1024)),
      fileAsli: file,
    }));

    setBerkasMap((prev) => {
      const eksisting = prev[syarat.id] ? prev[syarat.id] : [];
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
      const daftar = prev[syaratId] ? prev[syaratId] : [];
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

  async function unggahBerkasKeStorage(
    draft: BerkasDraftItem,
    urutan: number
  ): Promise<BerkasTerunggah> {
    const namaBersih = draft.namaFile.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `${jenisForm}/${Date.now()}-${urutan}-${namaBersih}`;

    let urlFile: string | undefined = undefined;

    try {
      const { error } = await supabase.storage
        .from("berkas-pelayanan")
        .upload(filePath, draft.fileAsli, { upsert: true });

      if (!error) {
        const { data } = supabase.storage
          .from("berkas-pelayanan")
          .getPublicUrl(filePath);
        urlFile = data.publicUrl;
      }
    } catch {
      /* Tetap lanjutkan penyimpanan metadata jika storage belum tersedia */
    }

    return {
      syaratId: draft.syaratId,
      label: draft.label,
      namaFile: draft.namaFile,
      ukuranKb: draft.ukuranKb,
      urlFile,
    };
  }

  function buatTeksRingkasan(data: DataPendaftaran) {
    const daftarBerkasTeks =
      data.berkas.length > 0
        ? data.berkas
            .map(
              (b) =>
                "  - " +
                b.label +
                " : " +
                b.namaFile +
                " (" +
                b.ukuranKb +
                " KB)" +
                (b.urlFile ? " -> " + b.urlFile : "")
            )
            .join("\n")
        : "  - Belum ada berkas dipilih";

    return [
      "Halo Sekretariat HKBP Immanuel Kemang, berikut data " +
        labelJenis(data.jenis, data.modeLainnya) +
        ":",
      "- Nama / Calon: " + data.namaUtama,
      data.namaPasanganAtauOrtu
        ? "- Pasangan / Orang Tua: " + data.namaPasanganAtauOrtu
        : "",
      "- Wijik / Asal: " + data.wijik,
      data.tanggalTarget ? "- Rencana Tanggal: " + data.tanggalTarget : "",
      "- No. WA: " + data.noWa,
      data.catatan ? "- Catatan: " + data.catatan : "",
      "- Berkas Terdaftar:\n" + daftarBerkasTeks,
    ]
      .filter(Boolean)
      .join("\n");
  }

  function buatLinkWa(data: DataPendaftaran) {
    return (
      "https://wa.me/" +
      NOMOR_WA_ULUAN +
      "?text=" +
      encodeURIComponent(buatTeksRingkasan(data))
    );
  }

  function buatLinkGmail(data: DataPendaftaran) {
    const subjek =
      labelJenis(data.jenis, data.modeLainnya) +
      " - " +
      data.namaUtama +
      " (" +
      data.wijik +
      ")";
    const body = buatTeksRingkasan(data);
    return (
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(EMAIL_SEKRETARIAT) +
      "&su=" +
      encodeURIComponent(subjek) +
      "&body=" +
      encodeURIComponent(body)
    );
  }

  async function salinRingkasan(data: DataPendaftaran) {
    try {
      await navigator.clipboard.writeText(buatTeksRingkasan(data));
      setTersalinId(data.id);
      setTimeout(() => setTersalinId(""), 2500);
    } catch {
      setPesanError("Gagal menyalin ringkasan secara otomatis.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPesanError("");
    setPesanSukses("");

    if (!namaUtama.trim()) return;
    if (!noWa.trim()) return;

    const berkasWajibKosong = syaratAktif.find((s) => {
      if (!s.wajib) return false;
      const files = berkasMap[s.id];
      return !files ? true : files.length === 0;
    });

    if (berkasWajibKosong) {
      setPesanError(
        "Silakan unggah berkas wajib untuk " +
          labelJenis(jenisForm, modeLainnya) +
          ': "' +
          berkasWajibKosong.label +
          '".'
      );
      return;
    }

    setMenyimpan(true);
    const semuaDraft = Object.values(berkasMap).flat();
    const semuaBerkas: BerkasTerunggah[] = [];

    for (let i = 0; i < semuaDraft.length; i++) {
      const hasilUpload = await unggahBerkasKeStorage(semuaDraft[i], i);
      semuaBerkas.push(hasilUpload);
    }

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
      tersimpanDb: false,
    };

    try {
      const { data: inserted, error } = await supabase
        .from("pendaftaran_pelayanan")
        .insert({
          jenis: entriBaru.jenis,
          mode_lainnya: entriBaru.modeLainnya ? entriBaru.modeLainnya : null,
          nama_utama: entriBaru.namaUtama,
          nama_pasangan_atau_ortu: entriBaru.namaPasanganAtauOrtu
            ? entriBaru.namaPasanganAtauOrtu
            : null,
          wijik: entriBaru.wijik,
          tanggal_target: entriBaru.tanggalTarget
            ? entriBaru.tanggalTarget
            : null,
          no_wa: entriBaru.noWa,
          catatan: entriBaru.catatan ? entriBaru.catatan : null,
          berkas: entriBaru.berkas,
          status: "Menunggu Verifikasi",
        })
        .select()
        .single();

      if (!error && inserted) {
        entriBaru.id = String(inserted.id);
        entriBaru.tersimpanDb = true;
      }
    } catch {
      /* Tetap tersimpan lokal jika tabel database belum tersedia */
    }

    const diperbarui = [entriBaru, ...riwayat];
    setRiwayat(diperbarui);
    localStorage.setItem(storageKey, JSON.stringify(diperbarui));

    setNamaUtama("");
    setNamaPasanganAtauOrtu("");
    setTanggalTarget("");
    setNoWa("");
    setCatatan("");
    setBerkasMap({});
    setMenyimpan(false);

    const statusDb = entriBaru.tersimpanDb
      ? " dan masuk ke database Admin"
      : "";

    setPesanSukses(
      labelJenis(entriBaru.jenis, entriBaru.modeLainnya) +
        ' atas nama "' +
        entriBaru.namaUtama +
        '" berhasil dicatat (' +
        semuaBerkas.length +
        " file berkas)" +
        statusDb +
        ". Anda bisa mengirim ringkasannya ke Gmail atau WA Sekretariat."
    );
  }

  return (
    <section
      id="pelayanan-pendaftaran"
      className="py-12 px-4 sm:px-6 max-w-6xl mx-auto space-y-8"
    >
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Layanan Administrasi &amp; Unggah Berkas {tahunBerjalan}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
              Formulir Pendaftaran Sidi, Nikah &amp; Baptis / Lainnya{" "}
              {tahunBerjalan}
            </h2>
          </div>

          <Link
            href="/kalender"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-semibold hover:bg-[#0c2e54] transition shrink-0"
          >
            Lihat Kalender Gerejawi &rarr;
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["sidi", "nikah", "lainnya"] as const).map((jenis) => (
            <button
              key={jenis}
              type="button"
              onClick={() => pilihSubLayanan(jenis)}
              className={
                "px-4 py-2 rounded-lg text-sm font-semibold border transition " +
                (jenisForm === jenis
                  ? "bg-amber-400 text-[#061c33] border-amber-400 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50")
              }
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
                className={
                  "px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition " +
                  (modeLainnya === opt.id
                    ? "bg-[#061c33] text-amber-300 border-[#061c33]"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200")
                }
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
              Rencana Tanggal Pelayanan ({tahunBerjalan})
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

          <div className="md:col-span-2 pt-3 space-y-3">
            <div>
              <h3 className="text-base font-bold text-[#061c33]">
                Unggah Berkas Terpisah &mdash;{" "}
                {labelJenis(jenisForm, modeLainnya)}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Setiap jenis dokumen memiliki kolom upload sendiri agar rapi.
                Pastikan scan jelas dan maksimal 2 MB per file.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {syaratAktif.map((syarat) => {
                const daftarFile = berkasMap[syarat.id]
                  ? berkasMap[syarat.id]
                  : [];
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
                        className={
                          "text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 " +
                          (syarat.wajib
                            ? "bg-amber-400/20 text-amber-900 border border-amber-400/40"
                            : "bg-slate-200/80 text-slate-600")
                        }
                      >
                        {syarat.wajib ? "Wajib" : "Opsional / Bersyarat"}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      {syarat.petunjuk}
                    </p>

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
                            key={fileItem.namaFile + "-" + idx}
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
              disabled={menyimpan}
              className="px-6 py-3 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition shadow-sm disabled:opacity-60"
            >
              {menyimpan ? "Mengunggah & Menyimpan..." : "Simpan Pendaftaran & Berkas"}
            </button>
          </div>
        </form>

        {riwayat.length > 0 && (
          <div className="pt-5 border-t border-slate-200/80 space-y-3">
            <h3 className="text-sm font-bold text-[#061c33]">
              Pendaftaran Tercatat ({riwayat.length})
            </h3>
            <div className="space-y-2.5">
              {riwayat.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 p-4 rounded-xl bg-slate-50/70 border border-slate-200/80"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-[#061c33]">
                      [{labelJenis(item.jenis, item.modeLainnya)}]{" "}
                      {item.namaUtama}
                      {item.namaPasanganAtauOrtu
                        ? " & " + item.namaPasanganAtauOrtu
                        : ""}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.wijik}
                      {item.tanggalTarget
                        ? " • Rencana: " + item.tanggalTarget
                        : ""}{" "}
                      • WA: {item.noWa}
                    </p>
                    {item.berkas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.berkas.map((b, i) =>
                          b.urlFile ? (
                            <a
                              key={i}
                              href={b.urlFile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                            >
                              📄 {b.label}
                            </a>
                          ) : (
                            <span
                              key={i}
                              className="text-[11px] px-2.5 py-1 rounded-md bg-slate-200/70 text-slate-700"
                            >
                              {b.label} — {b.namaFile}
                            </span>
                          )
                        )}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400">
                      Dicatat: {item.dibuatPada}
                      {item.tersimpanDb ? " • Tersimpan di Database Admin" : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <a
                      href={buatLinkGmail(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-semibold hover:bg-[#0c2e54] transition"
                    >
                      Kirim ke Gmail
                    </a>
                    <a
                      href={buatLinkWa(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                    >
                      Kirim ke WA
                    </a>
                    <button
                      type="button"
                      onClick={() => salinRingkasan(item)}
                      className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition"
                    >
                      {tersalinId === item.id ? "Tersalin" : "Salin Teks"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}