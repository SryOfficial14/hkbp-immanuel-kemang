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

const MODEL_UTAMA_LIST = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
let cacheModelAktif: string | null = null;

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
  timeoutMs: number = 5500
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
  const data = await fetchJsonAman(url, 6000);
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
  const data = (await fetchJsonAman(url, 5500)) as {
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

async function cariModelAktifDariGoogle(apiKey: string): Promise<string | null> {
  if (cacheModelAktif) return cacheModelAktif;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      models?: {
        name?: string;
        supportedGenerationMethods?: string[];
      }[];
    };

    const daftar = Array.isArray(json.models) ? json.models : [];
    const kandidat = daftar.find((m) => {
      const nama = (m.name || "").toLowerCase();
      const methods = m.supportedGenerationMethods || [];
      return (
        methods.includes("generateContent") &&
        nama.includes("flash") &&
        !nama.includes("2.0") &&
        !nama.includes("image") &&
        !nama.includes("audio") &&
        !nama.includes("tts")
      );
    });

    if (kandidat?.name) {
      cacheModelAktif = kandidat.name.replace(/^models\//, "");
      return cacheModelAktif;
    }
  } catch {
    /* Abaikan */
  }
  return null;
}

async function eksekusiRequestModel(
  apiKey: string,
  model: string,
  prompt: string,
  tanpaThinking: boolean
): Promise<{
  ok: boolean;
  status: number;
  rawText: string;
  errorMsg: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22000);

  const generationConfig: Record<string, unknown> = {
    temperature: 0.1,
    maxOutputTokens: 8192,
    responseMimeType: "application/json",
  };

  if (tanpaThinking) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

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
          generationConfig,
        }),
      }
    );

    if (!res.ok) {
      const errBody = await res.text();
      return {
        ok: false,
        status: res.status,
        rawText: "",
        errorMsg: `HTTP ${res.status} (${model}): ${errBody.slice(0, 140)}`,
      };
    }

    const json = await res.json();
    const rawText: string =
      json?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return {
      ok: Boolean(rawText),
      status: 200,
      rawText,
      errorMsg: rawText ? "" : `Respons kosong dari ${model}`,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      status: 0,
      rawText: "",
      errorMsg:
        err instanceof Error
          ? `${model}: ${err.message}`
          : `${model}: Gagal terhubung ke API`,
    };
  } finally {
    clearTimeout(timeout);
  }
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

  const daftarModel = cacheModelAktif
    ? [cacheModelAktif, ...MODEL_UTAMA_LIST.filter((m) => m !== cacheModelAktif)]
    : [...MODEL_UTAMA_LIST];

  const catatanError: string[] = [];

  for (const model of daftarModel) {
    // Coba dengan thinkingBudget: 0 agar sangat cepat
    let hasil = await eksekusiRequestModel(apiKey, model, prompt, true);

    // Jika HTTP 400 (parameter thinkingConfig tidak didukung model ini), ulangi tanpa thinkingConfig
    if (!hasil.ok && hasil.status === 400) {
      hasil = await eksekusiRequestModel(apiKey, model, prompt, false);
    }

    if (hasil.ok && hasil.rawText) {
      try {
        const cleaned = hasil.rawText
          .replace(/^```json\s*/i, "")
          .replace(/```\s*$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as T;
        cacheModelAktif = model;
        return { data: parsed };
      } catch {
        catatanError.push(`${model}: Format JSON tidak lengkap`);
        continue;
      }
    }

    catatanError.push(hasil.errorMsg);
  }

  // Cadangan otomatis: temukan model aktif langsung dari endpoint /v1beta/models
  const modelDinamis = await cariModelAktifDariGoogle(apiKey);
  if (modelDinamis && !daftarModel.includes(modelDinamis)) {
    const hasilDinamis = await eksekusiRequestModel(
      apiKey,
      modelDinamis,
      prompt,
      false
    );
    if (hasilDinamis.ok && hasilDinamis.rawText) {
      try {
        const cleaned = hasilDinamis.rawText
          .replace(/^```json\s*/i, "")
          .replace(/```\s*$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as T;
        return { data: parsed };
      } catch {
        catatanError.push(`${modelDinamis}: Format JSON tidak valid`);
      }
    } else {
      catatanError.push(hasilDinamis.errorMsg);
    }
  }

  return {
    data: null,
    alasanGagal: catatanError[0] || "Gagal memuat data dari AI.",
  };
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
Keluarkan HANYA JSON valid dengan format ringkas:
{
  "perikop": "judul perikop pasal ini",
  "ayat": [
    [1, "isi ayat 1 lengkap"],
    [2, "isi ayat 2 lengkap"]
  ]
}
Tulis seluruh ayat dari ayat 1 sampai ayat terakhir secara lengkap tanpa disingkat.`;

  const { data, alasanGagal } = await panggilGeminiJson<{
    perikop?: string;
    ayat?: ([number, string] | { nomor: number; teks: string })[];
  }>(prompt);

  if (!data || !Array.isArray(data.ayat)) {
    return { hasil: { perikop: "", ayat: [] }, alasanGagal };
  }

  const ayatList: AyatItem[] = data.ayat
    .map((item) => {
      if (Array.isArray(item)) {
        return {
          nomor: Number(item[0] || 0),
          teks: String(item[1] || "").trim(),
        };
      }
      return {
        nomor: Number(item?.nomor || 0),
        teks: String(item?.teks || "").trim(),
      };
    })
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