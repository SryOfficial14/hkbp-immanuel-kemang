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
  url?: string;
}

interface CacheLagu {
  judul: string;
  bait: string[];
  sumberUrl?: string;
}

const CACHE_ALKITAB = new Map<string, AyatItem[]>();
const CACHE_DAFTAR_LAGU = new Map<string, LaguRingkas[]>();
const CACHE_DETAIL_LAGU = new Map<string, CacheLagu>();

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
  timeoutMs = 8000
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

function buatSlugWldeh(namaInggris: string): string {
  return namaInggris.toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function ambilDariWldehCdn(
  versionSlug: string,
  namaInggris: string,
  pasal: number
): Promise<AyatItem[]> {
  const bookSlug = buatSlugWldeh(namaInggris);
  const url =
    "https://cdn.jsdelivr.net/gh/wldeh/bible-api/bibles/" +
    versionSlug +
    "/books/" +
    bookSlug +
    "/chapters/" +
    pasal +
    ".json";

  const res = await fetchAman(url, 6500);
  if (!res.ok || !res.text) return [];

  try {
    const parsed = JSON.parse(res.text) as {
      data?: { verse?: string | number; text?: string }[];
    };
    if (!parsed || !Array.isArray(parsed.data)) return [];

    return parsed.data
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

function ekstrakDaftarLaguDariHkbpLaguGereja(
  html: string,
  prefixKode: string,
  baseDomain = "https://hkbp.lagu-gereja.com"
): LaguRingkas[] {
  const hasilMap = new Map<number, LaguRingkas>();
  const regexAnchor = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = regexAnchor.exec(html)) !== null) {
    const rawHref = match[1];
    const teksLink = bersihkanHtmlKeTeks(match[2]).replace(/\s+/g, " ").trim();
    if (!teksLink) continue;

    const pola = new RegExp(
      "^" + prefixKode + "\\s*[-.:]?\\s*(\\d{1,3})\\s*[-.:]?\\s*(.+)$",
      "i"
    );
    const cocok = teksLink.match(pola);
    if (cocok) {
      const nomor = Number(cocok[1]);
      const judulBersih = cocok[2]
        .replace(/\s*LIRIK\s*$/i, "")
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

function ekstrakBaitLirikDariArtikelHtml(html: string): {
  judul: string;
  bait: string[];
} {
  let judul = "";
  const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (titleMatch) {
    judul = bersihkanHtmlKeTeks(titleMatch[1])
      .replace(/\s*LIRIK\s*$/i, "")
      .trim();
  }

  let areaKonten = html;
  const blokKandidat = [
    /<div[^>]*class=["'][^"']*(?:artikel|post-body|entry-content|isi_artikel|content)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    /<article[^>]*>([\s\S]*?)<\/article>/i,
  ];

  for (const regexBlok of blokKandidat) {
    const m = html.match(regexBlok);
    if (m && m[1] && m[1].length > 80) {
      areaKonten = m[1];
      break;
    }
  }

  const teksMentah = bersihkanHtmlKeTeks(areaKonten);
  const barisList = teksMentah
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  const filterSampah = [
    "hkbp.lagu-gereja.com",
    "lagu-gereja.com",
    "popular pages",
    "all rights reserved",
    "kostenlose backlinks",
    "seitenpartner",
    "rankingcloud",
    "suchmaschinenoptimierung",
    "nama bayi katolik",
    "tahun liturgi dalam katolik",
    "kalender liturgi",
    "renungan katolik",
    "mp3 musik download",
    "nyanyian ibadah gereja",
    "tata ibadah hkbp",
    "katekhimus kecil",
    "berita hkbp",
    "renungan hkbp",
    "warning:",
    "include(",
    "search",
  ];

  const baitHasil: string[] = [];
  let paragrafAktif: string[] = [];

  for (const baris of barisList) {
    const lower = baris.toLowerCase();
    if (filterSampah.some((kata) => lower.includes(kata))) {
      continue;
    }
    if (baris.length < 2) continue;

    if (
      /^(\d{1,2}\.|Reff|Refrein|Koor|Chorus)/i.test(baris) &&
      paragrafAktif.length > 0
    ) {
      baitHasil.push(paragrafAktif.join("\n"));
      paragrafAktif = [baris];
    } else {
      paragrafAktif.push(baris);
      if (paragrafAktif.length >= 6) {
        baitHasil.push(paragrafAktif.join("\n"));
        paragrafAktif = [];
      }
    }
  }

  if (paragrafAktif.length > 0) {
    baitHasil.push(paragrafAktif.join("\n"));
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

  if (kategori === "ende-sekolah-minggu") {
    const res = await fetchAman(
      "https://hkbp.lagu-gereja.com/index.php?tag=Ende%20Sekolah%20Minggu",
      9000
    );
    if (res.ok && res.text) {
      const daftar = ekstrakDaftarLaguDariHkbpLaguGereja(
        res.text,
        "ESM",
        "https://hkbp.lagu-gereja.com"
      );
      if (daftar.length > 0) {
        CACHE_DAFTAR_LAGU.set(kategori, daftar);
        return daftar;
      }
    }
  }

  return [];
}

async function cariDanAmbilLirikDariWeb(
  kategori: Exclude<KategoriBuku, "alkitab">,
  nomor: number,
  urlLangsung?: string
): Promise<CacheLagu | null> {
  const cacheKey = kategori + ":" + nomor;
  const cached = CACHE_DETAIL_LAGU.get(cacheKey);
  if (cached && cached.bait.length > 0) return cached;

  if (urlLangsung) {
    const resArtikel = await fetchAman(urlLangsung, 8000);
    if (resArtikel.ok && resArtikel.text) {
      const parsed = ekstrakBaitLirikDariArtikelHtml(resArtikel.text);
      if (parsed.bait.length > 0) {
        const hasil: CacheLagu = {
          judul: parsed.judul || "Nomor " + nomor,
          bait: parsed.bait,
          sumberUrl: urlLangsung,
        };
        CACHE_DETAIL_LAGU.set(cacheKey, hasil);
        return hasil;
      }
    }
  }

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
  const searchUrl =
    domain + "/index.php?s=" + encodeURIComponent(prefix + " " + nomor);

  const resSearch = await fetchAman(searchUrl, 8000);
  if (resSearch.ok && resSearch.text) {
    const hasilDaftar = ekstrakDaftarLaguDariHkbpLaguGereja(
      resSearch.text,
      prefix,
      domain
    );
    const cocok = hasilDaftar.find((item) => item.nomor === nomor);
    if (cocok && cocok.url) {
      const resDetail = await fetchAman(cocok.url, 8000);
      if (resDetail.ok && resDetail.text) {
        const parsed = ekstrakBaitLirikDariArtikelHtml(resDetail.text);
        if (parsed.bait.length > 0) {
          const hasil: CacheLagu = {
            judul: cocok.judul || parsed.judul || prefix + " " + nomor,
            bait: parsed.bait,
            sumberUrl: cocok.url,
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

  // 1. MODE ALKITAB (wldeh/bible-api + bolls.life + bible-api.com)
  if (kategori === "alkitab") {
    const kitabEn = searchParams.get("kitabEn") || "Genesis";
    const bookId = Math.max(1, Number(searchParams.get("bookId") || "1"));
    const pasal = Math.max(1, Number(searchParams.get("pasal") || "1"));
    const versi = searchParams.get("versi") || "tb";

    const cacheKey = versi + ":" + bookId + ":" + pasal;
    const dariCache = CACHE_ALKITAB.get(cacheKey);
    if (dariCache && dariCache.length > 0) {
      return NextResponse.json({ ok: true, ayat: dariCache });
    }

    if (versi === "tb") {
      const ayatWldehTb = await ambilDariWldehCdn("id-tb", kitabEn, pasal);
      if (ayatWldehTb.length > 0) {
        CACHE_ALKITAB.set(cacheKey, ayatWldehTb);
        return NextResponse.json({ ok: true, ayat: ayatWldehTb });
      }

      const ayatBollsTb = await ambilDariBollsBible("TB", bookId, pasal);
      if (ayatBollsTb.length > 0) {
        CACHE_ALKITAB.set(cacheKey, ayatBollsTb);
        return NextResponse.json({ ok: true, ayat: ayatBollsTb });
      }
    }

    if (versi === "nkjv") {
      const ayatWldehNkjv = await ambilDariWldehCdn("en-nkjv", kitabEn, pasal);
      if (ayatWldehNkjv.length > 0) {
        CACHE_ALKITAB.set(cacheKey, ayatWldehNkjv);
        return NextResponse.json({ ok: true, ayat: ayatWldehNkjv });
      }

      const ayatBollsNkjv = await ambilDariBollsBible("NKJV", bookId, pasal);
      if (ayatBollsNkjv.length > 0) {
        CACHE_ALKITAB.set(cacheKey, ayatBollsNkjv);
        return NextResponse.json({ ok: true, ayat: ayatBollsNkjv });
      }

      const ayatKjv = await ambilDariBibleApiEn(kitabEn, pasal);
      if (ayatKjv.length > 0) {
        CACHE_ALKITAB.set(cacheKey, ayatKjv);
        return NextResponse.json({ ok: true, ayat: ayatKjv });
      }
    }

    if (versi === "toba") {
      const ayatWldehToba = await ambilDariWldehCdn("bbc-toba", kitabEn, pasal);
      if (ayatWldehToba.length > 0) {
        CACHE_ALKITAB.set(cacheKey, ayatWldehToba);
        return NextResponse.json({ ok: true, ayat: ayatWldehToba });
      }
    }

    return NextResponse.json({ ok: false, ayat: [] });
  }

  // 2. MODE BUKU NYANYIAN (ESM, BE, BN, KJ dari hkbp.lagu-gereja.com)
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
      sumberUrl: detail.sumberUrl,
    });
  }

  return NextResponse.json({
    ok: false,
    judul: "Nomor " + nomor,
    bait: [],
  });
}