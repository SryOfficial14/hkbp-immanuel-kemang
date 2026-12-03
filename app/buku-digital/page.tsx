import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BukuDigitalContent from "@/components/BukuDigitalContent";

export const metadata: Metadata = {
  title: "Buku Digital HKBP – HKBP Immanuel Kemang",
  description:
    "Baca Alkitab (Batak Toba, Indonesia TB, English NKJV), Buku Ende, Buku Nyanyian HKBP, Kidung Jemaat, dan Ende Sekolah Minggu langsung di portal HKBP Immanuel Kemang.",
};

export default function BukuDigitalPage() {
  const tahunBerjalan = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-8 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Literatur &amp; Nyanyian Ibadah &bull; {tahunBerjalan}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
              Buku Digital HKBP
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Baca Alkitab, Buku Ende, Buku Nyanyian, Kidung Jemaat, dan Ende
            Sekolah Minggu langsung di halaman ini.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
              Memuat pembaca Buku Digital...
            </div>
          }
        >
          <BukuDigitalContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}