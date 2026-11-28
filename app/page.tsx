import { CalendarDays, BookOpen, MapPin, Users, Clock } from "lucide-react";
import { supabase } from "../lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: jadwalIbadah, error: errJadwal } = await supabase
    .from("jadwal_ibadah")
    .select("*")
    .order("id", { ascending: true });

  const { data: wartaJemaat, error: errWarta } = await supabase
    .from("warta_jemaat")
    .select("*")
    .order("tanggal", { ascending: false });

  const { data: daftarWijk, error: errWijk } = await supabase
    .from("wijk")
    .select("*")
    .order("id", { ascending: true });

  if (errJadwal || errWarta || errWijk) {
    return (
      <div className="p-8 bg-red-50 text-red-900 font-mono text-sm min-h-screen">
        <h2 className="font-bold text-lg mb-2">Error Supabase:</h2>
        <pre className="whitespace-pre-wrap">
          {JSON.stringify({ errJadwal, errWarta, errWijk }, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#041424] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <p className="font-bold text-white tracking-wider text-sm md:text-base">
              HKBP IMMANUEL KEMANG
            </p>
            <p className="text-[10px] text-amber-400/80 tracking-widest uppercase">
              Resort Agape Pangkalan Kerinci • Distrik XXII Riau
            </p>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/75">
            <a href="#jadwal" className="hover:text-amber-300 transition">Jadwal Ibadah</a>
            <a href="#warta" className="hover:text-amber-300 transition">Warta Jemaat</a>
            <a href="#wijk" className="hover:text-amber-300 transition">Daftar Wijk</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#050D1A] via-[#0A2240] to-[#133E7C] text-white py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] text-[#C9A84C] border border-[#C9A84C]/40 bg-[#C9A84C]/10 mb-5">
            Portal Resmi Huria
          </span>
          <h1
            className="text-4xl md:text-6xl font-black tracking-tight mb-4"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            HKBP Immanuel Kemang
          </h1>
          <p className="text-white/75 max-w-2xl text-base md:text-lg mb-8 leading-relaxed">
            Huria Kristen Batak Protestan di bawah naungan Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten Pelalawan.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#jadwal"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold bg-[#C9A84C] text-[#050D1A] hover:brightness-110 transition"
            >
              <CalendarDays className="w-4 h-4" /> Lihat Jadwal Ibadah
            </a>
            <a
              href="#warta"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white border border-white/25 bg-white/5 hover:bg-white/10 transition"
            >
              <BookOpen className="w-4 h-4" /> Warta Jemaat
            </a>
          </div>
        </div>
      </section>

      {/* Jadwal Ibadah */}
      <section id="jadwal" className="py-16 px-4 bg-[#F7F8FC]">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A84C] mb-2">
            Kebaktian Minggu
          </p>
          <h2
            className="text-3xl font-black text-slate-900 mb-8"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Jadwal Ibadah
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(jadwalIbadah || []).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition"
              >
                <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-900 mb-3">
                  {item.bahasa}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.nama_ibadah}</h3>
                <p className="flex items-center gap-2 text-sm font-semibold text-[#133E7C] mb-1">
                  <Clock className="w-4 h-4" /> {item.hari_jam}
                </p>
                <p className="text-sm text-slate-500">Pelayan: {item.pelayan}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Warta Jemaat */}
      <section id="warta" className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A84C] mb-2">
            Tingting Huria
          </p>
          <h2
            className="text-3xl font-black text-slate-900 mb-8"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Warta Jemaat Terbaru
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(wartaJemaat || []).map((w) => (
              <div key={w.id} className="rounded-2xl p-6 border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
                  {w.tanggal}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-3 mb-2">{w.judul}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{w.isi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Daftar Wijk */}
      <section id="wijk" className="py-16 px-4 bg-[#060F1E] text-white">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A84C] mb-2">
            Wilayah Pelayanan
          </p>
          <h2
            className="text-3xl font-black mb-8"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Daftar Wijk / Sektor
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(daftarWijk || []).map((wk) => (
              <div key={wk.id} className="rounded-2xl p-6 bg-white/5 border border-white/10">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C9A84C] mb-2">
                  <MapPin className="w-3.5 h-3.5" /> {wk.nama_wijk}
                </span>
                <h3 className="text-lg font-bold mb-2">{wk.wilayah}</h3>
                <p className="flex items-center gap-2 text-sm text-white/70">
                  <Users className="w-4 h-4 text-[#C9A84C]" /> {wk.sintua_koordinator}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#041424] text-white/60 py-8 px-4 border-t border-white/10 mt-auto text-center text-xs">
        <p className="text-white font-semibold mb-1">
          HKBP Immanuel Kemang — Resort Agape Pangkalan Kerinci • Distrik XXII Riau
        </p>
        <p>&copy; 2026 hkbpimmanuelkemang.web.id</p>
      </footer>
    </div>
  );
}