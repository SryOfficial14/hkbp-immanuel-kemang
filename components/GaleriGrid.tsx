"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  DAFTAR_REAKSI,
  MAP_REAKSI,
  type GaleriKomentarRow,
  type GaleriReaksiRow,
  type JenisReaksi,
  deteksiTabelGaleriInteraksiBelumSiap,
  formatWaktuKomentar,
  getOrCreateVisitorId,
} from "@/lib/galeri";
import {
  LocateFixed,
  Lock,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  SmilePlus,
  X,
} from "lucide-react";

export interface GaleriItem {
  id: number;
  judul: string;
  tanggal?: string;
  deskripsi?: string;
  url_foto: string;
}

interface LokasiAktif {
  nama: string;
  metode: "gps" | "ip";
}

const COOLDOWN_MS = 10_000;

export default function GaleriGrid({ items }: { items: GaleriItem[] }) {
  const [selected, setSelected] = useState<GaleriItem | null>(null);
  const [visitorId, setVisitorId] = useState<string>("");
  const [tabelSiap, setTabelSiap] = useState<boolean>(true);

  const [reaksiList, setReaksiList] = useState<GaleriReaksiRow[]>([]);
  const [komentarList, setKomentarList] = useState<GaleriKomentarRow[]>([]);
  const [pickerCardId, setPickerCardId] = useState<number | null>(null);
  const [pickerModalOpen, setPickerModalOpen] = useState<boolean>(false);

  // State lokasi & komentar
  const [lokasiAktif, setLokasiAktif] = useState<LokasiAktif | null>(null);
  const [mendeteksiLokasi, setMendeteksiLokasi] = useState<boolean>(false);
  const [pesanLokasi, setPesanLokasi] = useState<string>("");

  const [nama, setNama] = useState<string>("");
  const [komentar, setKomentar] = useState<string>("");
  const [honeypot, setHoneypot] = useState<string>("");
  const [mengirimKomentar, setMengirimKomentar] = useState<boolean>(false);
  const [pesanKomentar, setPesanKomentar] = useState<{
    tipe: "ok" | "err";
    teks: string;
  } | null>(null);
  const lastSubmitRef = useRef<number>(0);

  const muatInteraksi = useCallback(async () => {
    try {
      const [resReaksi, resKomentar] = await Promise.all([
        supabase
          .from("galeri_reaksi")
          .select("id, galeri_id, visitor_id, emoji, created_at"),
        supabase
          .from("galeri_komentar")
          .select(
            "id, galeri_id, nama, lokasi, metode_lokasi, komentar, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(300),
      ]);

      if (
        deteksiTabelGaleriInteraksiBelumSiap(resReaksi.error) ||
        deteksiTabelGaleriInteraksiBelumSiap(resKomentar.error)
      ) {
        setTabelSiap(false);
        return;
      }

      setTabelSiap(true);
      if (!resReaksi.error && Array.isArray(resReaksi.data)) {
        setReaksiList(resReaksi.data as GaleriReaksiRow[]);
      }
      if (!resKomentar.error && Array.isArray(resKomentar.data)) {
        setKomentarList(resKomentar.data as GaleriKomentarRow[]);
      }
    } catch {
      /* Biarkan state sebelumnya */
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    const timer = setTimeout(() => {
      if (!aktif) return;
      setVisitorId(getOrCreateVisitorId());
      void muatInteraksi();
    }, 0);

    const channel = supabase
      .channel("galeri-interaksi-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "galeri_reaksi" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const baru = payload.new as GaleriReaksiRow;
            setReaksiList((prev) => {
              const bersih = prev.filter(
                (r) =>
                  r.id !== baru.id &&
                  !(
                    r.galeri_id === baru.galeri_id &&
                    r.visitor_id === baru.visitor_id
                  )
              );
              return [...bersih, baru];
            });
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const updated = payload.new as GaleriReaksiRow;
            setReaksiList((prev) =>
              prev.map((r) => (r.id === updated.id ? updated : r))
            );
          } else if (payload.eventType === "DELETE" && payload.old) {
            const idHapus = Number(
              (payload.old as Record<string, unknown>).id
            );
            setReaksiList((prev) => prev.filter((r) => r.id !== idHapus));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "galeri_komentar" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const baru = payload.new as GaleriKomentarRow;
            setKomentarList((prev) => {
              if (prev.some((k) => k.id === baru.id)) return prev;
              return [baru, ...prev];
            });
          } else if (payload.eventType === "DELETE" && payload.old) {
            const idHapus = Number(
              (payload.old as Record<string, unknown>).id
            );
            setKomentarList((prev) => prev.filter((k) => k.id !== idHapus));
          }
        }
      )
      .subscribe();

    return () => {
      aktif = false;
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [muatInteraksi]);

  // Tutup picker saat klik di luar
  useEffect(() => {
    function handleOutside() {
      setPickerCardId(null);
      setPickerModalOpen(false);
    }
    window.addEventListener("click", handleOutside);
    return () => window.removeEventListener("click", handleOutside);
  }, []);

  const ringkasanPerFoto = useMemo(() => {
    const peta = new Map<
      number,
      {
        total: number;
        counts: Partial<Record<JenisReaksi, number>>;
        myEmoji: JenisReaksi | null;
        topEmojis: JenisReaksi[];
        jumlahKomentar: number;
      }
    >();

    for (const item of items) {
      peta.set(item.id, {
        total: 0,
        counts: {},
        myEmoji: null,
        topEmojis: [],
        jumlahKomentar: 0,
      });
    }

    for (const r of reaksiList) {
      let entry = peta.get(r.galeri_id);
      if (!entry) {
        entry = {
          total: 0,
          counts: {},
          myEmoji: null,
          topEmojis: [],
          jumlahKomentar: 0,
        };
        peta.set(r.galeri_id, entry);
      }
      entry.total += 1;
      entry.counts[r.emoji] = (entry.counts[r.emoji] || 0) + 1;
      if (visitorId && r.visitor_id === visitorId) {
        entry.myEmoji = r.emoji;
      }
    }

    for (const k of komentarList) {
      let entry = peta.get(k.galeri_id);
      if (!entry) {
        entry = {
          total: 0,
          counts: {},
          myEmoji: null,
          topEmojis: [],
          jumlahKomentar: 0,
        };
        peta.set(k.galeri_id, entry);
      }
      entry.jumlahKomentar += 1;
    }

    for (const entry of peta.values()) {
      entry.topEmojis = (
        Object.entries(entry.counts) as [JenisReaksi, number][]
      )
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([emoji]) => emoji);
    }

    return peta;
  }, [items, reaksiList, komentarList, visitorId]);

  const komentarFotoAktif = useMemo(() => {
    if (!selected) return [];
    return komentarList.filter((k) => k.galeri_id === selected.id);
  }, [selected, komentarList]);

  async function handleToggleReaksi(galeriId: number, emoji: JenisReaksi) {
    setPickerCardId(null);
    setPickerModalOpen(false);

    if (!tabelSiap) {
      setPesanKomentar({
        tipe: "err",
        teks: "Tabel interaksi galeri belum aktif di Supabase. Jalankan supabase/galeri_interaksi_setup.sql terlebih dahulu.",
      });
      return;
    }

    const activeVisitor = visitorId || getOrCreateVisitorId();
    if (!visitorId) setVisitorId(activeVisitor);

    const existing = reaksiList.find(
      (r) => r.galeri_id === galeriId && r.visitor_id === activeVisitor
    );

    if (existing && existing.emoji === emoji) {
      // Batalkan reaksi jika diklik ulang
      setReaksiList((prev) => prev.filter((r) => r.id !== existing.id));
      await supabase.from("galeri_reaksi").delete().eq("id", existing.id);
      return;
    }

    if (existing) {
      // Ganti reaksi
      setReaksiList((prev) =>
        prev.map((r) => (r.id === existing.id ? { ...r, emoji } : r))
      );
      await supabase
        .from("galeri_reaksi")
        .update({ emoji, updated_at: new Date().toISOString() })
        .eq("id", existing.id);
      return;
    }

    // Reaksi baru
    const { data, error } = await supabase
      .from("galeri_reaksi")
      .insert([
        {
          galeri_id: galeriId,
          visitor_id: activeVisitor,
          emoji,
        },
      ])
      .select("id, galeri_id, visitor_id, emoji, created_at")
      .single();

    if (error) {
      if (deteksiTabelGaleriInteraksiBelumSiap(error)) {
        setTabelSiap(false);
      }
      return;
    }

    if (data) {
      const baru = data as GaleriReaksiRow;
      setReaksiList((prev) => {
        const bersih = prev.filter(
          (r) =>
            !(
              r.galeri_id === baru.galeri_id &&
              r.visitor_id === baru.visitor_id
            )
        );
        return [...bersih, baru];
      });
    }
  }

  async function deteksiViaIpFallback(): Promise<boolean> {
    try {
      const res = await fetch("/api/lokasi", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        lokasi?: string;
        metode?: "gps" | "ip";
      };
      if (data.ok && data.lokasi) {
        setLokasiAktif({ nama: data.lokasi, metode: data.metode || "ip" });
        setPesanLokasi(
          `Lokasi terdeteksi otomatis via IP: ${data.lokasi}. Kolom Nama & Komentar sekarang terbuka.`
        );
        return true;
      }
    } catch {
      /* lanjut pesan error */
    }
    setPesanLokasi(
      "Lokasi belum berhasil dideteksi. Pastikan koneksi internet aktif lalu coba lagi."
    );
    return false;
  }

  async function handleAktifkanLokasiGps() {
    setMendeteksiLokasi(true);
    setPesanLokasi("");
    setPesanKomentar(null);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      await deteksiViaIpFallback();
      setMendeteksiLokasi(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `/api/lokasi?lat=${encodeURIComponent(
              String(latitude)
            )}&lon=${encodeURIComponent(String(longitude))}`,
            { cache: "no-store" }
          );
          const data = (await res.json()) as {
            ok?: boolean;
            lokasi?: string;
            metode?: "gps" | "ip";
          };

          if (data.ok && data.lokasi) {
            setLokasiAktif({
              nama: data.lokasi,
              metode: data.metode || "gps",
            });
            setPesanLokasi(
              `Lokasi terdeteksi: ${data.lokasi}. Kolom Nama & Komentar sekarang terbuka.`
            );
          } else {
            await deteksiViaIpFallback();
          }
        } catch {
          await deteksiViaIpFallback();
        } finally {
          setMendeteksiLokasi(false);
        }
      },
      async () => {
        // Jika izin GPS ditolak/timeout, otomatis gunakan Opsi B (IP lookup tanpa pop-up)
        setPesanLokasi(
          "Izin GPS tidak diberikan. Mencoba deteksi lokasi otomatis dari IP..."
        );
        await deteksiViaIpFallback();
        setMendeteksiLokasi(false);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 }
    );
  }

  async function handleAktifkanLokasiIp() {
    setMendeteksiLokasi(true);
    setPesanLokasi("");
    setPesanKomentar(null);
    await deteksiViaIpFallback();
    setMendeteksiLokasi(false);
  }

  async function handleKirimKomentar(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setPesanKomentar(null);

    // Filter bot honeypot
    if (honeypot.trim().length > 0) return;

    if (!lokasiAktif) {
      setPesanKomentar({
        tipe: "err",
        teks: "Silakan aktifkan lokasi terlebih dahulu untuk membuka kolom komentar.",
      });
      return;
    }

    if (!tabelSiap) {
      setPesanKomentar({
        tipe: "err",
        teks: "Tabel komentar galeri belum aktif. Jalankan supabase/galeri_interaksi_setup.sql di Supabase SQL Editor.",
      });
      return;
    }

    const namaBersih = nama.trim();
    const komentarBersih = komentar.trim();
    if (!namaBersih || !komentarBersih) {
      setPesanKomentar({
        tipe: "err",
        teks: "Nama dan komentar wajib diisi.",
      });
      return;
    }

    const sekarang = Date.now();
    if (sekarang - lastSubmitRef.current < COOLDOWN_MS) {
      const sisa = Math.ceil(
        (COOLDOWN_MS - (sekarang - lastSubmitRef.current)) / 1000
      );
      setPesanKomentar({
        tipe: "err",
        teks: `Mohon tunggu ${sisa} detik sebelum mengirim komentar lagi.`,
      });
      return;
    }

    setMengirimKomentar(true);
    try {
      const { data, error } = await supabase
        .from("galeri_komentar")
        .insert([
          {
            galeri_id: selected.id,
            nama: namaBersih.slice(0, 80),
            lokasi: lokasiAktif.nama.slice(0, 120),
            metode_lokasi: lokasiAktif.metode,
            komentar: komentarBersih.slice(0, 600),
          },
        ])
        .select(
          "id, galeri_id, nama, lokasi, metode_lokasi, komentar, created_at"
        )
        .single();

      if (error) {
        if (deteksiTabelGaleriInteraksiBelumSiap(error)) {
          setTabelSiap(false);
        }
        throw new Error(error.message);
      }

      if (data) {
        const baru = data as GaleriKomentarRow;
        setKomentarList((prev) => {
          if (prev.some((k) => k.id === baru.id)) return prev;
          return [baru, ...prev];
        });
      }

      lastSubmitRef.current = Date.now();
      setNama("");
      setKomentar("");
      setPesanKomentar({
        tipe: "ok",
        teks: `Komentar Anda terkirim sebagai "${namaBersih} — dari ${lokasiAktif.nama}".`,
      });
    } catch (err: unknown) {
      setPesanKomentar({
        tipe: "err",
        teks: `Gagal mengirim komentar: ${
          err instanceof Error ? err.message : "Terjadi kesalahan."
        }`,
      });
    } finally {
      setMengirimKomentar(false);
    }
  }

  if (!items || items.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500">
        Belum ada foto kegiatan yang diunggah.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!tabelSiap && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-xs sm:text-sm text-amber-950">
          <strong>Catatan Admin:</strong> Fitur reaksi emoji &amp; komentar
          berlokasi memerlukan SQL{" "}
          <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">
            supabase/galeri_interaksi_setup.sql
          </code>{" "}
          dijalankan di Supabase SQL Editor.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => {
          const stats = ringkasanPerFoto.get(item.id);
          const myEmoji = stats?.myEmoji || null;
          const myDef = myEmoji ? MAP_REAKSI[myEmoji] : null;
          const totalReaksi = stats?.total || 0;
          const totalKomentar = stats?.jumlahKomentar || 0;

          return (
            <article
              key={item.id}
              className="bg-white rounded-2xl overflow-visible border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => {
                  setSelected(item);
                  setPesanKomentar(null);
                  setPickerCardId(null);
                }}
                className="text-left group focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-t-2xl overflow-hidden flex-1 flex flex-col"
              >
                <div className="aspect-video bg-slate-200 overflow-hidden w-full">
                  <img
                    src={item.url_foto}
                    alt={item.judul}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-5 pb-3 flex-1 flex flex-col w-full">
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

              {/* Ringkasan reaksi & tombol aksi ala Facebook */}
              <div className="px-5 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 min-h-[20px]">
                  <div className="flex items-center gap-1.5">
                    {stats && stats.topEmojis.length > 0 ? (
                      <>
                        <span className="flex -space-x-1">
                          {stats.topEmojis.map((em) => (
                            <span
                              key={em}
                              className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white border border-slate-200 text-xs shadow-xs"
                            >
                              {MAP_REAKSI[em].emoji}
                            </span>
                          ))}
                        </span>
                        <span className="font-semibold text-slate-600">
                          {totalReaksi}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400">
                        Jadilah yang pertama menyukai
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setPesanKomentar(null);
                    }}
                    className="hover:underline text-slate-500"
                  >
                    {totalKomentar} Komentar
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 relative">
                  <div
                    className="relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        void handleToggleReaksi(
                          item.id,
                          myEmoji ? myEmoji : "like"
                        )
                      }
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setPickerCardId(
                          pickerCardId === item.id ? null : item.id
                        );
                      }}
                      className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                        myDef
                          ? `${myDef.warnaBg} ${myDef.warnaTeks}`
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="text-sm leading-none">
                        {myDef ? myDef.emoji : "👍"}
                      </span>
                      <span>{myDef ? myDef.label : "Suka"}</span>
                    </button>

                    {/* Tombol buka pilihan emoji */}
                    <button
                      type="button"
                      onClick={() =>
                        setPickerCardId(
                          pickerCardId === item.id ? null : item.id
                        )
                      }
                      aria-label="Pilih reaksi emoji"
                      title="Pilih reaksi emoji"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-black/5 text-slate-400 hover:text-slate-700 transition"
                    >
                      <SmilePlus className="w-3.5 h-3.5" />
                    </button>

                    {pickerCardId === item.id && (
                      <div className="absolute bottom-full left-0 mb-2 z-30 flex items-center gap-1 bg-white border border-slate-200 shadow-2xl rounded-full px-2.5 py-1.5">
                        {DAFTAR_REAKSI.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              void handleToggleReaksi(item.id, r.id)
                            }
                            title={r.label}
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xl hover:scale-125 transition-transform ${
                              myEmoji === r.id ? "bg-amber-100 scale-110" : ""
                            }`}
                          >
                            {r.emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setPesanKomentar(null);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Komentar</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal Lightbox (Foto + Reaksi Emoji + Komentar Wajib Lokasi) */}
      {selected && (() => {
        const stats = ringkasanPerFoto.get(selected.id);
        const myEmoji = stats?.myEmoji || null;
        const myDef = myEmoji ? MAP_REAKSI[myEmoji] : null;
        const totalReaksi = stats?.total || 0;

        return (
          <div
            onClick={() => {
              setSelected(null);
              setPickerModalOpen(false);
            }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup Foto"
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/65 text-white hover:bg-black/85 flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Kiri: Foto Ukuran Penuh */}
              <div className="lg:col-span-7 bg-[#041424] flex flex-col justify-between">
                <div className="flex-1 flex items-center justify-center bg-black min-h-[240px] max-h-[50vh] lg:max-h-[78vh] overflow-hidden">
                  <img
                    src={selected.url_foto}
                    alt={selected.judul}
                    className="max-h-[50vh] lg:max-h-[78vh] w-auto object-contain"
                  />
                </div>
                <div className="p-4 text-white flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
                  <div>
                    <h3 className="font-bold text-sm sm:text-base">
                      {selected.judul}
                    </h3>
                    {selected.tanggal && (
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {selected.tanggal}
                      </p>
                    )}
                  </div>
                  <a
                    href={selected.url_foto}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-amber-400 hover:underline shrink-0"
                  >
                    Ukuran Asli &rarr;
                  </a>
                </div>
              </div>

              {/* Kanan: Deskripsi, Reaksi Emoji & Komentar Berlokasi */}
              <div className="lg:col-span-5 flex flex-col max-h-[42vh] lg:max-h-[92vh] bg-slate-50">
                <div className="p-4 bg-white border-b border-slate-200 space-y-3">
                  {selected.deskripsi && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line max-h-20 overflow-y-auto">
                      {selected.deskripsi}
                    </p>
                  )}

                  {/* Reaksi Emoji Bar seperti Facebook */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {DAFTAR_REAKSI.map((r) => {
                      const jumlah = stats?.counts[r.id] || 0;
                      const aktif = myEmoji === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            void handleToggleReaksi(selected.id, r.id)
                          }
                          title={r.label}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition ${
                            aktif
                              ? `${r.warnaBg} ${r.warnaTeks} ring-1 ring-current`
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span>{r.emoji}</span>
                          {jumlah > 0 && <span>{jumlah}</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {totalReaksi > 0
                        ? `${totalReaksi} reaksi${
                            myDef ? ` • Anda memilih ${myDef.emoji} ${myDef.label}` : ""
                          }`
                        : "Belum ada reaksi pada foto ini."}
                    </span>
                    <div
                      className="relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setPickerModalOpen((p) => !p)}
                        className="font-semibold text-[#061c33] hover:text-amber-600"
                      >
                        {pickerModalOpen ? "Tutup" : "Pilih Emoji"}
                      </button>
                      {pickerModalOpen && (
                        <div className="absolute right-0 bottom-full mb-2 z-30 flex items-center gap-1 bg-white border border-slate-200 shadow-xl rounded-full px-2 py-1">
                          {DAFTAR_REAKSI.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() =>
                                void handleToggleReaksi(selected.id, r.id)
                              }
                              title={r.label}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-lg hover:scale-125 transition-transform"
                            >
                              {r.emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Daftar Komentar */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 min-h-[120px]">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Komentar ({komentarFotoAktif.length})
                  </p>

                  {komentarFotoAktif.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">
                      Belum ada komentar. Aktifkan lokasi untuk meninggalkan
                      pesan.
                    </p>
                  ) : (
                    komentarFotoAktif.map((k) => (
                      <div
                        key={k.id}
                        className="rounded-xl bg-white border border-slate-200 p-3 space-y-1 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <p className="text-xs font-bold text-[#061c33]">
                            {k.nama}{" "}
                            <span className="font-normal text-slate-500">
                              &mdash; dari {k.lokasi}
                            </span>
                          </p>
                          <span className="text-[10px] text-slate-400">
                            {formatWaktuKomentar(k.created_at)}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {k.komentar}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Form Komentar Wajib Lokasi */}
                <div className="p-4 bg-white border-t border-slate-200 space-y-3">
                  {/* Status Deteksi Lokasi */}
                  {!lokasiAktif ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
                      <p className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          Kolom Nama &amp; Komentar terkunci sampai lokasi
                          terdeteksi
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={mendeteksiLokasi}
                          onClick={() => void handleAktifkanLokasiGps()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition disabled:opacity-60"
                        >
                          <LocateFixed className="w-3.5 h-3.5" />
                          <span>
                            {mendeteksiLokasi
                              ? "Mendeteksi Lokasi..."
                              : "Aktifkan Lokasi untuk Berkomentar"}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={mendeteksiLokasi}
                          onClick={() => void handleAktifkanLokasiIp()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition disabled:opacity-60"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Deteksi Otomatis (IP)</span>
                        </button>
                      </div>
                      {pesanLokasi && (
                        <p className="text-[11px] text-amber-800">
                          {pesanLokasi}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5 min-w-0 truncate">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          Lokasi: <strong>{lokasiAktif.nama}</strong> (
                          {lokasiAktif.metode === "gps" ? "GPS" : "IP"})
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleAktifkanLokasiGps()}
                        disabled={mendeteksiLokasi}
                        className="text-[11px] font-bold text-emerald-700 hover:underline shrink-0"
                      >
                        Perbarui
                      </button>
                    </div>
                  )}

                  {pesanKomentar && (
                    <div
                      className={`text-xs rounded-lg px-3 py-2 border ${
                        pesanKomentar.tipe === "ok"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-rose-50 border-rose-200 text-rose-800"
                      }`}
                    >
                      {pesanKomentar.teks}
                    </div>
                  )}

                  <form onSubmit={handleKirimKomentar} className="space-y-2">
                    {/* Honeypot anti-bot tersembunyi */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                      aria-hidden="true"
                    />

                    <input
                      type="text"
                      required
                      maxLength={80}
                      disabled={!lokasiAktif || mengirimKomentar}
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder={
                        lokasiAktif
                          ? "Nama Anda (contoh: Budi)"
                          : "Aktifkan lokasi terlebih dahulu..."
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                    />

                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        maxLength={600}
                        disabled={!lokasiAktif || mengirimKomentar}
                        value={komentar}
                        onChange={(e) => setKomentar(e.target.value)}
                        placeholder={
                          lokasiAktif
                            ? "Tulis komentar Anda..."
                            : "Kolom komentar terkunci..."
                        }
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                      />
                      <button
                        type="submit"
                        disabled={!lokasiAktif || mengirimKomentar}
                        className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-amber-400 text-[#061c33] text-xs font-extrabold hover:bg-amber-300 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Kirim</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
