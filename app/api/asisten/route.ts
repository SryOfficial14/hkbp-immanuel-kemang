import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

interface RiwayatPesan {
  pengirim: "asisten" | "user";
  teks: string;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          jawaban:
            "Asisten AI belum aktif karena GEMINI_API_KEY belum dipasang di server.",
        },
        { status: 200 }
      );
    }

    const body = await request.json();
    const pesanBaru: string = (body.pesan || "").trim();
    const riwayat: RiwayatPesan[] = Array.isArray(body.riwayat)
      ? body.riwayat.slice(-4)
      : [];

    if (!pesanBaru) {
      return NextResponse.json({ jawaban: "Silakan tuliskan pertanyaan Anda." });
    }

    const [resJadwal, resWarta, resWijik, resStat] = await Promise.all([
      supabase
        .from("jadwal_ibadah")
        .select("nama_ibadah, hari, waktu, bahasa")
        .order("id", { ascending: true }),
      supabase
        .from("warta_jemaat")
        .select("judul, tanggal")
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("wijik")
        .select("nama_wijik, wilayah, pelayan, sintua")
        .order("id", { ascending: true }),
      supabase.from("statistik_jemaat").select("*").limit(1).maybeSingle(),
    ]);

    const konteksGereja = `
Kamu adalah Asisten Virtual resmi gereja HKBP Immanuel Kemang (Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan).
Jawab singkat, jelas, ramah, dan langsung ke inti dalam bahasa Indonesia (boleh pakai sapaan Horas/Syalom).
Jika menyapa ("halo", "pagi", "kamu siapa", dll), balas ramah dan tawarkan bantuan seputar gereja.
Jika bertanya soal gereja, pakai data berikut apa adanya:
- Jadwal Ibadah: ${JSON.stringify(resJadwal.data || [])}
- Warta Terbaru: ${JSON.stringify(resWarta.data || [])}
- Wijik & Pelayan: ${JSON.stringify(resWijik.data || [])}
- Statistik Jemaat: ${JSON.stringify(resStat.data || {})}
- Rute web: Beranda (/), Jadwal (/#jadwal), Warta (/warta), Wijik (/wijik), Galeri (/galeri), Doa (/doa), Donasi (/donasi), Kalender (/kalender), Pelayanan (/pelayanan), Lokasi (/#lokasi).
`.trim();

    const contents = [
      ...riwayat.map((item) => ({
        role: item.pengirim === "user" ? "user" : "model",
        parts: [{ text: item.teks }],
      })),
      {
        role: "user",
        parts: [{ text: pesanBaru }],
      },
    ];

    const resGemini = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: konteksGereja }],
          },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 350,
          },
        }),
      }
    );

    const dataGemini = await resGemini.json().catch(() => null);

    if (!resGemini.ok) {
      return NextResponse.json(
        {
          jawaban: `Gagal memuat respons AI: ${
            dataGemini?.error?.message || `HTTP ${resGemini.status}`
          }`,
        },
        { status: 200 }
      );
    }

    const jawaban =
      dataGemini?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Maaf, belum ada jawaban. Silakan coba lagi.";

    return NextResponse.json({ jawaban });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Terjadi kesalahan.";
    return NextResponse.json(
      { jawaban: `Gangguan koneksi asisten: ${msg}` },
      { status: 200 }
    );
  }
}