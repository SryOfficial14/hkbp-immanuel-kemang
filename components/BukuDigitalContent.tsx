"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

type KategoriBuku =
  | "alkitab"
  | "buku-ende"
  | "buku-nyanyian"
  | "kidung-jemaat"
  | "ende-sekolah-minggu";

type VersiAlkitab = "toba" | "tb" | "nkjv";

interface KitabMeta {
  bookId: number;
  slugId: string;
  enName: string;
  toba: string;
  tb: string;
  nkjv: string;
  perjanjian: "PL" | "PB";
  jumlahPasal: number;
}

interface AyatItem {
  nomor: number;
  teks: string;
}

interface LaguItem {
  nomor: number;
  judul: string;
}

const DAFTAR_KITAB: KitabMeta[] = [
  // PERJANJIAN LAMA (39 Kitab)
  { bookId: 1, slugId: "Kejadian", enName: "Genesis", toba: "1 Musa", tb: "Kejadian", nkjv: "Genesis", perjanjian: "PL", jumlahPasal: 50 },
  { bookId: 2, slugId: "Keluaran", enName: "Exodus", toba: "2 Musa", tb: "Keluaran", nkjv: "Exodus", perjanjian: "PL", jumlahPasal: 40 },
  { bookId: 3, slugId: "Imamat", enName: "Leviticus", toba: "3 Musa", tb: "Imamat", nkjv: "Leviticus", perjanjian: "PL", jumlahPasal: 27 },
  { bookId: 4, slugId: "Bilangan", enName: "Numbers", toba: "4 Musa", tb: "Bilangan", nkjv: "Numbers", perjanjian: "PL", jumlahPasal: 36 },
  { bookId: 5, slugId: "Ulangan", enName: "Deuteronomy", toba: "5 Musa", tb: "Ulangan", nkjv: "Deuteronomy", perjanjian: "PL", jumlahPasal: 34 },
  { bookId: 6, slugId: "Yosua", enName: "Joshua", toba: "Josua", tb: "Yosua", nkjv: "Joshua", perjanjian: "PL", jumlahPasal: 24 },
  { bookId: 7, slugId: "Hakim-hakim", enName: "Judges", toba: "Panguhum", tb: "Hakim-hakim", nkjv: "Judges", perjanjian: "PL", jumlahPasal: 21 },
  { bookId: 8, slugId: "Rut", enName: "Ruth", toba: "Rut", tb: "Rut", nkjv: "Ruth", perjanjian: "PL", jumlahPasal: 4 },
  { bookId: 9, slugId: "1 Samuel", enName: "1 Samuel", toba: "1 Samuel", tb: "1 Samuel", nkjv: "1 Samuel", perjanjian: "PL", jumlahPasal: 31 },
  { bookId: 10, slugId: "2 Samuel", enName: "2 Samuel", toba: "2 Samuel", tb: "2 Samuel", nkjv: "2 Samuel", perjanjian: "PL", jumlahPasal: 24 },
  { bookId: 11, slugId: "1 Raja-raja", enName: "1 Kings", toba: "1 Raja-raja", tb: "1 Raja-raja", nkjv: "1 Kings", perjanjian: "PL", jumlahPasal: 22 },
  { bookId: 12, slugId: "2 Raja-raja", enName: "2 Kings", toba: "2 Raja-raja", tb: "2 Raja-raja", nkjv: "2 Kings", perjanjian: "PL", jumlahPasal: 25 },
  { bookId: 13, slugId: "1 Tawarikh", enName: "1 Chronicles", toba: "1 Kronika", tb: "1 Tawarikh", nkjv: "1 Chronicles", perjanjian: "PL", jumlahPasal: 29 },
  { bookId: 14, slugId: "2 Tawarikh", enName: "2 Chronicles", toba: "2 Kronika", tb: "2 Tawarikh", nkjv: "2 Chronicles", perjanjian: "PL", jumlahPasal: 36 },
  { bookId: 15, slugId: "Ezra", enName: "Ezra", toba: "Esra", tb: "Ezra", nkjv: "Ezra", perjanjian: "PL", jumlahPasal: 10 },
  { bookId: 16, slugId: "Nehemia", enName: "Nehemiah", toba: "Nehemia", tb: "Nehemia", nkjv: "Nehemiah", perjanjian: "PL", jumlahPasal: 13 },
  { bookId: 17, slugId: "Ester", enName: "Esther", toba: "Ester", tb: "Ester", nkjv: "Esther", perjanjian: "PL", jumlahPasal: 10 },
  { bookId: 18, slugId: "Ayub", enName: "Job", toba: "Job", tb: "Ayub", nkjv: "Job", perjanjian: "PL", jumlahPasal: 42 },
  { bookId: 19, slugId: "Mazmur", enName: "Psalms", toba: "Psalmen", tb: "Mazmur", nkjv: "Psalms", perjanjian: "PL", jumlahPasal: 150 },
  { bookId: 20, slugId: "Amsal", enName: "Proverbs", toba: "Poda", tb: "Amsal", nkjv: "Proverbs", perjanjian: "PL", jumlahPasal: 31 },
  { bookId: 21, slugId: "Pengkhotbah", enName: "Ecclesiastes", toba: "Parjamita", tb: "Pengkhotbah", nkjv: "Ecclesiastes", perjanjian: "PL", jumlahPasal: 12 },
  { bookId: 22, slugId: "Kidung Agung", enName: "Song of Solomon", toba: "Angka Ende", tb: "Kidung Agung", nkjv: "Song of Solomon", perjanjian: "PL", jumlahPasal: 8 },
  { bookId: 23, slugId: "Yesaya", enName: "Isaiah", toba: "Jesaja", tb: "Yesaya", nkjv: "Isaiah", perjanjian: "PL", jumlahPasal: 66 },
  { bookId: 24, slugId: "Yeremia", enName: "Jeremiah", toba: "Jeremia", tb: "Yeremia", nkjv: "Jeremiah", perjanjian: "PL", jumlahPasal: 52 },
  { bookId: 25, slugId: "Ratapan", enName: "Lamentations", toba: "Andung-andung", tb: "Ratapan", nkjv: "Lamentations", perjanjian: "PL", jumlahPasal: 5 },
  { bookId: 26, slugId: "Yehezkiel", enName: "Ezekiel", toba: "Hesekiel", tb: "Yehezkiel", nkjv: "Ezekiel", perjanjian: "PL", jumlahPasal: 48 },
  { bookId: 27, slugId: "Daniel", enName: "Daniel", toba: "Daniel", tb: "Daniel", nkjv: "Daniel", perjanjian: "PL", jumlahPasal: 12 },
  { bookId: 28, slugId: "Hosea", enName: "Hosea", toba: "Hosea", tb: "Hosea", nkjv: "Hosea", perjanjian: "PL", jumlahPasal: 14 },
  { bookId: 29, slugId: "Yoel", enName: "Joel", toba: "Joel", tb: "Yoel", nkjv: "Joel", perjanjian: "PL", jumlahPasal: 3 },
  { bookId: 30, slugId: "Amos", enName: "Amos", toba: "Amos", tb: "Amos", nkjv: "Amos", perjanjian: "PL", jumlahPasal: 9 },
  { bookId: 31, slugId: "Obaja", enName: "Obadiah", toba: "Obaja", tb: "Obaja", nkjv: "Obadiah", perjanjian: "PL", jumlahPasal: 1 },
  { bookId: 32, slugId: "Yunus", enName: "Jonah", toba: "Jona", tb: "Yunus", nkjv: "Jonah", perjanjian: "PL", jumlahPasal: 4 },
  { bookId: 33, slugId: "Mikha", enName: "Micah", toba: "Mika", tb: "Mikha", nkjv: "Micah", perjanjian: "PL", jumlahPasal: 7 },
  { bookId: 34, slugId: "Nahum", enName: "Nahum", toba: "Nahum", tb: "Nahum", nkjv: "Nahum", perjanjian: "PL", jumlahPasal: 3 },
  { bookId: 35, slugId: "Habakuk", enName: "Habakkuk", toba: "Habakuk", tb: "Habakuk", nkjv: "Habakkuk", perjanjian: "PL", jumlahPasal: 3 },
  { bookId: 36, slugId: "Zefanya", enName: "Zephaniah", toba: "Sepania", tb: "Zefanya", nkjv: "Zephaniah", perjanjian: "PL", jumlahPasal: 3 },
  { bookId: 37, slugId: "Hagai", enName: "Haggai", toba: "Haggai", tb: "Hagai", nkjv: "Haggai", perjanjian: "PL", jumlahPasal: 2 },
  { bookId: 38, slugId: "Zakharia", enName: "Zechariah", toba: "Sakaria", tb: "Zakharia", nkjv: "Zechariah", perjanjian: "PL", jumlahPasal: 14 },
  { bookId: 39, slugId: "Maleakhi", enName: "Malachi", toba: "Maleaki", tb: "Maleakhi", nkjv: "Malachi", perjanjian: "PL", jumlahPasal: 4 },

  // PERJANJIAN BARU (27 Kitab)
  { bookId: 40, slugId: "Matius", enName: "Matthew", toba: "Mateus", tb: "Matius", nkjv: "Matthew", perjanjian: "PB", jumlahPasal: 28 },
  { bookId: 41, slugId: "Markus", enName: "Mark", toba: "Markus", tb: "Markus", nkjv: "Mark", perjanjian: "PB", jumlahPasal: 16 },
  { bookId: 42, slugId: "Lukas", enName: "Luke", toba: "Lukas", tb: "Lukas", nkjv: "Luke", perjanjian: "PB", jumlahPasal: 24 },
  { bookId: 43, slugId: "Yohanes", enName: "John", toba: "Johannes", tb: "Yohanes", nkjv: "John", perjanjian: "PB", jumlahPasal: 21 },
  { bookId: 44, slugId: "Kisah Para Rasul", enName: "Acts", toba: "Ulaon ni Apostel", tb: "Kisah Para Rasul", nkjv: "Acts", perjanjian: "PB", jumlahPasal: 28 },
  { bookId: 45, slugId: "Roma", enName: "Romans", toba: "Rom", tb: "Roma", nkjv: "Romans", perjanjian: "PB", jumlahPasal: 16 },
  { bookId: 46, slugId: "1 Korintus", enName: "1 Corinthians", toba: "1 Korint", tb: "1 Korintus", nkjv: "1 Corinthians", perjanjian: "PB", jumlahPasal: 16 },
  { bookId: 47, slugId: "2 Korintus", enName: "2 Corinthians", toba: "2 Korint", tb: "2 Korintus", nkjv: "2 Corinthians", perjanjian: "PB", jumlahPasal: 13 },
  { bookId: 48, slugId: "Galatia", enName: "Galatians", toba: "Galatia", tb: "Galatia", nkjv: "Galatians", perjanjian: "PB", jumlahPasal: 6 },
  { bookId: 49, slugId: "Efesus", enName: "Ephesians", toba: "Epesus", tb: "Efesus", nkjv: "Ephesians", perjanjian: "PB", jumlahPasal: 6 },
  { bookId: 50, slugId: "Filipi", enName: "Philippians", toba: "Pilippi", tb: "Filipi", nkjv: "Philippians", perjanjian: "PB", jumlahPasal: 4 },
  { bookId: 51, slugId: "Kolose", enName: "Colossians", toba: "Kolosse", tb: "Kolose", nkjv: "Colossians", perjanjian: "PB", jumlahPasal: 4 },
  { bookId: 52, slugId: "1 Tesalonika", enName: "1 Thessalonians", toba: "1 Tessalonik", tb: "1 Tesalonika", nkjv: "1 Thessalonians", perjanjian: "PB", jumlahPasal: 5 },
  { bookId: 53, slugId: "2 Tesalonika", enName: "2 Thessalonians", toba: "2 Tessalonik", tb: "2 Tesalonika", nkjv: "2 Thessalonians", perjanjian: "PB", jumlahPasal: 3 },
  { bookId: 54, slugId: "1 Timotius", enName: "1 Timothy", toba: "1 Timoteus", tb: "1 Timotius", nkjv: "1 Timothy", perjanjian: "PB", jumlahPasal: 6 },
  { bookId: 55, slugId: "2 Timotius", enName: "2 Timothy", toba: "2 Timoteus", tb: "2 Timotius", nkjv: "2 Timothy", perjanjian: "PB", jumlahPasal: 4 },
  { bookId: 56, slugId: "Titus", enName: "Titus", toba: "Titus", tb: "Titus", nkjv: "Titus", perjanjian: "PB", jumlahPasal: 3 },
  { bookId: 57, slugId: "Filemon", enName: "Philemon", toba: "Pilemon", tb: "Filemon", nkjv: "Philemon", perjanjian: "PB", jumlahPasal: 1 },
  { bookId: 58, slugId: "Ibrani", enName: "Hebrews", toba: "Heber", tb: "Ibrani", nkjv: "Hebrews", perjanjian: "PB", jumlahPasal: 13 },
  { bookId: 59, slugId: "Yakobus", enName: "James", toba: "Jakobus", tb: "Yakobus", nkjv: "James", perjanjian: "PB", jumlahPasal: 5 },
  { bookId: 60, slugId: "1 Petrus", enName: "1 Peter", toba: "1 Petrus", tb: "1 Petrus", nkjv: "1 Peter", perjanjian: "PB", jumlahPasal: 5 },
  { bookId: 61, slugId: "2 Petrus", enName: "2 Peter", toba: "2 Petrus", tb: "2 Petrus", nkjv: "2 Peter", perjanjian: "PB", jumlahPasal: 3 },
  { bookId: 62, slugId: "1 Yohanes", enName: "1 John", toba: "1 Johannes", tb: "1 Yohanes", nkjv: "1 John", perjanjian: "PB", jumlahPasal: 5 },
  { bookId: 63, slugId: "2 Yohanes", enName: "2 John", toba: "2 Johannes", tb: "2 Yohanes", nkjv: "2 John", perjanjian: "PB", jumlahPasal: 1 },
  { bookId: 64, slugId: "3 Yohanes", enName: "3 John", toba: "3 Johannes", tb: "3 Yohanes", nkjv: "3 John", perjanjian: "PB", jumlahPasal: 1 },
  { bookId: 65, slugId: "Yudas", enName: "Jude", toba: "Judas", tb: "Yudas", nkjv: "Jude", perjanjian: "PB", jumlahPasal: 1 },
  { bookId: 66, slugId: "Wahyu", enName: "Revelation", toba: "Pangungkapon", tb: "Wahyu", nkjv: "Revelation", perjanjian: "PB", jumlahPasal: 22 },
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
    15: "AUT NA SARIBU HALI GANDA",
    17: "RAJA NA TUMIMBUL",
    18: "UNGKAP BAHAL NA UMMULI",
    21: "BEGE ENDE NI SURUAN",
    36: "ENDEHONONKU DO",
    57: "NUNGA JUMPANG MUSE ARI PESTA I",
    64: "NAUNG MORU DO MUSE SATAON",
    114: "ALE TONDI PORBADIA",
    125: "MARLASNIROHA HITA ON",
    169: "HO SIPANGOLU AU",
    183: "NA JUMPANG AU NA UMMULI",
    213: "DUNG SONANG ROHANGKU",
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
  subjudul: string;
  totalLagu: number;
}

const META_NYANYIAN: Record<Exclude<KategoriBuku, "alkitab">, MetaNyanyian> = {
  "buku-ende": {
    id: "buku-ende",
    judul: "Buku Ende",
    singkatan: "BE",
    subjudul: "Nyanyian rohani Batak",
    totalLagu: 864,
  },
  "buku-nyanyian": {
    id: "buku-nyanyian",
    judul: "Buku Nyanyian",
    singkatan: "BN",
    subjudul: "Kidung jemaat HKBP",
    totalLagu: 864,
  },
  "kidung-jemaat": {
    id: "kidung-jemaat",
    judul: "Kidung Jemaat",
    singkatan: "KJ",
    subjudul: "Lagu pujian & ibadah",
    totalLagu: 478,
  },
  "ende-sekolah-minggu": {
    id: "ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu",
    singkatan: "ESM",
    subjudul: "Nyanyian anak sekolah minggu",
    totalLagu: 348,
  },
};

const TAB_KATEGORI: { id: KategoriBuku; label: string; sub: string }[] = [
  { id: "alkitab", label: "Alkitab", sub: "Batak Toba, TB & NKJV" },
  { id: "buku-ende", label: "Buku Ende", sub: "BE. No. 1 – 864" },
  { id: "buku-nyanyian", label: "Buku Nyanyian", sub: "BN. No. 1 – 864" },
  { id: "kidung-jemaat", label: "Kidung Jemaat", sub: "KJ. No. 1 – 478" },
  { id: "ende-sekolah-minggu", label: "Ende Sekolah Minggu", sub: "348 Lagu" },
];

export default function BukuDigitalContent() {
  const searchParams = useSearchParams();
  const paramKategori = searchParams.get("kategori") as KategoriBuku | null;

  const [kategoriAktif, setKategoriAktif] = useState<KategoriBuku>("alkitab");

  // --- STATE ALKITAB ---
  const [versiAlkitab, setVersiAlkitab] = useState<VersiAlkitab>("toba");
  const [kitabAktif, setKitabAktif] = useState<KitabMeta>(DAFTAR_KITAB[0]);
  const [pasalAktif, setPasalAktif] = useState<number>(1);
  const [cariKitab, setCariKitab] = useState<string>("");
  const [memuatAyat, setMemuatAyat] = useState<boolean>(false);
  const [perikopAktif, setPerikopAktif] = useState<string>("");
  const [daftarAyat, setDaftarAyat] = useState<AyatItem[]>([]);
  const [errorAlkitab, setErrorAlkitab] = useState<string>("");
  const [tersalinBacaan, setTersalinBacaan] = useState<boolean>(false);
  const [pemicuMuatAlkitab, setPemicuMuatAlkitab] = useState<number>(0);

  // --- STATE BUKU NYANYIAN ---
  const [cariLagu, setCariLagu] = useState<string>("");
  const [daftarLagu, setDaftarLagu] = useState<LaguItem[]>([]);
  const [laguTerpilih, setLaguTerpilih] = useState<LaguItem | null>(null);
  const [memuatDetailLagu, setMemuatDetailLagu] = useState<boolean>(false);
  const [baitLagu, setBaitLagu] = useState<string[]>([]);
  const [errorLagu, setErrorLagu] = useState<string>("");
  const [sedangMencariJudul, setSedangMencariJudul] = useState<boolean>(false);
  const [tersalinLirik, setTersalinLirik] = useState<boolean>(false);

  useEffect(() => {
    if (
      paramKategori &&
      TAB_KATEGORI.some((tab) => tab.id === paramKategori)
    ) {
      setKategoriAktif(paramKategori);
    }
  }, [paramKategori]);

  useEffect(() => {
    if (kategoriAktif !== "alkitab") return;

    let aktif = true;
    async function muatAyat() {
      setMemuatAyat(true);
      setErrorAlkitab("");

      try {
        if (versiAlkitab === "tb" || versiAlkitab === "nkjv") {
          const trans = versiAlkitab === "tb" ? "TB" : "NKJV";
          const resDirect = await fetch(
            `https://bolls.life/get-text/${trans}/${kitabAktif.bookId}/${pasalAktif}/`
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
                setPerikopAktif("");
                setDaftarAyat(ayatDirect);
                setMemuatAyat(false);
                return;
              }
            }
          }
        }

        const params = new URLSearchParams({
          kategori: "alkitab",
          bookId: String(kitabAktif.bookId),
          kitab: kitabAktif.slugId,
          kitabToba: kitabAktif.toba,
          kitabEn: kitabAktif.enName,
          pasal: String(pasalAktif),
          versi: versiAlkitab,
        });
        const res = await fetch(`/api/buku-digital?${params.toString()}`);
        const data = await res.json();

        if (!aktif) return;

        if (data.ok && Array.isArray(data.ayat) && data.ayat.length > 0) {
          setPerikopAktif(data.perikop || "");
          setDaftarAyat(data.ayat);
        } else {
          setPerikopAktif("");
          setDaftarAyat([]);
          setErrorAlkitab(
            data.pesanError ||
              "Teks pasal ini belum tampil. Klik tombol Muat Ulang di bawah."
          );
        }
      } catch {
        if (aktif) {
          setPerikopAktif("");
          setDaftarAyat([]);
          setErrorAlkitab("Koneksi ke server terganggu. Silakan coba lagi.");
        }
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
    setCariLagu("");
    setErrorLagu("");
    pilihLagu(daftarAwal[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kategoriAktif]);

  async function pilihLagu(item: LaguItem) {
    if (kategoriAktif === "alkitab") return;
    setLaguTerpilih(item);
    setMemuatDetailLagu(true);
    setBaitLagu([]);
    setErrorLagu("");

    try {
      const res = await fetch(
        `/api/buku-digital?kategori=${encodeURIComponent(
          kategoriAktif
        )}&mode=detail&nomor=${item.nomor}`
      );
      const data = await res.json();

      if (data.ok && Array.isArray(data.bait) && data.bait.length > 0) {
        setBaitLagu(data.bait);
        if (data.judul && data.judul !== `Nomor ${item.nomor}`) {
          const judulBersih = String(data.judul);
          setLaguTerpilih({ nomor: item.nomor, judul: judulBersih });
          setDaftarLagu((prev) =>
            prev.map((row) =>
              row.nomor === item.nomor ? { ...row, judul: judulBersih } : row
            )
          );
        }
      } else {
        setBaitLagu([]);
        setErrorLagu(
          data.pesanError ||
            "Lirik lagu belum tampil. Silakan klik tombol Muat Ulang."
        );
      }
    } catch {
      setBaitLagu([]);
      setErrorLagu("Terjadi gangguan koneksi saat memuat lirik lagu.");
    } finally {
      setMemuatDetailLagu(false);
    }
  }

  async function handleCariJudulDiServer(e: React.FormEvent) {
    e.preventDefault();
    if (kategoriAktif === "alkitab") return;
    const q = cariLagu.trim();
    if (!q) return;

    const num = Number(q);
    if (
      Number.isInteger(num) &&
      num >= 1 &&
      num <= META_NYANYIAN[kategoriAktif].totalLagu
    ) {
      const target = daftarLagu.find((l) => l.nomor === num) || {
        nomor: num,
        judul: `${META_NYANYIAN[kategoriAktif].judul} No. ${num}`,
      };
      pilihLagu(target);
      return;
    }

    setSedangMencariJudul(true);
    try {
      const res = await fetch(
        `/api/buku-digital?kategori=${encodeURIComponent(
          kategoriAktif
        )}&mode=cari&q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (Array.isArray(data.hasilCari) && data.hasilCari.length > 0) {
        const petaBaru = new Map<number, string>();
        for (const row of data.hasilCari as LaguItem[]) {
          petaBaru.set(row.nomor, row.judul);
        }
        setDaftarLagu((prev) =>
          prev.map((item) => ({
            nomor: item.nomor,
            judul: petaBaru.get(item.nomor) || item.judul,
          }))
        );
        pilihLagu(data.hasilCari[0]);
      }
    } catch {
      /* Abaikan */
    } finally {
      setSedangMencariJudul(false);
    }
  }

  function namaKitabSesuaiVersi(kitab: KitabMeta): string {
    if (versiAlkitab === "toba") return kitab.toba;
    if (versiAlkitab === "tb") return kitab.tb;
    return kitab.nkjv;
  }

  const kitabTersaring = useMemo(() => {
    const q = cariKitab.trim().toLowerCase();
    if (!q) return DAFTAR_KITAB;
    return DAFTAR_KITAB.filter(
      (k) =>
        k.toba.toLowerCase().includes(q) ||
        k.tb.toLowerCase().includes(q) ||
        k.nkjv.toLowerCase().includes(q)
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

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Bar Pemilihan 5 Koleksi Buku Digital */}
      <div className="flex flex-wrap gap-2">
        {TAB_KATEGORI.map((tab) => {
          const aktif = tab.id === kategoriAktif;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setKategoriAktif(tab.id)}
              className={`px-4 py-2.5 rounded-xl border text-left transition ${
                aktif
                  ? "bg-[#061c33] text-white border-[#061c33] shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-slate-50"
              }`}
            >
              <p className="text-xs sm:text-sm font-extrabold leading-tight">
                {tab.label}
              </p>
              <p
                className={`text-[11px] mt-0.5 ${
                  aktif ? "text-amber-300" : "text-slate-400"
                }`}
              >
                {tab.sub}
              </p>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          TAMPILAN 1: PEMBACA ALKITAB LANGSUNG DI HALAMAN
         ===================================================================== */}
      {kategoriAktif === "alkitab" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
          <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white space-y-3">
              <h2 className="text-lg font-extrabold text-[#061c33]">Alkitab</h2>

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
                    className={`px-2 py-2 rounded-lg text-[11px] font-bold border transition text-center leading-tight ${
                      versiAlkitab === v.id
                        ? "bg-[#1d4ed8] text-white border-[#1d4ed8] shadow-sm"
                        : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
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
                placeholder="Cari nama kitab..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>

            <div className="overflow-y-auto max-h-[300px] lg:max-h-[540px] divide-y divide-slate-100">
              {kitabPL.length > 0 && (
                <div>
                  <p className="px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 bg-slate-100/80 sticky top-0">
                    Perjanjian Lama
                  </p>
                  {kitabPL.map((kitab) => {
                    const terpilih = kitab.slugId === kitabAktif.slugId;
                    return (
                      <button
                        key={kitab.slugId}
                        type="button"
                        onClick={() => {
                          setKitabAktif(kitab);
                          setPasalAktif(1);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition flex items-center justify-between ${
                          terpilih
                            ? "bg-blue-50 text-[#1d4ed8] font-bold border-l-4 border-[#1d4ed8]"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>{namaKitabSesuaiVersi(kitab)}</span>
                        <span className="text-[11px] text-slate-400">
                          {kitab.jumlahPasal}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {kitabPB.length > 0 && (
                <div>
                  <p className="px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 bg-slate-100/80 sticky top-0">
                    Perjanjian Baru
                  </p>
                  {kitabPB.map((kitab) => {
                    const terpilih = kitab.slugId === kitabAktif.slugId;
                    return (
                      <button
                        key={kitab.slugId}
                        type="button"
                        onClick={() => {
                          setKitabAktif(kitab);
                          setPasalAktif(1);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition flex items-center justify-between ${
                          terpilih
                            ? "bg-blue-50 text-[#1d4ed8] font-bold border-l-4 border-[#1d4ed8]"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>{namaKitabSesuaiVersi(kitab)}</span>
                        <span className="text-[11px] text-slate-400">
                          {kitab.jumlahPasal}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          <div className="lg:col-span-9 flex flex-col bg-white">
            <div className="px-4 sm:px-6 py-3 border-b border-slate-200 flex items-center gap-3 bg-white">
              <div className="font-extrabold text-sm sm:text-base text-[#061c33] shrink-0">
                {namaKitabSesuaiVersi(kitabAktif)}
              </div>

              <div className="flex-1 overflow-x-auto flex items-center gap-1.5 py-1">
                {Array.from(
                  { length: kitabAktif.jumlahPasal },
                  (_, idx) => idx + 1
                ).map((noPasal) => {
                  const aktif = noPasal === pasalAktif;
                  return (
                    <button
                      key={noPasal}
                      type="button"
                      onClick={() => setPasalAktif(noPasal)}
                      className={`min-w-[34px] h-8 px-2 rounded-lg text-xs font-bold transition shrink-0 ${
                        aktif
                          ? "bg-[#1d4ed8] text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {noPasal}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={pasalAktif <= 1}
                  onClick={() => setPasalAktif((p) => Math.max(1, p - 1))}
                  className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 font-bold text-sm"
                  aria-label="Pasal sebelumnya"
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  disabled={pasalAktif >= kitabAktif.jumlahPasal}
                  onClick={() =>
                    setPasalAktif((p) =>
                      Math.min(kitabAktif.jumlahPasal, p + 1)
                    )
                  }
                  className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 font-bold text-sm"
                  aria-label="Pasal berikutnya"
                >
                  &rsaquo;
                </button>
                <button
                  type="button"
                  onClick={salinTeksBacaan}
                  className="px-2.5 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  title="Salin ayat pasal ini"
                >
                  {tersalinBacaan ? "Tersalin" : "Salin"}
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-10 flex-1 overflow-y-auto max-h-[580px]">
              <div className="max-w-3xl mx-auto space-y-6">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#061c33]">
                    {namaKitabSesuaiVersi(kitabAktif)} {pasalAktif}
                  </h3>
                  {perikopAktif && (
                    <p className="text-sm sm:text-base italic text-slate-600 mt-3 leading-relaxed">
                      {perikopAktif}
                    </p>
                  )}
                </div>

                {memuatAyat ? (
                  <div className="py-12 flex items-center gap-3 text-sm text-slate-500">
                    <span className="w-5 h-5 border-2 border-slate-300 border-t-[#1d4ed8] rounded-full animate-spin" />
                    <span>
                      Memuat ayat {namaKitabSesuaiVersi(kitabAktif)} Pasal{" "}
                      {pasalAktif}...
                    </span>
                  </div>
                ) : daftarAyat.length > 0 ? (
                  <div className="space-y-4">
                    {daftarAyat.map((item) => (
                      <p
                        key={item.nomor}
                        className="text-base sm:text-lg text-slate-800 leading-relaxed flex items-baseline gap-3"
                      >
                        <sup className="text-xs font-bold text-slate-400 select-none w-5 shrink-0 text-right">
                          {item.nomor}
                        </sup>
                        <span>{item.teks}</span>
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 space-y-3">
                    <p className="text-sm font-semibold text-[#061c33]">
                      {errorAlkitab ||
                        `Teks ${namaKitabSesuaiVersi(kitabAktif)} Pasal ${pasalAktif} belum dimuat.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPemicuMuatAlkitab((n) => n + 1)}
                      className="px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition"
                    >
                      Muat Ulang Pasal Ini
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAMPILAN 2: PEMBACA BUKU ENDE / BN / KJ / ENDE SEKOLAH MINGGU
         ===================================================================== */}
      {kategoriAktif !== "alkitab" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/60 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white space-y-2.5">
              <h2 className="text-lg font-extrabold text-[#061c33]">
                {META_NYANYIAN[kategoriAktif].judul}
              </h2>

              <form onSubmit={handleCariJudulDiServer} className="flex gap-2">
                <input
                  type="text"
                  value={cariLagu}
                  onChange={(e) => setCariLagu(e.target.value)}
                  placeholder={`Cari nomor / judul ${META_NYANYIAN[kategoriAktif].singkatan}...`}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#1d4ed8]"
                />
                {cariLagu.trim().length > 0 && (
                  <button
                    type="submit"
                    disabled={sedangMencariJudul}
                    className="px-3 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold hover:bg-blue-700 transition shrink-0 disabled:opacity-50"
                  >
                    {sedangMencariJudul ? "..." : "Cari"}
                  </button>
                )}
              </form>

              <p className="text-xs text-slate-500">
                {laguTersaring.length} lagu tersedia
              </p>
            </div>

            <div className="overflow-y-auto max-h-[320px] lg:max-h-[510px] divide-y divide-slate-100">
              {laguTersaring.map((lagu) => {
                const terpilih = laguTerpilih?.nomor === lagu.nomor;
                return (
                  <button
                    key={lagu.nomor}
                    type="button"
                    onClick={() => pilihLagu(lagu)}
                    className={`w-full text-left px-4 py-3 transition flex items-start gap-3.5 ${
                      terpilih
                        ? "bg-blue-50 text-[#1d4ed8] font-bold"
                        : "hover:bg-slate-100/80 text-slate-800"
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

          <div className="lg:col-span-8 flex flex-col bg-white">
            {!laguTerpilih ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <h3 className="text-xl font-extrabold text-[#061c33]">
                  {META_NYANYIAN[kategoriAktif].judul}
                </h3>
                <p className="text-sm text-slate-500 mt-1.5">
                  Pilih nomor atau judul lagu dari daftar di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="p-6 sm:p-10 flex-1 overflow-y-auto max-h-[600px]">
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <span className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-[#1d4ed8] text-xs font-extrabold">
                        {META_NYANYIAN[kategoriAktif].singkatan}. No.{" "}
                        {laguTerpilih.nomor}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#061c33] mt-2">
                        {laguTerpilih.judul}
                      </h3>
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
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 space-y-3">
                      <p className="text-sm font-semibold text-[#061c33]">
                        {errorLagu ||
                          `Lirik ${META_NYANYIAN[kategoriAktif].judul} Nomor ${laguTerpilih.nomor} belum dimuat.`}
                      </p>
                      <button
                        type="button"
                        onClick={() => pilihLagu(laguTerpilih)}
                        className="px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition"
                      >
                        Muat Ulang Lagu Ini
                      </button>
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