import Link from "next/link";
import PelayananPendaftaran from "@/components/PelayananPendaftaran";

export default function HalamanPelayanan() {
  return (
    <main className="min-h-screen bg-slate-50 pb-24">
      <div className="bg-[#061c33] text-white py-12 px-4">
        <div className="max-w-6xl mx-auto space-y-3">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-amber-300 hover:text-amber-200 transition"
          >
            ← Kembali ke Beranda HKBP Immanuel Kemang
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold">
            Kalender Gerejawi & Pendaftaran Pelayanan
          </h1>
          <p className="text-sm md:text-base text-slate-300 max-w-2xl">
            Informasi jadwal Sidi, Pemberkatan Nikah, serta pelayanan jemaat lainnya beserta formulir pendaftaran yang dapat diteruskan ke Sekretariat HKBP Immanuel Kemang.
          </p>
        </div>
      </div>

      <PelayananPendaftaran />
    </main>
  );
}