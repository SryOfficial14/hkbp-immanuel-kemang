import { NextRequest, NextResponse } from "next/server";

const PETA_KITAB_BATAK_KE_TB: Record<string, string> = {
  "1 musa": "Kejadian",
  "2 musa": "Keluaran",
  "3 musa": "Imamat",
  "4 musa": "Bilangan",
  "5 musa": "Ulangan",
  josua: "Yosua",
  "panguhum": "Hakim-hakim",
  rut: "Rut",
  "1 samuel": "1 Samuel",
  "2 samuel": "2 Samuel",
  "1 rajaraja": "1 Raja-raja",
  "2 rajaraja": "2 Raja-raja",
  "1 kronika": "1 Tawarikh",
  "2 kronika": "2 Tawarikh",
  esra: "Ezra",
  nehemia: "Nehemia",
  ester: "Ester",
  job: "Ayub",
  psalmen: "Mazmur",
  poda: "Amsal",
  parjamita: "Pengkhotbah",
  "ende ni angka ende": "Kidung Agung",
  jesaya: "Yesaya",
  jeremia: "Yeremia",
  andung: "Ratapan",
  hesekiel: "Yehezkiel",
  daniel: "Daniel",
  hosea: "Hosea",
  joel: "Yoel",
  amos: "Amos",
  obaja: "Obaja",
  jona: "Yunus",
  mika: "Mikha",
  nahum: "Nahum",
  habakuk: "Habakuk",
  sepania: "Zefanya",
  haggai: "Hagai",
  sakaria: "Zakharia",
  maleaki: "Maleakhi",
  mateus: "Matius",
  markus: "Markus",
  lukas: "Lukas",
  johannes: "Yohanes",
  "ulaon ni apostel": "Kisah Para Rasul",
  rom: "Roma",
  "1 korint": "1 Korintus",
  "2 korint": "2 Korintus",
  galatia: "Galatia",
  epesus: "Efesus",
  pilippi: "Filipi",
  kolosse: "Kolose",
  "1 tessalonik": "1 Tesalonika",
  "2 tessalonik": "2 Tesalonika",
  "1 timoteus": "1 Timotius",
  "2 timoteus": "2 Timotius",
  titus: "Titus",
  pilemon: "Filemon",
  heber: "Ibrani",
  jakobus: "Yakobus",
  "1 petrus": "1 Petrus",
  "2 petrus": "2 Petrus",
  "1 johannes": "1 Yohanes",
  "2 johannes": "2 Yohanes",
  "3 johannes": "3 Yohanes",
  judas: "Yudas",
  pangungkapon: "Wahyu",
};

interface AyatItem {
  verse: number;
  text: string;
  type?: string;
}

async function ambilTeksAlkitab(referensi: string): Promise<string> {
  if (!referensi) return "";
  const match = referensi
    .trim()
    .match(/^([1-3]?\s*[A-Za-z\s]+?)\s+(\d+)\s*:\s*(\d+)(?:\s*-\s*(\d+))?/);
  if (!match) return "";

  const namaMentah = match[1].trim().toLowerCase().replace(/\s+/g, " ");
  const namaKitab = PETA_KITAB_BATAK_KE_TB[namaMentah] || match[1].trim();
  const pasal = Number(match[2]);
  const ayatMulai = Number(match[3]);
  const ayatAkhir = match[4] ? Number(match[4]) : ayatMulai;

  const urlAlkitab = `https://cdn.jsdelivr.net/gh/pandapotan/ktb@main/bib/tb/book/${encodeURIComponent(namaKitab)}/${pasal}.json`;

  try {
    const res = await fetch(urlAlkitab, { next: { revalidate: 86400 } });
    if (!res.ok) return "";
    const json = await res.json();
    const verses: AyatItem[] = Array.isArray(json?.verses) ? json.verses : [];

    const terpilih = verses.filter(
      (v) =>
        v.type !== "title" &&
        v.verse >= ayatMulai &&
        v.verse <= ayatAkhir
    );

    if (terpilih.length === 0) return "";
    return terpilih.map((v) => `${v.verse}. ${v.text}`).join(" ");
  } catch {
    return "";
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tanggal = searchParams.get("tanggal");

  if (!tanggal || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return NextResponse.json(
      { ok: false, pesan: "Format tanggal harus YYYY-MM-DD" },
      { status: 400 }
    );
  }

  const [tahunStr, bulanStr] = tanggal.split("-");
  const tahun = Number(tahunStr);
  const bulan = Number(bulanStr);

  const apiUrl = `https://api.hkbp.or.id/api/v1/almanak?month=${bulan}&year=${tahun}`;
  const urlResmi = `https://hkbp.or.id/almanak?tanggal=${tanggal}`;

  try {
    const res = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        urlResmi,
        pesan: "API HKBP mengembalikan status " + res.status,
      });
    }

    const json = await res.json();
    const daftar: Record<string, unknown>[] = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : [];

    const item = daftar.find(
      (row) => typeof row.tanggal === "string" && row.tanggal.startsWith(tanggal)
    );

    if (!item) {
      return NextResponse.json({
        ok: false,
        urlResmi,
        pesan: "Data almanak untuk tanggal tersebut tidak ditemukan.",
      });
    }

    const warnaLiturgis =
      typeof item.warnaLiturgi === "string" && item.warnaLiturgi.trim()
        ? item.warnaLiturgi.trim()
        : "Na Rata";

    const namaHariGerejawi =
      (typeof item.namaMinggu === "string" && item.namaMinggu.trim()) ||
      (typeof item.namaHariBesar === "string" && item.namaHariBesar.trim()) ||
      "ALMANAK HKBP";

    const tema =
      (typeof item.topik === "string" && item.topik.trim()) ||
      (typeof item.renunganJudul === "string" && item.renunganJudul.trim()) ||
      (typeof item.topikBatak === "string" && item.topikBatak.trim()) ||
      namaHariGerejawi;

    const evangelium =
      typeof item.evangelium === "string" ? item.evangelium.trim() : "";
    const epistel =
      typeof item.epistel === "string" ? item.epistel.trim() : "";
    const bacaanPagi =
      typeof item.bacaanPagi === "string" ? item.bacaanPagi.trim() : "";
    const bacaanMalam =
      typeof item.bacaanMalam === "string" ? item.bacaanMalam.trim() : "";

    const referensiUtama = evangelium || bacaanPagi || epistel || bacaanMalam;
    const natsReferensi = referensiUtama || "Almanak HKBP";

    const bukuEnde =
      typeof item.nyanyian === "string" && item.nyanyian.trim()
        ? item.nyanyian.trim()
        : epistel
          ? "Epistel: " + epistel
          : bacaanMalam
            ? "Malam: " + bacaanMalam
            : "BE. HKBP";

    const [teksUtama, teksKedua] = await Promise.all([
      ambilTeksAlkitab(referensiUtama),
      epistel && epistel !== referensiUtama
        ? ambilTeksAlkitab(epistel)
        : bacaanMalam && bacaanMalam !== referensiUtama
          ? ambilTeksAlkitab(bacaanMalam)
          : Promise.resolve(""),
    ]);

    const ringkasanAyat =
      teksUtama ||
      (referensiUtama ? `Bacaan Hari Ini: ${referensiUtama}` : tema);

    const bagianBacaan: string[] = [];
    if (evangelium) {
      bagianBacaan.push(
        `EVANGELIUM (${evangelium})\n${teksUtama || "Silakan baca lengkap di Alkitab."}`
      );
    } else if (bacaanPagi) {
      bagianBacaan.push(
        `BACAAN PAGI (${bacaanPagi})\n${teksUtama || "Silakan baca lengkap di Alkitab."}`
      );
    }

    if (epistel) {
      bagianBacaan.push(
        `EPISTEL (${epistel})\n${teksKedua || "Silakan baca lengkap di Alkitab."}`
      );
    } else if (bacaanMalam) {
      bagianBacaan.push(
        `BACAAN MALAM (${bacaanMalam})\n${teksKedua || "Silakan baca lengkap di Alkitab."}`
      );
    }

    const renungan =
      bagianBacaan.length > 0 ? bagianBacaan.join("\n\n") : ringkasanAyat;

    return NextResponse.json({
      ok: true,
      urlResmi,
      data: {
        warnaLiturgis,
        namaHariGerejawi,
        tema,
        natsReferensi,
        bukuEnde,
        ringkasanAyat,
        renungan,
      },
    });
  } catch {
    return NextResponse.json({
      ok: false,
      urlResmi,
      pesan: "Gagal terhubung ke API HKBP",
    });
  }
}