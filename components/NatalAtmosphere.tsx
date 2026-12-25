"use client";

import { usePathname } from "next/navigation";

export function isMasaNatal(date: Date = new Date()): boolean {
  const bulan = date.getMonth() + 1;
  const hari = date.getDate();
  return bulan === 12 || (bulan === 1 && hari <= 6);
}

const SNOWFLAKES = [
  { left: "4%", size: 5, duration: "13s", delay: "0s", opacity: 0.45 },
  { left: "11%", size: 4, duration: "16s", delay: "-3s", opacity: 0.35 },
  { left: "18%", size: 6, duration: "14s", delay: "-7s", opacity: 0.4 },
  { left: "26%", size: 3.5, duration: "18s", delay: "-2s", opacity: 0.3 },
  { left: "34%", size: 5.5, duration: "15s", delay: "-10s", opacity: 0.42 },
  { left: "42%", size: 4, duration: "17s", delay: "-5s", opacity: 0.35 },
  { left: "51%", size: 6, duration: "13.5s", delay: "-8s", opacity: 0.4 },
  { left: "59%", size: 4, duration: "19s", delay: "-1s", opacity: 0.3 },
  { left: "67%", size: 5, duration: "14.5s", delay: "-6s", opacity: 0.45 },
  { left: "75%", size: 3.5, duration: "16.5s", delay: "-11s", opacity: 0.35 },
  { left: "83%", size: 6, duration: "15.5s", delay: "-4s", opacity: 0.42 },
  { left: "91%", size: 4.5, duration: "17.5s", delay: "-9s", opacity: 0.35 },
  { left: "96%", size: 4, duration: "14s", delay: "-12s", opacity: 0.38 },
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
