"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import alkitabMetadata from "@/data/alkitab-metadata.json";

type KategoriBuku =
  | "alkitab"
  | "buku-ende"
  | "buku-nyanyian"
  | "kidung-jemaat"
  | "ende-sekolah-minggu";

type VersiAlkitab = "toba" | "tb" | "nkjv";

interface KitabJsonItem {
  nomor_urut: number;
  indonesia: string;
  batak: string;
  inggris: string;
  ibrani: string;
  yunani: string;
  bahasa_asli: string;
  jumlah_chapter: number;
  jumlah_ayat_per_pasal: number[];
}

interface KitabDenganPerjanjian extends KitabJsonItem {
  perjanjian: "PL" | "PB";
}

interface AyatItem {
  nomor: number;
  teks: string;
}

interface LaguItem {
  nomor: number;
  judul: string;
  url?: string;
}

const HALAMAN_PDF_TOBA_PER_KITAB: Record<number, number> = {
  1: 1, 2: 192, 3: 348, 4: 463, 5: 618, 6: 753, 7: 845, 8: 938, 9: 951, 10: 1074,
  11: 1177, 12: 1296, 13: 1411, 14: 1521, 15: 1653, 16: 1692, 17: 1747, 18: 1777,
  19: 1882, 20: 2145, 21: 2236, 22: 2267, 23: 2283, 24: 2483, 25: 2697, 26: 2718,
  27: 2911, 28: 2971, 29: 3001, 30: 3013, 31: 3036, 32: 3040, 33: 3048, 34: 3066,
  35: 3074, 36: 3083, 37: 3093, 38: 3100, 39: 3134, 40: 3145, 41: 3285, 42: 3373,
  43: 3521, 44: 3632, 45: 3774, 46: 3832, 47: 3887, 48: 3924, 49: 3943, 50: 3962,
  51: 3976, 52: 3989, 53: 4001, 54: 4008, 55: 4023, 56: 4034, 57: 4041, 58: 4044,
  59: 4085, 60: 4099, 61: 4114, 62: 4124, 63: 4139, 64: 4141, 65: 4143, 66: 4148,
};

const SEMUA_KITAB: KitabDenganPerjanjian[] = [
  ...(alkitabMetadata.perjanjian_lama as KitabJsonItem[]).map((k) => ({
    ...k,
    perjanjian: "PL" as const,
  })),
  ...(alkitabMetadata.perjanjian_baru as KitabJsonItem[]).map((k) => ({
    ...k,
    perjanjian: "PB" as const,
  })),
];

const JUDUL_POPULER: Record<
  Exclude<KategoriBuku, "alkitab">,
  Record<number, string>
> = {
  "buku-ende": {
    1: "RINGGAS MA HO TONDINGKU",
    2: "NAENG PUJIONKU HO JAHOWA",
    3: "PUJI JAHOWA ALE TONDINGKU",
    4: "SAI PUJI DEBATA",
    5: "SAI TAPIUHON MA",
    6: "PUJI JAHOWA NA SANGAP",
    9: "HUPUJI HOLONG NI ROHAMU",
    10: "HUPUJI HUPASANGAP HO",
    12: "TAPUJI MA TUHANTA",
    15: "AUT NA SARIBU HALI GANDA",
    16: "RIA MA HITA SASUDE",
    18: "UNGKAP BAHAL NA UMMULI",
    21: "O JESUSKU TU BUGANGMU",
    27: "O DEBATA MANSAI",
    31: "TOLE PUJI MA TUHANTA",
    32: "O JESUS TATAP MA TUSON",
    33: "NA SIAN GINJANG DO AU RO",
    34: "O JESUSKI HUPUJI HO",
    36: "O JESUS SIPANGOLU AU",
    39: "MAUAS JESUS",
    43: "PUJI HAMU MA ASI NI ROHA",
    44: "ALE TONDINGKU NAUNG HEHE",
    47: "SAI RO MA TU BARA",
    48: "ASI NI ROHA NI TUHAN JESUS",
    51: "DI BETHLEHEM DO TUBU",
    52: "DEBATA BAEN DONGANMI",
    55: "HATUAON DO",
    56: "PUJI JAHOWA NA SANGAP",
    57: "NUNGA JUMPANG MUSE ARI PESTA I",
    59: "TUHAN DEBATA",
    64: "SONANG NI BORNGINNA I",
    65: "HAMU SALUHUT HALAK",
    67: "SILANG NA BADIA I",
    68: "BORNGIN NA BADIA I",
    72: "BEGE MA SUDE HAMU",
    73: "NDANG TADINGKONONKU HO",
    78: "JESUS HAMI RO DISON",
    80: "TUNG BEASA AU HOLSOAN",
    83: "SAI TAPUJI MA JAHOWA",
    84: "UNGKAP BAHAL NA UMMULI",
    86: "DEBATA DO MANGGOMGOMI",
    91: "JESUS KRISTUS DO MANOBUS",
    93: "IHUTHON AU SUDE HAMU",
    94: "PESTA PASKA HATUAON",
    98: "HALELUYA PINUJI MA",
    101: "NUNGA TALU HAMATEAN",
    103: "AUT NA SARIBU HALI GANDA",
    106: "DI SURGO DO ALEALENTA",
    110: "HUPUJI HOLONG NI ROHAMU",
    113: "NAENG PUJIONKU HO JAHOWA",
    119: "MARENDE MA HAMU",
    123: "MARTUMBUR TUNGKOTUNGKO",
    124: "DI NA PONJOT ROHANGKU",
    128: "HUPUJI HUPASANGAP HO",
    129: "PATIMBUL BE MA SANGAP",
    130: "ATE DI DIA SOROPMI",
    135: "JESUS LEHON HATORANGAN",
    137: "PUJI JAHOWA ALE TONDINGKU",
    139: "SAI RO MA HAMUNA",
    148: "SAI PUJI DEBATA",
    153: "LAS SITUTU ROHANGKU",
    154: "PADIRI ROHAMUNA",
    155: "BONGOTI MA ROHANGKU",
    156: "BEHA MA PANJALONGKU",
    158: "O ULU NA SAP MUDAR",
    169: "HO SIPANGOLU AU",
    172: "HALALAS NI ROHA GODANG",
    175: "SAI MARLASNIROHA HITA",
    176: "ALE TUHAN AMANAMI",
    178: "PUJI MA NA MANALUHON",
    180: "ALE DONGAN NA SAROHA",
    181: "HATAMI ALE TUHANKU",
    185: "AHA MA ENDEHONONKU",
    186: "NASA JOLMA INGKON MATE",
    189: "PARUAK MA HARBANGAN I",
    192: "NAUNG MORU DO MUSE SATAON",
    195: "AUT NA GINORGA TU ROHANGKU",
    197: "JAHOWA JAHOWA",
    199: "SADA NAMA SANGKAP",
    202: "NUNGA JUMPANG MUSE",
    203: "HATA NI JAHOWA",
    206: "O TONDI PARBADIA I BONGOTI",
    207: "O TONDI PARBADIA I SAI MASUK",
    210: "RAJA NA TUMIMBUL",
    213: "DUNG SONANG ROHANGKU",
    214: "NA LAO DO BIRUBIRU I",
    216: "HAMU SUDE NAUNG TINORUAN",
    222: "NGOT MA HO DIJOU SOARA",
    223: "RINGGAS MA HO TONDINGKU",
    227: "JESUS NGOLU NI TONDINGKU",
    470: "JESUS HO DO NAMPUNA AU",
    565: "LAS ROHANGKU LAO MAMUJI",
    697: "MOLO HO DO HUIHUTHON",
    720: "NAENG MARSINONDANG NGOLUNGKU",
    753: "DI PARDALANAN JESUS DIJOLONGKU",
    858: "JESUS DO RAJA NI HURIA I",
  },
  "buku-nyanyian": {
    1: "BERSEMANGATLAH JIWAKU",
    2: "HENDAK KUPUJI ENGKAU TUHAN",
    3: "PUJILAH TUHAN HAI JIWAKU",
    6: "PUJILAH TUHAN YANG MULIA",
    9: "KUPUJI KASIH SETIA-MU",
    15: "ANDAIKAN SERIBU KALI GANDA",
    18: "BUKALAH PINTU YANG INDAH",
    57: "SUDAH TIBA LAGI HARI RAYA ITU",
    64: "TELAH BERLALU LAGI SETAHUN",
    169: "ENGKAU JURUSELAMATKU",
    213: "BILA DAMAI SEJAHTERA",
    565: "HATIKU GEMBIRA MEMUJI-MU",
    697: "JIKA ENGKAU YANG KUIKUTI",
    753: "DI PERJALANAN YESUS DI DEPANKU",
  },
  "kidung-jemaat": {
    1: "HALELUYA PUJILAH",
    3: "KAMI PUJI DENGAN RIANG",
    4: "HAI MARI SEMBAH",
    10: "PUJILAH TUHAN SANG RAJA",
    15: "BERHIMPUN SEMUA",
    17: "TUHAN ALLAH HADIR",
    21: "HARI MINGGU HARI YANG MULIA",
    64: "BILA KULIHAT BINTANG GEMERLAPAN",
    109: "HAI MARI BERHIMPUN",
    119: "HAI DUNIA GEMBIRALAH",
    178: "KAR'NA KASIH-NYA PADAKU",
    249: "SERIKAT PERSAUDARAAN",
    392: "'KU BERBAHAGIA",
    407: "TUHAN KAU GEMBALA KAMI",
    424: "YESUS MENGINGINKAN DAKU",
  },
  "ende-sekolah-minggu": {
    1: "MARTATAHUAK MANUK I",
    2: "AYO AYO AYO",
    3: "SENANG DI GEREJA",
    4: "ROMA HAMU",
    5: "KUDATANG KE RUMAHMU TUHAN",
    6: "MARILAH KITA SEMUA",
    7: "HATIHATI",
    8: "KERETA API SEKOLAH",
  },
};

interface MetaNyanyian {
  id: Exclude<KategoriBuku, "alkitab">;
  judul: string;
  singkatan: string;
  totalLagu: number;
  urlSumber: string;
}

const META_NYANYIAN: Record<Exclude<KategoriBuku, "alkitab">, MetaNyanyian> = {
  "buku-ende": {
    id: "buku-ende",
    judul: "Buku Ende",
    singkatan: "BE",
    totalLagu: 864,
    urlSumber: "https://hkbp.lagu-gereja.com/index.php?tag=BE",
  },
  "buku-nyanyian": {
    id: "buku-nyanyian",
    judul: "Buku Nyanyian",
    singkatan: "BN",
    totalLagu: 864,
    urlSumber: "https://hkbp.lagu-gereja.com/index.php?tag=BN",
  },
  "kidung-jemaat": {
    id: "kidung-jemaat",
    judul: "Kidung Jemaat",
    singkatan: "KJ",
    totalLagu: 478,
    urlSumber: "https://www.lagu-gereja.com/index.php?tag=KJ",
  },
  "ende-sekolah-minggu": {
    id: "ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu",
    singkatan: "ESM",
    totalLagu: 348,
    urlSumber: "https://hkbp.lagu-gereja.com/index.php?tag=Ende%20Sekolah%20Minggu",
  },
};

const TAB_KOLEKSI: { id: KategoriBuku; label: string }[] = [
  { id: "alkitab", label: "Alkitab" },
  { id: "buku-ende", label: "Buku Ende" },
  { id: "buku-nyanyian", label: "Buku Nyanyian" },
  { id: "kidung-jemaat", label: "Kidung Jemaat" },
  { id: "ende-sekolah-minggu", label: "Ende Sekolah Minggu" },
];

export default function BukuDigitalContent() {
  const searchParams = useSearchParams();
  const paramKategori = searchParams.get("kategori") as KategoriBuku | null;

  const [kategoriAktif, setKategoriAktif] = useState<KategoriBuku>("alkitab");

  // --- STATE ALKITAB ---
  const [versiAlkitab, setVersiAlkitab] = useState<VersiAlkitab>("toba");
  const [kitabAktif, setKitabAktif] = useState<KitabDenganPerjanjian>(
    SEMUA_KITAB[0]
  );
  const [pasalAktif, setPasalAktif] = useState<number>(1);
  const [cariKitab, setCariKitab] = useState<string>("");
  const [memuatAyat, setMemuatAyat] = useState<boolean>(false);
  const [daftarAyat, setDaftarAyat] = useState<AyatItem[]>([]);
  const [tersalinBacaan, setTersalinBacaan] = useState<boolean>(false);
  const [pemicuMuatAlkitab, setPemicuMuatAlkitab] = useState<number>(0);

  // --- STATE BUKU NYANYIAN ---
  const [cariLagu, setCariLagu] = useState<string>("");
  const [daftarLagu, setDaftarLagu] = useState<LaguItem[]>([]);
  const [memuatDaftarLagu, setMemuatDaftarLagu] = useState<boolean>(false);
  const [laguTerpilih, setLaguTerpilih] = useState<LaguItem | null>(null);
  const [memuatDetailLagu, setMemuatDetailLagu] = useState<boolean>(false);
  const [baitLagu, setBaitLagu] = useState<string[]>([]);
  const [urlSumberLagu, setUrlSumberLagu] = useState<string>("");
  const [modePdfBe, setModePdfBe] = useState<boolean>(false);
  const [tersalinLirik, setTersalinLirik] = useState<boolean>(false);

  useEffect(() => {
    if (
      paramKategori &&
      TAB_KOLEKSI.some((tab) => tab.id === paramKategori)
    ) {
      setKategoriAktif(paramKategori);
    }
  }, [paramKategori]);

  useEffect(() => {
    if (kategoriAktif !== "alkitab") return;

    let aktif = true;
    async function muatAyat() {
      setMemuatAyat(true);
      setDaftarAyat([]);

      try {
        if (versiAlkitab === "tb" || versiAlkitab === "nkjv") {
          const trans = versiAlkitab === "tb" ? "TB" : "NKJV";
          const resDirect = await fetch(
            `https://bolls.life/get-text/${trans}/${kitabAktif.nomor_urut}/${pasalAktif}/`
          );
          if (resDirect.ok) {
            const jsonDirect = await resDirect.json();
            if (aktif && Array.isArray(jsonDirect) && jsonDirect.length > 0) {
              const ayatDirect: AyatItem[] = jsonDirect
                .map((row: { verse?: number; text?: string }) => ({
                  nomor: Number(row.verse || 0),
                  teks: String(row.text || "")
                    .replace(/<[^>]+>/g, "")
                    .replace(/\s+/g, " ")
                    .trim(),
                }))
                .filter((a) => a.nomor > 0 && a.teks.length > 0);

              if (ayatDirect.length > 0) {
                setDaftarAyat(ayatDirect);
                setMemuatAyat(false);
                return;
              }
            }
          }
        }

        const params = new URLSearchParams({
          kategori: "alkitab",
          bookId: String(kitabAktif.nomor_urut),
          kitabEn: kitabAktif.inggris,
          pasal: String(pasalAktif),
          versi: versiAlkitab,
        });
        const res = await fetch(`/api/buku-digital?${params.toString()}`);
        const data = await res.json();

        if (!aktif) return;
        setDaftarAyat(Array.isArray(data.ayat) ? data.ayat : []);
      } catch {
        if (aktif) setDaftarAyat([]);
      } finally {
        if (aktif) setMemuatAyat(false);
      }
    }

    muatAyat();
    return () => {
      aktif = false;
    };
  }, [kategoriAktif, kitabAktif, pasalAktif, versiAlkitab, pemicuMuatAlkitab]);

  useEffect(() => {
    if (kategoriAktif === "alkitab") return;

    const meta = META_NYANYIAN[kategoriAktif];
    const populer = JUDUL_POPULER[kategoriAktif] || {};
    setModePdfBe(false);
    setCariLagu("");

    const daftarAwal: LaguItem[] = Array.from(
      { length: meta.totalLagu },
      (_, idx) => {
        const no = idx + 1;
        return {
          nomor: no,
          judul: populer[no] || `${meta.judul} No. ${no}`,
        };
      }
    );

    setDaftarLagu(daftarAwal);
    pilihLagu(daftarAwal[0]);

    let aktif = true;
    async function muatDaftarWeb() {
      setMemuatDaftarLagu(true);
      try {
        const res = await fetch(
          `/api/buku-digital?kategori=${encodeURIComponent(
            kategoriAktif
          )}&mode=daftar`
        );
        const data = await res.json();
        if (!aktif) return;

        if (data.ok && Array.isArray(data.daftar) && data.daftar.length > 0) {
          const petaWeb = new Map<number, LaguItem>();
          for (const row of data.daftar as LaguItem[]) {
            petaWeb.set(row.nomor, row);
          }

          const terupdate = daftarAwal.map((item) => {
            const dariWeb = petaWeb.get(item.nomor);
            if (dariWeb) {
              return {
                nomor: item.nomor,
                judul: dariWeb.judul,
                url: dariWeb.url,
              };
            }
            return item;
          });

          setDaftarLagu(terupdate);
          if (terupdate[0]) {
            pilihLagu(terupdate[0]);
          }
        }
      } catch {
        /* Gunakan daftar bawaan bila jaringan sibuk */
      } finally {
        if (aktif) setMemuatDaftarLagu(false);
      }
    }

    muatDaftarWeb();
    return () => {
      aktif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kategoriAktif]);

  async function pilihLagu(item: LaguItem) {
    if (kategoriAktif === "alkitab") return;
    setModePdfBe(false);
    setLaguTerpilih(item);
    setMemuatDetailLagu(true);
    setBaitLagu([]);

    const meta = META_NYANYIAN[kategoriAktif];
    setUrlSumberLagu(item.url || meta.urlSumber);

    try {
      const params = new URLSearchParams({
        kategori: kategoriAktif,
        mode: "detail",
        nomor: String(item.nomor),
      });
      if (item.url) {
        params.set("url", item.url);
      }

      const res = await fetch(`/api/buku-digital?${params.toString()}`);
      const data = await res.json();

      if (data.ok && Array.isArray(data.bait) && data.bait.length > 0) {
        setBaitLagu(data.bait);
        if (data.sumberUrl) {
          setUrlSumberLagu(data.sumberUrl);
        }
        if (data.judul && data.judul !== `Nomor ${item.nomor}`) {
          const judulBersih = String(data.judul);
          setLaguTerpilih({
            nomor: item.nomor,
            judul: judulBersih,
            url: data.sumberUrl || item.url,
          });
          setDaftarLagu((prev) =>
            prev.map((row) =>
              row.nomor === item.nomor
                ? { ...row, judul: judulBersih, url: data.sumberUrl || row.url }
                : row
            )
          );
        }
      } else {
        setBaitLagu([]);
      }
    } catch {
      setBaitLagu([]);
    } finally {
      setMemuatDetailLagu(false);
    }
  }

  function namaKitabSesuaiVersi(kitab: KitabDenganPerjanjian): string {
    if (versiAlkitab === "toba") return kitab.batak;
    if (versiAlkitab === "tb") return kitab.indonesia;
    return kitab.inggris;
  }

  const kitabTersaring = useMemo(() => {
    const q = cariKitab.trim().toLowerCase();
    if (!q) return SEMUA_KITAB;
    return SEMUA_KITAB.filter(
      (k) =>
        k.batak.toLowerCase().includes(q) ||
        k.indonesia.toLowerCase().includes(q) ||
        k.inggris.toLowerCase().includes(q) ||
        k.bahasa_asli.toLowerCase().includes(q)
    );
  }, [cariKitab]);

  const kitabPL = useMemo(
    () => kitabTersaring.filter((k) => k.perjanjian === "PL"),
    [kitabTersaring]
  );
  const kitabPB = useMemo(
    () => kitabTersaring.filter((k) => k.perjanjian === "PB"),
    [kitabTersaring]
  );

  const laguTersaring = useMemo(() => {
    const q = cariLagu.trim().toLowerCase();
    if (!q) return daftarLagu;
    return daftarLagu.filter(
      (l) =>
        String(l.nomor).includes(q) || l.judul.toLowerCase().includes(q)
    );
  }, [daftarLagu, cariLagu]);

  async function salinTeksBacaan() {
    if (daftarAyat.length === 0) return;
    const namaKitab = namaKitabSesuaiVersi(kitabAktif);
    const isi =
      `${namaKitab} ${pasalAktif}\n\n` +
      daftarAyat.map((a) => `${a.nomor}. ${a.teks}`).join("\n");

    try {
      await navigator.clipboard.writeText(isi);
      setTersalinBacaan(true);
      setTimeout(() => setTersalinBacaan(false), 2000);
    } catch {
      /* Abaikan */
    }
  }

  async function salinLirikLagu() {
    if (!laguTerpilih || kategoriAktif === "alkitab" || baitLagu.length === 0)
      return;
    const singkatan = META_NYANYIAN[kategoriAktif].singkatan;
    const isi =
      `${singkatan}. No. ${laguTerpilih.nomor} - ${laguTerpilih.judul}\n\n` +
      baitLagu.join("\n\n");

    try {
      await navigator.clipboard.writeText(isi);
      setTersalinLirik(true);
      setTimeout(() => setTersalinLirik(false), 2000);
    } catch {
      /* Abaikan */
    }
  }

  const jumlahAyatPasalIni =
    kitabAktif.jumlah_ayat_per_pasal[pasalAktif - 1] || 0;

  const halamanPdfTobaAwal =
    HALAMAN_PDF_TOBA_PER_KITAB[kitabAktif.nomor_urut] || 1;
  const halamanPdfTobaAktif = Math.max(
    1,
    halamanPdfTobaAwal + Math.max(0, (pasalAktif - 1) * 3)
  );
  const urlPdfAlkitabToba = `/buku-digital/s_BATAKTOBA.pdf#page=${halamanPdfTobaAktif}&view=FitH`;

  const halamanPdfBeAktif = laguTerpilih
    ? Math.min(948, Math.max(1, laguTerpilih.nomor))
    : 1;
  const urlPdfBukuEnde = `/buku-digital/buku-ende-hkbp.pdf#page=${halamanPdfBeAktif}&view=FitH`;

  return (
    <div className="w-full bg-white flex-1 flex flex-col">
      {/* Bar Navigasi Cepat 5 Koleksi Buku Digital */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
          {TAB_KOLEKSI.map((tab) => {
            const aktif = tab.id === kategoriAktif;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKategoriAktif(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  aktif
                    ? "bg-[#1d4ed8] text-white shadow-xs"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          TAMPILAN 1: PEMBACA ALKITAB (PERSIS TAMPILAN PORTAL HKBP)
         ===================================================================== */}
      {kategoriAktif === "alkitab" && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar Kiri */}
          <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col">
            <div className="p-4 border-b border-slate-200 space-y-3">
              <h1 className="text-xl font-extrabold text-slate-900">Alkitab</h1>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "toba", label: "Batak Toba" },
                    { id: "tb", label: "Indonesia (TB)" },
                    { id: "nkjv", label: "English (NKJV)" },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVersiAlkitab(v.id)}
                    className={`px-2 py-2 rounded-lg text-[11px] font-bold transition text-center leading-tight ${
                      versiAlkitab === v.id
                        ? "bg-[#1d4ed8] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={cariKitab}
                onChange={(e) => setCariKitab(e.target.value)}
                placeholder="Cari kitab..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>

            <div className="overflow-y-auto max-h-[260px] lg:max-h-[calc(100vh-240px)]">
              {kitabPL.length > 0 && (
                <div>
                  <p className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-white sticky top-0 border-b border-slate-100">
                    PERJANJIAN LAMA
                  </p>
                  {kitabPL.map((kitab) => {
                    const terpilih =
                      kitab.nomor_urut === kitabAktif.nomor_urut;
                    return (
                      <button
                        key={kitab.nomor_urut}
                        type="button"
                        onClick={() => {
                          setKitabAktif(kitab);
                          setPasalAktif(1);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition border-b border-slate-100/80 ${
                          terpilih
                            ? "bg-blue-50/90 text-[#1d4ed8] font-semibold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {namaKitabSesuaiVersi(kitab)}
                      </button>
                    );
                  })}
                </div>
              )}

              {kitabPB.length > 0 && (
                <div>
                  <p className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-white sticky top-0 border-b border-slate-100">
                    PERJANJIAN BARU
                  </p>
                  {kitabPB.map((kitab) => {
                    const terpilih =
                      kitab.nomor_urut === kitabAktif.nomor_urut;
                    return (
                      <button
                        key={kitab.nomor_urut}
                        type="button"
                        onClick={() => {
                          setKitabAktif(kitab);
                          setPasalAktif(1);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition border-b border-slate-100/80 ${
                          terpilih
                            ? "bg-blue-50/90 text-[#1d4ed8] font-semibold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {namaKitabSesuaiVersi(kitab)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Kolom Kanan: Bar Pasal & Teks Ayat */}
          <div className="lg:col-span-9 xl:col-span-10 flex flex-col bg-white">
            {/* Strip Nomor Pasal */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200 flex items-center gap-3 bg-white">
              <div className="font-bold text-sm text-slate-900 shrink-0 leading-tight">
                {namaKitabSesuaiVersi(kitabAktif)}
              </div>

              <div className="flex-1 overflow-x-auto flex items-center gap-1.5 py-1">
                {Array.from(
                  { length: kitabAktif.jumlah_chapter },
                  (_, idx) => idx + 1
                ).map((noPasal) => {
                  const aktif = noPasal === pasalAktif;
                  return (
                    <button
                      key={noPasal}
                      type="button"
                      onClick={() => setPasalAktif(noPasal)}
                      className={`min-w-[34px] h-8 px-2 rounded-lg text-xs font-semibold transition shrink-0 ${
                        aktif
                          ? "bg-[#1d4ed8] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {noPasal}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 text-slate-500">
                <button
                  type="button"
                  disabled={pasalAktif <= 1}
                  onClick={() => setPasalAktif((p) => Math.max(1, p - 1))}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center font-bold"
                  aria-label="Pasal sebelumnya"
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  disabled={pasalAktif >= kitabAktif.jumlah_chapter}
                  onClick={() =>
                    setPasalAktif((p) =>
                      Math.min(kitabAktif.jumlah_chapter, p + 1)
                    )
                  }
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center font-bold"
                  aria-label="Pasal berikutnya"
                >
                  &rsaquo;
                </button>
                {daftarAyat.length > 0 && (
                  <button
                    type="button"
                    onClick={salinTeksBacaan}
                    className="px-2.5 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    title="Salin ayat pasal ini"
                  >
                    {tersalinBacaan ? "Tersalin" : "Salin"}
                  </button>
                )}
              </div>
            </div>

            {/* Area Konten Bacaan */}
            {memuatAyat ? (
              <div className="p-8 sm:p-12 flex items-center gap-3 text-sm text-slate-500">
                <span className="w-5 h-5 border-2 border-slate-300 border-t-[#1d4ed8] rounded-full animate-spin" />
                <span>
                  Memuat {namaKitabSesuaiVersi(kitabAktif)} {pasalAktif}...
                </span>
              </div>
            ) : daftarAyat.length > 0 ? (
              <div className="p-6 sm:p-12 flex-1 overflow-y-auto max-h-[calc(100vh-220px)]">
                <div className="max-w-3xl mx-auto space-y-6">
                  <div>
                    <h2 className="text-3xl font-extrabold text-slate-900">
                      {namaKitabSesuaiVersi(kitabAktif)} {pasalAktif}
                    </h2>
                    <p className="text-xs sm:text-sm italic text-slate-500 mt-2">
                      {kitabAktif.bahasa_asli} &bull; {jumlahAyatPasalIni} Ayat
                    </p>
                  </div>

                  <div className="space-y-4 pt-1">
                    {daftarAyat.map((item) => (
                      <p
                        key={item.nomor}
                        className="text-base sm:text-lg text-slate-800 leading-relaxed flex items-baseline gap-4"
                      >
                        <span className="text-xs font-medium text-slate-400 select-none w-5 shrink-0 text-right">
                          {item.nomor}
                        </span>
                        <span>{item.teks}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ) : versiAlkitab === "toba" ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 sm:px-6 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    <strong>{kitabAktif.batak}</strong> ({kitabAktif.bahasa_asli})
                    &bull; Pasal {pasalAktif} ({jumlahAyatPasalIni} Ayat)
                  </span>
                  <a
                    href={urlPdfAlkitabToba}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#1d4ed8] hover:underline"
                  >
                    Buka PDF Ukuran Penuh &#8599;
                  </a>
                </div>
                <iframe
                  key={urlPdfAlkitabToba}
                  src={urlPdfAlkitabToba}
                  title={`Bibel Batak Toba - ${kitabAktif.batak} ${pasalAktif}`}
                  className="w-full flex-1 min-h-[600px] border-0"
                />
              </div>
            ) : (
              <div className="p-8 sm:p-12">
                <div className="max-w-xl rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                  <p className="text-sm font-semibold text-slate-900">
                    Teks {namaKitabSesuaiVersi(kitabAktif)} Pasal {pasalAktif}{" "}
                    belum termuat.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPemicuMuatAlkitab((n) => n + 1)}
                    className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-blue-700 transition"
                  >
                    Muat Ulang Pasal Ini
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAMPILAN 2: PEMBACA BUKU ENDE / BN / KJ / ENDE SEKOLAH MINGGU
         ===================================================================== */}
      {kategoriAktif !== "alkitab" && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
          <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col">
            <div className="p-4 border-b border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-extrabold text-slate-900">
                  {META_NYANYIAN[kategoriAktif].judul}
                </h1>
                {kategoriAktif === "buku-ende" && (
                  <button
                    type="button"
                    onClick={() => setModePdfBe((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      modePdfBe
                        ? "bg-amber-400 text-slate-900"
                        : "bg-[#1d4ed8] text-white"
                    }`}
                  >
                    {modePdfBe ? "Mode Teks" : "Buku PDF"}
                  </button>
                )}
              </div>

              <input
                type="text"
                value={cariLagu}
                onChange={(e) => setCariLagu(e.target.value)}
                placeholder={`Cari judul atau nomor ${META_NYANYIAN[kategoriAktif].singkatan}...`}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-[#1d4ed8]"
              />

              <p className="text-xs text-slate-500">
                {memuatDaftarLagu
                  ? "Memuat daftar lagu..."
                  : `${laguTersaring.length} lagu`}
              </p>
            </div>

            <div className="overflow-y-auto max-h-[300px] lg:max-h-[calc(100vh-250px)] divide-y divide-slate-100">
              {laguTersaring.map((lagu) => {
                const terpilih = laguTerpilih?.nomor === lagu.nomor;
                return (
                  <button
                    key={lagu.nomor}
                    type="button"
                    onClick={() => pilihLagu(lagu)}
                    className={`w-full text-left px-4 py-3 transition flex items-start gap-3.5 ${
                      terpilih
                        ? "bg-blue-50/90 text-[#1d4ed8] font-bold"
                        : "hover:bg-slate-50 text-slate-800"
                    }`}
                  >
                    <span className="text-xs font-bold text-[#1d4ed8] w-8 shrink-0 pt-0.5">
                      {lagu.nomor}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold uppercase tracking-wide leading-snug">
                      {lagu.judul}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="lg:col-span-8 xl:col-span-9 flex flex-col bg-white">
            {modePdfBe && kategoriAktif === "buku-ende" ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 sm:px-6 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    <strong>Buku Ende HKBP</strong> &bull; Halaman{" "}
                    {halamanPdfBeAktif}
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href={urlPdfBukuEnde}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#1d4ed8] hover:underline"
                    >
                      Buka PDF Penuh &#8599;
                    </a>
                    <button
                      type="button"
                      onClick={() => setModePdfBe(false)}
                      className="font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Tutup PDF
                    </button>
                  </div>
                </div>
                <iframe
                  key={urlPdfBukuEnde}
                  src={urlPdfBukuEnde}
                  title="Buku Ende HKBP PDF"
                  className="w-full flex-1 min-h-[600px] border-0"
                />
              </div>
            ) : !laguTerpilih ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {META_NYANYIAN[kategoriAktif].judul}
                </h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  Pilih lagu dari daftar di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="p-6 sm:p-12 flex-1 overflow-y-auto max-h-[calc(100vh-190px)]">
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <span className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-[#1d4ed8] text-xs font-extrabold">
                        {META_NYANYIAN[kategoriAktif].singkatan}. No.{" "}
                        {laguTerpilih.nomor}
                      </span>
                      <h2 className="text-2xl font-extrabold text-slate-900 mt-2">
                        {laguTerpilih.judul}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {baitLagu.length > 0 && (
                        <button
                          type="button"
                          onClick={salinLirikLagu}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {tersalinLirik ? "Tersalin" : "Salin Lirik"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={laguTerpilih.nomor <= 1}
                        onClick={() => {
                          const prev = daftarLagu.find(
                            (l) => l.nomor === laguTerpilih.nomor - 1
                          );
                          if (prev) pilihLagu(prev);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        &larr; Sebelumnya
                      </button>
                      <button
                        type="button"
                        disabled={
                          laguTerpilih.nomor >=
                          META_NYANYIAN[kategoriAktif].totalLagu
                        }
                        onClick={() => {
                          const next = daftarLagu.find(
                            (l) => l.nomor === laguTerpilih.nomor + 1
                          );
                          if (next) pilihLagu(next);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        Berikutnya &rarr;
                      </button>
                    </div>
                  </div>

                  {memuatDetailLagu ? (
                    <div className="py-10 flex items-center gap-3 text-sm text-slate-500">
                      <span className="w-5 h-5 border-2 border-slate-300 border-t-[#1d4ed8] rounded-full animate-spin" />
                      <span>
                        Memuat lirik {META_NYANYIAN[kategoriAktif].singkatan}.
                        No. {laguTerpilih.nomor}...
                      </span>
                    </div>
                  ) : baitLagu.length > 0 ? (
                    <div className="space-y-4">
                      {baitLagu.map((bait, idx) => (
                        <p
                          key={idx}
                          className="text-base text-slate-800 leading-relaxed whitespace-pre-line"
                        >
                          {bait}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                      <p className="text-sm font-semibold text-slate-900">
                        {META_NYANYIAN[kategoriAktif].judul} Nomor{" "}
                        {laguTerpilih.nomor}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => pilihLagu(laguTerpilih)}
                          className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-blue-700 transition"
                        >
                          Muat Ulang
                        </button>
                        {kategoriAktif === "buku-ende" && (
                          <button
                            type="button"
                            onClick={() => setModePdfBe(true)}
                            className="px-4 py-2 rounded-lg bg-amber-400 text-slate-900 text-xs font-bold hover:bg-amber-300 transition"
                          >
                            Buka di Buku Ende PDF
                          </button>
                        )}
                        <a
                          href={urlSumberLagu}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition"
                        >
                          Lihat di Lagu-Gereja.com &#8599;
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}