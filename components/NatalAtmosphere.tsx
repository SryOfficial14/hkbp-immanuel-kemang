"use client";

import { usePathname } from "next/navigation";

export function isMasaNatal(date: Date = new Date()): boolean {
  const bulan = date.getMonth() + 1;
  const hari = date.getDate();
  return bulan === 12 || (bulan === 1 && hari <= 6);
}

const SNOWFLAKES = [
  { left: "5%", size: 4.5, duration: "15s", delay: "0s", opacity: 0.3 },
  { left: "15%", size: 4, duration: "18s", delay: "-4s", opacity: 0.25 },
  { left: "28%", size: 5, duration: "16s", delay: "-8s", opacity: 0.28 },
  { left: "42%", size: 4, duration: "20s", delay: "-2s", opacity: 0.24 },
  { left: "56%", size: 5, duration: "17s", delay: "-10s", opacity: 0.26 },
  { left: "70%", size: 4, duration: "19s", delay: "-5s", opacity: 0.25 },
  { left: "83%", size: 4.5, duration: "16.5s", delay: "-9s", opacity: 0.28 },
  { left: "94%", size: 4, duration: "18.5s", delay: "-12s", opacity: 0.24 },
];

export default function NatalAtmosphere() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || !isMasaNatal()) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="natal-snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
