"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  BATAS_FILE_DONASI_BYTE,
  BATAS_FILE_DONASI_KB,
  DEFAULT_PENGATURAN_DONASI,
  KATEGORI_DONASI,
  METODE_DONASI,
  type DonasiAdminItem,
  type PengaturanDonasi,
  type StatusDonasi,
  bersihkanNomorWa,
  deteksiTabelDonasiBelumSiap,
  formatRupiah,
  formatWaktuDonasi,
  getBadgeStatusDonasi,
  hapusFileDonasiDiStorage,
  normalisasiStatusDonasi,
  parsePengaturanRow,
  uploadFileDonasi,
} from "@/lib/donasi";
import { hapusRowDanVerifikasi } from "@/lib/supabase-cleanup";
import { Radio, RefreshCw, X } from "lucide-react";

interface AdminDonasiTabProps {
  onUpdateCount?: (count: number) => void;
}

function mapAdminRow(row: Record<string, unknown>): DonasiAdminItem {
  return {
    id: Number(row.id),
    nama_donatur: String(row.nama_donatur || "Jemaat"),
    tampilkan_anonim: Boolean(row.tampilkan_anonim),
    wijik: row.wijik ? String(row.wijik) : null,
    no_wa: row.no_wa ? String(row.no_wa) : null,
    kategori: String(row.kategori || KATEGORI_DONASI[0]),
    metode: String(row.metode || METODE_DONASI[0]),
    nominal: Math.max(0, Number(row.nominal) || 0),
    pesan_doa: row.pesan_doa ? String(row.pesan_doa) : null,
    bukti_url: row.bukti_url ? String(row.bukti_url) : null,
    status: normalisasiStatusDonasi(row.status),
    catatan_admin: row.catatan_admin ? String(row.catatan_admin) : null,
    created_at: String(row.created_at || new Date().toISOString()),
  };
}

export default function AdminDonasiTab({ onUpdateCount }: AdminDonasiTabProps) {
  const [daftar, setDaftar] = useState<DonasiAdminItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [tabelSiap, setTabelSiap] = useState(true);
  const [statusRealtime, setStatusRealtime] = useState<
    "connecting" | "live" | "offline"
  >("connecting");

  const [filterStatus, setFilterStatus] = useState<string>("Semua");
  const [cari, setCari] = useState("");
  const [pesan, setPesan] = useState("");
  const [isError, setIsError] = useState(false);

  const [draftCatatan, setDraftCatatan] = useState<Record<number, string>>({});
  const [modalBukti, setModalBukti] = useState<{
    nama: string;
    url: string;
    isPdf: boolean;
  } | null>(null);

  // Pengaturan Rekening, QRIS & Target
  const [bukaPengaturan, setBukaPengaturan] = useState(false);
  const [judulProgram, setJudulProgram] = useState(
    DEFAULT_PENGATURAN_DONASI.judul_program
  );
  const [deskripsi, setDeskripsi] = useState(
    DEFAULT_PENGATURAN_DONASI.deskripsi
  );
  const [targetDana, setTargetDana] = useState("0");
  const [namaBank, setNamaBank] = useState("");
  const [nomorRekening, setNomorRekening] = useState("");
  const [atasNama, setAtasNama] = useState(DEFAULT_PENGATURAN_DONASI.atas_nama);
  const [kontakBendahara, setKontakBendahara] = useState(
    DEFAULT_PENGATURAN_DONASI.kontak_bendahara
  );
  const [catatanTransfer, setCatatanTransfer] = useState(
    DEFAULT_PENGATURAN_DONASI.catatan_transfer
  );
  const [aktif, setAktif] = useState(true);
  const [qrisUrlLama, setQrisUrlLama] = useState("");
  const [fileQrisBaru, setFileQrisBaru] = useState<File | null>(null);
  const [menyimpanPengaturan, setMenyimpanPengaturan] = useState(false);
  const inputQrisRef = useRef<HTMLInputElement | null>(null);

  const terapkanPengaturan = useCallback((p: PengaturanDonasi) => {
    setJudulProgram(p.judul_program);
    setDeskripsi(p.deskripsi);
    setTargetDana(String(p.target_dana));
    setNamaBank(p.nama_bank);
    setNomorRekening(p.nomor_rekening);
    setAtasNama(p.atas_nama);
    setKontakBendahara(p.kontak_bendahara);
    setCatatanTransfer(p.catatan_transfer);
    setAktif(p.aktif);
    setQrisUrlLama(p.qris_url);
  }, []);

  const muatData = useCallback(async () => {
    setMemuat(true);
    try {
      const [resDonasi, resPengaturan] = await Promise.all([
        supabase
          .from("donasi")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase
          .from("pengaturan_donasi")
          .select("*")
          .eq("id", 1)
          .maybeSingle(),
      ]);

      if (deteksiTabelDonasiBelumSiap(resDonasi.error)) {
        setTabelSiap(false);
        setIsError(true);
        setPesan(
          "Tabel donasi belum tersedia di Supabase. Jalankan file SQL supabase/donasi_setup.sql di Supabase SQL Editor."
        );
        return;
      }

      setTabelSiap(true);

      if (resDonasi.error) {
        setIsError(true);
        setPesan(`Gagal memuat data donasi: ${resDonasi.error.message}`);
      } else {
        const items = (resDonasi.data || []).map((row) =>
          mapAdminRow(row as Record<string, unknown>)
        );
        setDaftar(items);
        onUpdateCount?.(items.length);

        const initCatatan: Record<number, string> = {};
        items.forEach((item) => {
          initCatatan[item.id] = item.catatan_admin || "";
        });
        setDraftCatatan(initCatatan);
      }

      if (!resPengaturan.error && resPengaturan.data) {
        terapkanPengaturan(
          parsePengaturanRow(resPengaturan.data as Record<string, unknown>)
        );
      }
    } finally {
      setMemuat(false);
    }
  }, [onUpdateCount, terapkanPengaturan]);

  useEffect(() => {
    let aktif = true;
    const initTimer = setTimeout(() => {
      if (aktif) void muatData();
    }, 0);

    const channel = supabase
      .channel("donasi-admin-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "donasi" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const baru = mapAdminRow(payload.new as Record<string, unknown>);
            setTabelSiap(true);
            setDaftar((prev) => {
              if (prev.some((d) => d.id === baru.id)) return prev;
              const next = [baru, ...prev];
              onUpdateCount?.(next.length);
              return next;
            });
            setDraftCatatan((prev) => ({
              ...prev,
              [baru.id]: baru.catatan_admin || "",
            }));
            setIsError(false);
            setPesan(
              `Donasi baru masuk secara real-time dari ${baru.nama_donatur} (${formatRupiah(
                baru.nominal
              )}).`
            );
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const updated = mapAdminRow(payload.new as Record<string, unknown>);
            setDaftar((prev) =>
              prev.map((d) => (d.id === updated.id ? updated : d))
            );
          } else if (payload.eventType === "DELETE" && payload.old) {
            const idHapus = Number(
              (payload.old as Record<string, unknown>).id
            );
            setDaftar((prev) => {
              const next = prev.filter((d) => d.id !== idHapus);
              onUpdateCount?.(next.length);
              return next;
            });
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
      void supabase.removeChannel(channel);
    };
  }, [muatData, onUpdateCount]);

  const ringkasan = useMemo(() => {
    const diterima = daftar.filter((d) => d.status === "Diterima");
    const menunggu = daftar.filter((d) => d.status === "Menunggu Verifikasi");
    return {
      totalDiterima: diterima.reduce((sum, d) => sum + d.nominal, 0),
      totalMenunggu: menunggu.reduce((sum, d) => sum + d.nominal, 0),
      jumlahMenunggu: menunggu.length,
      totalSemua: daftar
        .filter((d) => d.status !== "Ditolak")
        .reduce((sum, d) => sum + d.nominal, 0),
    };
  }, [daftar]);

  const daftarTersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return daftar.filter((item) => {
      const cocokStatus =
        filterStatus === "Semua" || item.status === filterStatus;
      const cocokCari =
        !q ||
        item.nama_donatur.toLowerCase().includes(q) ||
        (item.wijik || "").toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q) ||
        (item.no_wa || "").toLowerCase().includes(q);
      return cocokStatus && cocokCari;
    });
  }, [daftar, filterStatus, cari]);

  function handlePilihQris(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setPesan("");
    setIsError(false);

    if (!file) {
      setFileQrisBaru(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setIsError(true);
      setPesan("File QRIS harus berupa gambar (JPG, PNG, WEBP).");
      e.target.value = "";
      setFileQrisBaru(null);
      return;
    }

    if (file.size > BATAS_FILE_DONASI_BYTE) {
      setIsError(true);
      setPesan(
        `Ukuran gambar QRIS terlalu besar (${Math.round(
          file.size / 1024
        )} KB). Maksimal ${BATAS_FILE_DONASI_KB} KB.`
      );
      e.target.value = "";
      setFileQrisBaru(null);
      return;
    }

    setFileQrisBaru(file);
  }

  async function handleSimpanPengaturan(e: React.FormEvent) {
    e.preventDefault();
    setMenyimpanPengaturan(true);
    setPesan("");
    setIsError(false);

    try {
      const qrisSebelumnya = qrisUrlLama;
      let finalQrisUrl = qrisUrlLama;
      if (fileQrisBaru) {
        finalQrisUrl = await uploadFileDonasi("qris", fileQrisBaru);
      }

      const payload = {
        id: 1,
        judul_program:
          judulProgram.trim() || DEFAULT_PENGATURAN_DONASI.judul_program,
        deskripsi: deskripsi.trim(),
        target_dana: Math.max(0, Number(targetDana.replace(/\D/g, "")) || 0),
        nama_bank: namaBank.trim(),
        nomor_rekening: nomorRekening.trim(),
        atas_nama: atasNama.trim() || "HKBP Immanuel Kemang",
        qris_url: finalQrisUrl,
        kontak_bendahara: kontakBendahara.trim(),
        catatan_transfer: catatanTransfer.trim(),
        aktif,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("pengaturan_donasi")
        .upsert(payload, { onConflict: "id" });

      if (error) {
        if (fileQrisBaru && finalQrisUrl !== qrisSebelumnya) {
          await hapusFileDonasiDiStorage(finalQrisUrl);
        }
        throw new Error(error.message);
      }

      if (qrisSebelumnya && qrisSebelumnya !== finalQrisUrl) {
        await hapusFileDonasiDiStorage(qrisSebelumnya);
      }

      setQrisUrlLama(finalQrisUrl);
      setFileQrisBaru(null);
      if (inputQrisRef.current) inputQrisRef.current.value = "";
      setIsError(false);
      setPesan("Pengaturan rekening, QRIS, dan target donasi berhasil disimpan.");
    } catch (err: unknown) {
      setIsError(true);
      setPesan(
        `Gagal menyimpan pengaturan donasi: ${
          err instanceof Error ? err.message : "Terjadi kesalahan."
        }`
      );
    } finally {
      setMenyimpanPengaturan(false);
    }
  }

  async function ubahStatus(item: DonasiAdminItem, statusBaru: StatusDonasi) {
    setPesan("");
    setIsError(false);

    const { error } = await supabase
      .from("donasi")
      .update({ status: statusBaru })
      .eq("id", item.id);

    if (error) {
      setIsError(true);
      setPesan(`Gagal memperbarui status: ${error.message}`);
      return;
    }

    setDaftar((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, status: statusBaru } : row
      )
    );
    setPesan(`Status donasi "${item.nama_donatur}" diubah menjadi ${statusBaru}.`);
  }

  async function simpanCatatan(item: DonasiAdminItem) {
    setPesan("");
    setIsError(false);
    const teks = (draftCatatan[item.id] || "").trim();

    const { error } = await supabase
      .from("donasi")
      .update({ catatan_admin: teks || null })
      .eq("id", item.id);

    if (error) {
      setIsError(true);
      setPesan(`Gagal menyimpan catatan: ${error.message}`);
      return;
    }

    setDaftar((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, catatan_admin: teks || null } : row
      )
    );
    setPesan(`Catatan bendahara untuk "${item.nama_donatur}" disimpan.`);
  }

  async function handleHapus(item: DonasiAdminItem) {
    if (
      !confirm(
        `Hapus data donasi dari "${item.nama_donatur}" (${formatRupiah(
          item.nominal
        )})?`
      )
    ) {
      return;
    }

    const hasilHapusDb = await hapusRowDanVerifikasi("donasi", item.id);

    if (!hasilHapusDb.ok) {
      setIsError(true);
      setPesan(`Gagal menghapus donasi: ${hasilHapusDb.error}`);
      return;
    }

    const hasilStorage = await hapusFileDonasiDiStorage(item.bukti_url);

    setDaftar((prev) => {
      const next = prev.filter((d) => d.id !== item.id);
      onUpdateCount?.(next.length);
      return next;
    });
    setIsError(!hasilStorage.ok);
    setPesan(
      hasilStorage.ok
        ? "Data donasi dan lampiran bukti berhasil dihapus tuntas dari Supabase."
        : `Data donasi terhapus dari database, namun file bukti gagal dihapus: ${hasilStorage.errors.join(
            "; "
          )}`
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Ringkasan */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Keuangan &amp; Persembahan
            </p>
            <h2 className="text-xl font-extrabold text-[#061c33] mt-0.5">
              Kelola Donasi Real-time ({daftar.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                statusRealtime === "live"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : statusRealtime === "connecting"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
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
                : "Offline"}
            </span>

            <button
              type="button"
              onClick={() => setBukaPengaturan((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-[#061c33] text-amber-300 text-xs font-bold hover:bg-slate-800 transition"
            >
              {bukaPengaturan
                ? "Tutup Pengaturan Rekening/QRIS"
                : "Pengaturan Rekening, QRIS & Target"}
            </button>

            <button
              type="button"
              onClick={() => void muatData()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Muat Ulang
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">
              Total Masuk (Non-Ditolak)
            </p>
            <p className="text-xl font-extrabold text-[#061c33] mt-1">
              {formatRupiah(ringkasan.totalSemua)}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
            <p className="text-[11px] font-bold uppercase text-emerald-700">
              Diterima / Terverifikasi
            </p>
            <p className="text-xl font-extrabold text-emerald-800 mt-1">
              {formatRupiah(ringkasan.totalDiterima)}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
            <p className="text-[11px] font-bold uppercase text-amber-800">
              Menunggu Verifikasi ({ringkasan.jumlahMenunggu})
            </p>
            <p className="text-xl font-extrabold text-amber-900 mt-1">
              {formatRupiah(ringkasan.totalMenunggu)}
            </p>
          </div>
        </div>

        {pesan && (
          <div
            className={`p-3.5 rounded-xl text-xs sm:text-sm font-medium border ${
              isError
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            {pesan}
          </div>
        )}
      </div>

      {/* Form Pengaturan Rekening, QRIS & Target */}
      {bukaPengaturan && (
        <form
          onSubmit={handleSimpanPengaturan}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
        >
          <h3 className="text-lg font-bold text-[#061c33]">
            Pengaturan Halaman Donasi
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Program Donasi
              </label>
              <input
                type="text"
                required
                value={judulProgram}
                onChange={(e) => setJudulProgram(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Dana (Rp, isi 0 jika tanpa target)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={targetDana}
                onChange={(e) =>
                  setTargetDana(e.target.value.replace(/\D/g, ""))
                }
                placeholder="0"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Bank
              </label>
              <input
                type="text"
                value={namaBank}
                onChange={(e) => setNamaBank(e.target.value)}
                placeholder="Contoh: BRI / Mandiri / BCA / Bank Riau Kepri"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Rekening
              </label>
              <input
                type="text"
                value={nomorRekening}
                onChange={(e) => setNomorRekening(e.target.value)}
                placeholder="Contoh: 1234-01-000123-53-0"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Atas Nama Rekening / QRIS
              </label>
              <input
                type="text"
                value={atasNama}
                onChange={(e) => setAtasNama(e.target.value)}
                placeholder="Contoh: HKBP Immanuel Kemang"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                No. WhatsApp Bendahara (contoh: 62813...)
              </label>
              <input
                type="tel"
                value={kontakBendahara}
                onChange={(e) => setKontakBendahara(e.target.value)}
                placeholder="6281373673023"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deskripsi Program
            </label>
            <textarea
              rows={2}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan Transfer untuk Jemaat
            </label>
            <input
              type="text"
              value={catatanTransfer}
              onChange={(e) => setCatatanTransfer(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload Gambar QRIS (JPG/PNG/WEBP, maks. {BATAS_FILE_DONASI_KB}{" "}
                KB)
              </label>
              <input
                ref={inputQrisRef}
                type="file"
                accept="image/*"
                onChange={handlePilihQris}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#061c33] file:text-white file:text-xs file:font-semibold"
              />
              {qrisUrlLama && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={qrisUrlLama}
                    alt="QRIS saat ini"
                    className="w-16 h-16 object-contain border border-slate-200 rounded-lg bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setQrisUrlLama("")}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Hapus QRIS
                  </button>
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={aktif}
                onChange={(e) => setAktif(e.target.checked)}
                className="rounded border-slate-300 text-[#061c33]"
              />
              <span>Aktifkan formulir donasi di halaman publik</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={menyimpanPengaturan || !tabelSiap}
            className="px-6 py-2.5 rounded-xl bg-amber-400 text-[#061c33] text-sm font-bold hover:bg-amber-300 transition disabled:opacity-50"
          >
            {menyimpanPengaturan ? "Menyimpan..." : "Simpan Pengaturan Donasi"}
          </button>
        </form>
      )}

      {/* Daftar Transaksi Donasi */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {["Semua", "Menunggu Verifikasi", "Diterima", "Ditolak"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    filterStatus === st
                      ? "bg-[#061c33] text-amber-300 border-[#061c33]"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <input
            type="text"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama, wijik, kategori..."
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm sm:w-64"
          />
        </div>

        {memuat ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Memuat data donasi...
          </p>
        ) : daftarTersaring.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Belum ada donasi yang sesuai filter.
          </p>
        ) : (
          <div className="space-y-3">
            {daftarTersaring.map((item) => {
              const isPdf = Boolean(
                item.bukti_url?.toLowerCase().includes(".pdf")
              );
              const waDigits = bersihkanNomorWa(item.no_wa);

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getBadgeStatusDonasi(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 font-semibold">
                        {item.kategori}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">
                        {item.metode}
                      </span>
                      {item.tampilkan_anonim && (
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-semibold">
                          Publik: Hamba Tuhan
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <p className="text-base font-bold text-[#061c33]">
                        {item.nama_donatur}
                      </p>
                      <p className="text-base font-extrabold text-emerald-700">
                        {formatRupiah(item.nominal)}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600">
                      Wijik: <strong>{item.wijik || "-"}</strong> &bull; WA:{" "}
                      <strong>{item.no_wa || "-"}</strong> &bull;{" "}
                      {formatWaktuDonasi(item.created_at)}
                    </p>

                    {item.pesan_doa && (
                      <p className="text-xs text-slate-600 italic">
                        Pesan/Doa: &ldquo;{item.pesan_doa}&rdquo;
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.bukti_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setModalBukti({
                              nama: item.nama_donatur,
                              url: item.bukti_url!,
                              isPdf,
                            })
                          }
                          className="px-3 py-1 rounded-lg bg-[#061c33] text-amber-300 text-xs font-semibold hover:bg-slate-800 transition"
                        >
                          Lihat Bukti Transfer
                        </button>
                      )}
                      {waDigits && (
                        <a
                          href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                            `Horas ${item.nama_donatur}, terima kasih atas donasi/persembahan ${formatRupiah(
                              item.nominal
                            )} (${item.kategori}) di HKBP Immanuel Kemang. Status saat ini: ${item.status}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                        >
                          Hubungi WA
                        </a>
                      )}
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row gap-2 max-w-xl">
                      <input
                        type="text"
                        value={draftCatatan[item.id] ?? item.catatan_admin ?? ""}
                        onChange={(e) =>
                          setDraftCatatan((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder="Catatan internal bendahara..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => void simpanCatatan(item)}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-300 transition shrink-0"
                      >
                        Simpan Catatan
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {(
                      [
                        "Menunggu Verifikasi",
                        "Diterima",
                        "Ditolak",
                      ] as const
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => void ubahStatus(item, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          item.status === st
                            ? "bg-[#061c33] text-amber-300 border-[#061c33]"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => void handleHapus(item)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Preview Bukti */}
      {modalBukti && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalBukti(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#061c33] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Bukti Transfer Donasi
                </p>
                <p className="text-sm font-bold truncate">{modalBukti.nama}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={modalBukti.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#061c33] text-xs font-bold hover:bg-amber-300 transition"
                >
                  Buka Tab Baru
                </a>
                <button
                  type="button"
                  onClick={() => setModalBukti(null)}
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition"
                  aria-label="Tutup preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 flex-1 overflow-auto bg-slate-100 flex items-center justify-center">
              {modalBukti.isPdf ? (
                <iframe
                  src={modalBukti.url}
                  title={`Bukti ${modalBukti.nama}`}
                  className="w-full h-[68vh] rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <img
                  src={modalBukti.url}
                  alt={`Bukti transfer ${modalBukti.nama}`}
                  className="max-w-full max-h-[68vh] object-contain rounded-lg shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
