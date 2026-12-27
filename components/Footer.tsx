import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-[#061c33] via-[#041629] to-[#03101e] text-slate-300 border-t-2 border-amber-400/35">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Identitas Gereja */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/images/logo-hkbp.png"
              alt="Logo HKBP"
              className="w-9 h-9 object-contain"
            />
            <div>
              <p className="font-bold text-white text-sm">
                HKBP Immanuel Kemang
              </p>
              <p className="text-xs text-slate-400">
                Resort Agape Pangkalan Kerinci
              </p>
            </div>
          </div>
          <p className="text-sm text-blue-100/85 leading-relaxed">
            Distrik XXII Riau, Kabupaten Pelalawan, Riau. Bersekutu, bersaksi,
            dan melayani dalam kasih Kristus.
          </p>
        </div>

        {/* Navigasi Cepat */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
            Menu Utama
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/profil" className="hover:text-amber-400 transition">
                Profil Gereja
              </Link>
            </li>
            <li>
              <Link href="/warta" className="hover:text-amber-400 transition">
                Warta Jemaat
              </Link>
            </li>
            <li>
              <Link href="/wijik" className="hover:text-amber-400 transition">
                Daftar Wijik &amp; Pelayan
              </Link>
            </li>
            <li>
              <Link
                href="/buku-digital"
                className="hover:text-amber-400 transition"
              >
                Buku Digital HKBP
              </Link>
            </li>
            <li>
              <Link href="/galeri" className="hover:text-amber-400 transition">
                Galeri Kegiatan
              </Link>
            </li>
            <li>
              <Link href="/doa" className="hover:text-amber-400 transition">
                Permohonan Doa
              </Link>
            </li>
            <li>
              <Link href="/donasi" className="hover:text-amber-400 transition">
                Donasi &amp; Persembahan
              </Link>
            </li>
            <li>
              <Link
                href="/pelayanan"
                className="hover:text-amber-400 transition"
              >
                Pelayanan &amp; Pendaftaran
              </Link>
            </li>
          </ul>
        </div>

        {/* Akses Cepat */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
            Layanan Jemaat
          </p>
          <p className="text-sm text-blue-100/85 leading-relaxed mb-4">
            Butuh informasi jadwal kebaktian, pendaftaran pelayanan, donasi
            persembahan, atau ingin menyampaikan pokok doa? Gunakan layanan
            daring jemaat kami.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/donasi"
              className="inline-flex items-center min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 text-[#041424] text-sm font-bold hover:bg-amber-300 transition"
            >
              Donasi
            </Link>
            <Link
              href="/pelayanan"
              className="inline-flex items-center min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition"
            >
              Pendaftaran
            </Link>
            <Link
              href="/doa"
              className="inline-flex items-center min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition"
            >
              Kirim Doa
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition"
            >
              Portal Admin
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-blue-200/75 space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
          <span className="text-blue-100/85">
            Ada kendala teknis atau masukan website?
          </span>
          <a
            href="https://wa.me/6282127898970?text=Horas%2C%20saya%20ingin%20menghubungi%20Developer%20Web%20HKBP%20Immanuel%20Kemang."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
          >
            <span>WhatsApp Developer Web: 0821-2789-8970</span>
          </a>
        </div>
        <p>&copy; {year} HKBP Immanuel Kemang &ndash; hkbpimmanuelkemang.web.id</p>
        <p className="text-[11px] text-amber-300/80">
          Selamat Hari Natal &amp; Tahun Baru &bull; Tuhan Yesus Memberkati
        </p>
      </div>
    </footer>
  );
}