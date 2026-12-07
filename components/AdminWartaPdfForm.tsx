"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const BATAS_PDF_KB = 500;
const BATAS_PDF_BYTE = BATAS_PDF_KB * 1024;

interface AdminWartaPdfFormProps {
  onSuccess?: () => void;
}

export default function AdminWartaPdfForm({
  onSuccess,
}: AdminWartaPdfFormProps) {
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [isi, setIsi] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPesan("");

    try {
      let filePdfUrl: string | null = null;

      if (pdfFile) {
        if (pdfFile.type !== "application/pdf") {
          setPesan("Error: File yang diunggah harus berformat PDF (.pdf).");
          setLoading(false);
          return;
        }

        if (pdfFile.size > BATAS_PDF_BYTE) {
          setPesan(
            `Error: Ukuran PDF terlalu besar (${Math.round(
              pdfFile.size / 1024
            )} KB). Maksimal ${BATAS_PDF_KB} KB.`
          );
          setLoading(false);
          return;
        }

        const safeName = pdfFile.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const filePath = `${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("warta-pdf")
          .upload(filePath, pdfFile, {
            contentType: "application/pdf",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Gagal upload PDF: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from("warta-pdf")
          .getPublicUrl(filePath);

        filePdfUrl = urlData.publicUrl;
      }

      const { error: insertError } = await supabase
        .from("warta_jemaat")
        .insert([
          {
            judul: judul.trim(),
            tanggal: tanggal.trim() || null,
            isi:
              isi.trim() ||
              "Silakan baca atau unduh dokumen Warta Jemaat & Tingting lengkap pada tampilan PDF di bawah ini.",
            file_pdf_url: filePdfUrl,
          },
        ]);

      if (insertError) {
        throw new Error(`Gagal menyimpan warta: ${insertError.message}`);
      }

      setJudul("");
      setTanggal("");
      setIsi("");
      setPdfFile(null);
      setPesan("Warta Jemaat (PDF) berhasil dipublikasikan!");
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan.";
      setPesan(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
    >
      <h2 className="text-lg font-bold text-[#061c33]">
        Upload Warta Jemaat &amp; Tingting (PDF)
      </h2>

      {pesan && (
        <div
          className={`p-3 rounded-lg text-sm ${
            pesan.startsWith("Error")
              ? "bg-red-50 text-red-700 border border-red-200"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          {pesan}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Judul Warta *
          </label>
          <input
            type="text"
            required
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Contoh: Warta Jemaat – Minggu XXV Dung Trinitatis"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tanggal Minggu *
          </label>
          <input
            type="text"
            required
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            placeholder="Contoh: 22 November 2026"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          File PDF Warta Jemaat (.pdf, maks {BATAS_PDF_KB} KB) *
        </label>
        <input
          type="file"
          accept="application/pdf"
          required
          onChange={(e) => {
            const file = e.target.files?.[0] || null;
            if (file && file.size > BATAS_PDF_BYTE) {
              setPesan(
                `Error: Ukuran PDF "${file.name}" terlalu besar (${Math.round(
                  file.size / 1024
                )} KB). Maksimal ${BATAS_PDF_KB} KB.`
              );
              e.target.value = "";
              setPdfFile(null);
              return;
            }
            setPesan("");
            setPdfFile(file);
          }}
          className="w-full text-sm text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#061c33] file:text-white hover:file:bg-[#0d355e]"
        />
        <p className="text-xs text-slate-400 mt-1">
          Unggah file PDF resmi Warta &amp; Tingting (berisi Acara Minggu,
          Parhobas, Ulang Tahun, Pelean, dll).
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Ringkasan / Catatan Singkat (Opsional)
        </label>
        <textarea
          rows={3}
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          placeholder="Contoh: Topik Minggu: Hamonangan Ni Partigor Di Ari Parpudi (Maleakhi 3:13-18)..."
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300 transition disabled:opacity-50"
      >
        {loading ? "Mengunggah PDF..." : "Publikasikan Warta PDF"}
      </button>
    </form>
  );
}