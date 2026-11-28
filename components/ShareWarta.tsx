"use client";

import { useState } from "react";

export default function ShareWarta({
  judul,
  id,
}: {
  judul: string;
  id: number;
}) {
  const [copied, setCopied] = useState(false);

  const url = `https://hkbpimmanuelkemang.web.id/warta/${id}`;
  const teksWa = `*Warta Jemaat HKBP Immanuel Kemang*\n\n${judul}\n\nBaca selengkapnya di:\n${url}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(teksWa)}`;

  async function salinLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
      >
        Bagikan ke WhatsApp
      </a>

      <button
        type="button"
        onClick={salinLink}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 transition"
      >
        {copied ? "Link Tersalin!" : "Salin Link"}
      </button>
    </div>
  );
}