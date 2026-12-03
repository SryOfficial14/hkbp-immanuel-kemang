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
  halamanPdfToba: number;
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

const DAFTAR_KITAB: KitabMeta[] = [
  // PERJANJIAN LAMA (39 Kitab)
  { bookId: 1, slugId: "Kejadian", enName: "Genesis", toba: "1 Musa", tb: "Kejadian", nkjv: "Genesis", perjanjian: "PL", jumlahPasal: 50, halamanPdfToba: 1 },
  { bookId: 2, slugId: "Keluaran", enName: "Exodus", toba: "2 Musa", tb: "Keluaran", nkjv: "Exodus", perjanjian: "PL", jumlahPasal: 40, halamanPdfToba: 192 },
  { bookId: 3, slugId: "Imamat", enName: "Leviticus", toba: "3 Musa", tb: "Imamat", nkjv: "Leviticus", perjanjian: "PL", jumlahPasal: 27, halamanPdfToba: 348 },
  { bookId: 4, slugId: "Bilangan", enName: "Numbers", toba: "4 Musa", tb: "Bilangan", nkjv: "Numbers", perjanjian: "PL", jumlahPasal: 36, halamanPdfToba: 463 },
  { bookId: 5, slugId: "Ulangan", enName: "Deuteronomy", toba: "5 Musa", tb: "Ulangan", nkjv: "Deuteronomy", perjanjian: "PL", jumlahPasal: 34, halamanPdfToba: 618 },
  { bookId: 6, slugId: "Yosua", enName: "Joshua", toba: "Josua", tb: "Yosua", nkjv: "Joshua", perjanjian: "PL", jumlahPasal: 24, halamanPdfToba: 753 },
  { bookId: 7, slugId: "Hakim-hakim", enName: "Judges", toba: "Panguhum", tb: "Hakim-hakim", nkjv: "Judges", perjanjian: "PL", jumlahPasal: 21, halamanPdfToba: 845 },
  { bookId: 8, slugId: "Rut", enName: "Ruth", toba: "Rut", tb: "Rut", nkjv: "Ruth", perjanjian: "PL", jumlahPasal: 4, halamanPdfToba: 938 },
  { bookId: 9, slugId: "1 Samuel", enName: "1 Samuel", toba: "1 Samuel", tb: "1 Samuel", nkjv: "1 Samuel", perjanjian: "PL", jumlahPasal: 31, halamanPdfToba: 951 },
  { bookId: 10, slugId: "2 Samuel", enName: "2 Samuel", toba: "2 Samuel", tb: "2 Samuel", nkjv: "2 Samuel", perjanjian: "PL", jumlahPasal: 24, halamanPdfToba: 1074 },
  { bookId: 11, slugId: "1 Raja-raja", enName: "1 Kings", toba: "1 Raja-raja", tb: "1 Raja-raja", nkjv: "1 Kings", perjanjian: "PL", jumlahPasal: 22, halamanPdfToba: 1177 },
  { bookId: 12, slugId: "2 Raja-raja", enName: "2 Kings", toba: "2 Raja-raja", tb: "2 Raja-raja", nkjv: "2 Kings", perjanjian: "PL", jumlahPasal: 25, halamanPdfToba: 1296 },
  { bookId: 13, slugId: "1 Tawarikh", enName: "1 Chronicles", toba: "1 Kronika", tb: "1 Tawarikh", nkjv: "1 Chronicles", perjanjian: "PL", jumlahPasal: 29, halamanPdfToba: 1411 },
  { bookId: 14, slugId: "2 Tawarikh", enName: "2 Chronicles", toba: "2 Kronika", tb: "2 Tawarikh", nkjv: "2 Chronicles", perjanjian: "PL", jumlahPasal: 36, halamanPdfToba: 1521 },
  { bookId: 15, slugId: "Ezra", enName: "Ezra", toba: "Esra", tb: "Ezra", nkjv: "Ezra", perjanjian: "PL", jumlahPasal: 10, halamanPdfToba: 1653 },
  { bookId: 16, slugId: "Nehemia", enName: "Nehemiah", toba: "Nehemia", tb: "Nehemia", nkjv: "Nehemiah", perjanjian: "PL", jumlahPasal: 13, halamanPdfToba: 1692 },
  { bookId: 17, slugId: "Ester", enName: "Esther", toba: "Ester", tb: "Ester", nkjv: "Esther", perjanjian: "PL", jumlahPasal: 10, halamanPdfToba: 1747 },
  { bookId: 18, slugId: "Ayub", enName: "Job", toba: "Job", tb: "Ayub", nkjv: "Job", perjanjian: "PL", jumlahPasal: 42, halamanPdfToba: 1777 },
  { bookId: 19, slugId: "Mazmur", enName: "Psalms", toba: "Psalmen", tb: "Mazmur", nkjv: "Psalms", perjanjian: "PL", jumlahPasal: 150, halamanPdfToba: 1882 },
  { bookId: 20, slugId: "Amsal", enName: "Proverbs", toba: "Poda", tb: "Amsal", nkjv: "Proverbs", perjanjian: "PL", jumlahPasal: 31, halamanPdfToba: 2145 },
  { bookId: 21, slugId: "Pengkhotbah", enName: "Ecclesiastes", toba: "Parjamita", tb: "Pengkhotbah", nkjv: "Ecclesiastes", perjanjian: "PL", jumlahPasal: 12, halamanPdfToba: 2236 },
  { bookId: 22, slugId: "Kidung Agung", enName: "Song of Solomon", toba: "Angka Ende", tb: "Kidung Agung", nkjv: "Song of Solomon", perjanjian: "PL", jumlahPasal: 8, halamanPdfToba: 2267 },
  { bookId: 23, slugId: "Yesaya", enName: "Isaiah", toba: "Jesaja", tb: "Yesaya", nkjv: "Isaiah", perjanjian: "PL", jumlahPasal: 66, halamanPdfToba: 2283 },
  { bookId: 24, slugId: "Yeremia", enName: "Jeremiah", toba: "Jeremia", tb: "Yeremia", nkjv: "Jeremiah", perjanjian: "PL", jumlahPasal: 52, halamanPdfToba: 2483 },
  { bookId: 25, slugId: "Ratapan", enName: "Lamentations", toba: "Andung-andung", tb: "Ratapan", nkjv: "Lamentations", perjanjian: "PL", jumlahPasal: 5, halamanPdfToba: 2697 },
  { bookId: 26, slugId: "Yehezkiel", enName: "Ezekiel", toba: "Hesekiel", tb: "Yehezkiel", nkjv: "Ezekiel", perjanjian: "PL", jumlahPasal: 48, halamanPdfToba: 2718 },
  { bookId: 27, slugId: "Daniel", enName: "Daniel", toba: "Daniel", tb: "Daniel", nkjv: "Daniel", perjanjian: "PL", jumlahPasal: 12, halamanPdfToba: 2911 },
  { bookId: 28, slugId: "Hosea", enName: "Hosea", toba: "Hosea", tb: "Hosea", nkjv: "Hosea", perjanjian: "PL", jumlahPasal: 14, halamanPdfToba: 2971 },
  { bookId: 29, slugId: "Yoel", enName: "Joel", toba: "Joel", tb: "Yoel", nkjv: "Joel", perjanjian: "PL", jumlahPasal: 3, halamanPdfToba: 3001 },
  { bookId: 30, slugId: "Amos", enName: "Amos", toba: "Amos", tb: "Amos", nkjv: "Amos", perjanjian: "PL", jumlahPasal: 9, halamanPdfToba: 3013 },
  { bookId: 31, slugId: "Obaja", enName: "Obadiah", toba: "Obaja", tb: "Obaja", nkjv: "Obadiah", perjanjian: "PL", jumlahPasal: 1, halamanPdfToba: 3036 },
  { bookId: 32, slugId: "Yunus", enName: "Jonah", toba: "Jona", tb: "Yunus", nkjv: "Jonah", perjanjian: "PL", jumlahPasal: 4, halamanPdfToba: 3040 },
  { bookId: 33, slugId: "Mikha", enName: "Micah", toba: "Mika", tb: "Mikha", nkjv: "Micah", perjanjian: "PL", jumlahPasal: 7, halamanPdfToba: 3048 },
  { bookId: 34, slugId: "Nahum", enName: "Nahum", toba: "Nahum", tb: "Nahum", nkjv: "Nahum", perjanjian: "PL", jumlahPasal: 3, halamanPdfToba: 3066 },
  { bookId: 35, slugId: "Habakuk", enName: "Habakkuk", toba: "Habakuk", tb: "Habakuk", nkjv: "Habakkuk", perjanjian: "PL", jumlahPasal: 3, halamanPdfToba: 3074 },
  { bookId: 36, slugId: "Zefanya", enName: "Zephaniah", toba: "Sepania", tb: "Zefanya", nkjv: "Zephaniah", perjanjian: "PL", jumlahPasal: 3, halamanPdfToba: 3083 },
  { bookId: 37, slugId: "Hagai", enName: "Haggai", toba: "Haggai", tb: "Hagai", nkjv: "Haggai", perjanjian: "PL", jumlahPasal: 2, halamanPdfToba: 3093 },
  { bookId: 38, slugId: "Zakharia", enName: "Zechariah", toba: "Sakaria", tb: "Zakharia", nkjv: "Zechariah", perjanjian: "PL", jumlahPasal: 14, halamanPdfToba: 3100 },
  { bookId: 39, slugId: "Maleakhi", enName: "Malachi", toba: "Maleaki", tb: "Maleakhi", nkjv: "Malachi", perjanjian: "PL", jumlahPasal: 4, halamanPdfToba: 3134 },

  // PERJANJIAN BARU (27 Kitab)
  { bookId: 40, slugId: "Matius", enName: "Matthew", toba: "Mateus", tb: "Matius", nkjv: "Matthew", perjanjian: "PB", jumlahPasal: 28, halamanPdfToba: 3145 },
  { bookId: 41, slugId: "Markus", enName: "Mark", toba: "Markus", tb: "Markus", nkjv: "Mark", perjanjian: "PB", jumlahPasal: 16, halamanPdfToba: 3285 },
  { bookId: 42, slugId: "Lukas", enName: "Luke", toba: "Lukas", tb: "Lukas", nkjv: "Luke", perjanjian: "PB", jumlahPasal: 24, halamanPdfToba: 3373 },
  { bookId: 43, slugId: "Yohanes", enName: "John", toba: "Johannes", tb: "Yohanes", nkjv: "John", perjanjian: "PB", jumlahPasal: 21, halamanPdfToba: 3521 },
  { bookId: 44, slugId: "Kisah Para Rasul", enName: "Acts", toba: "Ulaon ni Apostel", tb: "Kisah Para Rasul", nkjv: "Acts", perjanjian: "PB", jumlahPasal: 28, halamanPdfToba: 3632 },
  { bookId: 45, slugId: "Roma", enName: "Romans", toba: "Rom", tb: "Roma", nkjv: "Romans", perjanjian: "PB", jumlahPasal: 16, halamanPdfToba: 3774 },
  { bookId: 46, slugId: "1 Korintus", enName: "1 Corinthians", toba: "1 Korint", tb: "1 Korintus", nkjv: "1 Corinthians", perjanjian: "PB", jumlahPasal: 16, halamanPdfToba: 3832 },
  { bookId: 47, slugId: "2 Korintus", enName: "2 Corinthians", toba: "2 Korint", tb: "2 Korintus", nkjv: "2 Corinthians", perjanjian: "PB", jumlahPasal: 13, halamanPdfToba: 3887 },
  { bookId: 48, slugId: "Galatia", enName: "Galatians", toba: "Galatia", tb: "Galatia", nkjv: "Galatians", perjanjian: "PB", jumlahPasal: 6, halamanPdfToba: 3924 },
  { bookId: 49, slugId: "Efesus", enName: "Ephesians", toba: "Epesus", tb: "Efesus", nkjv: "Ephesians", perjanjian: "PB", jumlahPasal: 6, halamanPdfToba: 3943 },
  { bookId: 50, slugId: "Filipi", enName: "Philippians", toba: "Pilippi", tb: "Filipi", nkjv: "Philippians", perjanjian: "PB", jumlahPasal: 4, halamanPdfToba: 3962 },
  { bookId: 51, slugId: "Kolose", enName: "Colossians", toba: "Kolosse", tb: "Kolose", nkjv: "Colossians", perjanjian: "PB", jumlahPasal: 4, halamanPdfToba: 3976 },
  { bookId: 52, slugId: "1 Tesalonika", enName: "1 Thessalonians", toba: "1 Tessalonik", tb: "1 Tesalonika", nkjv: "1 Thessalonians", perjanjian: "PB", jumlahPasal: 5, halamanPdfToba: 3989 },
  { bookId: 53, slugId: "2 Tesalonika", enName: "2 Thessalonians", toba: "2 Tessalonik", tb: "2 Tesalonika", nkjv: "2 Thessalonians", perjanjian: "PB", jumlahPasal: 3, halamanPdfToba: 4001 },
  { bookId: 54, slugId: "1 Timotius", enName: "1 Timothy", toba: "1 Timoteus", tb: "1 Timotius", nkjv: "1 Timothy", perjanjian: "PB", jumlahPasal: 6, halamanPdfToba: 4008 },
  { bookId: 55, slugId: "2 Timotius", enName: "2 Timothy", toba: "2 Timoteus", tb: "2 Timotius", nkjv: "2 Timothy", perjanjian: "PB", jumlahPasal: 4, halamanPdfToba: 4023 },
  { bookId: 56, slugId: "Titus", enName: "Titus", toba: "Titus", tb: "Titus", nkjv: "Titus", perjanjian: "PB", jumlahPasal: 3, halamanPdfToba: 4034 },
  { bookId: 57, slugId: "Filemon", enName: "Philemon", toba: "Pilemon", tb: "Filemon", nkjv: "Philemon", perjanjian: "PB", jumlahPasal: 1, halamanPdfToba: 4041 },
  { bookId: 58, slugId: "Ibrani", enName: "Hebrews", toba: "Heber", tb: "Ibrani", nkjv: "Hebrews", perjanjian: "PB", jumlahPasal: 13, halamanPdfToba: 4044 },
  { bookId: 59, slugId: "Yakobus", enName: "James", toba: "Jakobus", tb: "Yakobus", nkjv: "James", perjanjian: "PB", jumlahPasal: 5, halamanPdfToba: 4085 },
  { bookId: 60, slugId: "1 Petrus", enName: "1 Peter", toba: "1 Petrus", tb: "1 Petrus", nkjv: "1 Peter", perjanjian: "PB", jumlahPasal: 5, halamanPdfToba: 4099 },
  { bookId: 61, slugId: "2 Petrus", enName: "2 Peter", toba: "2 Petrus", tb: "2 Petrus", nkjv: "2 Peter", perjanjian: "PB", jumlahPasal: 3, halamanPdfToba: 4114 },
  { bookId: 62, slugId: "1 Yohanes", enName: "1 John", toba: "1 Johannes", tb: "1 Yohanes", nkjv: "1 John", perjanjian: "PB", jumlahPasal: 5, halamanPdfToba: 4124 },
  { bookId: 63, slugId: "2 Yohanes", enName: "2 John", toba: "2 Johannes", tb: "2 Yohanes", nkjv: "2 John", perjanjian: "PB", jumlahPasal: 1, halamanPdfToba: 4139 },
  { bookId: 64, slugId: "3 Yohanes", enName: "3 John", toba: "3 Johannes", tb: "3 Yohanes", nkjv: "3 John", perjanjian: "PB", jumlahPasal: 1, halamanPdfToba: 4141 },
  { bookId: 65, slugId: "Yudas", enName: "Jude", toba: "Judas", tb: "Yudas", nkjv: "Jude", perjanjian: "PB", jumlahPasal: 1, halamanPdfToba: 4143 },
  { bookId: 66, slugId: "Wahyu", enName: "Revelation", toba: "Pangungkapon", tb: "Wahyu", nkjv: "Revelation", perjanjian: "PB", jumlahPasal: 22, halamanPdfToba: 4148 },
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
    236: "MAROLOPOLOP HAMU ALE",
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
  urlSumber: string;
}

const META_NYANYIAN: Record<Exclude<KategoriBuku, "alkitab">, MetaNyanyian> = {
  "buku-ende": {
    id: "buku-ende",
    judul: "Buku Ende",
    singkatan: "BE",
    subjudul: "Nyanyian rohani Batak",
    totalLagu: 864,
    urlSumber: "https://hkbp.lagu-gereja.com/index.php?tag=BE",
  },
  "buku-nyanyian": {
    id: "buku-nyanyian",
    judul: "Buku Nyanyian",
    singkatan: "BN",
    subjudul: "Kidung jemaat HKBP",
    totalLagu: 864,
    urlSumber: "https://hkbp.lagu-gereja.com/index.php?tag=BN",
  },
  "kidung-jemaat": {
    id: "kidung-jemaat",
    judul: "Kidung Jemaat",
    singkatan: "KJ",
    subjudul: "Lagu pujian & ibadah",
    totalLagu: 478,
    urlSumber: "https://www.lagu-gereja.com/index.php?tag=KJ",
  },
  "ende-sekolah-minggu": {
    id: "ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu",
    singkatan: "ESM",
    subjudul: "Nyanyian anak sekolah minggu",
    totalLagu: 348,
    urlSumber: "https://hkbp.lagu-gereja.com/index.php?tag=Ende%20Sekolah%20Minggu",
  },
};

const TAB_KATEGORI: { id: KategoriBuku; label: string; sub: string }[] = [
  { id: "alkitab", label: "Alkitab", sub: "Batak Toba, TB & NKJV" },
  { id: "buku-ende", label: "Buku Ende", sub: "BE. No. 1 – 864 & PDF" },
  { id: "buku-nyanyian", label: "Buku Nyanyian", sub: "BN. No. 1 – 864" },
  { id: "kidung-jemaat", label: "Kidung Jemaat", sub: "KJ. No. 1 – 478" },
  { id: "ende-sekolah-minggu", label: "Ende Sekolah Minggu", sub: "348 Lagu HKBP" },
];

export default function BukuDigitalContent() {
  const searchParams = useSearchParams();
  const paramKategori = searchParams.get("kategori") as KategoriBuku | null;

  const [kategoriAktif, setKategoriAktif] = useState<KategoriBuku>("alkitab");

  // --- STATE ALKITAB ---
  const [versiAlkitab, setVersiAlkitab] = useState<VersiAlkitab>("tb");
  const [kitabAktif, setKitabAktif] = useState<KitabMeta>(DAFTAR_KITAB[0]);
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
      TAB_KATEGORI.some((tab) => tab.id === paramKategori)
    ) {
      setKategoriAktif(paramKategori);
    }
  }, [paramKategori]);

  // Muat ayat Alkitab untuk Indonesia (TB) dan English (NKJV) langsung dari API terbuka
  useEffect(() => {
    if (kategoriAktif !== "alkitab") return;
    if (versiAlkitab === "toba") {
      setMemuatAyat(false);
      setDaftarAyat([]);
      return;
    }

    let aktif = true;
    async function muatAyat() {
      setMemuatAyat(true);

      try {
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
              setDaftarAyat(ayatDirect);
              setMemuatAyat(false);
              return;
            }
          }
        }

        // Cadangan lewat server route
        const params = new URLSearchParams({
          kategori: "alkitab",
          bookId: String(kitabAktif.bookId),
          kitabEn: kitabAktif.enName,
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

  // Muat daftar lagu (termasuk daftar asli Ende Sekolah Minggu dari hkbp.lagu-gereja.com)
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

  const halamanPdfTobaAktif = Math.max(
    1,
    kitabAktif.halamanPdfToba + Math.max(0, (pasalAktif - 1) * 3)
  );
  const urlPdfAlkitabToba = `/buku-digital/s_BATAKTOBA.pdf#page=${halamanPdfTobaAktif}&view=FitH`;

  const halamanPdfBeAktif = laguTerpilih
    ? Math.min(948, Math.max(1, laguTerpilih.nomor))
    : 1;
  const urlPdfBukuEnde = `/buku-digital/buku-ende-hkbp.pdf#page=${halamanPdfBeAktif}&view=FitH`;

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
          TAMPILAN 1: PEMBACA ALKITAB (TB, NKJV & PDF BATAK TOBA)
         ===================================================================== */}
      {kategoriAktif === "alkitab" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[660px]">
          <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white space-y-3">
              <h2 className="text-lg font-extrabold text-[#061c33]">Alkitab</h2>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "tb", label: "Indonesia (TB)" },
                    { id: "toba", label: "Batak Toba" },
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

            <div className="overflow-y-auto max-h-[300px] lg:max-h-[560px] divide-y divide-slate-100">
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
                {versiAlkitab !== "toba" && (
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

            {/* Area Isi Bacaan */}
            {versiAlkitab === "toba" ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 sm:px-6 py-2.5 bg-amber-50 border-b border-amber-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-amber-950">
                    Bibel Bahasa Batak Toba &bull; {kitabAktif.toba} Pasal{" "}
                    {pasalAktif} (Halaman PDF ±{halamanPdfTobaAktif})
                  </span>
                  <a
                    href={urlPdfAlkitabToba}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded-lg bg-[#061c33] text-amber-300 font-bold hover:bg-slate-800 transition"
                  >
                    Buka PDF Ukuran Penuh &#8599;
                  </a>
                </div>
                <iframe
                  key={urlPdfAlkitabToba}
                  src={urlPdfAlkitabToba}
                  title={`Bibel Batak Toba - ${kitabAktif.toba} ${pasalAktif}`}
                  className="w-full flex-1 min-h-[580px] border-0"
                />
              </div>
            ) : (
              <div className="p-6 sm:p-10 flex-1 overflow-y-auto max-h-[600px]">
                <div className="max-w-3xl mx-auto space-y-6">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#061c33]">
                      {namaKitabSesuaiVersi(kitabAktif)} {pasalAktif}
                    </h3>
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
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                      <p className="text-sm font-semibold text-[#061c33]">
                        Koneksi ke server Alkitab sedang sibuk. Silakan klik
                        tombol Muat Ulang.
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
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAMPILAN 2: PEMBACA BUKU ENDE / BN / KJ / ENDE SEKOLAH MINGGU
         ===================================================================== */}
      {kategoriAktif !== "alkitab" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/60 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#061c33]">
                  {META_NYANYIAN[kategoriAktif].judul}
                </h2>
                {kategoriAktif === "buku-ende" && (
                  <button
                    type="button"
                    onClick={() => setModePdfBe((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                      modePdfBe
                        ? "bg-amber-400 text-[#061c33] border-amber-400"
                        : "bg-[#061c33] text-amber-300 border-[#061c33]"
                    }`}
                  >
                    {modePdfBe ? "Mode Lirik Teks" : "Buku PDF (Not)"}
                  </button>
                )}
              </div>

              <input
                type="text"
                value={cariLagu}
                onChange={(e) => setCariLagu(e.target.value)}
                placeholder={`Cari nomor / judul ${META_NYANYIAN[kategoriAktif].singkatan}...`}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#1d4ed8]"
              />

              <p className="text-xs text-slate-500">
                {memuatDaftarLagu
                  ? "Menyinkronkan judul dari lagu-gereja.com..."
                  : `${laguTersaring.length} lagu tersedia`}
              </p>
            </div>

            <div className="overflow-y-auto max-h-[320px] lg:max-h-[530px] divide-y divide-slate-100">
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

          {/* Kolom Kanan: Isi Lirik atau PDF Buku Ende */}
          <div className="lg:col-span-8 flex flex-col bg-white">
            {modePdfBe && kategoriAktif === "buku-ende" ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 sm:px-6 py-2.5 bg-amber-50 border-b border-amber-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-amber-950">
                    Buku Ende HKBP (Not Angka &amp; Not Balok) &bull; Halaman{" "}
                    {halamanPdfBeAktif}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={urlPdfBukuEnde}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 rounded-lg bg-[#061c33] text-amber-300 font-bold hover:bg-slate-800 transition"
                    >
                      Buka PDF Penuh &#8599;
                    </a>
                    <button
                      type="button"
                      onClick={() => setModePdfBe(false)}
                      className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold"
                    >
                      Tutup PDF
                    </button>
                  </div>
                </div>
                <iframe
                  key={urlPdfBukuEnde}
                  src={urlPdfBukuEnde}
                  title="Buku Ende HKBP PDF"
                  className="w-full flex-1 min-h-[580px] border-0"
                />
              </div>
            ) : !laguTerpilih ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <h3 className="text-xl font-extrabold text-[#061c33]">
                  {META_NYANYIAN[kategoriAktif].judul}
                </h3>
                <p className="text-sm text-slate-500 mt-1.5">
                  Pilih nomor atau judul lagu dari daftar di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="p-6 sm:p-10 flex-1 overflow-y-auto max-h-[620px]">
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
                        No. {laguTerpilih.nomor} dari lagu-gereja.com...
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
                      <p className="text-sm font-semibold text-[#061c33]">
                        {META_NYANYIAN[kategoriAktif].judul} Nomor{" "}
                        {laguTerpilih.nomor}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Anda dapat memuat ulang lagu ini, membukanya melalui
                        arsip lagu-gereja.com, atau membaca langsung dari buku
                        PDF Buku Ende:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => pilihLagu(laguTerpilih)}
                          className="px-4 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition"
                        >
                          Muat Ulang
                        </button>
                        {kategoriAktif === "buku-ende" && (
                          <button
                            type="button"
                            onClick={() => setModePdfBe(true)}
                            className="px-4 py-2 rounded-lg bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition"
                          >
                            Buka di Buku Ende PDF
                          </button>
                        )}
                        <a
                          href={urlSumberLagu}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-blue-700 transition"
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