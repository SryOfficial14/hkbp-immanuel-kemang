import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function bersihkanTeksLokasi(teks: string): string {
  return teks.replace(/[\r\n\t]+/g, " ").trim().slice(0, 120);
}

function decodeHeaderAman(val: string | null): string {
  if (!val) return "";
  try {
    return decodeURIComponent(val).trim();
  } catch {
    return val.trim();
  }
}

async function reverseGeocodeNominatim(
  lat: number,
  lon: number
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      String(lat)
    )}&lon=${encodeURIComponent(String(lon))}&accept-language=id&zoom=14`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "HKBPImmanuelKemangPortal/1.0 (https://hkbpimmanuelkemang.web.id)",
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      address?: Record<string, string>;
      display_name?: string;
    };

    const addr = data?.address || {};
    const kecamatan =
      addr.suburb ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.city_district ||
      "";
    const kota =
      addr.city || addr.county || addr.regency || addr.state_district || "";
    const provinsi = addr.state || "";

    const bagian: string[] = [];
    if (kecamatan) bagian.push(kecamatan);
    if (kota && kota.toLowerCase() !== kecamatan.toLowerCase()) {
      bagian.push(kota);
    }
    if (bagian.length === 0 && provinsi) bagian.push(provinsi);

    const hasil = bersihkanTeksLokasi(bagian.join(", "));
    if (hasil) return hasil;

    if (typeof data.display_name === "string" && data.display_name.trim()) {
      const potong = data.display_name
        .split(",")
        .slice(0, 2)
        .map((s) => s.trim())
        .filter(Boolean)
        .join(", ");
      return bersihkanTeksLokasi(potong) || null;
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function deteksiLokasiDariIp(request: NextRequest): Promise<string | null> {
  // 1. Prioritas: header geolokasi bawaan Vercel (paling cepat & tanpa kuota eksternal)
  const vercelCity = decodeHeaderAman(request.headers.get("x-vercel-ip-city"));
  const vercelRegion = decodeHeaderAman(
    request.headers.get("x-vercel-ip-country-region")
  );
  const vercelCountry = decodeHeaderAman(
    request.headers.get("x-vercel-ip-country")
  );

  if (vercelCity) {
    const bagian = [vercelCity];
    if (vercelRegion && vercelRegion !== vercelCity) {
      bagian.push(vercelRegion);
    } else if (vercelCountry) {
      bagian.push(vercelCountry);
    }
    return bersihkanTeksLokasi(bagian.join(", "));
  }

  // 2. Fallback: ipinfo.io untuk localhost atau non-Vercel
  const ipRaw =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "";
  const ip = ipRaw.split(",")[0].trim();
  const isLocal =
    !ip ||
    ip === "::1" ||
    ip === "127.0.0.1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("172.16.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const url = isLocal
      ? "https://ipinfo.io/json"
      : `https://ipinfo.io/${encodeURIComponent(ip)}/json`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      city?: string;
      region?: string;
      country?: string;
    };

    const bagian = [data.city, data.region || data.country]
      .map((s) => (typeof s === "string" ? s.trim() : ""))
      .filter(Boolean);

    if (bagian.length === 0) return null;
    return bersihkanTeksLokasi(bagian.join(", "));
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const latStr = searchParams.get("lat");
  const lonStr = searchParams.get("lon");

  // Opsi A: Reverse geocoding dari koordinat GPS
  if (latStr !== null && lonStr !== null) {
    const lat = Number(latStr);
    const lon = Number(lonStr);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return NextResponse.json(
        { ok: false, pesan: "Koordinat lokasi tidak valid." },
        { status: 400 }
      );
    }

    const lokasiGps = await reverseGeocodeNominatim(lat, lon);
    if (lokasiGps) {
      return NextResponse.json({
        ok: true,
        lokasi: lokasiGps,
        metode: "gps",
      });
    }

    // Jika Nominatim gagal, coba fallback ke IP
    const lokasiIpFallback = await deteksiLokasiDariIp(request);
    if (lokasiIpFallback) {
      return NextResponse.json({
        ok: true,
        lokasi: lokasiIpFallback,
        metode: "ip",
      });
    }

    return NextResponse.json(
      { ok: false, pesan: "Gagal menerjemahkan koordinat lokasi." },
      { status: 502 }
    );
  }

  // Opsi B: Deteksi lokasi otomatis dari IP (tanpa pop-up izin)
  const lokasiIp = await deteksiLokasiDariIp(request);
  if (lokasiIp) {
    return NextResponse.json({
      ok: true,
      lokasi: lokasiIp,
      metode: "ip",
    });
  }

  return NextResponse.json(
    {
      ok: false,
      pesan: "Lokasi otomatis dari IP tidak terdeteksi. Coba gunakan GPS.",
    },
    { status: 404 }
  );
}
