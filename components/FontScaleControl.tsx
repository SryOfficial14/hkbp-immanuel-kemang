"use client";

import { useEffect, useState } from "react";

type FontScale = "normal" | "large" | "xlarge";

const STORAGE_KEY = "hkbp_font_scale";

export default function FontScaleControl() {
  const [scale, setScale] = useState<FontScale>("normal");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as FontScale | null;
      if (saved === "normal" || saved === "large" || saved === "xlarge") {
        const timer = setTimeout(() => setScale(saved), 0);
        return () => clearTimeout(timer);
      }
    } catch {
      /* Abaikan jika localStorage tidak tersedia */
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.fontScale = scale;
  }, [scale]);

  function applyScale(next: FontScale) {
    setScale(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Abaikan jika localStorage tidak tersedia */
    }
  }

  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg bg-white/10 border border-blue-200/25 px-1.5 py-0.5"
      role="group"
      aria-label="Pengatur ukuran huruf"
      title="Atur ukuran huruf agar lebih nyaman dibaca"
    >
      <span className="hidden sm:inline text-[11px] font-medium text-blue-100 pr-1">
        Huruf:
      </span>
      {(
        [
          { id: "normal", label: "A", title: "Ukuran huruf normal" },
          { id: "large", label: "A+", title: "Ukuran huruf besar" },
          { id: "xlarge", label: "A++", title: "Ukuran huruf sangat besar" },
        ] as const
      ).map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => applyScale(opt.id)}
          title={opt.title}
          aria-pressed={scale === opt.id}
          className={`min-w-[26px] h-6 px-1.5 rounded text-[11px] font-bold transition ${
            scale === opt.id
              ? "bg-amber-400 text-[#061c33]"
              : "text-blue-100 hover:bg-white/15"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
