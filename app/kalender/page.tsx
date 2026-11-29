import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import KalenderAlmanak from "@/components/KalenderAlmanak";

export default function HalamanKalender() {
  const tahunBerjalan = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Almanak &amp; Agenda &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Kalender Gerejawi HKBP Immanuel Kemang
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            Pantau jadwal kegiatan gerejawi, Sidi, Pemberkatan Nikah, serta
            pelayanan jemaat lainnya.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <KalenderAlmanak />
      </main>

      <Footer />
    </div>
  );
}