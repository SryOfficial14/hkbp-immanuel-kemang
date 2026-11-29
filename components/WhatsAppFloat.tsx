"use client";

import { usePathname } from "next/navigation";

export default function WhatsAppFloat() {
  const pathname = usePathname();

  // Sembunyikan di halaman admin
  if (pathname?.startsWith("/admin")) return null;

  const nomorWA = "6281234567890"; // Ganti dengan nomor WA Sekretariat Gereja
  const pesan = encodeURIComponent(
    "Horas, saya ingin bertanya mengenai informasi pelayanan di HKBP Immanuel Kemang."
  );

  return (
    <a
      href={`https://wa.me/${nomorWA}?text=${pesan}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi Sekretariat via WhatsApp"
      className="fixed bottom-5 left-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-lg hover:bg-emerald-500 transition"
    >
      <svg
        className="w-5 h-5 fill-current shrink-0"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.84 11.84 0 0 0 5.72 1.46h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.43-8.42zM12.06 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.9-9.89 9.9zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
      </svg>
      <span className="hidden sm:inline">Hubungi Sekretariat</span>
    </a>
  );
}