import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

type KategoriBuku =
  | "alkitab"
  | "buku-ende"
  | "buku-nyanyian"
  | "kidung-jemaat"
  | "ende-sekolah-minggu";

interface AyatItem {
  nomor: number;
  teks: string;
}

interface CacheAlkitab {
  perikop: string;
  ayat: AyatItem[];
}

interface LaguRingkas {
  nomor: number;
  judul: string;
  url?: string;
}

interface CacheLagu {
  judul: string;
  bait: string[];
}

const CACHE_ALKITAB = new Map<string, CacheAlkitab>();
const CACHE_DAFTAR_LAGU = new Map<string, LaguRingkas[]>();
const CACHE_DETAIL_LAGU = new Map<string, CacheLagu>();

// Kode singkatan 66 kitab untuk Bibel Bahasa Batak Toba
const KODE_KITAB_TOBA: Record<number, string> = {
  1: "Kej", 2: "Kel", 3: "Ima", 4: "Bil", 5: "Ula",
  6: "Yos", 7: "Hak", 8: "Rut", 9: "1Sa", 10: "2Sa",
  11: "1Ra", 12: "2Ra", 13: "1Ta", 14: "2Ta", 15: "Ezr",
  16: "Neh", 17: "Est", 18: "Ayb", 19: "Mzm", 20: "Ams",
  21: "Pkh", 22: "Kid", 23: "Yes", 24: "Yer", 25: "Rat",
  26: "Yeh", 27: "Dan", 28: "Hos", 29: "Yoe", 30: "Amo",
  31: "Oba", 32: "Yun", 33: "Mik", 34: "Nah", 35: "Hab",
  36: "Zef", 37: "Hag", 38: "Zak", 39: "Mal", 40: "Mat",
  41: "Mrk", 42: "Luk", 43: "Yoh", 44: "Kis", 45: "Rom",
  46: "1Ko", 47: "2Ko", 48: "Gal", 49: "Efe", 50: "Flp",
  51: "Kol", 52: "1Te", 53: "2Te", 54: "1Ti", 55: "2Ti",
  56: "Tit", 57: "Flm", 58: "Ibr", 59: "Yak", 60: "1Pt",
  61: "2Pt", 62: "1Yo", 63: "2Yo", 64: "3Yo", 65: "Yud",
  66: "Why",
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&ldquo;/gi, "\u201C")
    .replace(/&rdquo;/gi, "\u201D")
    .replace(/&lsquo;/gi, "\u2018")
    .replace(/&rsquo;/gi, "\u2019")
    .replace(/&ndash;/gi, "\u2013")
    .replace(/&mdash;/gi, "\u2014")
    .replace(/&#(\d+);/g, (_, num: string) =>
      String.fromCharCode(Number(num))
    );
}

function bersihkanHtmlKeTeks(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h1|h2|h3|h4|tr|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function fetchAman(
  url: string,
  timeoutMs = 8500
): Promise<{ ok: boolean; text: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/json,*/*",
      },
      cache: "no-store",
    });

    if (!res.ok) return { ok: false, text: "" };
    const text = await res.text();
    return { ok: true, text };
  } catch {
    return { ok: false, text: "" };
  } finally {
    clearTimeout(timeout);
  }
}

async function ambilAlkitabBatakToba(
  bookNumber: number,
  pasal: number
): Promise<CacheAlkitab | null> {
  const kode = KODE_KITAB_TOBA[bookNumber];
  if (!kode) return null;

  const url =
    "https://alkitab.mobi/toba/" +
    encodeURIComponent(kode) +
    "/" +
    pasal;
  const res = await fetchAman(url, 8500);
  if (!res.ok || !res.text) return null;

  const teks = bersihkanHtmlKeTeks(res.text);
  const barisList = teks
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  let perikop = "";
  const ayatHasil: AyatItem[] = [];
  let nomorDiharapkan = 1;

  for (const baris of barisList) {
    if (
      !perikop &&
      ayatHasil.length === 0 &&
      /^I\.\s+.+\d/.test(baris) &&
      baris.length > 12
    ) {
      perikop = baris;
      continue;
    }

    const cocok = baris.match(/^(\d{1,3})\s*(.+)$/);
    if (cocok) {
      const num = Number(cocok[1]);
      const isiAyat = cocok[2].trim();

      if (
        (num === nomorDiharapkan || (num === 1 && ayatHasil.length === 0)) &&
        isiAyat.length >= 4 &&
        !isiAyat.startsWith("<<")
      ) {
        ayatHasil.push({
          nomor: num,
          teks: isiAyat,
        });
        nomorDiharapkan = num + 1;
      }
    }
  }

  if (ayatHasil.length === 0) return null;

  return {
    perikop,
    ayat: ayatHasil,
  };
}

async function ambilDariBollsBible(
  translation: "TB" | "NKJV",
  bookNumber: number,
  pasal: number
): Promise<AyatItem[]> {
  const url =
    "https://bolls.life/get-text/" +
    translation +
    "/" +
    bookNumber +
    "/" +
    pasal +
    "/";

  const res = await fetchAman(url, 7000);
  if (!res.ok || !res.text) return [];

  try {
    const parsed = JSON.parse(res.text) as { verse?: number; text?: string }[];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((item) => ({
        nomor: Number(item.verse || 0),
        teks: decodeHtmlEntities(String(item.text || ""))
          .replace(/<[^>]+>/g, "")
          .replace(/\s+/g, " ")
          .trim(),
      }))
      .filter((a) => a.nomor > 0 && a.teks.length > 0);
  } catch {
    return [];
  }
}

async function ambilDariBibleApiEn(
  kitabEn: string,
  pasal: number
): Promise<AyatItem[]> {
  const url =
    "https://bible-api.com/" +
    encodeURIComponent(kitabEn + " " + pasal) +
    "?translation=kjv";

  const res = await fetchAman(url, 6500);
  if (!res.ok || !res.text) return [];

  try {
    const parsed = JSON.parse(res.text) as {
      verses?: { verse?: number; text?: string }[];
    };
    if (!Array.isArray(parsed.verses)) return [];

    return parsed.verses
      .map((v) => ({
        nomor: Number(v.verse || 0),
        teks: String(v.text || "").replace(/\s+/g, " ").trim(),
      }))
      .filter((a) => a.nomor > 0 && a.teks.length > 0);
  } catch {
    return [];
  }
}

function normalisasiUrlLagu(href: string, baseDomain: string): string {
  const cleanHref = href.trim();
  if (!cleanHref || cleanHref === "#" || cleanHref.startsWith("javascript:")) {
    return "";
  }
  if (cleanHref.startsWith("http://") || cleanHref.startsWith("https://")) {
    return cleanHref;
  }
  if (cleanHref.startsWith("//")) {
    return "https:" + cleanHref;
  }
  if (cleanHref.startsWith("/")) {
    return baseDomain + cleanHref;
  }
  return baseDomain + "/" + cleanHref;
}

function buatRegexJudulLagu(kategori: Exclude<KategoriBuku, "alkitab">): RegExp {
  if (kategori === "buku-ende") {
    return /^(?:BE|Buku\s*Ende)(?:\s*HKBP)?(?:\s*No\.?)?\s*[-.:]?\s*0*(\d{1,3})\b\s*[-.:]?\s*(.+)$/i;
  }
  if (kategori === "buku-nyanyian") {
    return /^(?:BN|Buku\s*Nyanyian)(?:\s*HKBP)?(?:\s*No\.?)?\s*[-.:]?\s*0*(\d{1,3})\b\s*[-.:]?\s*(.+)$/i;
  }
  if (kategori === "kidung-jemaat") {
    return /^(?:KJ|Kidung\s*Jemaat)(?:\s*No\.?)?\s*[-.:]?\s*0*(\d{1,3})\b\s*[-.:]?\s*(.+)$/i;
  }
  return /^(?:ESM|Ende\s*Sekolah\s*Minggu)(?:\s*HKBP)?(?:\s*No\.?)?\s*[-.:]?\s*0*(\d{1,3})\b\s*[-.:]?\s*(.+)$/i;
}

function ekstrakDaftarLaguDariHtml(
  html: string,
  kategori: Exclude<KategoriBuku, "alkitab">,
  baseDomain: string
): LaguRingkas[] {
  const hasilMap = new Map<number, LaguRingkas>();
  const regexAnchor = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const polaJudul = buatRegexJudulLagu(kategori);

  let match: RegExpExecArray | null;
  while ((match = regexAnchor.exec(html)) !== null) {
    const rawHref = match[1];
    const teksLink = bersihkanHtmlKeTeks(match[2]).replace(/\s+/g, " ").trim();
    if (!teksLink) continue;

    const cocok = teksLink.match(polaJudul);
    if (cocok) {
      const nomor = Number(cocok[1]);
      const judulBersih = cocok[2]
        .replace(/\s*(?:NOT ANGKA\s*)?LIRIK\s*$/i, "")
        .replace(/\s+BL\s*\d+.*$/i, "")
        .replace(/^[-.:]+\s*/, "")
        .trim();

      const fullUrl = normalisasiUrlLagu(rawHref, baseDomain);
      if (nomor >= 1 && nomor <= 950 && judulBersih.length >= 2) {
        if (!hasilMap.has(nomor) || fullUrl) {
          hasilMap.set(nomor, {
            nomor,
            judul: judulBersih.toUpperCase(),
            url: fullUrl || undefined,
          });
        }
      }
    }
  }

  return Array.from(hasilMap.values()).sort((a, b) => a.nomor - b.nomor);
}

function ekstrakBaitLirikBersih(html: string): {
  judul: string;
  bait: string[];
} {
  let judul = "";
  const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (titleMatch) {
    judul = bersihkanHtmlKeTeks(titleMatch[1])
      .replace(/\s*(?:NOT ANGKA\s*)?LIRIK\s*$/i, "")
      .trim();
  }

  const teksMentah = bersihkanHtmlKeTeks(html);
  const barisList = teksMentah
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  // Penanda akhir area lirik pada struktur halaman baca10.php lagu-gereja.com
  const penandaBerhenti = [
    /^next\s*:/i,
    /^prev\s*:/i,
    /^all\s+/i,
    /^berita\s+hkbp/i,
    /^renungan\s+hkbp/i,
    /^jamita\s+hkbp/i,
    /^tata\s+ibadah\s+hkbp/i,
    /^nama\s+bayi\s+katolik/i,
    /^nyanyian\s+ibadah\s+gereja/i,
    /^links\s*:/i,
    /^popular\s+pages/i,
    /^katekhimus\s+kecil/i,
    /^\(\d+\)$/,
  ];

  // Penanda header navigasi di bagian atas sebelum lirik dimulai
  const penandaHeader = [
    /^hkbp\.lagu-gereja\.com/i,
    /^www\.lagu-gereja\.com/i,
    /^lagu-gereja\.com/i,
    /^search$/i,
    /^be\s*\|\s*bn/i,
    /^warning:/i,
    /^include\(/i,
    /^ende\s+sekolah\s+minggu$/i,
    /^buku\s+ende$/i,
    /^buku\s+nyanyian$/i,
    /^kidung\s+jemaat$/i,
  ];

  const regexTanggalArtikel =
    /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu),\s+\d{1,2}\s+[A-Za-z]+\s+\d{4}/i;

  const barisLirikBersih: string[] = [];
  let sudahMasukKonten = false;

  for (const baris of barisList) {
    // Berhenti seketika begitu menyentuh blok NEXT / PREV / Sidebar Berita
    if (
      sudahMasukKonten &&
      (penandaBerhenti.some((rx) => rx.test(baris)) ||
        regexTanggalArtikel.test(baris))
    ) {
      break;
    }

    if (penandaHeader.some((rx) => rx.test(baris))) {
      continue;
    }

    if (regexTanggalArtikel.test(baris)) {
      continue;
    }

    // Lewati baris judul lagu di atas lirik
    if (
      /^(ESM|BE|BN|KJ)\s*[-.:]?\s*\d{1,3}\s*[-.:]/i.test(baris) &&
      baris.toLowerCase().includes("lirik")
    ) {
      if (!judul) {
        judul = baris.replace(/\s*(?:NOT ANGKA\s*)?LIRIK\s*$/i, "").trim();
      }
      sudahMasukKonten = true;
      continue;
    }

    // Lewati baris not angka murni (mis. "1 3 5 5 | 6 5 3" atau "0 5 1 2 3")
    if (/^[0-9\s.|/\\()'*,_-]+$/.test(baris) && !/^\d{1,2}\.$/.test(baris)) {
      continue;
    }

    if (baris.length < 2) continue;

    sudahMasukKonten = true;
    barisLirikBersih.push(baris);
  }

  // Kelompokkan menjadi bait-bait yang rapi
  const baitHasil: string[] = [];
  let baitAktif: string[] = [];

  for (const baris of barisLirikBersih) {
    if (
      /^(\d{1,2}\.|Reff|Refrein|Koor|Chorus)/i.test(baris) &&
      baitAktif.length > 0
    ) {
      baitHasil.push(baitAktif.join("\n"));
      baitAktif = [baris];
    } else {
      baitAktif.push(baris);
      if (baitAktif.length >= 6) {
        baitHasil.push(baitAktif.join("\n"));
        baitAktif = [];
      }
    }
  }

  if (baitAktif.length > 0) {
    baitHasil.push(baitAktif.join("\n"));
  }

  return {
    judul,
    bait: baitHasil.slice(0, 20),
  };
}

async function muatDaftarDariSumber(
  kategori: Exclude<KategoriBuku, "alkitab">
): Promise<LaguRingkas[]> {
  const cached = CACHE_DAFTAR_LAGU.get(kategori);
  if (cached && cached.length > 0) return cached;

  const sumberUrls: Record<
    Exclude<KategoriBuku, "alkitab">,
    { urls: string[]; domain: string }
  > = {
    "buku-ende": {
      urls: [
        "https://hkbp.lagu-gereja.com/index.php?tag=Buku%20Ende",
        "https://hkbp.lagu-gereja.com/index.php?q=BE",
      ],
      domain: "https://hkbp.lagu-gereja.com",
    },
    "buku-nyanyian": {
      urls: [
        "https://hkbp.lagu-gereja.com/index.php?tag=BN%20(Buku%20Nyanyian%20HKBP)",
        "https://hkbp.lagu-gereja.com/index.php?q=BN",
      ],
      domain: "https://hkbp.lagu-gereja.com",
    },
    "kidung-jemaat": {
      urls: [
        "https://www.lagu-gereja.com/index.php?tag=KJ",
        "https://www.lagu-gereja.com/index.php?q=KJ",
      ],
      domain: "https://www.lagu-gereja.com",
    },
    "ende-sekolah-minggu": {
      urls: [
        "https://hkbp.lagu-gereja.com/index.php?tag=Ende%20Sekolah%20Minggu",
      ],
      domain: "https://hkbp.lagu-gereja.com",
    },
  };

  const sumber = sumberUrls[kategori];
  const gabungan = new Map<number, LaguRingkas>();

  for (const url of sumber.urls) {
    const res = await fetchAman(url, 8000);
    if (res.ok && res.text) {
      const daftar = ekstrakDaftarLaguDariHtml(
        res.text,
        kategori,
        sumber.domain
      );
      for (const item of daftar) {
        if (!gabungan.has(item.nomor) || item.url) {
          gabungan.set(item.nomor, item);
        }
      }
      if (gabungan.size > 0) break;
    }
  }

  const hasil = Array.from(gabungan.values()).sort((a, b) => a.nomor - b.nomor);
  if (hasil.length > 0) {
    CACHE_DAFTAR_LAGU.set(kategori, hasil);
  }
  return hasil;
}

async function cariDanAmbilLirikDariWeb(
  kategori: Exclude<KategoriBuku, "alkitab">,
  nomor: number,
  urlLangsung?: string
): Promise<CacheLagu | null> {
  const cacheKey = kategori + ":" + nomor;
  const cached = CACHE_DETAIL_LAGU.get(cacheKey);
  if (cached && cached.bait.length > 0) return cached;

  // 1. Jika URL artikel sudah tersedia dari daftar
  if (urlLangsung) {
    const resArtikel = await fetchAman(urlLangsung, 8000);
    if (resArtikel.ok && resArtikel.text) {
      const parsed = ekstrakBaitLirikBersih(resArtikel.text);
      if (parsed.bait.length > 0) {
        const hasil: CacheLagu = {
          judul: parsed.judul || "Nomor " + nomor,
          bait: parsed.bait,
        };
        CACHE_DETAIL_LAGU.set(cacheKey, hasil);
        return hasil;
      }
    }
  }

  // 2. Cek apakah daftar kategori punya URL untuk nomor tersebut
  const daftarKategori = await muatDaftarDariSumber(kategori);
  const dariDaftar = daftarKategori.find((item) => item.nomor === nomor);
  if (dariDaftar && dariDaftar.url) {
    const resDariDaftar = await fetchAman(dariDaftar.url, 8000);
    if (resDariDaftar.ok && resDariDaftar.text) {
      const parsed = ekstrakBaitLirikBersih(resDariDaftar.text);
      if (parsed.bait.length > 0) {
        const hasil: CacheLagu = {
          judul: dariDaftar.judul || parsed.judul || "Nomor " + nomor,
          bait: parsed.bait,
        };
        CACHE_DETAIL_LAGU.set(cacheKey, hasil);
        return hasil;
      }
    }
  }

  // 3. Cari menggunakan parameter ?q= dan ?s= di situs sumber
  const prefixMap: Record<Exclude<KategoriBuku, "alkitab">, string> = {
    "buku-ende": "BE",
    "buku-nyanyian": "BN",
    "kidung-jemaat": "KJ",
    "ende-sekolah-minggu": "ESM",
  };

  const domainMap: Record<Exclude<KategoriBuku, "alkitab">, string> = {
    "buku-ende": "https://hkbp.lagu-gereja.com",
    "buku-nyanyian": "https://hkbp.lagu-gereja.com",
    "kidung-jemaat": "https://www.lagu-gereja.com",
    "ende-sekolah-minggu": "https://hkbp.lagu-gereja.com",
  };

  const prefix = prefixMap[kategori];
  const domain = domainMap[kategori];
  const kandidatPencarian = [
    domain + "/index.php?q=" + encodeURIComponent(prefix + " " + nomor),
    domain + "/index.php?s=" + encodeURIComponent(prefix + " " + nomor),
  ];

  for (const searchUrl of kandidatPencarian) {
    const resSearch = await fetchAman(searchUrl, 7500);
    if (!resSearch.ok || !resSearch.text) continue;

    const hasilDaftar = ekstrakDaftarLaguDariHtml(
      resSearch.text,
      kategori,
      domain
    );
    const cocok = hasilDaftar.find((item) => item.nomor === nomor);
    if (cocok && cocok.url) {
      const resDetail = await fetchAman(cocok.url, 8000);
      if (resDetail.ok && resDetail.text) {
        const parsed = ekstrakBaitLirikBersih(resDetail.text);
        if (parsed.bait.length > 0) {
          const hasil: CacheLagu = {
            judul: cocok.judul || parsed.judul || prefix + " " + nomor,
            bait: parsed.bait,
          };
          CACHE_DETAIL_LAGU.set(cacheKey, hasil);
          return hasil;
        }
      }
    }
  }

  return null;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kategori = (searchParams.get("kategori") || "alkitab") as KategoriBuku;

  // 1. MODE ALKITAB (Batak Toba, Indonesia TB, English NKJV - 100% Teks Langsung)
  if (kategori === "alkitab") {
    const kitabEn = searchParams.get("kitabEn") || "Genesis";
    const bookId = Math.max(1, Number(searchParams.get("bookId") || "1"));
    const pasal = Math.max(1, Number(searchParams.get("pasal") || "1"));
    const versi = searchParams.get("versi") || "toba";

    const cacheKey = versi + ":" + bookId + ":" + pasal;
    const dariCache = CACHE_ALKITAB.get(cacheKey);
    if (dariCache && dariCache.ayat.length > 0) {
      return NextResponse.json({
        ok: true,
        perikop: dariCache.perikop,
        ayat: dariCache.ayat,
      });
    }

    if (versi === "toba") {
      const hasilToba = await ambilAlkitabBatakToba(bookId, pasal);
      if (hasilToba && hasilToba.ayat.length > 0) {
        CACHE_ALKITAB.set(cacheKey, hasilToba);
        return NextResponse.json({
          ok: true,
          perikop: hasilToba.perikop,
          ayat: hasilToba.ayat,
        });
      }
    }

    if (versi === "tb") {
      const ayatBollsTb = await ambilDariBollsBible("TB", bookId, pasal);
      if (ayatBollsTb.length > 0) {
        const hasil = { perikop: "", ayat: ayatBollsTb };
        CACHE_ALKITAB.set(cacheKey, hasil);
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatBollsTb });
      }
    }

    if (versi === "nkjv") {
      const ayatBollsNkjv = await ambilDariBollsBible("NKJV", bookId, pasal);
      if (ayatBollsNkjv.length > 0) {
        const hasil = { perikop: "", ayat: ayatBollsNkjv };
        CACHE_ALKITAB.set(cacheKey, hasil);
        return NextResponse.json({
          ok: true,
          perikop: "",
          ayat: ayatBollsNkjv,
        });
      }

      const ayatKjv = await ambilDariBibleApiEn(kitabEn, pasal);
      if (ayatKjv.length > 0) {
        const hasil = { perikop: "", ayat: ayatKjv };
        CACHE_ALKITAB.set(cacheKey, hasil);
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatKjv });
      }
    }

    return NextResponse.json({ ok: false, perikop: "", ayat: [] });
  }

  // 2. MODE BUKU NYANYIAN (100% Teks Langsung Tanpa PDF & Tanpa Gemini)
  const mode = searchParams.get("mode") || "detail";
  const nomor = Math.max(1, Number(searchParams.get("nomor") || "1"));
  const urlArtikel = searchParams.get("url") || undefined;

  if (mode === "daftar") {
    const daftar = await muatDaftarDariSumber(kategori);
    return NextResponse.json({ ok: daftar.length > 0, daftar });
  }

  const detail = await cariDanAmbilLirikDariWeb(kategori, nomor, urlArtikel);
  if (detail && detail.bait.length > 0) {
    return NextResponse.json({
      ok: true,
      judul: detail.judul,
      bait: detail.bait,
    });
  }

  return NextResponse.json({
    ok: false,
    judul: "Nomor " + nomor,
    bait: [],
  });
}