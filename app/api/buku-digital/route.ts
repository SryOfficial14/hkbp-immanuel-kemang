import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

type KategoriBuku =
  | "alkitab"
  | "buku-ende"
  | "buku-nyanyian"
  | "kidung-jemaat"
  | "ende-sekolah-minggu";

type KategoriNyanyian = Exclude<KategoriBuku, "alkitab">;

interface AyatItem {
  nomor: number;
  teks: string;
}

interface CacheAlkitab {
  perikop: string;
  ayat: AyatItem[];
}

interface LirikBlok {
  type: string;
  lines: string[];
}

interface LaguRingkas {
  nomorLagu: string;
  judul: string;
  tonalitas?: string | null;
  nomorBukuLagu?: string | null;
  notasiUrl?: string | null;
  updatedAt?: string | null;
}

interface LaguDetail {
  nomorLagu: string;
  judul: string;
  lirik: LirikBlok[];
  tonalitas?: string | null;
  nomorBukuLagu?: string | null;
  tahun?: string | number | null;
  pengarang?: string | null;
  sumber?: string | null;
  keterangan?: string | null;
  audioOleh?: string | null;
  lirikOleh?: string | null;
  notasiUrl?: string | null;
  midiUrl?: string | null;
  abcNotation?: string | null;
  updatedAt?: string | null;
}

const CACHE_ALKITAB = new Map<string, CacheAlkitab>();
const CACHE_BASE_URL_HKBP = new Map<KategoriNyanyian, string>();
const CACHE_DAFTAR_LAGU = new Map<KategoriNyanyian, LaguRingkas[]>();
const CACHE_DETAIL_LAGU = new Map<string, LaguDetail>();

const HKBP_API_ORIGIN = "https://api.hkbp.or.id/api/v1";

// Daftar kandidat endpoint resmi pada api.hkbp.or.id/api/v1
const KANDIDAT_PATH_NYANYIAN: Record<KategoriNyanyian, string[]> = {
  "buku-ende": [
    "/buku-ende",
    "/be",
    "/nyanyian/be",
    "/lagu/be",
    "/buku-digital/buku-ende",
  ],
  "buku-nyanyian": [
    "/buku-nyanyian",
    "/bn",
    "/nyanyian/bn",
    "/lagu/bn",
    "/buku-digital/buku-nyanyian",
  ],
  "kidung-jemaat": [
    "/kidung-jemaat",
    "/kj",
    "/nyanyian/kj",
    "/lagu/kj",
    "/buku-digital/kidung-jemaat",
  ],
  "ende-sekolah-minggu": [
    "/buku-ende-skm",
    "/ende-sekolah-minggu",
    "/skm",
    "/esm",
    "/nyanyian/esm",
    "/lagu/esm",
    "/buku-digital/buku-ende-skm",
  ],
};

// Kode singkatan 66 kitab untuk cadangan Bibel Bahasa Batak Toba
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

const HEADER_HKBP: Record<string, string> = {
  Accept: "application/json, text/plain, */*",
  Origin: "https://hkbp.or.id",
  Referer: "https://hkbp.or.id/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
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

async function fetchJsonAman(
  url: string,
  timeoutMs = 6000,
  pakaiHeaderHkbp = true
): Promise<{ ok: boolean; data: unknown }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: pakaiHeaderHkbp
        ? HEADER_HKBP
        : {
            Accept: "application/json",
            "User-Agent": HEADER_HKBP["User-Agent"],
          },
      cache: "no-store",
    });

    if (!res.ok) return { ok: false, data: null };
    const data = await res.json();
    return { ok: true, data };
  } catch {
    return { ok: false, data: null };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchTeksAman(
  url: string,
  timeoutMs = 8000
): Promise<{ ok: boolean; text: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml,*/*",
        "User-Agent": HEADER_HKBP["User-Agent"],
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

function normalisasiArrayDaftarLagu(raw: unknown): LaguRingkas[] {
  let kandidat: unknown[] = [];

  if (Array.isArray(raw)) {
    kandidat = raw;
  } else if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) kandidat = obj.data;
    else if (Array.isArray(obj.items)) kandidat = obj.items;
    else if (Array.isArray(obj.lagu)) kandidat = obj.lagu;
  }

  const hasil: LaguRingkas[] = [];
  for (const item of kandidat) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const nomorRaw = row.nomorLagu ?? row.nomor ?? row.no ?? row.number;
    const judulRaw = row.judul ?? row.title ?? row.nama;

    if (nomorRaw !== undefined && judulRaw !== undefined) {
      hasil.push({
        nomorLagu: String(nomorRaw).trim(),
        judul: String(judulRaw).trim(),
        tonalitas: row.tonalitas ? String(row.tonalitas) : null,
        nomorBukuLagu: row.nomorBukuLagu ? String(row.nomorBukuLagu) : null,
        notasiUrl: row.notasiUrl ? String(row.notasiUrl) : null,
        updatedAt: row.updatedAt ? String(row.updatedAt) : null,
      });
    }
  }

  return hasil;
}

function normalisasiDetailLagu(raw: unknown): LaguDetail | null {
  if (!raw || typeof raw !== "object") return null;

  let obj = raw as Record<string, unknown>;
  if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) {
    obj = obj.data as Record<string, unknown>;
  }

  const nomorRaw = obj.nomorLagu ?? obj.nomor ?? obj.no;
  const judulRaw = obj.judul ?? obj.title;
  const lirikRaw = obj.lirik ?? obj.lyrics ?? obj.bait;

  const lirikList: LirikBlok[] = [];

  if (Array.isArray(lirikRaw)) {
    for (const blok of lirikRaw) {
      if (typeof blok === "string" && blok.trim()) {
        lirikList.push({
          type: "verse",
          lines: blok
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
        });
      } else if (blok && typeof blok === "object") {
        const b = blok as Record<string, unknown>;
        const linesRaw = Array.isArray(b.lines)
          ? b.lines.map((l) => String(l).trim()).filter(Boolean)
          : typeof b.text === "string"
          ? b.text
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean)
          : [];

        if (linesRaw.length > 0) {
          lirikList.push({
            type: String(b.type || "verse").toLowerCase(),
            lines: linesRaw,
          });
        }
      }
    }
  } else if (typeof lirikRaw === "string" && lirikRaw.trim()) {
    for (const bagian of lirikRaw.split(/\n{2,}/)) {
      const lines = bagian
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length > 0) {
        lirikList.push({ type: "verse", lines });
      }
    }
  }

  if (lirikList.length === 0) return null;

  return {
    nomorLagu: String(nomorRaw ?? "1").trim(),
    judul: String(judulRaw ?? "Lagu").trim(),
    lirik: lirikList,
    tonalitas: obj.tonalitas ? String(obj.tonalitas) : null,
    nomorBukuLagu: obj.nomorBukuLagu ? String(obj.nomorBukuLagu) : null,
    tahun:
      obj.tahun !== undefined && obj.tahun !== null ? String(obj.tahun) : null,
    pengarang: obj.pengarang ? String(obj.pengarang) : null,
    sumber: obj.sumber ? String(obj.sumber) : null,
    keterangan: obj.keterangan ? String(obj.keterangan) : null,
    audioOleh: obj.audioOleh ? String(obj.audioOleh) : null,
    lirikOleh: obj.lirikOleh ? String(obj.lirikOleh) : null,
    notasiUrl: obj.notasiUrl ? String(obj.notasiUrl) : null,
    midiUrl: obj.midiUrl ? String(obj.midiUrl) : null,
    abcNotation: obj.abcNotation ? String(obj.abcNotation) : null,
    updatedAt: obj.updatedAt ? String(obj.updatedAt) : null,
  };
}

async function muatDaftarLaguHkbp(
  kategori: KategoriNyanyian
): Promise<LaguRingkas[]> {
  const cachedDaftar = CACHE_DAFTAR_LAGU.get(kategori);
  if (cachedDaftar && cachedDaftar.length > 0) {
    return cachedDaftar;
  }

  const cachedBase = CACHE_BASE_URL_HKBP.get(kategori);
  if (cachedBase) {
    const res = await fetchJsonAman(cachedBase, 7000, true);
    if (res.ok) {
      const daftar = normalisasiArrayDaftarLagu(res.data);
      if (daftar.length > 0) {
        CACHE_DAFTAR_LAGU.set(kategori, daftar);
        return daftar;
      }
    }
  }

  const kandidatUrls = KANDIDAT_PATH_NYANYIAN[kategori].map(
    (p) => HKBP_API_ORIGIN + p
  );

  const hasilSemua = await Promise.all(
    kandidatUrls.map(async (url) => {
      const res = await fetchJsonAman(url, 6500, true);
      if (!res.ok) return null;
      const daftar = normalisasiArrayDaftarLagu(res.data);
      if (daftar.length === 0) return null;
      return { url, daftar };
    })
  );

  for (const item of hasilSemua) {
    if (item && item.daftar.length > 0) {
      CACHE_BASE_URL_HKBP.set(kategori, item.url);
      CACHE_DAFTAR_LAGU.set(kategori, item.daftar);
      return item.daftar;
    }
  }

  return [];
}

async function muatDetailLaguHkbp(
  kategori: KategoriNyanyian,
  nomorLagu: string
): Promise<LaguDetail | null> {
  const cacheKey = kategori + ":" + nomorLagu;
  const cached = CACHE_DETAIL_LAGU.get(cacheKey);
  if (cached && cached.lirik.length > 0) {
    return cached;
  }

  const nomorEncoded = encodeURIComponent(nomorLagu);
  const cachedBase = CACHE_BASE_URL_HKBP.get(kategori);

  if (cachedBase) {
    const resDirect = await fetchJsonAman(
      cachedBase + "/" + nomorEncoded,
      7000,
      true
    );
    if (resDirect.ok) {
      const detail = normalisasiDetailLagu(resDirect.data);
      if (detail) {
        CACHE_DETAIL_LAGU.set(cacheKey, detail);
        return detail;
      }
    }
  }

  const kandidatUrls = KANDIDAT_PATH_NYANYIAN[kategori].map(
    (p) => HKBP_API_ORIGIN + p + "/" + nomorEncoded
  );

  const hasilSemua = await Promise.all(
    kandidatUrls.map(async (url) => {
      const res = await fetchJsonAman(url, 6500, true);
      if (!res.ok) return null;
      const detail = normalisasiDetailLagu(res.data);
      if (!detail) return null;
      return {
        baseUrl: url.slice(0, url.lastIndexOf("/")),
        detail,
      };
    })
  );

  for (const item of hasilSemua) {
    if (item && item.detail) {
      CACHE_BASE_URL_HKBP.set(kategori, item.baseUrl);
      CACHE_DETAIL_LAGU.set(cacheKey, item.detail);
      return item.detail;
    }
  }

  return null;
}

function normalisasiResponAlkitabHkbp(raw: unknown): CacheAlkitab | null {
  if (!raw || typeof raw !== "object") return null;
  let obj = raw as Record<string, unknown>;
  if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) {
    obj = obj.data as Record<string, unknown>;
  }

  const perikop = String(
    obj.perikop ?? obj.ringkasan ?? obj.title ?? obj.heading ?? ""
  ).trim();

  const arrKandidat = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.ayat)
    ? obj.ayat
    : Array.isArray(obj.verses)
    ? obj.verses
    : Array.isArray(obj.data)
    ? obj.data
    : [];

  const ayatHasil: AyatItem[] = [];
  for (const item of arrKandidat) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const nomor = Number(row.ayat ?? row.verse ?? row.nomor ?? row.number ?? 0);
    const teks = decodeHtmlEntities(
      String(row.teks ?? row.text ?? row.isi ?? row.content ?? "")
    )
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (nomor > 0 && teks.length > 0) {
      ayatHasil.push({ nomor, teks });
    }
  }

  if (ayatHasil.length === 0) return null;
  return { perikop, ayat: ayatHasil };
}

async function ambilAlkitabDariHkbpApi(
  kitabId: string,
  pasal: number,
  versi: string
): Promise<CacheAlkitab | null> {
  const kandidatUrls = [
    HKBP_API_ORIGIN +
      "/alkitab?kitab=" +
      encodeURIComponent(kitabId) +
      "&pasal=" +
      pasal +
      "&versi=" +
      encodeURIComponent(versi),
    HKBP_API_ORIGIN +
      "/alkitab/" +
      encodeURIComponent(versi) +
      "/" +
      encodeURIComponent(kitabId) +
      "/" +
      pasal,
  ];

  const hasilSemua = await Promise.all(
    kandidatUrls.map(async (url) => {
      const res = await fetchJsonAman(url, 5500, true);
      if (!res.ok) return null;
      return normalisasiResponAlkitabHkbp(res.data);
    })
  );

  for (const item of hasilSemua) {
    if (item && item.ayat.length > 0) return item;
  }

  return null;
}

async function ambilAlkitabBatakTobaCadangan(
  bookNumber: number,
  pasal: number
): Promise<CacheAlkitab | null> {
  const kode = KODE_KITAB_TOBA[bookNumber];
  if (!kode) return null;

  const url =
    "https://alkitab.mobi/toba/" + encodeURIComponent(kode) + "/" + pasal;
  const res = await fetchTeksAman(url, 8000);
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
        ayatHasil.push({ nomor: num, teks: isiAyat });
        nomorDiharapkan = num + 1;
      }
    }
  }

  if (ayatHasil.length === 0) return null;
  return { perikop, ayat: ayatHasil };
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

  const res = await fetchJsonAman(url, 6500, false);
  if (!res.ok || !Array.isArray(res.data)) return [];

  return res.data
    .map((item: { verse?: number; text?: string }) => ({
      nomor: Number(item.verse || 0),
      teks: decodeHtmlEntities(String(item.text || ""))
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    }))
    .filter((a) => a.nomor > 0 && a.teks.length > 0);
}

async function ambilDariBibleApiEn(
  kitabEn: string,
  pasal: number
): Promise<AyatItem[]> {
  const url =
    "https://bible-api.com/" +
    encodeURIComponent(kitabEn + " " + pasal) +
    "?translation=kjv";

  const res = await fetchJsonAman(url, 6000, false);
  if (!res.ok || !res.data || typeof res.data !== "object") return [];

  const parsed = res.data as { verses?: { verse?: number; text?: string }[] };
  if (!Array.isArray(parsed.verses)) return [];

  return parsed.verses
    .map((v) => ({
      nomor: Number(v.verse || 0),
      teks: String(v.text || "").replace(/\s+/g, " ").trim(),
    }))
    .filter((a) => a.nomor > 0 && a.teks.length > 0);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kategori = (searchParams.get("kategori") || "alkitab") as KategoriBuku;

  // =========================================================================
  // 1. MODE ALKITAB (API HKBP + Cadangan Bibel Batak Toba / Bolls / Bible-API)
  // =========================================================================
  if (kategori === "alkitab") {
    const kitabId = searchParams.get("kitab") || "Kejadian";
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

    // Coba API resmi HKBP terlebih dahulu
    const hasilHkbp = await ambilAlkitabDariHkbpApi(kitabId, pasal, versi);
    if (hasilHkbp && hasilHkbp.ayat.length > 0) {
      CACHE_ALKITAB.set(cacheKey, hasilHkbp);
      return NextResponse.json({
        ok: true,
        perikop: hasilHkbp.perikop,
        ayat: hasilHkbp.ayat,
      });
    }

    // Cadangan Bibel Bahasa Batak Toba
    if (versi === "toba") {
      const hasilToba = await ambilAlkitabBatakTobaCadangan(bookId, pasal);
      if (hasilToba && hasilToba.ayat.length > 0) {
        CACHE_ALKITAB.set(cacheKey, hasilToba);
        return NextResponse.json({
          ok: true,
          perikop: hasilToba.perikop,
          ayat: hasilToba.ayat,
        });
      }
    }

    // Cadangan Indonesia TB
    if (versi === "tb") {
      const ayatTb = await ambilDariBollsBible("TB", bookId, pasal);
      if (ayatTb.length > 0) {
        CACHE_ALKITAB.set(cacheKey, { perikop: "", ayat: ayatTb });
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatTb });
      }
    }

    // Cadangan English NKJV / KJV
    if (versi === "nkjv") {
      const ayatNkjv = await ambilDariBollsBible("NKJV", bookId, pasal);
      if (ayatNkjv.length > 0) {
        CACHE_ALKITAB.set(cacheKey, { perikop: "", ayat: ayatNkjv });
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatNkjv });
      }

      const ayatKjv = await ambilDariBibleApiEn(kitabEn, pasal);
      if (ayatKjv.length > 0) {
        CACHE_ALKITAB.set(cacheKey, { perikop: "", ayat: ayatKjv });
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatKjv });
      }
    }

    return NextResponse.json({ ok: false, perikop: "", ayat: [] });
  }

  // =========================================================================
  // 2. MODE BUKU NYANYIAN (API Resmi HKBP: BE, BN, KJ, Ende Sekolah Minggu)
  // =========================================================================
  const mode = searchParams.get("mode") || "daftar";
  const nomor = (searchParams.get("nomor") || "1").trim();

  if (mode === "daftar") {
    const daftar = await muatDaftarLaguHkbp(kategori);
    return NextResponse.json({
      ok: daftar.length > 0,
      daftar,
    });
  }

  const detail = await muatDetailLaguHkbp(kategori, nomor);
  if (detail) {
    return NextResponse.json({
      ok: true,
      detail,
    });
  }

  return NextResponse.json({
    ok: false,
    detail: null,
  });
}