"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PelacakPengunjung() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const kunciSesi = `sudah_catat_${pathname}`;
    if (sessionStorage.getItem(kunciSesi)) return;

    sessionStorage.setItem(kunciSesi, "1");
    fetch("/api/kunjungan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ halaman: pathname }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}