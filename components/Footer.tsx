import Link from "next/link";

const MENU_ITEMS = [
  { href: "/profil", label: "Profil Gereja" },
  { href: "/warta", label: "Warta Jemaat" },
  { href: "/wijik", label: "Daftar Wijik & Pelayan" },
  { href: "/buku-digital", label: "Buku Digital HKBP" },
  { href: "/galeri", label: "Galeri Kegiatan" },
  { href: "/doa", label: "Permohonan Doa" },
  { href: "/donasi", label: "Donasi & Persembahan" },
  { href: "/pelayanan", label: "Pelayanan & Pendaftaran" },
];

const SERVICE_LINKS = [
  { href: "/donasi", label: "Donasi", isPrimary: true },
  { href: "/pelayanan", label: "Pendaftaran", isPrimary: false },
  { href: "/doa", label: "Kirim Doa", isPrimary: false },
  { href: "/admin", label: "Portal Admin", isPrimary: false },
];

const WA_DEV_URL =
  "https://wa.me/6282127898970?text=Horas%2C%20saya%20ingin%20menghubungi%20Developer%20Web%20HKBP%20Immanuel%20Kemang.";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-[#061c33] via-[#041629] to-[#03101e] text-slate-300 border-t-2 border-amber-400/35">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* 1. Identitas Gereja */}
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

        {/* 2. Navigasi Cepat */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
            Menu Utama
          </p>
          <ul className="space-y-2 text-sm">
            {MENU_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="hover:text-amber-400 transition"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Akses Cepat */}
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
            {SERVICE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.isPrimary
                    ? "inline-flex items-center min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 text-[#041424] text-sm font-bold hover:bg-amber-300 transition"
                    : "inline-flex items-center min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition"
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Baris Bawah */}
      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-blue-200/75 space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
          <span className="text-blue-100/85">
            Ada kendala teknis atau masukan website?
          </span>
          <a
            href={WA_DEV_URL}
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