"use client";

import { useState } from "react";

export interface GaleriItem {
  id: number;
  judul: string;
  tanggal?: string;
  deskripsi?: string;
  url_foto: string;
}

export default function GaleriGrid({ items }: { items: GaleriItem[] }) {
  const [selected, setSelected] = useState<GaleriItem | null>(null);

  if (!items || items.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500">
        Belum ada foto kegiatan yang diunggah.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="text-left bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition group focus:outline-none focus:ring-2 focus:ring-amber-400 flex flex-col"
          >
            <div className="aspect-video bg-slate-200 overflow-hidden w-full">
              <img
                src={item.url_foto}
                alt={item.judul}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              {item.tanggal && (
                <p className="text-xs font-medium text-slate-400">
                  {item.tanggal}
                </p>
              )}
              <h2 className="text-lg font-bold text-[#061c33] mt-1 leading-snug group-hover:text-amber-600 transition">
                {item.judul}
              </h2>
              {item.deskripsi && (
                <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-3 whitespace-pre-line">
                  {item.deskripsi}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Modal Lightbox (Foto Ukuran Penuh) */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#061c33] rounded-2xl overflow-hidden shadow-2xl border border-white/10"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup Foto"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center font-bold text-lg transition"
            >
              &times;
            </button>

            <div className="bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={selected.url_foto}
                alt={selected.judul}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>

            <div className="p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-base sm:text-lg">
                  {selected.judul}
                </h3>
                {selected.tanggal && (
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selected.tanggal}
                  </p>
                )}
                {selected.deskripsi && (
                  <p className="text-xs text-slate-300 mt-1.5 whitespace-pre-line">
                    {selected.deskripsi}
                  </p>
                )}
              </div>
              <a
                href={selected.url_foto}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-amber-400 hover:underline shrink-0"
              >
                Buka Ukuran Asli &rarr;
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}