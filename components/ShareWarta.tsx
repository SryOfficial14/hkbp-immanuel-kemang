"use client";

import { useState } from "react";

interface ShareWartaProps {
  judul: string;
  id: number;
}

export default function ShareWarta({ judul, id }: ShareWartaProps) {
  const [copied, setCopied] = useState(false);

  const url = `https://hkbpimmanuelkemang.web.id/warta/${id}`;
  const waText = encodeURIComponent(
    `*Warta Jemaat HKBP Immanuel Kemang*\n${judul}\n\nBaca selengkapnya:\n${url}`
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert("Gagal menyalin tautan.");
    }
  }

  return (
    <div className="no-print mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
      <a
        href={`https://wa.me/?text=${waText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-500 transition"
      >
        Bagikan ke WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-200 transition"
      >
        {copied ? "Tautan Disalin!" : "Salin Tautan"}
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#061c33] text-white text-xs sm:text-sm font-semibold hover:bg-[#0d355e] transition"
      >
        Cetak / Simpan PDF
      </button>
    </div>
  );
}