import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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

interface LaguRingkas {
  nomor: number;
  judul: string;
}

interface CacheAlkitab {
  perikop: string;
  ayat: AyatItem[];
}

interface CacheLagu {
  judul: string;
  bait: string[];
}

const CACHE_ALKITAB = new Map<string, CacheAlkitab>();
const CACHE_LAGU = new Map<string, CacheLagu>();
const CACHE_DAFTAR_LAGU = new Map<string, LaguRingkas[]>();

const PATH_KATEGORI: Record<Exclude<KategoriBuku, "alkitab">, string> = {
  "buku-ende": "buku-ende",
  "buku-nyanyian": "buku-nyanyian",
  "kidung-jemaat": "kidung-jemaat",
  "ende-sekolah-minggu": "buku-ende-skm",
};

const NAMA_KOLEKSI: Record<Exclude<KategoriBuku, "alkitab">, string> = {
  "buku-ende": "Buku Ende HKBP (Bahasa Batak Toba)",
  "buku-nyanyian": "Buku Nyanyian HKBP (Bahasa Indonesia)",
  "kidung-jemaat": "Kidung Jemaat (KJ - Bahasa Indonesia)",
  "ende-sekolah-minggu": "Ende Sekolah Minggu HKBP (ESM)",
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

function bersihkanTagHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h1|h2|h3|h4|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function fetchTeksAman(
  url: string,
  timeoutMs: number = 7000
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "application/json, text/html, */*",
      },
      cache: "no-store",
    });

    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function ekstrakAyatDariHtmlDanRsc(rawHtml: string): CacheAlkitab {
  let perikop = "";
  const italicMatch = rawHtml.match(/<em[^>]*>([\s\S]{10,400}?)<\/em>/i);
  if (italicMatch) {
    const kandidat = bersihkanTagHtml(italicMatch[1]);
    if (kandidat.length > 8 && !kandidat.toLowerCase().includes("hkbp")) {
      perikop = kandidat;
    }
  }

  // 1. Cek pola JSON di dalam Next.js RSC payload atau API response
  const hasilJson: AyatItem[] = [];
  const regexJsonAyat =
    /"(?:ayat|verse|nomor|number)"\s*:\s*(\d{1,3})\s*,\s*"(?:teks|text|isi|content)"\s*:\s*"((?:[^"\\]|\\.)*)"/gi;
  let matchJson: RegExpExecArray | null;
  while ((matchJson = regexJsonAyat.exec(rawHtml)) !== null) {
    const nomor = Number(matchJson[1]);
    const teks = decodeHtmlEntities(
      matchJson[2].replace(/\\"/g, '"').replace(/\\n/g, " ")
    )
      .replace(/<[^>]+>/g, "")
      .trim();
    if (
      nomor >= 1 &&
      nomor <= 200 &&
      teks.length >= 6 &&
      !hasilJson.some((item) => item.nomor === nomor)
    ) {
      hasilJson.push({ nomor, teks });
    }
  }

  if (hasilJson.length >= 3) {
    hasilJson.sort((a, b) => a.nomor - b.nomor);
    return { perikop, ayat: hasilJson };
  }

  // 2. Cek elemen HTML biasa
  const teksBersih = bersihkanTagHtml(rawHtml);
  const barisList = teksBersih
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  const hasilAyat: AyatItem[] = [];
  let nomorDiharapkan = 1;

  for (let i = 0; i < barisList.length; i++) {
    const baris = barisList[i];
    const cocokSatuBaris = baris.match(/^(\d{1,3})\s+(.{8,})$/);
    if (cocokSatuBaris) {
      const num = Number(cocokSatuBaris[1]);
      if (num === nomorDiharapkan || (num === 1 && hasilAyat.length === 0)) {
        hasilAyat.push({ nomor: num, teks: cocokSatuBaris[2].trim() });
        nomorDiharapkan = num + 1;
        continue;
      }
    }

    if (/^\d{1,3}$/.test(baris) && i + 1 < barisList.length) {
      const num = Number(baris);
      const barisBerikut = barisList[i + 1];
      if (
        (num === nomorDiharapkan || (num === 1 && hasilAyat.length === 0)) &&
        barisBerikut.length >= 8 &&
        !/^\d{1,3}$/.test(barisBerikut)
      ) {
        hasilAyat.push({ nomor: num, teks: barisBerikut.trim() });
        nomorDiharapkan = num + 1;
        i++;
      }
    }
  }

  return { perikop, ayat: hasilAyat };
}

async function ambilDariBollsBible(
  translation: "TB" | "NKJV" | "KJV",
  bookNumber: number,
  pasal: number
): Promise<AyatItem[]> {
  const url = `https://bolls.life/get-text/${translation}/${bookNumber}/${pasal}/`;
  const raw = await fetchTeksAman(url, 8000);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as { verse?: number; text?: string }[];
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

async function ambilAlkitabViaGemini(
  namaKitab: string,
  kitabEn: string,
  pasal: number,
  versi: string
): Promise<CacheAlkitab> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { perikop: "", ayat: [] };

  const instruksiVersi =
    versi === "toba"
      ? `Bibel Bahasa Batak Toba resmi HKBP untuk kitab "${namaKitab}" (${kitabEn}) pasal ${pasal}`
      : versi === "tb"
      ? `Alkitab Terjemahan Baru (TB) Bahasa Indonesia untuk kitab "${namaKitab}" pasal ${pasal}`
      : `Holy Bible New King James Version (NKJV) in English for "${kitabEn}" chapter ${pasal}`;

  const prompt = `Berikan seluruh ayat lengkap dari ${instruksiVersi}.
Keluarkan HANYA format JSON valid tanpa markdown dengan struktur persis berikut:
{
  "perikop": "judul atau ringkasan perikop pasal ini",
  "ayat": [
    { "nomor": 1, "teks": "isi ayat 1 lengkap" }
  ]
}
Pastikan seluruh nomor ayat dari ayat 1 sampai ayat terakhir pasal ${pasal} ditulis lengkap dan akurat.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) return { perikop: "", ayat: [] };
    const data = await res.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as {
      perikop?: string;
      ayat?: { nomor: number; teks: string }[];
    };

    const ayatList = Array.isArray(parsed.ayat)
      ? parsed.ayat
          .map((a) => ({
            nomor: Number(a.nomor),
            teks: String(a.teks || "").trim(),
          }))
          .filter((a) => a.nomor > 0 && a.teks.length > 0)
      : [];

    return {
      perikop: String(parsed.perikop || "").trim(),
      ayat: ayatList,
    };
  } catch {
    return { perikop: "", ayat: [] };
  }
}

function ekstrakDaftarLaguDariRaw(
  rawHtml: string,
  pathSlug: string
): LaguRingkas[] {
  const petaLagu = new Map<number, LaguRingkas>();

  // 1. Cari dari JSON / RSC payload
  const regexJsonLagu =
    /"(?:nomor|no|number)"\s*:\s*(\d{1,3})\s*,\s*"(?:judul|title|nama)"\s*:\s*"((?:[^"\\]|\\.)*)"/gi;
  let mJson: RegExpExecArray | null;
  while ((mJson = regexJsonLagu.exec(rawHtml)) !== null) {
    const nomor = Number(mJson[1]);
    const judul = decodeHtmlEntities(mJson[2].replace(/\\"/g, '"')).trim();
    if (nomor >= 1 && nomor <= 900 && judul.length >= 2 && !petaLagu.has(nomor)) {
      petaLagu.set(nomor, { nomor, judul });
    }
  }

  // 2. Cari dari tag HTML
  const regexLink = new RegExp(
    `href=["'][^"']*${pathSlug}[^"']*?(\\d{1,3})[^"']*["'][^>]*>([\\s\\S]{2,140}?)<\\/a>`,
    "gi"
  );
  let matchLink: RegExpExecArray | null;
  while ((matchLink = regexLink.exec(rawHtml)) !== null) {
    const nomor = Number(matchLink[1]);
    const teks = bersihkanTagHtml(matchLink[2])
      .replace(/^\d+\s*[-.:]?\s*/, "")
      .trim();
    if (nomor >= 1 && nomor <= 900 && teks.length >= 2 && !petaLagu.has(nomor)) {
      petaLagu.set(nomor, { nomor, judul: teks });
    }
  }

  return Array.from(petaLagu.values()).sort((a, b) => a.nomor - b.nomor);
}

function ekstrakLirikLaguDariRaw(rawHtml: string, nomor: number): CacheLagu {
  let judul = `Nomor ${nomor}`;
  const bait: string[] = [];

  // Cek JSON RSC payload
  const regexBaitJson =
    /"(?:lirik|lyrics|isi|bait|content)"\s*:\s*"((?:[^"\\]|\\.)*)"/gi;
  let mBait: RegExpExecArray | null;
  while ((mBait = regexBaitJson.exec(rawHtml)) !== null) {
    const teks = decodeHtmlEntities(
      mBait[1].replace(/\\"/g, '"').replace(/\\n/g, "\n")
    )
      .replace(/<[^>]+>/g, "")
      .trim();
    if (teks.length > 15) {
      for (const bagian of teks.split(/\n{2,}/)) {
        if (bagian.trim()) bait.push(bagian.trim());
      }
    }
  }

  if (bait.length > 0) {
    return { judul, bait };
  }

  const teks = bersihkanTagHtml(rawHtml);
  const barisList = teks
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  for (const baris of barisList) {
    if (
      baris.toLowerCase().includes(`no. ${nomor}`) ||
      baris.toLowerCase().includes(`nomor ${nomor}`) ||
      new RegExp(`^${nomor}\\s+[A-Z]`).test(baris)
    ) {
      judul = baris;
      continue;
    }

    if (/^(\d+\.|Reff|Refrein|Koor)/i.test(baris) && baris.length > 6) {
      bait.push(baris);
    }
  }

  return { judul, bait };
}

async function ambilLaguViaGemini(
  kategori: Exclude<KategoriBuku, "alkitab">,
  nomor: number
): Promise<CacheLagu> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { judul: `Nomor ${nomor}`, bait: [] };

  const namaKoleksi = NAMA_KOLEKSI[kategori];
  const prompt = `Berikan judul dan lirik lengkap tiap bait dari ${namaKoleksi} Nomor ${nomor}.
Keluarkan HANYA JSON valid tanpa markdown dengan struktur:
{
  "judul": "JUDUL LAGU",
  "bait": [
    "1. Teks bait pertama...",
    "2. Teks bait kedua..."
  ]
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) return { judul: `Nomor ${nomor}`, bait: [] };
    const data = await res.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as {
      judul?: string;
      bait?: string[];
    };

    return {
      judul: String(parsed.judul || `Nomor ${nomor}`).trim(),
      bait: Array.isArray(parsed.bait)
        ? parsed.bait.map((b) => String(b).trim()).filter(Boolean)
        : [],
    };
  } catch {
    return { judul: `Nomor ${nomor}`, bait: [] };
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kategori = (searchParams.get("kategori") || "alkitab") as KategoriBuku;

  // =========================================================================
  // 1. MODE ALKITAB (BATAK TOBA, INDONESIA TB, ENGLISH NKJV)
  // =========================================================================
  if (kategori === "alkitab") {
    const kitab = searchParams.get("kitab") || "Kejadian";
    const kitabToba = searchParams.get("kitabToba") || "1 Musa";
    const kitabEn = searchParams.get("kitabEn") || "Genesis";
    const bookId = Math.max(1, Number(searchParams.get("bookId") || "1"));
    const pasal = Math.max(1, Number(searchParams.get("pasal") || "1"));
    const versi = searchParams.get("versi") || "toba";

    const sumberUrl = `https://hkbp.or.id/alkitab?kitab=${encodeURIComponent(
      kitab
    )}&pasal=${pasal}&versi=${encodeURIComponent(versi)}`;

    const cacheKey = `${versi}:${bookId}:${pasal}`;
    const dariCache = CACHE_ALKITAB.get(cacheKey);
    if (dariCache && dariCache.ayat.length > 0) {
      return NextResponse.json({
        ok: true,
        sumber: "cache",
        sumberUrl,
        perikop: dariCache.perikop,
        ayat: dariCache.ayat,
      });
    }

    // Jalur A: Coba portal resmi HKBP (HTML + Next.js RSC data)
    const rawHkbp = await fetchTeksAman(sumberUrl, 6000);
    if (rawHkbp) {
      const hasilHkbp = ekstrakAyatDariHtmlDanRsc(rawHkbp);
      if (hasilHkbp.ayat.length > 0) {
        CACHE_ALKITAB.set(cacheKey, hasilHkbp);
        return NextResponse.json({
          ok: true,
          sumber: "hkbp.or.id",
          sumberUrl,
          perikop: hasilHkbp.perikop,
          ayat: hasilHkbp.ayat,
        });
      }
    }

    // Jalur B: Untuk Indonesia (TB) dan English (NKJV), ambil langsung dari Bolls Bible API
    if (versi === "tb" || versi === "nkjv") {
      const transCode = versi === "tb" ? "TB" : "NKJV";
      const ayatBolls = await ambilDariBollsBible(transCode, bookId, pasal);
      if (ayatBolls.length > 0) {
        const hasil = { perikop: "", ayat: ayatBolls };
        CACHE_ALKITAB.set(cacheKey, hasil);
        return NextResponse.json({
          ok: true,
          sumber: "bolls-bible",
          sumberUrl,
          perikop: "",
          ayat: ayatBolls,
        });
      }
    }

    // Jalur C: Untuk Batak Toba (atau cadangan semua bahasa), muat via Gemini API
    const namaUntukAi = versi === "toba" ? kitabToba : kitab;
    const hasilAi = await ambilAlkitabViaGemini(
      namaUntukAi,
      kitabEn,
      pasal,
      versi
    );

    if (hasilAi.ayat.length > 0) {
      CACHE_ALKITAB.set(cacheKey, hasilAi);
      return NextResponse.json({
        ok: true,
        sumber: "ai-reader",
        sumberUrl,
        perikop: hasilAi.perikop,
        ayat: hasilAi.ayat,
      });
    }

    return NextResponse.json({
      ok: false,
      sumberUrl,
      perikop: "",
      ayat: [],
    });
  }

  // =========================================================================
  // 2. MODE BUKU NYANYIAN (BUKU ENDE, BUKU NYANYIAN, KIDUNG JEMAAT, ESM)
  // =========================================================================
  const slugPath = PATH_KATEGORI[kategori] || "buku-ende";
  const baseUrl = `https://hkbp.or.id/${slugPath}`;
  const mode = searchParams.get("mode") || "daftar";
  const nomor = Math.max(1, Number(searchParams.get("nomor") || "1"));

  if (mode === "detail") {
    const cacheLaguKey = `${kategori}:${nomor}`;
    const cachedLagu = CACHE_LAGU.get(cacheLaguKey);
    if (cachedLagu && cachedLagu.bait.length > 0) {
      return NextResponse.json({
        ok: true,
        sumberUrl: `${baseUrl}/${nomor}`,
        judul: cachedLagu.judul,
        bait: cachedLagu.bait,
      });
    }

    const rawDetail =
      (await fetchTeksAman(`${baseUrl}/${nomor}`, 5500)) ||
      (await fetchTeksAman(`${baseUrl}?no=${nomor}`, 5500));

    if (rawDetail) {
      const hasilEkstrak = ekstrakLirikLaguDariRaw(rawDetail, nomor);
      if (hasilEkstrak.bait.length > 0) {
        CACHE_LAGU.set(cacheLaguKey, hasilEkstrak);
        return NextResponse.json({
          ok: true,
          sumberUrl: `${baseUrl}/${nomor}`,
          judul: hasilEkstrak.judul,
          bait: hasilEkstrak.bait,
        });
      }
    }

    // Muat lirik lengkap langsung via Gemini API agar selalu terbuka di halaman ini
    const hasilLaguAi = await ambilLaguViaGemini(kategori, nomor);
    if (hasilLaguAi.bait.length > 0) {
      CACHE_LAGU.set(cacheLaguKey, hasilLaguAi);
      return NextResponse.json({
        ok: true,
        sumberUrl: `${baseUrl}/${nomor}`,
        judul: hasilLaguAi.judul,
        bait: hasilLaguAi.bait,
      });
    }

    return NextResponse.json({
      ok: false,
      sumberUrl: `${baseUrl}/${nomor}`,
      judul: `Nomor ${nomor}`,
      bait: [],
    });
  }

  // Daftar nomor lagu
  const cachedDaftar = CACHE_DAFTAR_LAGU.get(kategori);
  if (cachedDaftar && cachedDaftar.length > 0) {
    return NextResponse.json({
      ok: true,
      sumberUrl: baseUrl,
      daftarLagu: cachedDaftar,
    });
  }

  const rawDaftar = await fetchTeksAman(baseUrl, 6000);
  const daftarLagu = rawDaftar
    ? ekstrakDaftarLaguDariRaw(rawDaftar, slugPath)
    : [];

  if (daftarLagu.length > 0) {
    CACHE_DAFTAR_LAGU.set(kategori, daftarLagu);
  }

  return NextResponse.json({
    ok: daftarLagu.length > 0,
    sumberUrl: baseUrl,
    daftarLagu,
  });
}