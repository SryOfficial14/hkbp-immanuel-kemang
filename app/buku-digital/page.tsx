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
  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 flex flex-col">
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