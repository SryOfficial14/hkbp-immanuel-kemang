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

const NAMA_KOLEKSI: Record<Exclude<KategoriBuku, "alkitab">, string> = {
  "buku-ende": "Buku Ende HKBP (Bahasa Batak Toba)",
  "buku-nyanyian": "Buku Nyanyian HKBP (Bahasa Indonesia)",
  "kidung-jemaat": "Kidung Jemaat (KJ - Bahasa Indonesia)",
  "ende-sekolah-minggu": "Ende Sekolah Minggu HKBP (ESM)",
};

const MODEL_GEMINI_LIST = ["gemini-2.5-flash", "gemini-2.0-flash"];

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

async function fetchJsonAman(
  url: string,
  timeoutMs: number = 5000
): Promise<unknown | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function ambilDariBollsBible(
  translation: "TB" | "NKJV",
  bookNumber: number,
  pasal: number
): Promise<AyatItem[]> {
  const url = `https://bolls.life/get-text/${translation}/${bookNumber}/${pasal}/`;
  const data = await fetchJsonAman(url, 5500);
  if (!Array.isArray(data)) return [];

  return data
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
  const url = `https://bible-api.com/${encodeURIComponent(
    `${kitabEn} ${pasal}`
  )}?translation=kjv`;
  const data = (await fetchJsonAman(url, 5000)) as {
    verses?: { verse?: number; text?: string }[];
  } | null;

  if (!data || !Array.isArray(data.verses)) return [];

  return data.verses
    .map((v) => ({
      nomor: Number(v.verse || 0),
      teks: String(v.text || "").replace(/\s+/g, " ").trim(),
    }))
    .filter((a) => a.nomor > 0 && a.teks.length > 0);
}

async function panggilGeminiJson<T>(prompt: string): Promise<{
  data: T | null;
  alasanGagal?: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      data: null,
      alasanGagal:
        "GEMINI_API_KEY belum terpasang di Environment Variables Vercel.",
    };
  }

  let pesanTerakhir = "Server AI belum merespons.";

  for (const model of MODEL_GEMINI_LIST) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          signal: controller.signal,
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

      if (!res.ok) {
        const errText = await res.text();
        pesanTerakhir = `HTTP ${res.status}: ${errText.slice(0, 120)}`;
        continue;
      }

      const json = await res.json();
      const rawText: string =
        json?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      if (!rawText) continue;

      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

      const parsed = JSON.parse(cleaned) as T;
      return { data: parsed };
    } catch (err: unknown) {
      pesanTerakhir =
        err instanceof Error ? err.message : "Gagal memproses respons AI.";
    } finally {
      clearTimeout(timeout);
    }
  }

  return { data: null, alasanGagal: pesanTerakhir };
}

async function ambilAlkitabViaGemini(
  namaKitab: string,
  kitabEn: string,
  pasal: number,
  versi: string
): Promise<{ hasil: CacheAlkitab; alasanGagal?: string }> {
  const instruksiVersi =
    versi === "toba"
      ? `Bibel Bahasa Batak Toba resmi HKBP untuk kitab "${namaKitab}" (${kitabEn}) pasal ${pasal}`
      : versi === "tb"
      ? `Alkitab Terjemahan Baru (TB) Bahasa Indonesia untuk kitab "${namaKitab}" pasal ${pasal}`
      : `Holy Bible New King James Version (NKJV) in English for "${kitabEn}" chapter ${pasal}`;

  const prompt = `Tuliskan seluruh ayat lengkap dari ${instruksiVersi}.
Keluarkan HANYA JSON valid dengan format:
{
  "perikop": "judul perikop pasal ini",
  "ayat": [
    { "nomor": 1, "teks": "isi ayat 1" }
  ]
}
Tulis seluruh ayat dari ayat 1 sampai ayat terakhir secara lengkap tanpa disingkat.`;

  const { data, alasanGagal } = await panggilGeminiJson<{
    perikop?: string;
    ayat?: { nomor: number; teks: string }[];
  }>(prompt);

  if (!data || !Array.isArray(data.ayat)) {
    return { hasil: { perikop: "", ayat: [] }, alasanGagal };
  }

  const ayatList = data.ayat
    .map((a) => ({
      nomor: Number(a.nomor),
      teks: String(a.teks || "").trim(),
    }))
    .filter((a) => a.nomor > 0 && a.teks.length > 0);

  return {
    hasil: {
      perikop: String(data.perikop || "").trim(),
      ayat: ayatList,
    },
    alasanGagal,
  };
}

async function ambilLaguViaGemini(
  kategori: Exclude<KategoriBuku, "alkitab">,
  nomor: number
): Promise<{ hasil: CacheLagu; alasanGagal?: string }> {
  const namaKoleksi = NAMA_KOLEKSI[kategori];

  const catatanKhusus =
    kategori === "ende-sekolah-minggu"
      ? `Contoh judul Ende Sekolah Minggu HKBP: No. 1 "MARTATAHUAK MANUK I", No. 2 "AYO AYO AYO", No. 3 "SENANG DI GEREJA", No. 4 "ROMA HAMU", No. 5 "KUDATANG KE RUMAHMU TUHAN", No. 6 "MARILAH KITA SEMUA", No. 7 "HATIHATI", No. 8 "KERETA API SEKOLAH".`
      : kategori === "buku-ende"
      ? `Contoh Buku Ende HKBP (Bahasa Batak Toba): BE. No. 1 "RINGGAS MA HO TONDINGKU", BE. No. 6 "PUJI JAHOWA NA SANGAP", BE. No. 565 "LAS ROHANGKU LAO MAMUJI", BE. No. 697 "MOLO HO DO HUIHUTHON".`
      : kategori === "buku-nyanyian"
      ? `Buku Nyanyian HKBP adalah terjemahan resmi Bahasa Indonesia dari Buku Ende HKBP dengan nomor yang sama.`
      : `Kidung Jemaat (KJ) adalah buku nyanyian jemaat Bahasa Indonesia terbitan Yamuger.`;

  const prompt = `Berikan judul asli dan seluruh lirik tiap bait (termasuk Reff/Koor jika ada) dari ${namaKoleksi} Nomor ${nomor}.
${catatanKhusus}
Keluarkan HANYA JSON valid dengan format:
{
  "judul": "JUDUL ASLI LAGU",
  "bait": [
    "1. Teks bait 1 lengkap...",
    "2. Teks bait 2 lengkap..."
  ]
}`;

  const { data, alasanGagal } = await panggilGeminiJson<{
    judul?: string;
    bait?: string[];
  }>(prompt);

  if (!data || !Array.isArray(data.bait) || data.bait.length === 0) {
    return {
      hasil: { judul: `Nomor ${nomor}`, bait: [] },
      alasanGagal,
    };
  }

  return {
    hasil: {
      judul: String(data.judul || `Nomor ${nomor}`).trim(),
      bait: data.bait.map((b) => String(b).trim()).filter(Boolean),
    },
  };
}

async function cariLaguViaGemini(
  kategori: Exclude<KategoriBuku, "alkitab">,
  kataKunci: string
): Promise<LaguRingkas[]> {
  const namaKoleksi = NAMA_KOLEKSI[kategori];
  const prompt = `Cari maksimal 15 lagu dari ${namaKoleksi} yang judul atau liriknya mengandung kata kunci "${kataKunci}".
Keluarkan HANYA JSON valid berupa array:
[
  { "nomor": 565, "judul": "LAS ROHANGKU LAO MAMUJI" }
]`;

  const { data } = await panggilGeminiJson<
    { nomor: number; judul: string }[]
  >(prompt);

  if (!Array.isArray(data)) return [];
  return data
    .map((item) => ({
      nomor: Number(item.nomor),
      judul: String(item.judul || "").trim(),
    }))
    .filter((item) => item.nomor > 0 && item.judul.length > 0);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kategori = (searchParams.get("kategori") || "alkitab") as KategoriBuku;

  // 1. MODE ALKITAB (BATAK TOBA, INDONESIA TB, ENGLISH NKJV)
  if (kategori === "alkitab") {
    const kitab = searchParams.get("kitab") || "Kejadian";
    const kitabToba = searchParams.get("kitabToba") || "1 Musa";
    const kitabEn = searchParams.get("kitabEn") || "Genesis";
    const bookId = Math.max(1, Number(searchParams.get("bookId") || "1"));
    const pasal = Math.max(1, Number(searchParams.get("pasal") || "1"));
    const versi = searchParams.get("versi") || "toba";

    const cacheKey = `${versi}:${bookId}:${pasal}`;
    const dariCache = CACHE_ALKITAB.get(cacheKey);
    if (dariCache && dariCache.ayat.length > 0) {
      return NextResponse.json({
        ok: true,
        perikop: dariCache.perikop,
        ayat: dariCache.ayat,
      });
    }

    if (versi === "tb") {
      const ayatTb = await ambilDariBollsBible("TB", bookId, pasal);
      if (ayatTb.length > 0) {
        CACHE_ALKITAB.set(cacheKey, { perikop: "", ayat: ayatTb });
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatTb });
      }
    }

    if (versi === "nkjv") {
      const ayatNkjv = await ambilDariBollsBible("NKJV", bookId, pasal);
      if (ayatNkjv.length > 0) {
        CACHE_ALKITAB.set(cacheKey, { perikop: "", ayat: ayatNkjv });
        return NextResponse.json({ ok: true, perikop: "", ayat: ayatNkjv });
      }

      const ayatEnFallback = await ambilDariBibleApiEn(kitabEn, pasal);
      if (ayatEnFallback.length > 0) {
        CACHE_ALKITAB.set(cacheKey, { perikop: "", ayat: ayatEnFallback });
        return NextResponse.json({
          ok: true,
          perikop: "",
          ayat: ayatEnFallback,
        });
      }
    }

    const namaUntukAi = versi === "toba" ? kitabToba : kitab;
    const { hasil, alasanGagal } = await ambilAlkitabViaGemini(
      namaUntukAi,
      kitabEn,
      pasal,
      versi
    );

    if (hasil.ayat.length > 0) {
      CACHE_ALKITAB.set(cacheKey, hasil);
      return NextResponse.json({
        ok: true,
        perikop: hasil.perikop,
        ayat: hasil.ayat,
      });
    }

    return NextResponse.json({
      ok: false,
      perikop: "",
      ayat: [],
      pesanError:
        alasanGagal || "Ayat belum berhasil dimuat. Silakan coba klik ulang.",
    });
  }

  // 2. MODE BUKU NYANYIAN (BUKU ENDE, BUKU NYANYIAN, KIDUNG JEMAAT, ESM)
  const mode = searchParams.get("mode") || "detail";
  const nomor = Math.max(1, Number(searchParams.get("nomor") || "1"));

  if (mode === "cari") {
    const q = (searchParams.get("q") || "").trim();
    if (!q) {
      return NextResponse.json({ ok: true, hasilCari: [] });
    }
    const hasilCari = await cariLaguViaGemini(kategori, q);
    return NextResponse.json({ ok: true, hasilCari });
  }

  const cacheLaguKey = `${kategori}:${nomor}`;
  const cachedLagu = CACHE_LAGU.get(cacheLaguKey);
  if (cachedLagu && cachedLagu.bait.length > 0) {
    return NextResponse.json({
      ok: true,
      judul: cachedLagu.judul,
      bait: cachedLagu.bait,
    });
  }

  const { hasil, alasanGagal } = await ambilLaguViaGemini(kategori, nomor);
  if (hasil.bait.length > 0) {
    CACHE_LAGU.set(cacheLaguKey, hasil);
    return NextResponse.json({
      ok: true,
      judul: hasil.judul,
      bait: hasil.bait,
    });
  }

  return NextResponse.json({
    ok: false,
    judul: `Nomor ${nomor}`,
    bait: [],
    pesanError:
      alasanGagal || "Lirik lagu belum berhasil dimuat. Silakan coba lagi.",
  });
}