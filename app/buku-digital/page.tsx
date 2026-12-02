import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BukuDigitalContent from "@/components/BukuDigitalContent";

export const metadata: Metadata = {
  title: "Buku Digital HKBP – HKBP Immanuel Kemang",
  description:
    "Akses cepat Buku Digital HKBP: Alkitab (TB, Batak Toba & NKJV), Buku Ende, Buku Nyanyian HKBP, Kidung Jemaat, dan Ende Sekolah Minggu.",
};

export default function BukuDigitalPage() {
  const tahunBerjalan = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar/>

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Literatur &amp; Nyanyian Ibadah &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Buku Digital HKBP
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            Panduan dan akses cepat ke Alkitab, Buku Ende, Buku Nyanyian HKBP,
            Kidung Jemaat, serta Ende Sekolah Minggu untuk mendukung ibadah
            jemaat.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
              Memuat koleksi Buku Digital...
            </div>
          }
        >
          <BukuDigitalContent/>
        </Suspense>
      </main>

      <Footer/>
    </div>
  );
}