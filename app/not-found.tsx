import Navbar from "@/components/Navbar";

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
          <a
            href="/"
            className="inline-block mt-6 px-6 py-2.5 rounded-lg bg-[#061c33] text-white font-semibold text-sm hover:bg-[#0d355e] transition"
          >
            Kembali ke Beranda
          </a>
        </div>
      </main>

      <footer className="bg-[#041424] text-white/60 py-8 px-4 text-center text-sm">
        <p className="text-white font-semibold mb-1">
          HKBP Immanuel Kemang – Resort Agape Pangkalan Kerinci
        </p>
        <p>&copy; 2027 hkbpimmanuelkemang.web.id</p>
      </footer>
    </div>
  );
}