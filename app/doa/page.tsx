"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NOMOR_WA_ULUAN = "6281373673023";

interface WijikOption {
  id: number;
  nama_wijik: string;
  wilayah?: string | null;
}

function buatPesanWa(nama: string, wijik: string, pokokDoa: string): string {
  const baris = [
    "Horas! Permohonan Doa HKBP Immanuel Kemang",
    "",
    "Nama / Keluarga: " + nama.trim(),
    "Asal Wijik: " + (wijik.trim() ? wijik.trim() : "-"),
    "",
    "Pokok Doa / Ucapan Syukur:",
    pokokDoa.trim(),
  ];
  return baris.join("\n");
}

export default function DoaPage() {
  const tahunBerjalan = new Date().getFullYear();

  const [nama, setNama] = useState("");
  const [wijik, setWijik] = useState("");
  const [pokokDoa, setPokokDoa] = useState("");
  const [wijikOptions, setWijikOptions] = useState<WijikOption[]>([]);
  const [bukaWaOtomatis, setBukaWaOtomatis] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [linkWaTerakhir, setLinkWaTerakhir] = useState("");

  useEffect(() => {
    let aktif = true;
    async function loadWijik() {
      try {
        const { data } = await supabase
          .from("wijik")
          .select("id, nama_wijik, wilayah")
          .order("id", { ascending: true });

        if (aktif && data) {
          setWijikOptions(data as WijikOption[]);
        }
      } catch {
        /* Gunakan input manual jika tabel belum tersedia */
      }
    }
    loadWijik();
    return () => {
      aktif = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    if (!nama.trim() || !pokokDoa.trim()) {
      setErrorMsg("Nama lengkap/keluarga dan pokok doa wajib diisi.");
      setSubmitting(false);
      return;
    }

    const teksWa = buatPesanWa(nama, wijik, pokokDoa);
    const urlWa =
      "https://wa.me/" +
      NOMOR_WA_ULUAN +
      "?text=" +
      encodeURIComponent(teksWa);

    try {
      const { error } = await supabase.from("permohonan_doa").insert([
        {
          nama: nama.trim(),
          wijik: wijik || null,
          pokok_doa: pokokDoa.trim(),
        },
      ]);

      if (error) {
        setErrorMsg(`Gagal mengirim permohonan doa: ${error.message}`);
      } else {
        setLinkWaTerakhir(urlWa);
        setNama("");
        setWijik("");
        setPokokDoa("");
        setSuccessMsg(
          "Terima kasih. Permohonan doa Anda telah diterima dan akan didoakan bersama oleh Pelayan & Jemaat HKBP Immanuel Kemang."
        );

        if (bukaWaOtomatis && typeof window !== "undefined") {
          window.open(urlWa, "_blank", "noopener,noreferrer");
        }
      }
    } catch {
      setErrorMsg("Terjadi kesalahan koneksi saat mengirim permohonan doa.");
    }

    setSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Pelayanan Doa &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Permohonan Doa
          </h1>
          <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
            Sampaikan pokok doa, pergumulan, atau ucapan syukur Anda. Data yang
            dikirim tersimpan untuk Pelayan/Admin Gereja dan dapat diteruskan
            langsung ke WhatsApp.
          </p>
        </div>
      </section>

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex-1">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm leading-relaxed space-y-3">
              <p>{successMsg}</p>
              {linkWaTerakhir && (
                <a
                  href={linkWaTerakhir}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                >
                  Kirim ke WhatsApp Sekarang &rarr;
                </a>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="nama"
                className="block text-sm font-semibold text-[#061c33] mb-1.5"
              >
                Nama Lengkap / Keluarga <span className="text-red-500">*</span>
              </label>
              <input
                id="nama"
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Kel. Bpk. Simanjuntak"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
              />
            </div>

            <div>
              <label
                htmlFor="wijik"
                className="block text-sm font-semibold text-[#061c33] mb-1.5"
              >
                Asal Wijik (Opsional)
              </label>
              {wijikOptions.length > 0 ? (
                <select
                  id="wijik"
                  value={wijik}
                  onChange={(e) => setWijik(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                >
                  <option value="">-- Pilih Wijik --</option>
                  {wijikOptions.map((item) => (
                    <option key={item.id} value={item.nama_wijik}>
                      {item.nama_wijik}
                      {item.wilayah?.trim() ? ` (${item.wilayah.trim()})` : ""}
                    </option>
                  ))}
                  <option value="Tamu / Umum">Tamu / Umum</option>
                </select>
              ) : (
                <input
                  id="wijik"
                  type="text"
                  value={wijik}
                  onChange={(e) => setWijik(e.target.value)}
                  placeholder="Contoh: Wijik 1 atau Tamu"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="pokok_doa"
                className="block text-sm font-semibold text-[#061c33] mb-1.5"
              >
                Pokok Doa / Ucapan Syukur <span className="text-red-500">*</span>
              </label>
              <textarea
                id="pokok_doa"
                rows={5}
                required
                value={pokokDoa}
                onChange={(e) => setPokokDoa(e.target.value)}
                placeholder="Tuliskan pokok doa atau pergumulan Anda di sini..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={bukaWaOtomatis}
                onChange={(e) => setBukaWaOtomatis(e.target.checked)}
                className="rounded border-slate-300 text-[#061c33] focus:ring-0"
              />
              <span>
                Buka WhatsApp otomatis setelah mengirim agar langsung diteruskan
                ke pelayan/sekretariat
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-amber-400 text-[#061c33] font-bold text-sm hover:bg-amber-300 transition disabled:opacity-50"
            >
              {submitting ? "Mengirim..." : "Kirim Permohonan Doa"}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}