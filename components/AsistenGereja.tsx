"use client";

import { useEffect, useRef, useState } from "react";

interface PesanChat {
  pengirim: "asisten" | "user";
  teks: string;
}

const PESAN_AWAL: PesanChat[] = [
  {
    pengirim: "asisten",
    teks: "Horas! Saya Asisten AI HKBP Immanuel Kemang. Silakan tanya apa saja seputar jadwal ibadah, warta terbaru, jumlah jemaat, permohonan doa, pendaftaran pelayanan, atau lokasi gereja.",
  },
];

const TOMBOL_CEPAT = [
  "Jadwal ibadah minggu ini jam berapa?",
  "Apa saja warta jemaat terbaru?",
  "Berapa jumlah jemaat saat ini?",
  "Cara daftar baptis atau sidi?",
  "Di mana lokasi gereja?",
];

export default function AsistenGereja() {
  const [terbuka, setTerbuka] = useState(false);
  const [pesanList, setPesanList] = useState<PesanChat[]>(PESAN_AWAL);
  const [input, setInput] = useState("");
  const [mengetik, setMengetik] = useState(false);
  const bawahChatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (terbuka) {
      bawahChatRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [pesanList, mengetik, terbuka]);

  async function kirimPesan(teks: string) {
    const bersih = teks.trim();
    if (!bersih || mengetik) return;

    const riwayatSekarang = [...pesanList];
    setPesanList((prev) => [...prev, { pengirim: "user", teks: bersih }]);
    setInput("");
    setMengetik(true);

    try {
      const res = await fetch("/api/asisten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pesan: bersih,
          riwayat: riwayatSekarang,
        }),
      });

      const data = await res.json();
      setPesanList((prev) => [
        ...prev,
        {
          pengirim: "asisten",
          teks:
            data.jawaban ||
            "Maaf, saya belum bisa menjawab saat ini. Silakan coba lagi.",
        },
      ]);
    } catch {
      setPesanList((prev) => [
        ...prev,
        {
          pengirim: "asisten",
          teks: "Koneksi terputus. Pastikan internet stabil lalu coba lagi.",
        },
      ]);
    } finally {
      setMengetik(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {terbuka && (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[540px]">
          <div className="bg-[#061c33] text-white px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold leading-tight">
                Asisten Gereja AI
              </p>
              <p className="text-[11px] text-amber-300">
                HKBP Immanuel Kemang &bull; Online
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTerbuka(false)}
              className="text-slate-300 hover:text-white text-lg font-bold px-1.5"
              aria-label="Tutup asisten"
            >
              &times;
            </button>
          </div>

          <div className="p-4 space-y-3 overflow-y-auto flex-1 bg-slate-50 text-xs sm:text-sm">
            {pesanList.map((p, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  p.pengirim === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`rounded-2xl px-3.5 py-2.5 max-w-[88%] leading-relaxed whitespace-pre-line ${
                    p.pengirim === "user"
                      ? "bg-[#061c33] text-white rounded-br-sm"
                      : "bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-sm"
                  }`}
                >
                  {p.teks}
                </div>
              </div>
            ))}

            {mengetik && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-white border border-slate-200 text-slate-500 text-xs shadow-sm">
                  Asisten sedang mengetik...
                </div>
              </div>
            )}

            <div ref={bawahChatRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {TOMBOL_CEPAT.map((item) => (
              <button
                key={item}
                type="button"
                disabled={mengetik}
                onClick={() => kirimPesan(item)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-amber-100 text-[#061c33] text-[11px] font-semibold transition disabled:opacity-50"
              >
                {item}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              kirimPesan(input);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex gap-2"
          >
            <input
              type="text"
              value={input}
              disabled={mengetik}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ketik pertanyaan apa saja..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#061c33] disabled:bg-slate-100"
            />
            <button
              type="submit"
              disabled={mengetik || !input.trim()}
              className="px-3.5 py-2 rounded-xl bg-[#061c33] text-amber-400 text-xs font-bold hover:bg-slate-800 transition disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setTerbuka((prev) => !prev)}
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#061c33] text-white border border-amber-400/50 shadow-lg hover:bg-slate-900 transition"
        aria-label="Buka Asisten Gereja"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
        <span className="text-xs font-extrabold tracking-wide">
          {terbuka ? "Tutup Asisten" : "Asisten Gereja"}
        </span>
      </button>
    </div>
  );
}