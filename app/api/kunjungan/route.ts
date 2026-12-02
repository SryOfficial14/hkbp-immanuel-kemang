import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

function deteksiPerangkat(ua: string) {
  const lower = ua.toLowerCase();

  let perangkat = "Desktop / Laptop";
  if (/tablet|ipad/i.test(lower)) perangkat = "Tablet";
  else if (/mobile|android|iphone|ipod/i.test(lower)) perangkat = "HP (Mobile)";

  let os = "Lainnya";
  if (lower.includes("android")) os = "Android";
  else if (/iphone|ipad|ipod/i.test(lower)) os = "iOS";
  else if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os")) os = "macOS";
  else if (lower.includes("linux")) os = "Linux";

  let browser = "Lainnya";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("chrome/") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";

  return { perangkat, os, browser };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const halaman = typeof body.halaman === "string" ? body.halaman : "/";

    const ua = request.headers.get("user-agent") || "";
    const { perangkat, os, browser } = deteksiPerangkat(ua);

    const kota = request.headers.get("x-vercel-ip-city");
    const wilayah = request.headers.get("x-vercel-ip-country-region");
    const negara = request.headers.get("x-vercel-ip-country");

    const bagianLokasi = [
      kota ? decodeURIComponent(kota) : null,
      wilayah ? decodeURIComponent(wilayah) : null,
      negara || null,
    ].filter(Boolean);

    const lokasi =
      bagianLokasi.length > 0
        ? bagianLokasi.join(", ")
        : "Lokal / Tidak Terdeteksi";

    const ipRaw =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "-";
    const ipAddress = ipRaw.split(",")[0].trim();

    await supabase.from("pengunjung_web").insert({
      halaman,
      perangkat,
      sistem_operasi: os,
      browser,
      lokasi,
      ip_address: ipAddress,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}