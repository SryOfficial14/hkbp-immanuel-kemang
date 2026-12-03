import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";

interface BerkasItem {
  syaratId: string;
  label: string;
  namaFile: string;
  ukuranKb: number;
  urlFile?: string;
}

interface PayloadPelayanan {
  judulLayanan: string;
  labelNamaUtama: string;
  namaUtama: string;
  labelPasanganAtauOrtu: string;
  namaPasanganAtauOrtu?: string;
  wijik: string;
  tanggalTarget?: string;
  noWa: string;
  catatan?: string;
  status: "Diverifikasi" | "Berkas Lengkap" | "Dikonfirmasi";
  berkas: BerkasItem[];
}

const DEFAULT_EMAIL_SEKRETARIAT = "suryaadipratamasianturi@gmail.com";
const DEFAULT_WA_ULUAN = "6281373673023";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buatTemplateEmailHkbp(
  data: PayloadPelayanan,
  waktuKirim: string
): string {
  const barisBerkas =
    data.berkas.length > 0
      ? data.berkas
          .map(
            (b, idx) => `
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#334155;width:36px;text-align:center;font-weight:700;">${idx + 1}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#061c33;font-weight:700;">${escapeHtml(b.label)}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#475569;">
              ${
                b.urlFile
                  ? `<a href="${escapeHtml(b.urlFile)}" target="_blank" style="color:#1d4ed8;text-decoration:none;font-weight:600;">${escapeHtml(b.namaFile)} (${b.ukuranKb} KB) &rarr;</a>`
                  : `${escapeHtml(b.namaFile)} (${b.ukuranKb} KB)`
              }
            </td>
          </tr>`
          )
          .join("")
      : `
          <tr>
            <td colspan="3" style="padding:12px;font-size:13px;color:#64748b;text-align:center;font-style:italic;">
              Belum ada berkas terlampir.
            </td>
          </tr>`;

  return `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(data.judulLayanan)} - HKBP Immanuel Kemang</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #cbd5e1;box-shadow:0 8px 24px rgba(6,28,51,0.08);">
          
          <!-- HEADER TEMA HKBP -->
          <tr>
            <td style="background:linear-gradient(135deg,#041424 0%,#061c33 60%,#12355b 100%);padding:28px 32px;text-align:left;">
              <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#fbbf24;">
                LAYANAN ADMINISTRASI &amp; PELAYANAN JEMAAT
              </p>
              <h1 style="margin:6px 0 4px 0;font-size:22px;font-weight:800;color:#ffffff;line-height:1.3;">
                HKBP Immanuel Kemang
              </h1>
              <p style="margin:0;font-size:12px;color:#cbd5e1;">
                Resort Agape Pangkalan Kerinci &bull; ${escapeHtml(waktuKirim)}
              </p>
            </td>
          </tr>

          <!-- AKSEN GARIS MOTIF ULOS -->
          <tr>
            <td style="height:5px;background:repeating-linear-gradient(90deg,#fbbf24 0px,#fbbf24 18px,#061c33 18px,#061c33 24px,#1d4ed8 24px,#1d4ed8 32px);"></td>
          </tr>

          <!-- JENIS LAYANAN & STATUS -->
          <tr>
            <td style="padding:24px 32px 12px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:6px 12px;border-radius:8px;background-color:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-size:12px;font-weight:800;text-transform:uppercase;">
                      ${escapeHtml(data.judulLayanan)}
                    </span>
                  </td>
                  <td align="right">
                    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:#fef3c7;border:1px solid #fcd34d;color:#92400e;font-size:11px;font-weight:800;">
                      Status: ${escapeHtml(data.status)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 1. DATA FORMULIR (SESUAI SUSUNAN FORM) -->
          <tr>
            <td style="padding:12px 32px 16px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px;color:#b45309;">
                1. Data Formulir Pendaftaran
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;border-collapse:separate;">
                <tr>
                  <td style="padding:10px 14px;background-color:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:42%;font-weight:600;">${escapeHtml(data.labelNamaUtama)}</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#061c33;font-weight:700;">${escapeHtml(data.namaUtama)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background-color:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;font-weight:600;">${escapeHtml(data.labelPasanganAtauOrtu)}</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#061c33;font-weight:600;">${escapeHtml(data.namaPasanganAtauOrtu || "-")}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background-color:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;font-weight:600;">Wijik / Asal Jemaat</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#061c33;font-weight:600;">${escapeHtml(data.wijik)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background-color:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;font-weight:600;">Rencana Tanggal Pelayanan</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#061c33;">${escapeHtml(data.tanggalTarget || "-")}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background-color:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;font-weight:600;">Nomor WhatsApp Aktif</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#061c33;font-weight:600;">${escapeHtml(data.noWa)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background-color:#f8fafc;font-size:13px;color:#64748b;font-weight:600;vertical-align:top;">Catatan / Keterangan Tambahan</td>
                  <td style="padding:10px 14px;font-size:13px;color:#334155;line-height:1.5;">${escapeHtml(data.catatan || "-")}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 2. BERKAS TERLAMPIR -->
          <tr>
            <td style="padding:8px 32px 24px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px;color:#b45309;">
                2. Berkas Persyaratan Terunggah (${data.berkas.length} File)
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;border-collapse:separate;">
                <thead>
                  <tr style="background-color:#061c33;color:#fbbf24;">
                    <th style="padding:9px 12px;font-size:11px;text-align:center;">No</th>
                    <th style="padding:9px 12px;font-size:11px;text-align:left;">Jenis Dokumen</th>
                    <th style="padding:9px 12px;font-size:11px;text-align:left;">File / Tautan</th>
                  </tr>
                </thead>
                <tbody>
                  ${barisBerkas}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 32px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#475569;font-weight:600;">
                Email ini dikirim otomatis oleh Portal HKBP Immanuel Kemang.
              </p>
              <p style="margin:4px 0 0 0;font-size:11px;color:#94a3b8;">
                Status lanjutan: Diverifikasi &rarr; Berkas Lengkap &rarr; Dikonfirmasi (melalui Dashboard Admin).
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

async function kirimNotifikasiWaCallMeBot(data: PayloadPelayanan) {
  const apiKey = process.env.CALLMEBOT_APIKEY;
  const targetWa = (process.env.WA_ADMIN_NUMBER || DEFAULT_WA_ULUAN).replace(
    /[^0-9]/g,
    ""
  );
  if (!apiKey || !targetWa) return false;

  const pesan =
    `*Pemberitahuan Pelayanan Baru – HKBP Immanuel Kemang*\n\n` +
    `Ada pendaftaran baru yang masuk:\n` +
    `- Layanan: *${data.judulLayanan}*\n` +
    `- Pemohon: ${data.namaUtama} (${data.wijik})\n` +
    `- Berkas: ${data.berkas.length} file terunggah\n` +
    `- Status: ${data.status}\n\n` +
    `Silakan cek Email Sekretariat atau Dashboard Admin untuk meninjau berkas lengkap.`;

  const url =
    "https://api.callmebot.com/whatsapp.php?phone=" +
    encodeURIComponent(targetWa) +
    "&text=" +
    encodeURIComponent(pesan) +
    "&apikey=" +
    encodeURIComponent(apiKey);

  try {
    const res = await fetch(url, { method: "GET", cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PayloadPelayanan;

    if (!body.namaUtama || !body.judulLayanan || !body.noWa) {
      return NextResponse.json(
        { ok: false, message: "Data wajib belum lengkap." },
        { status: 400 }
      );
    }

    const waktuKirim = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(new Date());

    const htmlEmail = buatTemplateEmailHkbp(body, waktuKirim);

    let emailTerkirim = false;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const emailTujuan = process.env.EMAIL_GEREJA || DEFAULT_EMAIL_SEKRETARIAT;

    if (smtpUser && smtpPass && emailTujuan) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Portal HKBP Immanuel Kemang" <${smtpUser}>`,
        to: emailTujuan,
        subject: `[${body.judulLayanan}] ${body.namaUtama} (${body.wijik})`,
        html: htmlEmail,
      });
      emailTerkirim = true;
    }

    const waTerkirim = await kirimNotifikasiWaCallMeBot(body);

    return NextResponse.json({
      ok: true,
      emailTerkirim,
      waTerkirim,
    });
  } catch (err: unknown) {
    const pesan =
      err instanceof Error ? err.message : "Gagal memproses pengiriman.";
    return NextResponse.json({ ok: false, message: pesan }, { status: 500 });
  }
}