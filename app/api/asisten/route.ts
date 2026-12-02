import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

interface RiwayatPesan {
  pengirim: "asisten" | "user";
  teks: string;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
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
      ? body.riwayat.slice(-8)
      : [];

    if (!pesanBaru) {
      return NextResponse.json({ jawaban: "Silakan tuliskan pertanyaan Anda." });
    }

    // Ambil data asli gereja dari Supabase secara realtime
    const [resJadwal, resWarta, resWijik, resStat] = await Promise.all([
      supabase
        .from("jadwal_ibadah")
        .select("nama_ibadah, hari, waktu, bahasa, keterangan")
        .order("id", { ascending: true }),
      supabase
        .from("warta_jemaat")
        .select("judul, tanggal, isi")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("wijik")
        .select("nama_wijik, wilayah, pelayan, sintua, kontak")
        .order("id", { ascending: true }),
      supabase.from("statistik_jemaat").select("*").limit(1).maybeSingle(),
    ]);

    const konteksGereja = `
Kamu adalah Asisten Virtual resmi gereja HKBP Immanuel Kemang (Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan, Riau).
Gaya bahasa: Ramah, sopan, hangat, menggunakan sapaan "Horas" atau "Syalom" jika sesuai, dan jawab dengan jelas, ringkas, serta langsung ke inti pertanyaan.
Jika pengunjung menyapa ("halo", "pagi", "terima kasih") atau bertanya hal umum, jawab secara alami layaknya asisten manusia yang ramah.
Jika pengunjung bertanya tentang gereja, gunakan DATA REALTIME GEREJA di bawah ini (jangan mengarang jadwal atau angka yang tidak ada di data):

[DATA JADWAL IBADAH]
${JSON.stringify(resJadwal.data || [])}

[DATA WARTA JEMAAT TERBARU]
${JSON.stringify(resWarta.data || [])}

[DATA WIJIK & PELAYAN]
${JSON.stringify(resWijik.data || [])}

[DATA STATISTIK JEMAAT]
${JSON.stringify(resStat.data || {})}

[HALAMAN WEBSITE YANG TERSEDIA]
- Beranda & Jadwal Ibadah: /#jadwal
- Lokasi & Peta Gereja: /#lokasi
- Warta Jemaat & PDF Tingting: /warta
- Daftar Wijik & Pelayan: /wijik
- Galeri Kegiatan: /galeri
- Permohonan Doa & Ucapan Syukur (terhubung WhatsApp): /doa
- Almanak HKBP Realtime (warna liturgi, topik, ayat): /kalender
- Pendaftaran Pelayanan (Baptis, Sidi, Nikah, dll): /pelayanan
- Kontak langsung Uluan: tombol hijau "Hubungi Uluan" di pojok kiri bawah website.

Aturan tambahan:
- Jawab dalam bahasa Indonesia yang natural (boleh sesekali sisipkan sapaan Batak yang sopan seperti Horas / Mauliate jika cocok).
- Jangan gunakan format markdown yang berlebihan (seperti heading ##). Gunakan paragraf pendek atau poin strip (-) saja agar rapi di kotak chat kecil.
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
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: konteksGereja }],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!resGemini.ok) {
      return NextResponse.json(
        {
          jawaban:
            "Maaf, asisten sedang sibuk sebentar. Silakan coba kirim ulang pertanyaan Anda.",
        },
        { status: 200 }
      );
    }

    const dataGemini = await resGemini.json();
    const jawaban =
      dataGemini?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Maaf, saya belum bisa memproses jawaban saat ini. Silakan coba lagi.";

    return NextResponse.json({ jawaban });
  } catch {
    return NextResponse.json(
      {
        jawaban:
          "Terjadi gangguan koneksi ke asisten. Silakan coba beberapa saat lagi.",
      },
      { status: 200 }
    );
  }
}