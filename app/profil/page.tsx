// app/profil/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Profil Gereja – HKBP Immanuel Kemang",
  description:
    "Identitas, visi, misi pelayanan, dan informasi persembahan HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci.",
};

export default function ProfilPage() {
  const tahunBerjalan = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <Navbar />

      <section className="bg-[#061c33] text-white py-14 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Tentang Gereja &bull; {tahunBerjalan}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Profil HKBP Immanuel Kemang
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            Resort Agape Pangkalan Kerinci, Distrik XXII Riau, Kabupaten
            Pelalawan, Riau.
          </p>
        </div>
      </section>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 space-y-8">
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <h2 className="text-xl font-bold text-[#061c33] mb-3">
            Identitas &amp; Persekutuan
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            HKBP Immanuel Kemang merupakan bagian dari persekutuan Huria Kristen
            Batak Protestan (HKBP) di bawah naungan Resort Agape Pangkalan
            Kerinci, Distrik XXII Riau. Gereja ini hadir sebagai wadah
            persekutuan, kesaksian, dan pelayanan kasih bagi seluruh jemaat di
            wilayah Kemang dan sekitarnya.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <span className="inline-block px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-bold mb-3">
              Visi
            </span>
            <h2 className="text-lg font-bold text-[#061c33] mb-2">
              Menjadi Berkat Bagi Dunia
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Mewujudkan jemaat yang bertumbuh dalam iman, kokoh dalam
              persekutuan (<em>Koinonia</em>), teguh dalam kesaksian (<em>Marturia</em>),
              dan nyata dalam pelayanan kasih (<em>Diakonia</em>).
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <span className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold mb-3">
              Misi
            </span>
            <h2 className="text-lg font-bold text-[#061c33] mb-2">
              Tri Tugas Panggilan Gereja
            </h2>
            <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
              <li>Menyelenggarakan ibadah yang khidmat dan membangun iman.</li>
              <li>Membina kategorial Sekolah Minggu, Remaja, Naposobulung, Ama, dan Ina.</li>
              <li>Mempererat kebersamaan antar jemaat melalui pelayanan Wijik.</li>
              <li>Menyalurkan diakonia sosial bagi jemaat dan masyarakat sekitar.</li>
            </ul>
          </div>
        </section>

        <section className="bg-[#061c33] text-white rounded-2xl p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Pelayanan &amp; Persembahan
          </p>
          <h2 className="text-xl font-bold mt-1">
            Informasi Pelean / Persembahan Gereja
          </h2>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
            Bagi jemaat yang ingin menyampaikan persembahan bulanan, persepuluhan,
            atau ucapan syukur secara langsung maupun melalui transfer, silakan
            menghubungi Bendahara Huria atau Sintua Wijik masing-masing.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/donasi"
              className="px-5 py-2.5 rounded-lg bg-amber-400 text-[#061c33] font-semibold text-sm hover:bg-amber-300 transition"
            >
              Kirim Donasi / Persembahan
            </Link>
            <Link
              href="/wijik"
              className="px-5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/20 transition"
            >
              Lihat Kontak Sintua Wijik
            </Link>
            <Link
              href="/doa"
              className="px-5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/20 transition"
            >
              Kirim Permohonan Doa
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}