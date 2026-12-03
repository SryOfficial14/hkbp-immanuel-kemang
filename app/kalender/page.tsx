import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import KalenderAlmanak from "@/components/KalenderAlmanak";

export const metadata: Metadata = {
  title: "Almanak & Renungan Harian – HKBP Immanuel Kemang",
  description:
    "Kalender Almanak HKBP, Ayat Harian, Bacaan Pagi, Bacaan Malam, dan Buku Ende harian HKBP Immanuel Kemang.",
};

export default function KalenderPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="flex-1">
        <KalenderAlmanak />
      </main>

      <Footer />
    </div>
  );
}