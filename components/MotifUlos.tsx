export default function MotifUlos() {
  return (
    <div
      className="w-full overflow-hidden select-none leading-none bg-transparent"
      aria-hidden="true"
    >
      <svg
        className="w-full h-11 block"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="pola-ulos-hkbp"
            width="28"
            height="44"
            patternUnits="userSpaceOnUse"
          >
            {/* Latar pita utama */}
            <rect x="0" y="0" width="28" height="30" fill="#061c33" />

            {/* Garis tipis atas & bawah */}
            <rect x="0" y="2" width="28" height="1.5" fill="#e2e8f0" />
            <rect x="0" y="26.5" width="28" height="1.5" fill="#e2e8f0" />

            {/* Titik-titik kecil pemisah atas & bawah */}
            <circle cx="0" cy="6" r="1" fill="#60a5fa" />
            <circle cx="14" cy="6" r="1" fill="#60a5fa" />
            <circle cx="28" cy="6" r="1" fill="#60a5fa" />
            <circle cx="0" cy="24" r="1" fill="#60a5fa" />
            <circle cx="14" cy="24" r="1" fill="#60a5fa" />
            <circle cx="28" cy="24" r="1" fill="#60a5fa" />

            {/* Belah ketupat utama (putih) */}
            <polygon
              points="14,6 24,15 14,24 4,15"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.6"
            />

            {/* Belah ketupat dalam (biru muda) */}
            <polygon
              points="14,9.5 20,15 14,20.5 8,15"
              fill="#2563eb"
              stroke="#93c5fd"
              strokeWidth="0.8"
            />

            {/* Titik tengah */}
            <rect
              x="12.75"
              y="13.75"
              width="2.5"
              height="2.5"
              fill="#ffffff"
              transform="rotate(45 14 15)"
            />

            {/* Motif sambungan di tepi kiri & kanan */}
            <polygon points="0,12 3,15 0,18" fill="#60a5fa" />
            <polygon points="28,12 25,15 28,18" fill="#60a5fa" />

            {/* Rumbai (fringe) di bawah pita */}
            <line x1="2" y1="30" x2="2" y2="41" stroke="#061c33" strokeWidth="1" />
            <line x1="5" y1="30" x2="5" y2="38" stroke="#1e3a5f" strokeWidth="0.9" />
            <line x1="8" y1="30" x2="8" y2="43" stroke="#061c33" strokeWidth="1" />
            <line x1="11" y1="30" x2="11" y2="39" stroke="#1e3a5f" strokeWidth="0.9" />
            <line x1="14" y1="30" x2="14" y2="42" stroke="#061c33" strokeWidth="1" />
            <line x1="17" y1="30" x2="17" y2="38" stroke="#1e3a5f" strokeWidth="0.9" />
            <line x1="20" y1="30" x2="20" y2="43" stroke="#061c33" strokeWidth="1" />
            <line x1="23" y1="30" x2="23" y2="39" stroke="#1e3a5f" strokeWidth="0.9" />
            <line x1="26" y1="30" x2="26" y2="41" stroke="#061c33" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="100%" height="44" fill="url(#pola-ulos-hkbp)" />
      </svg>
    </div>
  );
}