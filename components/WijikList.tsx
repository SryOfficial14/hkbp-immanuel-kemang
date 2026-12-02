"use client";

import { useMemo, useState } from "react";

export interface WijikItem {
  id: number | string;
  nama_wijik?: string;
  nama?: string;
  wilayah?: string | null;
  pelayan?: string | null;
  sintua?: string | string[] | null;
  nama_sintua?: string | string[] | null;
  koordinator?: string | null;
  kontak?: string | null;
  keterangan?: string | null;
}

interface WijikListProps {
  data: WijikItem[];
}

function ekstrakDaftarSintua(item: WijikItem): string[] {
  const sumber = item.sintua ?? item.nama_sintua ?? item.koordinator ?? item.pelayan ?? "";

  if (Array.isArray(sumber)) {
    return sumber.map((s) => String(s).trim()).filter(Boolean);
  }

  if (typeof sumber === "string") {
    return sumber
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [];
}

export default function WijikList({ data }: WijikListProps) {
  const [cari, setCari] = useState("");

  const daftarTerfilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return data;

    return data.filter((item) => {
      const namaWijik = (item.nama_wijik || item.nama || "").toLowerCase();
      const wilayah = (item.wilayah || "").toLowerCase();
      const pelayan = (item.pelayan || "").toLowerCase();
      const keterangan = (item.keterangan || "").toLowerCase();
      const sintuaList = ekstrakDaftarSintua(item)
        .join(" ")
        .toLowerCase();

      return (
        namaWijik.includes(q) ||
        wilayah.includes(q) ||
        pelayan.includes(q) ||
        keterangan.includes(q) ||
        sintuaList.includes(q)
      );
    });
  }, [data, cari]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama wijik, wilayah, atau sintua..."
          className="w-full sm:max-w-md px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#0b2545]"
        />
        <p className="text-sm text-slate-600">
          Menampilkan <strong>{daftarTerfilter.length}</strong> dari{" "}
          <strong>{data.length}</strong> wijik
        </p>
      </div>

      {daftarTerfilter.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 text-sm">
          Belum ada data wijik yang cocok atau tersimpan.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {daftarTerfilter.map((item) => {
            const namaWijik = item.nama_wijik || item.nama || "Wijik";
            const daftarSintua = ekstrakDaftarSintua(item);

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block px-3 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold text-sm">
                      {namaWijik}
                    </span>
                    {item.wilayah && (
                      <span className="text-xs font-medium text-slate-500">
                        {item.wilayah}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Sintua / Pelayan ({daftarSintua.length})
                    </p>
                    {daftarSintua.length > 0 ? (
                      <ul className="space-y-1.5">
                        {daftarSintua.map((namaSintua, idx) => (
                          <li
                            key={`${item.id}-sintua-${idx}`}
                            className="text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5"
                          >
                            {namaSintua}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400 italic">
                        Belum ada data sintua
                      </p>
                    )}
                  </div>

                  {item.keterangan && (
                    <p className="text-xs text-slate-600 pt-1">
                      {item.keterangan}
                    </p>
                  )}
                </div>

                {item.kontak && (
                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
                    Kontak: <span className="font-medium">{item.kontak}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}