"use client";

import { useMemo, useState } from "react";

export interface SintuaInfo {
  nama: string;
  nomor?: string;
}

export interface WijikItem {
  id: number | string;
  nama_wijik?: string;
  nama?: string;
  wilayah?: string | null;
  pelayan?: string | null;
  sintua?: string | string[] | SintuaInfo[] | null;
  daftar_sintua?: SintuaInfo[] | string[] | null;
  kontak?: string | null;
  keterangan?: string | null;
  urutan?: number | null;
}

interface WijikListProps {
  data: WijikItem[];
}

function bersihkanNomorWa(nomor?: string): string {
  if (!nomor) return "";
  let digits = nomor.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  }
  return digits;
}

function normalisasiSintua(item: WijikItem): SintuaInfo[] {
  const sumberArray = Array.isArray(item.daftar_sintua)
    ? item.daftar_sintua
    : Array.isArray(item.sintua)
    ? item.sintua
    : null;

  if (sumberArray && sumberArray.length > 0) {
    return sumberArray
      .map((entry) => {
        if (typeof entry === "string") {
          const [namaPart, nomorPart] = entry.split("|");
          return {
            nama: (namaPart || "").trim(),
            nomor: (nomorPart || "").trim(),
          };
        }
        if (entry && typeof entry === "object") {
          return {
            nama: String(entry.nama || "").trim(),
            nomor: String(entry.nomor || "").trim(),
          };
        }
        return { nama: "", nomor: "" };
      })
      .filter((s) => Boolean(s.nama));
  }

  const mentah =
    typeof item.sintua === "string"
      ? item.sintua
      : typeof item.pelayan === "string"
      ? item.pelayan
      : "";

  if (!mentah.trim()) return [];

  // Coba parse jika berupa JSON string
  const trimmed = mentah.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((e) => ({
            nama: String(e?.nama || e || "").trim(),
            nomor: String(e?.nomor || "").trim(),
          }))
          .filter((s) => Boolean(s.nama));
      }
    } catch {
      /* lanjut ke pemisah teks */
    }
  }

  return trimmed
    .split(/\n+/)
    .map((baris) => baris.trim())
    .filter(Boolean)
    .flatMap((baris) => {
      // Jika ada format "Nama (0812...), Nama 2 (0813...)" atau "Nama - 0812..."
      if (baris.includes("|")) {
        const [nama, nomor] = baris.split("|");
        return [{ nama: nama.trim(), nomor: (nomor || "").trim() }];
      }
      return baris
        .split(",")
        .map((potongan) => potongan.trim())
        .filter(Boolean)
        .map((potongan) => {
          const matchKurung = potongan.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
          if (matchKurung) {
            return {
              nama: matchKurung[1].trim(),
              nomor: matchKurung[2].trim(),
            };
          }
          return { nama: potongan, nomor: "" };
        });
    });
}

export default function WijikList({ data }: WijikListProps) {
  const [cari, setCari] = useState("");

  const dataTerurut = useMemo(() => {
    return [...data].sort((a, b) => {
      const uA = typeof a.urutan === "number" ? a.urutan : 999;
      const uB = typeof b.urutan === "number" ? b.urutan : 999;
      if (uA !== uB) return uA - uB;
      return String(a.nama_wijik || a.nama || "").localeCompare(
        String(b.nama_wijik || b.nama || ""),
        "id"
      );
    });
  }, [data]);

  const daftarTerfilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return dataTerurut;

    return dataTerurut.filter((item) => {
      const namaWijik = (item.nama_wijik || item.nama || "").toLowerCase();
      const wilayah = (item.wilayah || "").toLowerCase();
      const keterangan = (item.keterangan || "").toLowerCase();
      const daftarSintua = normalisasiSintua(item);
      const teksSintua = daftarSintua
        .map((s) => `${s.nama} ${s.nomor || ""}`)
        .join(" ")
        .toLowerCase();

      return (
        namaWijik.includes(q) ||
        wilayah.includes(q) ||
        keterangan.includes(q) ||
        teksSintua.includes(q)
      );
    });
  }, [dataTerurut, cari]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama wijik, wilayah, nama sintua, atau nomor..."
          className="w-full sm:max-w-md px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#0b2545]"
        />
        <p className="text-sm text-slate-600">
          Menampilkan <strong>{daftarTerfilter.length}</strong> dari{" "}
          <strong>{data.length}</strong> wijik
        </p>
      </div>

      {daftarTerfilter.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 text-sm">
          Belum ada data wijik yang tersimpan atau sesuai pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {daftarTerfilter.map((item) => {
            const namaWijik = item.nama_wijik || item.nama || "Wijik";
            const daftarSintua = normalisasiSintua(item);

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block px-3 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold text-sm">
                      {namaWijik}
                    </span>
                    {item.wilayah && (
                      <span className="text-xs font-medium text-slate-500 text-right">
                        {item.wilayah}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Daftar Sintua ({daftarSintua.length})
                    </p>

                    {daftarSintua.length > 0 ? (
                      <ul className="space-y-2">
                        {daftarSintua.map((s, idx) => {
                          const waDigits = bersihkanNomorWa(s.nomor);
                          return (
                            <li
                              key={`${item.id}-sintua-${idx}`}
                              className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate">
                                  {s.nama}
                                </p>
                                {s.nomor ? (
                                  <p className="text-xs text-slate-600">
                                    No: {s.nomor}
                                  </p>
                                ) : (
                                  <p className="text-[11px] text-slate-400">
                                    Nomor belum diisi
                                  </p>
                                )}
                              </div>

                              {waDigits && (
                                <a
                                  href={`https://wa.me/${waDigits}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition"
                                >
                                  WA
                                </a>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400 italic">
                        Belum ada sintua terdaftar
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
                    Kontak Wijik: <span className="font-medium">{item.kontak}</span>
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