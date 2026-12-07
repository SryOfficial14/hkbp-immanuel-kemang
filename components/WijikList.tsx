"use client";

import { useMemo, useState } from "react";

export interface SintuaInfo {
  nama: string;
  jabatan?: string;
  nomor?: string;
  foto?: string;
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
  data?: WijikItem[];
  items?: WijikItem[];
}

function bersihkanNomorWa(nomor?: string): string {
  if (!nomor) return "";
  let digits = nomor.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  }
  return digits;
}

function ambilInisial(nama: string): string {
  const bersih = nama
    .replace(/^(Pdt|St|Gr|Biv|Diak|C\.?St|C\.?Pdt)\.?\s*/i, "")
    .trim();
  const bagian = bersih.split(/\s+/).filter(Boolean);
  if (bagian.length === 0) return "PG";
  if (bagian.length === 1) return bagian[0].slice(0, 2).toUpperCase();
  return (bagian[0][0] + bagian[1][0]).toUpperCase();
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
          const [namaPart, nomorPart, fotoPart] = entry.split("|");
          return {
            nama: (namaPart || "").trim(),
            nomor: (nomorPart || "").trim(),
            foto: (fotoPart || "").trim(),
          };
        }
        if (entry && typeof entry === "object") {
          return {
            nama: String(entry.nama || "").trim(),
            jabatan: String(entry.jabatan || "").trim(),
            nomor: String(entry.nomor || "").trim(),
            foto: String(entry.foto || "").trim(),
          };
        }
        return { nama: "", nomor: "", foto: "" };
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

  const trimmed = mentah.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((e) => ({
            nama: String(e?.nama || e || "").trim(),
            nomor: String(e?.nomor || "").trim(),
            foto: String(e?.foto || "").trim(),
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
      if (baris.includes("|")) {
        const [nama, nomor, foto] = baris.split("|");
        return [
          {
            nama: nama.trim(),
            nomor: (nomor || "").trim(),
            foto: (foto || "").trim(),
          },
        ];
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
              foto: "",
            };
          }
          return { nama: potongan, nomor: "", foto: "" };
        });
    });
}

export default function WijikList({ data, items }: WijikListProps) {
  const sumberData = useMemo(
    () => (Array.isArray(items) ? items : Array.isArray(data) ? data : []),
    [items, data]
  );
  const [cari, setCari] = useState("");
  const [fotoModal, setFotoModal] = useState<{
    nama: string;
    wijik: string;
    nomor?: string;
    foto: string;
  } | null>(null);

  const dataTerurut = useMemo(() => {
    return [...sumberData].sort((a, b) => {
      const uA = typeof a.urutan === "number" ? a.urutan : 999;
      const uB = typeof b.urutan === "number" ? b.urutan : 999;
      if (uA !== uB) return uA - uB;
      return String(a.nama_wijik || a.nama || "").localeCompare(
        String(b.nama_wijik || b.nama || ""),
        "id"
      );
    });
  }, [sumberData]);

  const daftarTerfilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return dataTerurut;

    return dataTerurut.filter((item) => {
      const namaWijik = (item.nama_wijik || item.nama || "").toLowerCase();
      const wilayah = (item.wilayah || "").toLowerCase();
      const keterangan = (item.keterangan || "").toLowerCase();
      const daftarSintua = normalisasiSintua(item);
      const teksSintua = daftarSintua
        .map((s) => `${s.nama} ${s.jabatan || ""} ${s.nomor || ""}`)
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
          placeholder="Cari nama pengurus, pendeta, jabatan, wijik, atau nomor..."
          className="w-full sm:max-w-md px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#061c33]"
        />
        <p className="text-sm text-slate-600">
          Menampilkan <strong>{daftarTerfilter.length}</strong> dari{" "}
          <strong>{sumberData.length}</strong> kelompok pengurus
        </p>
      </div>

      {daftarTerfilter.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 text-sm">
          Belum ada data pengurus atau wijik yang tersimpan atau sesuai pencarian.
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
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                      Daftar Pengurus / Pelayan ({daftarSintua.length} Orang)
                    </p>

                    {daftarSintua.length > 0 ? (
                      <ul className="space-y-2.5">
                        {daftarSintua.map((s, idx) => {
                          const waDigits = bersihkanNomorWa(s.nomor);
                          const pesanWa = encodeURIComponent(
                            `Horas ${s.nama}, saya jemaat HKBP Immanuel Kemang ingin menghubungi.`
                          );

                          return (
                            <li
                              key={`${item.id}-sintua-${idx}`}
                              className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {s.foto ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFotoModal({
                                        nama: s.nama,
                                        wijik: namaWijik,
                                        nomor: s.nomor,
                                        foto: s.foto!,
                                      })
                                    }
                                    className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400/70 shrink-0 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                                    title={`Lihat foto ${s.nama}`}
                                  >
                                    <img
                                      src={s.foto}
                                      alt={s.nama}
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                ) : (
                                  <div className="w-12 h-12 rounded-full bg-[#061c33] text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
                                    {ambilInisial(s.nama)}
                                  </div>
                                )}

                                <div className="min-w-0">
                                  {s.jabatan && (
                                    <p className="text-[11px] font-bold text-amber-700 truncate">
                                      {s.jabatan}
                                    </p>
                                  )}
                                  <p className="text-sm font-bold text-[#061c33] truncate">
                                    {s.nama}
                                  </p>
                                  {s.nomor ? (
                                    <p className="text-xs text-slate-600 truncate">
                                      WA: {s.nomor}
                                    </p>
                                  ) : (
                                    <p className="text-[11px] text-slate-400">
                                      Nomor belum diisi
                                    </p>
                                  )}
                                </div>
                              </div>

                              {waDigits && (
                                <a
                                  href={`https://wa.me/${waDigits}?text=${pesanWa}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="shrink-0 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition"
                                >
                                  Chat WA
                                </a>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400 italic">
                        Belum ada pengurus terdaftar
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
                    Kontak Koordinator:{" "}
                    <span className="font-medium">{item.kontak}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {fotoModal && (
        <div
          onClick={() => setFotoModal(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl border border-slate-200"
          >
            <div className="aspect-square bg-slate-100 relative">
              <img
                src={fotoModal.foto}
                alt={fotoModal.nama}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setFotoModal(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white font-bold flex items-center justify-center hover:bg-black/80"
                aria-label="Tutup foto"
              >
                &times;
              </button>
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-amber-600 uppercase">
                  {fotoModal.wijik}
                </p>
                <p className="font-bold text-[#061c33]">{fotoModal.nama}</p>
                {fotoModal.nomor && (
                  <p className="text-xs text-slate-500">{fotoModal.nomor}</p>
                )}
              </div>
              {bersihkanNomorWa(fotoModal.nomor) && (
                <a
                  href={`https://wa.me/${bersihkanNomorWa(fotoModal.nomor)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                >
                  Hubungi WA
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}