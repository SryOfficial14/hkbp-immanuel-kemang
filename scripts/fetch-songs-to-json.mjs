import fs from "node:fs";
import path from "node:path";

const HKBP_API_ORIGIN = "https://api.hkbp.or.id/api/v1";
const HEADERS = {
  Accept: "application/json, text/plain, */*",
  Origin: "https://hkbp.or.id",
  Referer: "https://hkbp.or.id/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

const KATEGORI_LIST = [
  {
    id: "buku-ende",
    judul: "Buku Ende HKBP",
    singkatan: "BE",
    paths: ["/buku-ende/songs", "/be/songs"],
  },
  {
    id: "buku-nyanyian",
    judul: "Buku Nyanyian HKBP",
    singkatan: "BN",
    paths: ["/buku-nyanyian/songs", "/bn/songs"],
  },
  {
    id: "kidung-jemaat",
    judul: "Kidung Jemaat",
    singkatan: "KJ",
    paths: ["/kidung-jemaat/songs", "/kj/songs"],
  },
  {
    id: "ende-sekolah-minggu",
    judul: "Ende Sekolah Minggu HKBP",
    singkatan: "ESM",
    paths: [
      "/buku-ende-skm/songs",
      "/ende-sekolah-minggu/songs",
      "/skm/songs",
      "/esm/songs",
    ],
  },
];

const CACHE_DIR = path.resolve(process.cwd(), "buku-cetak", "_cache");
fs.mkdirSync(CACHE_DIR, { recursive: true });

async function fetchJson(url, timeoutMs = 10000, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal, headers: HEADERS });
      clearTimeout(t);
      if (!res.ok) continue;
      return await res.json();
    } catch {
      clearTimeout(t);
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  return null;
}

function normalisasiDaftar(raw) {
  let arr = [];
  if (Array.isArray(raw)) arr = raw;
  else if (raw && typeof raw === "object") {
    arr = raw.data || raw.songs || raw.items || raw.lagu || [];
  }
  return arr
    .filter((x) => x && typeof x === "object")
    .map((x) => ({
      nomorLagu: String(x.nomorLagu ?? x.nomor ?? x.no ?? x.number ?? "").trim(),
      judul: String(x.judul ?? x.title ?? x.nama ?? "").trim(),
      tonalitas: x.tonalitas ? String(x.tonalitas).trim() : null,
      nomorBukuLagu: x.nomorBukuLagu ? String(x.nomorBukuLagu).trim() : null,
      notasiUrl: x.notasiUrl ? String(x.notasiUrl).trim() : null,
    }))
    .filter((x) => x.nomorLagu && x.judul);
}

function normalisasiLirik(raw) {
  if (!raw || typeof raw !== "object") return [];
  const obj = raw.data && typeof raw.data === "object" && !Array.isArray(raw.data) ? raw.data : raw;
  const lirikRaw = obj.lirik ?? obj.lyrics ?? obj.bait;
  const hasil = [];

  if (Array.isArray(lirikRaw)) {
    for (const blok of lirikRaw) {
      if (typeof blok === "string" && blok.trim()) {
        hasil.push({
          type: "verse",
          lines: blok.split("\n").map((l) => l.trim()).filter(Boolean),
        });
      } else if (blok && typeof blok === "object") {
        const lines = Array.isArray(blok.lines)
          ? blok.lines.map((l) => String(l).trim()).filter(Boolean)
          : typeof blok.text === "string"
          ? blok.text.split("\n").map((l) => l.trim()).filter(Boolean)
          : [];
        if (lines.length > 0) {
          hasil.push({
            type: String(blok.type || "verse").toLowerCase(),
            lines,
          });
        }
      }
    }
  } else if (typeof lirikRaw === "string" && lirikRaw.trim()) {
    for (const bagian of lirikRaw.split(/\n{2,}/)) {
      const lines = bagian.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length > 0) hasil.push({ type: "verse", lines });
    }
  }

  return {
    lirik: hasil,
    tonalitas: obj.tonalitas ? String(obj.tonalitas).trim() : null,
    pengarang: obj.pengarang ? String(obj.pengarang).trim() : null,
    sumber: obj.sumber ? String(obj.sumber).trim() : null,
    keterangan: obj.keterangan ? String(obj.keterangan).trim() : null,
    lirikOleh: obj.lirikOleh ? String(obj.lirikOleh).trim() : null,
    nomorBukuLagu: obj.nomorBukuLagu ? String(obj.nomorBukuLagu).trim() : null,
  };
}

function sortNomorLagu(a, b) {
  const numA = parseInt(a.nomorLagu.replace(/\D+/g, ""), 10) || 0;
  const numB = parseInt(b.nomorLagu.replace(/\D+/g, ""), 10) || 0;
  if (numA !== numB) return numA - numB;
  return a.nomorLagu.localeCompare(b.nomorLagu, undefined, { numeric: true });
}

async function prosesKategori(kat) {
  let baseUrl = null;
  let daftar = [];

  for (const p of kat.paths) {
    const url = HKBP_API_ORIGIN + p;
    const raw = await fetchJson(url, 12000, 2);
    if (raw) {
      const parsed = normalisasiDaftar(raw);
      if (parsed.length > 0) {
        baseUrl = url;
        daftar = parsed;
        break;
      }
    }
  }

  if (!baseUrl || daftar.length === 0) {
    console.error(`[GAGAL] Tidak bisa memuat daftar untuk ${kat.id}`);
    return;
  }

  daftar.sort(sortNomorLagu);
  console.log(`[${kat.id}] Ditemukan ${daftar.length} lagu dari ${baseUrl}`);

  const hasil = new Array(daftar.length);
  const CONCURRENCY = 20;
  let cursor = 0;
  let selesai = 0;

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= daftar.length) break;
      const item = daftar[idx];
      const detailUrl = `${baseUrl}/${encodeURIComponent(item.nomorLagu)}`;
      const rawDetail = await fetchJson(detailUrl, 10000, 2);
      const norm = normalisasiLirik(rawDetail);

      hasil[idx] = {
        nomorLagu: item.nomorLagu,
        judul: item.judul,
        tonalitas: norm?.tonalitas || item.tonalitas || null,
        nomorBukuLagu: norm?.nomorBukuLagu || item.nomorBukuLagu || null,
        pengarang: norm?.pengarang || null,
        sumber: norm?.sumber || null,
        keterangan: norm?.keterangan || null,
        lirikOleh: norm?.lirikOleh || null,
        lirik: norm?.lirik || [],
      };

      selesai++;
      if (selesai % 100 === 0 || selesai === daftar.length) {
        console.log(`  [${kat.id}] ${selesai}/${daftar.length} lagu selesai`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const outFile = path.join(CACHE_DIR, `${kat.id}.json`);
  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        id: kat.id,
        judul: kat.judul,
        singkatan: kat.singkatan,
        total: hasil.length,
        fetchedAt: new Date().toISOString(),
        songs: hasil,
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`[SELESAI] Tersimpan ke ${outFile}`);
}

async function main() {
  for (const kat of KATEGORI_LIST) {
    await prosesKategori(kat);
  }
  console.log("Semua sub-kategori selesai diambil.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
