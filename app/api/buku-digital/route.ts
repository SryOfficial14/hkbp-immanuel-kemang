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
  slug?: string;
}

const PATH_KATEGORI: Record<Exclude<KategoriBuku, "alkitab">, string> = {
  "buku-ende": "buku-ende",
  "buku-nyanyian": "buku-nyanyian",
  "kidung-jemaat": "kidung-jemaat",
  "ende-sekolah-minggu": "buku-ende-skm",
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

async function fetchHtmlAman(url: string): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/json",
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

function ekstrakAyatDariHtml(html: string): {
  perikop: string;
  ayat: AyatItem[];
} {
  let perikop = "";
  const italicMatch = html.match(/<em[^>]*>([\s\S]{10,400}?)<\/em>/i);
  if (italicMatch) {
    const kandidat = bersihkanTagHtml(italicMatch[1]);
    if (kandidat.length > 8 && !kandidat.toLowerCase().includes("hkbp")) {
      perikop = kandidat;
    }
  }

  const teksBersih = bersihkanTagHtml(html);
  const barisList = teksBersih
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  const hasilAyat: AyatItem[] = [];
  let nomorDiharapkan = 1;

  for (let i = 0; i < barisList.length; i++) {
    const baris = barisList[i];

    // Pola 1: Nomor ayat dan teks pada satu baris (mis. "1 Di mula ni mulana...")
    const cocokSatuBaris = baris.match(/^(\d{1,3})\s+(.{8,})$/);
    if (cocokSatuBaris) {
      const num = Number(cocokSatuBaris[1]);
      if (num === nomorDiharapkan || (num === 1 && hasilAyat.length === 0)) {
        hasilAyat.push({
          nomor: num,
          teks: cocokSatuBaris[2].trim(),
        });
        nomorDiharapkan = num + 1;
        continue;
      }
    }

    // Pola 2: Nomor ayat berdiri sendiri di satu baris, teks ayat di baris berikutnya
    if (/^\d{1,3}$/.test(baris) && i + 1 < barisList.length) {
      const num = Number(baris);
      const barisBerikut = barisList[i + 1];
      if (
        (num === nomorDiharapkan || (num === 1 && hasilAyat.length === 0)) &&
        barisBerikut.length >= 8 &&
        !/^\d{1,3}$/.test(barisBerikut)
      ) {
        hasilAyat.push({
          nomor: num,
          teks: barisBerikut.trim(),
        });
        nomorDiharapkan = num + 1;
        i++;
      }
    }
  }

  return { perikop, ayat: hasilAyat };
}

function ekstrakDaftarLaguDariHtml(
  html: string,
  pathSlug: string
): LaguRingkas[] {
  const petaLagu = new Map<number, LaguRingkas>();

  // Cari dari pola tautan HTML (mis. /buku-ende/1 atau ?no=1)
  const regexLink = new RegExp(
    `href=["'][^"']*${pathSlug}[^"']*?(\\d{1,3})[^"']*["'][^>]*>([\\s\\S]{2,140}?)<\\/a>`,
    "gi"
  );
  let matchLink: RegExpExecArray | null;
  while ((matchLink = regexLink.exec(html)) !== null) {
    const nomor = Number(matchLink[1]);
    const teks = bersihkanTagHtml(matchLink[2])
      .replace(/^\d+\s*[-.:]?\s*/, "")
      .trim();
    if (nomor >= 1 && nomor <= 900 && teks.length >= 2 && !petaLagu.has(nomor)) {
      petaLagu.set(nomor, { nomor, judul: teks });
    }
  }

  // Cari dari teks baris bernomor jika daftar dirender dalam list/button
  if (petaLagu.size < 5) {
    const teks = bersihkanTagHtml(html);
    const barisList = teks.split("\n").map((b) => b.trim());
    for (let i = 0; i < barisList.length; i++) {
      const m = barisList[i].match(/^(\d{1,3})\s+([A-Z0-9][A-Za-z0-9\s,'".!?()-]{2,80})$/);
      if (m) {
        const nomor = Number(m[1]);
        const judul = m[2].trim();
        if (nomor >= 1 && nomor <= 900 && !petaLagu.has(nomor)) {
          petaLagu.set(nomor, { nomor, judul });
        }
      }
    }
  }

  return Array.from(petaLagu.values()).sort((a, b) => a.nomor - b.nomor);
}

function ekstrakLirikLaguDariHtml(html: string, nomor: number): {
  judul: string;
  bait: string[];
} {
  const teks = bersihkanTagHtml(html);
  const barisList = teks
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  let judul = `Nomor ${nomor}`;
  const bait: string[] = [];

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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kategori = (searchParams.get("kategori") || "alkitab") as KategoriBuku;

  // 1. MODE ALKITAB
  if (kategori === "alkitab") {
    const kitab = searchParams.get("kitab") || "Kejadian";
    const kitabEn = searchParams.get("kitabEn") || "Genesis";
    const pasal = Math.max(1, Number(searchParams.get("pasal") || "1"));
    const versi = searchParams.get("versi") || "toba";

    const sumberUrl = `https://hkbp.or.id/alkitab?kitab=${encodeURIComponent(
      kitab
    )}&pasal=${pasal}&versi=${encodeURIComponent(versi)}`;

    const html = await fetchHtmlAman(sumberUrl);
    if (html) {
      const { perikop, ayat } = ekstrakAyatDariHtml(html);
      if (ayat.length > 0) {
        return NextResponse.json({
          ok: true,
          sumber: "hkbp.or.id",
          sumberUrl,
          perikop,
          ayat,
        });
      }
    }

    // Cadangan pembacaan bahasa Inggris (KJV) jika versi nkjv dipilih
    if (versi === "nkjv") {
      const apiUrl = `https://bible-api.com/${encodeURIComponent(
        `${kitabEn} ${pasal}`
      )}?translation=kjv`;
      const rawJson = await fetchHtmlAman(apiUrl);
      if (rawJson) {
        try {
          const parsed = JSON.parse(rawJson) as {
            verses?: { verse: number; text: string }[];
          };
          if (Array.isArray(parsed.verses) && parsed.verses.length > 0) {
            return NextResponse.json({
              ok: true,
              sumber: "bible-api",
              sumberUrl,
              perikop: "",
              ayat: parsed.verses.map((v) => ({
                nomor: Number(v.verse),
                teks: String(v.text || "").trim(),
              })),
            });
          }
        } catch {
          /* lanjut ke respons fallback */
        }
      }
    }

    return NextResponse.json({
      ok: false,
      sumberUrl,
      perikop: "",
      ayat: [],
    });
  }

  // 2. MODE BUKU NYANYIAN (BE, BN, KJ, ESM)
  const slugPath = PATH_KATEGORI[kategori] || "buku-ende";
  const baseUrl = `https://hkbp.or.id/${slugPath}`;
  const mode = searchParams.get("mode") || "daftar";
  const nomor = Math.max(1, Number(searchParams.get("nomor") || "1"));

  if (mode === "detail") {
    const detailUrl = `${baseUrl}?no=${nomor}`;
    const htmlDetail =
      (await fetchHtmlAman(`${baseUrl}/${nomor}`)) ||
      (await fetchHtmlAman(detailUrl)) ||
      (await fetchHtmlAman(baseUrl));

    if (htmlDetail) {
      const { judul, bait } = ekstrakLirikLaguDariHtml(htmlDetail, nomor);
      return NextResponse.json({
        ok: bait.length > 0,
        sumberUrl: `${baseUrl}/${nomor}`,
        fallbackUrl: baseUrl,
        judul,
        bait,
      });
    }

    return NextResponse.json({
      ok: false,
      sumberUrl: `${baseUrl}/${nomor}`,
      fallbackUrl: baseUrl,
      judul: `Nomor ${nomor}`,
      bait: [],
    });
  }

  const htmlDaftar = await fetchHtmlAman(baseUrl);
  const daftarLagu = htmlDaftar
    ? ekstrakDaftarLaguDariHtml(htmlDaftar, slugPath)
    : [];

  return NextResponse.json({
    ok: daftarLagu.length > 0,
    sumberUrl: baseUrl,
    daftarLagu,
  });
}