"use client";

import { useState } from "react";

export interface WijikItem {
  id: number;
  nama_wijik: string;
  wilayah: string;
  sintua: string;
  kontak?: string;
}

function formatWaLink(kontak: string, namaWijik: string, sintua: string) {
  const digits = kontak.replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const pesan = `Horas, selamat pagi/siang/malam ${sintua} (${namaWijik} HKBP Immanuel Kemang). Saya ingin bertanya terkait pelayanan jemaat.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(pesan)}`;
}

export default function WijikList({ items }: { items: WijikItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = items.filter((item) => {
    const keyword = query.toLowerCase().trim();
    if (!keyword) return true;
    return (
      item.nama_wijik.toLowerCase().includes(keyword) ||
      item.wilayah.toLowerCase().includes(keyword) ||
      item.sintua.toLowerCase().includes(keyword)
    );
  });

  return (
    <div>
      {/* Kolom Pencarian */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama wijik, wilayah, atau sintua..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-sm"
            >
              &times;
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Menampilkan <span className="font-semibold text-[#061c33]">{filtered.length}</span> dari{" "}
          {items.length} wijik
        </p>
      </div>

      {/* Daftar Wijik */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const waUrl = item.kontak
              ? formatWaLink(item.kontak, item.nama_wijik, item.sintua)
              : null;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 mb-3">
                    {item.nama_wijik}
                  </span>
                  <h2 className="text-lg font-bold text-[#061c33] leading-snug">
                    {item.wilayah}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2">
                    <span className="text-slate-400">Sintua / Koordinator:</span>{" "}
                    <span className="font-semibold text-slate-800">{item.sintua}</span>
                  </p>
                  {item.kontak && (
                    <p className="text-xs text-slate-500 mt-1">
                      Kontak: {item.kontak}
                    </p>
                  )}
                </div>

                {waUrl && (
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
                    >
                      Hubungi via WhatsApp
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl p-10 border border-slate-200 text-center text-slate-500 text-sm">
          {query
            ? `Tidak ada data wijik yang cocok dengan "${query}".`
            : "Belum ada data wijik yang ditambahkan."}
        </div>
      )}
    </div>
  );
}