"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function DoaPage() {
  const [nama, setNama] = useState("");
  const [wijk, setWijk] = useState("");
  const [pokokDoa, setPokokDoa] = useState("");
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");

  async function kirimDoa(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPesan("");

    const { error } = await supabase.from("permohonan_doa").insert([
      {
        nama,
        wijk,
        pokok_doa: pokokDoa,
      },
    ]);

    setLoading(false);

    if (error) {
      setPesan("Gagal mengirim permohonan doa. Silakan coba lagi.");
    } else {
      setNama("");
      setWijk("");
      setPokokDoa("");
      setPesan(
        "Terima kasih. Permohonan doa Anda telah diterima oleh Parhalado untuk didoakan bersama."
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="sticky top-0 z-50 bg-[#061c33]/95 backdrop-blur border-b border-white/10 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="/" className="font-bold text-sm sm:text-base">
            HKBP Immanuel Kemang
          </a>
          <a
            href="/"
            className="text-xs sm:text-sm text-amber-400 hover:text-amber-300 font-medium"
          >
            &larr; Kembali ke Beranda
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Pelayanan Doa
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#061c33] mt-1">
            Permohonan Doa Jemaat
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Sampaikan pokok doa keluarga, kesembuhan, atau pergumulan Anda agar
            didoakan oleh Pendeta dan Parhalado.
          </p>

          {pesan && (
            <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              {pesan}
            </div>
          )}

          <form onSubmit={kirimDoa} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nama Lengkap / Keluarga
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Kel. Bpk. Sitorus"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Wijk / Sektor (Opsional)
              </label>
              <input
                type="text"
                value={wijk}
                onChange={(e) => setWijk(e.target.value)}
                placeholder="Contoh: Wijk 2"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Pokok Doa
              </label>
              <textarea
                rows={5}
                required
                value={pokokDoa}
                onChange={(e) => setPokokDoa(e.target.value)}
                placeholder="Tuliskan permohonan doa Anda di sini..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#061c33]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#061c33] text-white font-semibold text-sm hover:bg-[#0d355e] transition disabled:opacity-50"
            >
              {loading ? "Mengirim..." : "Kirim Permohonan Doa"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}