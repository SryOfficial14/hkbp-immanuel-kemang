import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminPelayanan from "@/components/AdminPelayanan";

export default function HalamanAdminPelayanan() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-5">
        <Link
          href="/admin"
          className="inline-flex items-center text-xs font-bold text-[#061c33] hover:text-amber-600 transition"
        >
          &larr; Kembali ke Dashboard Admin
        </Link>

        <AdminPelayanan />
      </main>

      <Footer />
    </div>
  );
}