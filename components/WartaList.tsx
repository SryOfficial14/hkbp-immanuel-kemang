"use client";

import { useState } from "react";
import Link from "next/link";

export interface WartaItem {
  id: number;
  judul: string;
  tanggal?: string;
  isi: string;
  created_at?: string;
}

export default function WartaList({ items }: { items: WartaItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = items.filter((item) => {
    const keyword = query.toLowerCase().trim();
    if (!keyword) return true;
    return (
      item.judul.toLowerCase().includes(keyword) ||
      item.isi.toLowerCase().includes(keyword) ||
      (item.tanggal && item.tanggal.toLowerCase().includes(keyword))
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
            placeholder="Cari judul atau isi warta..."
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
          {items.length} warta
        </p>
      </div>

      {/* Daftar Warta */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-slate-400 mb-2">
                  {item.tanggal ||
                    (item.created_at
                      ? new Date(item.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      : "")}
                </p>
                <h2 className="text-lg font-bold text-[#061c33] leading-snug">
                  {item.judul}
                </h2>
                <p className="text-sm text-slate-600 mt-3 line-clamp-4 leading-relaxed whitespace-pre-line">
                  {item.isi}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100">
                <Link
                  href={`/warta/${item.id}`}
                  className="text-sm font-semibold text-amber-600 hover:text-[#061c33] transition"
                >
                  Baca Selengkapnya &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl p-10 border border-slate-200 text-center text-slate-500 text-sm">
          {query
            ? `Tidak ada warta yang cocok dengan kata kunci "${query}".`
            : "Belum ada warta jemaat yang dipublikasikan."}
        </div>
      )}
    </div>
  );
}