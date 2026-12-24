import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="bg-white max-w-md w-full rounded-2xl p-8 border border-slate-200 shadow-sm text-center">
          <p className="text-5xl font-extrabold text-amber-500">404</p>
          <h1 className="text-xl font-bold text-[#061c33] mt-3">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            Maaf, halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
          </p>
          <Link
            href="/"
            className="inline-block mt-6 px-6 py-2.5 rounded-lg bg-[#061c33] text-white font-semibold text-sm hover:bg-[#0d355e] transition"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}