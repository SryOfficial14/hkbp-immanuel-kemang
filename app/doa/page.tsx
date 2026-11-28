"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";

export default function DoaPage() {
  const [nama, setNama] = useState("");
  const [wijik, setWijik] = useState("");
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
        wijik,
        pokok_doa: pokokDoa,
      },
    ]);

    setLoading(false);

    if (error) {
      setPesan("Gagal mengirim permohonan doa. Silakan coba lagi.");
    } else {
      setNama("");
      setWijik("");
      setPokokDoa("");
      setPesan(
        "Terima kasih. Permohonan doa Anda telah diterima oleh Parhalado untuk didoakan bersama."
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-14 flex-1">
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
                Wijik / Sektor (Opsional)
              </label>
              <input
                type="text"
                value={wijik}
                onChange={(e) => setWijik(e.target.value)}
                placeholder="Contoh: Wijik 2"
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

      <footer className="bg-[#041424] text-white/60 py-8 px-4 text-center text-sm">
        <p className="text-white font-semibold mb-1">
          HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci
        </p>
        <p>&copy; 2026 hkbpimmanuelkemang.web.id</p>
      </footer>
    </div>
  );
}