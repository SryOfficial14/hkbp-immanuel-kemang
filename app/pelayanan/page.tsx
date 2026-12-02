import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PelayananPendaftaran from "@/components/PelayananPendaftaran";

export default function HalamanPelayanan() {
  const tahunBerjalan = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section
        className="relative bg-[#041424] text-white overflow-hidden bg-cover bg-center border-b border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(4,20,36,0.94), rgba(6,28,51,0.82)), url('/images/gereja.jpg')",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 relative z-10">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-amber-300 hover:text-amber-200 transition mb-4"
          >
            &larr; Kembali ke Beranda
          </Link>
          <span className="block w-fit px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-3">
            HKBP Immanuel Kemang &bull; Pelayanan Jemaat {tahunBerjalan}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Kalender &amp;{" "}
            <span className="text-amber-400">
              Pendaftaran Pelayanan {tahunBerjalan}
            </span>
          </h1>
          <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Jadwal pelayanan Sidi, Pemberkatan Nikah, serta Baptis dan
            pelayanan gerejawi lainnya beserta unggah berkas terpisah sesuai
            kebutuhan.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <PelayananPendaftaran />
      </main>

      <Footer />
    </div>
  );
}