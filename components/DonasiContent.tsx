"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  BATAS_FILE_DONASI_BYTE,
  BATAS_FILE_DONASI_KB,
  DEFAULT_PENGATURAN_DONASI,
  KATEGORI_DONASI,
  METODE_DONASI,
  NOMINAL_CEPAT,
  type DonasiPublikItem,
  type PengaturanDonasi,
  bersihkanNomorWa,
  deteksiTabelDonasiBelumSiap,
  formatRupiah,
  formatWaktuDonasi,
  getBadgeStatusDonasi,
  namaTampilDonatur,
  normalisasiStatusDonasi,
  parsePengaturanRow,
  uploadFileDonasi,
} from "@/lib/donasi";
import {
  CheckCircle2,
  Copy,
  HeartHandshake,
  QrCode,
  Radio,
  Landmark,
  Upload,
  Wallet,
  X,
} from "lucide-react";

interface WijikOption {
  id: number;
  nama_wijik: string;
  wilayah?: string | null;
}

interface DonasiContentProps {
  initialPengaturan?: PengaturanDonasi;
  initialDonasi?: DonasiPublikItem[];
  initialTabelSiap?: boolean;
}

export default function DonasiContent({
  initialPengaturan,
  initialDonasi,
  initialTabelSiap = true,
}: DonasiContentProps) {
  const tahunBerjalan = new Date().getFullYear();

  const [pengaturan, setPengaturan] = useState<PengaturanDonasi>(
    initialPengaturan || DEFAULT_PENGATURAN_DONASI
  );
  const [daftarDonasi, setDaftarDonasi] = useState<DonasiPublikItem[]>(
    initialDonasi || []
  );
  const [wijikOptions, setWijikOptions] = useState<WijikOption[]>([]);
  const [tabelSiap, setTabelSiap] = useState<boolean>(initialTabelSiap);
  const [memuat, setMemuat] = useState<boolean>(!initialDonasi);
  const [statusRealtime, setStatusRealtime] = useState<
    "connecting" | "live" | "offline"
  >("connecting");
  const [notifMasuk, setNotifMasuk] = useState<string>("");
  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Filter daftar donasi publik
  const [filterKategori, setFilterKategori] = useState<string>("Semua");

  // Form Donasi
  const [namaDonatur, setNamaDonatur] = useState("");
  const [tampilkanAnonim, setTampilkanAnonim] = useState(false);
  const [wijik, setWijik] = useState("");
  const [noWa, setNoWa] = useState("");
  const [kategori, setKategori] = useState<string>(KATEGORI_DONASI[0]);
  const [metode, setMetode] = useState<string>(METODE_DONASI[0]);
  const [nominalText, setNominalText] = useState<string>("100000");
  const [pesanDoa, setPesanDoa] = useState("");
  const [fileBukti, setFileBukti] = useState<File | null>(null);
  const [bukaWaOtomatis, setBukaWaOtomatis] = useState(false);

  const [menyimpan, setMenyimpan] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [linkWaTerakhir, setLinkWaTerakhir] = useState("");
  const [tersalinRek, setTersalinRek] = useState(false);
  const [modalQris, setModalQris] = useState(false);
  const inputFileRef = useRef<HTMLInputElement | null>(null);

  const tampilkanNotifSingkat = useCallback((teks: string) => {
    setNotifMasuk(teks);
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    notifTimerRef.current = setTimeout(() => {
      setNotifMasuk("");
    }, 6000);
  }, []);

  const muatDataDonasi = useCallback(async () => {
    try {
      const [resPengaturan, resDonasi, resWijik] = await Promise.all([
        supabase
          .from("pengaturan_donasi")
          .select("*")
          .eq("id", 1)
          .maybeSingle(),
        supabase
          .from("donasi")
          .select(
            "id, nama_donatur, tampilkan_anonim, wijik, kategori, metode, nominal, pesan_doa, status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("wijik")
          .select("id, nama_wijik, wilayah")
          .order("id", { ascending: true }),
      ]);

      if (deteksiTabelDonasiBelumSiap(resDonasi.error)) {
        setTabelSiap(false);
        setMemuat(false);
        return;
      }

      setTabelSiap(true);

      if (!resPengaturan.error && resPengaturan.data) {
        setPengaturan(
          parsePengaturanRow(resPengaturan.data as Record<string, unknown>)
        );
      }

      if (!resDonasi.error && Array.isArray(resDonasi.data)) {
        const clean: DonasiPublikItem[] = resDonasi.data.map((row) => ({
          id: Number(row.id),
          nama_donatur: String(row.nama_donatur || "Jemaat"),
          tampilkan_anonim: Boolean(row.tampilkan_anonim),
          wijik: row.wijik ? String(row.wijik) : null,
          kategori: String(row.kategori || KATEGORI_DONASI[0]),
          metode: String(row.metode || METODE_DONASI[0]),
          nominal: Math.max(0, Number(row.nominal) || 0),
          pesan_doa: row.pesan_doa ? String(row.pesan_doa) : null,
          status: normalisasiStatusDonasi(row.status),
          created_at: String(row.created_at || new Date().toISOString()),
        }));
        setDaftarDonasi(clean);
      }

      if (!resWijik.error && Array.isArray(resWijik.data)) {
        setWijikOptions(resWijik.data as WijikOption[]);
      }
    } catch {
      /* Biarkan state sebelumnya tetap tampil */
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    const initTimer = setTimeout(() => {
      if (aktif) void muatDataDonasi();
    }, 0);

    const channel = supabase
      .channel("donasi-publik-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "donasi" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const row = payload.new as Record<string, unknown>;
            const itemBaru: DonasiPublikItem = {
              id: Number(row.id),
              nama_donatur: String(row.nama_donatur || "Jemaat"),
              tampilkan_anonim: Boolean(row.tampilkan_anonim),
              wijik: row.wijik ? String(row.wijik) : null,
              kategori: String(row.kategori || KATEGORI_DONASI[0]),
              metode: String(row.metode || METODE_DONASI[0]),
              nominal: Math.max(0, Number(row.nominal) || 0),
              pesan_doa: row.pesan_doa ? String(row.pesan_doa) : null,
              status: normalisasiStatusDonasi(row.status),
              created_at: String(row.created_at || new Date().toISOString()),
            };

            setTabelSiap(true);
            setDaftarDonasi((prev) => {
              if (prev.some((d) => d.id === itemBaru.id)) return prev;
              return [itemBaru, ...prev].slice(0, 100);
            });

            tampilkanNotifSingkat(
              `Donasi baru masuk dari ${namaTampilDonatur(itemBaru)} (${formatRupiah(
                itemBaru.nominal
              )})`
            );
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const row = payload.new as Record<string, unknown>;
            const idUpdate = Number(row.id);
            setDaftarDonasi((prev) =>
              prev.map((d) =>
                d.id === idUpdate
                  ? {
                      ...d,
                      nama_donatur: String(row.nama_donatur || d.nama_donatur),
                      tampilkan_anonim: Boolean(row.tampilkan_anonim),
                      wijik: row.wijik ? String(row.wijik) : null,
                      kategori: String(row.kategori || d.kategori),
                      metode: String(row.metode || d.metode),
                      nominal: Math.max(0, Number(row.nominal) || d.nominal),
                      pesan_doa: row.pesan_doa ? String(row.pesan_doa) : null,
                      status: normalisasiStatusDonasi(row.status),
                    }
                  : d
              )
            );
          } else if (payload.eventType === "DELETE" && payload.old) {
            const idHapus = Number(
              (payload.old as Record<string, unknown>).id
            );
            setDaftarDonasi((prev) => prev.filter((d) => d.id !== idHapus));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pengaturan_donasi" },
        (payload) => {
          if (payload.new && typeof payload.new === "object") {
            setPengaturan(
              parsePengaturanRow(payload.new as Record<string, unknown>)
            );
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setStatusRealtime("live");
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setStatusRealtime("offline");
        } else {
          setStatusRealtime("connecting");
        }
      });

    return () => {
      aktif = false;
      clearTimeout(initTimer);
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
      void supabase.removeChannel(channel);
    };
  }, [muatDataDonasi, tampilkanNotifSingkat]);

  // Statistik donasi (hitung selain Ditolak agar langsung naik real-time saat donasi masuk)
  const statistik = useMemo(() => {
    const aktif = daftarDonasi.filter((d) => d.status !== "Ditolak");
    const totalTerkumpul = aktif.reduce((sum, d) => sum + d.nominal, 0);
    const totalDiterima = aktif
      .filter((d) => d.status === "Diterima")
      .reduce((sum, d) => sum + d.nominal, 0);
    const totalMenunggu = aktif
      .filter((d) => d.status === "Menunggu Verifikasi")
      .reduce((sum, d) => sum + d.nominal, 0);

    const target = pengaturan.target_dana > 0 ? pengaturan.target_dana : 0;
    const persen =
      target > 0 ? Math.min(100, Math.round((totalTerkumpul / target) * 100)) : 0;

    return {
      totalTerkumpul,
      totalDiterima,
      totalMenunggu,
      jumlahDonasi: aktif.length,
      persen,
    };
  }, [daftarDonasi, pengaturan.target_dana]);

  const donasiTampil = useMemo(() => {
    const nonDitolak = daftarDonasi.filter((d) => d.status !== "Ditolak");
    if (filterKategori === "Semua") return nonDitolak;
    return nonDitolak.filter((d) => d.kategori === filterKategori);
  }, [daftarDonasi, filterKategori]);

  const adaRekening = Boolean(pengaturan.nomor_rekening.trim());
  const adaQris = Boolean(pengaturan.qris_url.trim());
  const waBendahara = bersihkanNomorWa(pengaturan.kontak_bendahara);

  async function handleSalinRekening() {
    if (!pengaturan.nomor_rekening.trim()) return;
    try {
      await navigator.clipboard.writeText(pengaturan.nomor_rekening.trim());
      setTersalinRek(true);
      setTimeout(() => setTersalinRek(false), 2500);
    } catch {
      /* Abaikan jika clipboard diblokir browser */
    }
  }

  function handlePilihBukti(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setPesanError("");
    if (!file) {
      setFileBukti(null);
      return;
    }

    const isPdf = file.type === "application/pdf";
    const isImage = file.type.startsWith("image/");
    if (!isPdf && !isImage) {
      setPesanError("Bukti transfer harus berupa gambar (JPG, PNG, WEBP) atau PDF.");
      e.target.value = "";
      setFileBukti(null);
      return;
    }

    if (file.size > BATAS_FILE_DONASI_BYTE) {
      setPesanError(
        `Ukuran file bukti terlalu besar (${Math.round(
          file.size / 1024
        )} KB). Maksimal ${BATAS_FILE_DONASI_KB} KB.`
      );
      e.target.value = "";
      setFileBukti(null);
      return;
    }

    setFileBukti(file);
  }

  async function handleSubmitDonasi(e: React.FormEvent) {
    e.preventDefault();
    setPesanError("");
    setPesanSukses("");
    setLinkWaTerakhir("");

    const nominalAngka = Number(nominalText.replace(/\D/g, ""));
    const namaBersih = namaDonatur.trim();

    if (!namaBersih && !tampilkanAnonim) {
      setPesanError("Nama donatur wajib diisi atau centang Hamba Tuhan (Anonim).");
      return;
    }

    if (!Number.isFinite(nominalAngka) || nominalAngka < 1000) {
      setPesanError("Minimal nominal donasi adalah Rp 1.000.");
      return;
    }

    if (!tabelSiap) {
      setPesanError(
        "Tabel donasi belum aktif di Supabase. Mohon jalankan file SQL supabase/donasi_setup.sql terlebih dahulu."
      );
      return;
    }

    setMenyimpan(true);

    try {
      let buktiUrl: string | null = null;
      if (fileBukti) {
        buktiUrl = await uploadFileDonasi("bukti", fileBukti);
      }

      const payload = {
        nama_donatur: namaBersih || "Hamba Tuhan",
        tampilkan_anonim: tampilkanAnonim,
        wijik: wijik.trim() || null,
        no_wa: noWa.trim() || null,
        kategori,
        metode,
        nominal: Math.round(nominalAngka),
        pesan_doa: pesanDoa.trim() || null,
        bukti_url: buktiUrl,
        status: "Menunggu Verifikasi",
      };

      const { data: inserted, error } = await supabase
        .from("donasi")
        .insert([payload])
        .select(
          "id, nama_donatur, tampilkan_anonim, wijik, kategori, metode, nominal, pesan_doa, status, created_at"
        )
        .single();

      if (error) {
        if (deteksiTabelDonasiBelumSiap(error)) {
          setTabelSiap(false);
        }
        throw new Error(error.message);
      }

      if (inserted) {
        const itemBaru: DonasiPublikItem = {
          id: Number(inserted.id),
          nama_donatur: String(inserted.nama_donatur || "Jemaat"),
          tampilkan_anonim: Boolean(inserted.tampilkan_anonim),
          wijik: inserted.wijik ? String(inserted.wijik) : null,
          kategori: String(inserted.kategori || kategori),
          metode: String(inserted.metode || metode),
          nominal: Math.max(0, Number(inserted.nominal) || nominalAngka),
          pesan_doa: inserted.pesan_doa ? String(inserted.pesan_doa) : null,
          status: normalisasiStatusDonasi(inserted.status),
          created_at: String(inserted.created_at || new Date().toISOString()),
        };

        setDaftarDonasi((prev) => {
          if (prev.some((d) => d.id === itemBaru.id)) return prev;
          return [itemBaru, ...prev].slice(0, 100);
        });
      }

      const teksWa = [
        "Horas! Konfirmasi Donasi / Persembahan HKBP Immanuel Kemang",
        "",
        `Nama Donatur: ${tampilkanAnonim ? "Hamba Tuhan (Anonim)" : namaBersih}`,
        `Asal Wijik: ${wijik.trim() || "-"}`,
        `Kategori: ${kategori}`,
        `Metode: ${metode}`,
        `Nominal: ${formatRupiah(nominalAngka)}`,
        pesanDoa.trim() ? `Pesan / Doa: ${pesanDoa.trim()}` : "",
        buktiUrl ? `Bukti Transfer: ${buktiUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const urlWa = waBendahara
        ? `https://wa.me/${waBendahara}?text=${encodeURIComponent(teksWa)}`
        : "";
      setLinkWaTerakhir(urlWa);

      setPesanSukses(
        `Mauliate! Donasi sebesar ${formatRupiah(
          nominalAngka
        )} telah tercatat secara real-time dan sedang menunggu verifikasi bendahara.`
      );

      setNamaDonatur("");
      setTampilkanAnonim(false);
      setWijik("");
      setNoWa("");
      setPesanDoa("");
      setFileBukti(null);
      setNominalText("100000");
      if (inputFileRef.current) inputFileRef.current.value = "";

      if (bukaWaOtomatis && urlWa && typeof window !== "undefined") {
        window.open(urlWa, "_blank", "noopener,noreferrer");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim donasi.";
      setPesanError(`Gagal mengirim donasi: ${msg}`);
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <>
      {/* Hero Section */}
      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Persembahan &amp; Diakonia Kasih &bull; {tahunBerjalan}
            </p>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                statusRealtime === "live"
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/40"
                  : statusRealtime === "connecting"
                  ? "bg-amber-500/15 text-amber-300 border-amber-400/40"
                  : "bg-slate-500/20 text-slate-300 border-slate-400/30"
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 ${
                  statusRealtime === "live" ? "animate-pulse" : ""
                }`}
              />
              {statusRealtime === "live"
                ? "Realtime Aktif"
                : statusRealtime === "connecting"
                ? "Menghubungkan..."
                : "Mode Sinkronisasi"}
            </span>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              {pengaturan.judul_program}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {pengaturan.deskripsi}
            </p>
          </div>

          {/* Ringkasan Statistik Real-Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Total Dana Masuk
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                {memuat ? "..." : formatRupiah(statistik.totalTerkumpul)}
              </p>
              {statistik.totalMenunggu > 0 && (
                <p className="text-[11px] text-slate-300 mt-1">
                  Termasuk {formatRupiah(statistik.totalMenunggu)} menunggu verifikasi
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Terverifikasi Bendahara
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                {memuat ? "..." : formatRupiah(statistik.totalDiterima)}
              </p>
              <p className="text-[11px] text-slate-300 mt-1">
                Dana yang telah dikonfirmasi masuk
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Jumlah Donasi Masuk
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                {memuat ? "..." : statistik.jumlahDonasi.toLocaleString("id-ID")}
              </p>
              <p className="text-[11px] text-slate-300 mt-1">
                {pengaturan.target_dana > 0
                  ? `${statistik.persen}% dari target ${formatRupiah(
                      pengaturan.target_dana
                    )}`
                  : "Catatan donasi terbaru"}
              </p>
            </div>
          </div>

          {pengaturan.target_dana > 0 && (
            <div className="space-y-2 pt-1 max-w-3xl">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-amber-300">Progress Target Dana</span>
                <span className="text-white">{statistik.persen}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-700"
                  style={{ width: `${statistik.persen}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Toast notifikasi real-time saat ada donasi baru masuk */}
      {notifMasuk && (
        <div className="fixed top-20 right-4 z-50 max-w-sm bg-[#061c33] text-white border border-amber-400/60 shadow-2xl rounded-2xl px-4 py-3 flex items-start gap-3">
          <HeartHandshake className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed flex-1">
            <p className="font-bold text-amber-300">Donasi Baru Masuk!</p>
            <p className="text-slate-100">{notifMasuk}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotifMasuk("")}
            className="text-slate-400 hover:text-white"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 space-y-10">
        {!tabelSiap && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 text-amber-950 text-sm space-y-1.5">
            <p className="font-bold">
              Pengaturan Database Donasi Belum Dijalankan
            </p>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              Silakan jalankan file SQL{" "}
              <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">
                supabase/donasi_setup.sql
              </code>{" "}
              di Supabase SQL Editor agar formulir dan pembaruan real-time aktif.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Kolom Kiri: Rekening, QRIS & Form Konfirmasi Donasi */}
          <div className="lg:col-span-7 space-y-6">
            {/* Informasi Transfer & QRIS */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-extrabold text-[#061c33]">
                  Rekening &amp; QRIS Resmi Gereja
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Wallet className="w-4 h-4 text-[#061c33]" />
                    <span>Transfer Bank</span>
                  </div>

                  {adaRekening ? (
                    <>
                      <p className="text-sm font-bold text-[#061c33]">
                        {pengaturan.nama_bank || "Bank Gereja"}
                      </p>
                      <p className="text-xl font-extrabold tracking-wide text-[#061c33] font-mono break-all">
                        {pengaturan.nomor_rekening}
                      </p>
                      <p className="text-xs text-slate-600">
                        a.n.{" "}
                        <strong className="text-slate-800">
                          {pengaturan.atas_nama || "HKBP Immanuel Kemang"}
                        </strong>
                      </p>
                      <button
                        type="button"
                        onClick={handleSalinRekening}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition"
                      >
                        {tersalinRek ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Nomor Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin No. Rekening</span>
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Nomor rekening belum diatur oleh admin. Silakan isi di
                      Dashboard Admin &rarr; Tab <strong>Donasi</strong> atau
                      hubungi Bendahara Huria.
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <QrCode className="w-4 h-4 text-[#061c33]" />
                    <span>Scan QRIS</span>
                  </div>

                  {adaQris ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setModalQris(true)}
                        className="w-24 h-24 rounded-xl overflow-hidden border border-slate-300 bg-white shrink-0 hover:ring-2 hover:ring-amber-400 transition"
                      >
                        <img
                          src={pengaturan.qris_url}
                          alt="QRIS Donasi HKBP Immanuel Kemang"
                          className="w-full h-full object-contain"
                        />
                      </button>
                      <div className="space-y-1.5 text-xs text-slate-600">
                        <p>Klik gambar QRIS untuk memperbesar saat scan.</p>
                        <button
                          type="button"
                          onClick={() => setModalQris(true)}
                          className="font-bold text-[#061c33] hover:text-amber-600 underline"
                        >
                          Perbesar QRIS
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Gambar QRIS belum diunggah. Admin dapat mengunggah QRIS
                      gereja melalui Tab <strong>Donasi</strong>.
                    </p>
                  )}
                </div>
              </div>

              {pengaturan.catatan_transfer && (
                <p className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {pengaturan.catatan_transfer}
                </p>
              )}
            </div>

            {/* Form Kirim Donasi */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#061c33]">
                  Formulir Konfirmasi Donasi
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Setelah mengirim, donasi Anda akan langsung masuk ke daftar
                  donasi di bawah dan dashboard bendahara secara real-time.
                </p>
              </div>

              {pesanSukses && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm space-y-3">
                  <p className="font-medium leading-relaxed">{pesanSukses}</p>
                  {linkWaTerakhir && (
                    <a
                      href={linkWaTerakhir}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                    >
                      Kirim Bukti ke WhatsApp Bendahara &rarr;
                    </a>
                  )}
                </div>
              )}

              {pesanError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                  {pesanError}
                </div>
              )}

              {!pengaturan.aktif ? (
                <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
                  Penerimaan donasi daring sedang ditutup sementara. Silakan
                  hubungi Bendahara Huria atau Sintua Wijik.
                </div>
              ) : (
                <form onSubmit={handleSubmitDonasi} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="nama-donatur"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Nama Donatur / Keluarga{" "}
                        {!tampilkanAnonim && (
                          <span className="text-rose-500">*</span>
                        )}
                      </label>
                      <input
                        id="nama-donatur"
                        type="text"
                        required={!tampilkanAnonim}
                        value={namaDonatur}
                        onChange={(e) => setNamaDonatur(e.target.value)}
                        placeholder="Contoh: Kel. Bpk. Simanjuntak"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wijik-donatur"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Asal Wijik (Opsional)
                      </label>
                      {wijikOptions.length > 0 ? (
                        <select
                          id="wijik-donatur"
                          value={wijik}
                          onChange={(e) => setWijik(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                        >
                          <option value="">-- Pilih Wijik --</option>
                          {wijikOptions.map((item) => (
                            <option key={item.id} value={item.nama_wijik}>
                              {item.nama_wijik}
                              {item.wilayah?.trim()
                                ? ` (${item.wilayah.trim()})`
                                : ""}
                            </option>
                          ))}
                          <option value="Tamu / Umum">Tamu / Umum</option>
                        </select>
                      ) : (
                        <input
                          id="wijik-donatur"
                          type="text"
                          value={wijik}
                          onChange={(e) => setWijik(e.target.value)}
                          placeholder="Contoh: Wijik 1 / Tamu"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                        />
                      )}
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tampilkanAnonim}
                      onChange={(e) => setTampilkanAnonim(e.target.checked)}
                      className="rounded border-slate-300 text-[#061c33]"
                    />
                    <span>
                      Sembunyikan nama di halaman publik (tampilkan sebagai{" "}
                      <strong>Hamba Tuhan</strong>)
                    </span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="kategori-donasi"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Kategori Persembahan / Donasi
                      </label>
                      <select
                        id="kategori-donasi"
                        value={kategori}
                        onChange={(e) => setKategori(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                      >
                        {KATEGORI_DONASI.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="metode-donasi"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Metode Pembayaran
                      </label>
                      <select
                        id="metode-donasi"
                        value={metode}
                        onChange={(e) => setMetode(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                      >
                        {METODE_DONASI.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Nominal Cepat + Input */}
                  <div className="space-y-2">
                    <label
                      htmlFor="nominal-donasi"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nominal Donasi (Rp) <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {NOMINAL_CEPAT.map((angka) => {
                        const aktif = Number(nominalText) === angka;
                        return (
                          <button
                            key={angka}
                            type="button"
                            onClick={() => setNominalText(String(angka))}
                            className={`px-2 py-2 rounded-lg text-xs font-bold border transition ${
                              aktif
                                ? "bg-amber-400 text-[#061c33] border-amber-400"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {angka >= 1000000
                              ? `${angka / 1000000} Jt`
                              : `${angka / 1000} Rb`}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      id="nominal-donasi"
                      type="text"
                      inputMode="numeric"
                      required
                      value={
                        nominalText
                          ? Number(nominalText.replace(/\D/g, "")).toLocaleString(
                              "id-ID"
                            )
                          : ""
                      }
                      onChange={(e) =>
                        setNominalText(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Masukkan nominal donasi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base font-bold text-[#061c33] focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="wa-donatur"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Nomor WhatsApp (Opsional)
                      </label>
                      <input
                        id="wa-donatur"
                        type="tel"
                        value={noWa}
                        onChange={(e) => setNoWa(e.target.value)}
                        placeholder="Contoh: 0812xxxxxxxx"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Tidak ditampilkan di publik; hanya untuk bendahara.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="bukti-donasi"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Upload Bukti Transfer (Opsional, maks.{" "}
                        {BATAS_FILE_DONASI_KB} KB)
                      </label>
                      <input
                        ref={inputFileRef}
                        id="bukti-donasi"
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handlePilihBukti}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#061c33] file:text-white file:text-xs file:font-semibold hover:file:bg-slate-800 cursor-pointer"
                      />
                      {fileBukti && (
                        <p className="text-[11px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>
                            {fileBukti.name} (
                            {Math.max(1, Math.round(fileBukti.size / 1024))} KB)
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pesan-donasi"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Pesan / Ucapan Syukur / Pokok Doa (Opsional)
                    </label>
                    <textarea
                      id="pesan-donasi"
                      rows={3}
                      value={pesanDoa}
                      onChange={(e) => setPesanDoa(e.target.value)}
                      placeholder="Tuliskan ucapan syukur atau pesan untuk pelayanan gereja..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                    />
                  </div>

                  {waBendahara && (
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bukaWaOtomatis}
                        onChange={(e) => setBukaWaOtomatis(e.target.checked)}
                        className="rounded border-slate-300 text-[#061c33]"
                      />
                      <span>
                        Buka WhatsApp Bendahara otomatis setelah mengirim
                      </span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={menyimpan}
                    className="w-full sm:w-auto px-8 py-3 rounded-xl bg-amber-400 text-[#061c33] font-extrabold text-sm hover:bg-amber-300 transition shadow-sm disabled:opacity-60"
                  >
                    {menyimpan
                      ? "Mengirim & Mencatat Donasi..."
                      : "Kirim Konfirmasi Donasi"}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Feed Donasi Masuk Real-time */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#061c33]">
                  Donasi Terbaru (Live)
                </h2>
                <p className="text-xs text-slate-500">
                  Otomatis diperbarui saat ada donasi masuk.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {donasiTampil.length} Data
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["Semua", ...KATEGORI_DONASI].map((kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setFilterKategori(kat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                    filterKategori === kat
                      ? "bg-[#061c33] text-amber-300 border-[#061c33]"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {kat}
                </button>
              ))}
            </div>

            {memuat ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Memuat daftar donasi...
              </p>
            ) : donasiTampil.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-8 text-center space-y-1">
                <p className="text-sm font-semibold text-[#061c33]">
                  Belum ada donasi pada kategori ini.
                </p>
                <p className="text-xs text-slate-500">
                  Donasi yang dikirim akan langsung muncul di sini secara
                  real-time.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                {donasiTampil.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#061c33] truncate">
                          {namaTampilDonatur(item)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.kategori}
                          {!item.tampilkan_anonim && item.wijik
                            ? ` • ${item.wijik}`
                            : ""}
                        </p>
                      </div>
                      <p className="text-sm font-extrabold text-emerald-700 shrink-0">
                        {formatRupiah(item.nominal)}
                      </p>
                    </div>

                    {item.pesan_doa && (
                      <p className="text-xs text-slate-600 italic leading-relaxed bg-white border border-slate-200/70 rounded-lg px-3 py-2">
                        &ldquo;{item.pesan_doa}&rdquo;
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold border ${getBadgeStatusDonasi(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                      <span className="text-slate-400">
                        {item.metode} &bull; {formatWaktuDonasi(item.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal Perbesar QRIS */}
      {modalQris && adaQris && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalQris(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#061c33] text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  QRIS Resmi Gereja
                </p>
                <p className="text-sm font-bold">
                  {pengaturan.atas_nama || "HKBP Immanuel Kemang"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalQris(false)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition"
                aria-label="Tutup QRIS"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 bg-white flex flex-col items-center gap-3">
              <img
                src={pengaturan.qris_url}
                alt="QRIS Donasi HKBP Immanuel Kemang"
                className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200"
              />
              <a
                href={pengaturan.qris_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#061c33] hover:text-amber-600 underline"
              >
                Buka / Unduh Gambar QRIS
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
