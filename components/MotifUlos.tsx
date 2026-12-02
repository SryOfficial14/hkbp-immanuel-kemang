"use client";

import { useId } from "react";

export default function MotifUlos() {
  const rawId = useId();
  const patternId = `ulos-pattern-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  const cell = 2;
  const cols = 18;
  const weaveRows = 21;
  const tileWidth = cols * cell;
  const weaveHeight = weaveRows * cell;
  const totalHeight = weaveHeight + 14;

  const borderDots = [0, 2, 4, 6, 8, 10, 12, 14, 16];

  const diamondCells: { x: number; y: number; fill: string }[] = [];
  for (let r = 4; r <= 16; r++) {
    for (let c = 0; c <= 12; c++) {
      const dist = Math.abs(c - 6) + Math.abs(r - 10);
      if (dist === 6 || dist === 5) {
        diamondCells.push({ x: c * cell, y: r * cell, fill: "#4f8ef7" });
      } else if (dist === 3 || dist === 0) {
        diamondCells.push({ x: c * cell, y: r * cell, fill: "#f5edd6" });
      }
    }
  }

  const connectorCells = [
    { col: 14, fill: "#4f8ef7" },
    { col: 15, fill: "#f5edd6" },
    { col: 16, fill: "#4f8ef7" },
  ];

  return (
    <div
      className="w-full overflow-hidden select-none leading-none bg-transparent"
      aria-hidden="true"
    >
      <svg
        className="w-full h-14 block"
        xmlns="http://www.w3.org/2000/svg"
        style={{ shapeRendering: "crispEdges" }}
      >
        <defs>
          <pattern
            id={patternId}
            width={tileWidth}
            height={totalHeight}
            patternUnits="userSpaceOnUse"
          >
            {/* Dasar kain tenun biru dongker */}
            <rect
              x={0}
              y={0}
              width={tileWidth}
              height={weaveHeight}
              fill="#07172e"
            />

            {/* Tekstur benang vertikal */}
            {Array.from({ length: cols }).map((_, idx) => (
              <rect
                key={`thread-${idx}`}
                x={idx * cell}
                y={cell}
                width={1}
                height={weaveHeight - cell * 2}
                fill="#0d2444"
              />
            ))}

            {/* Garis bingkai biru atas dan bawah */}
            <rect x={0} y={0} width={tileWidth} height={cell} fill="#5893e8" />
            <rect
              x={0}
              y={20 * cell}
              width={tileWidth}
              height={cell}
              fill="#5893e8"
            />

            {/* Titik krem tepi atas dan bawah */}
            {borderDots.map((c) => (
              <g key={`dot-${c}`}>
                <rect
                  x={c * cell}
                  y={2 * cell}
                  width={cell}
                  height={cell}
                  fill="#f5edd6"
                />
                <rect
                  x={c * cell}
                  y={18 * cell}
                  width={cell}
                  height={cell}
                  fill="#f5edd6"
                />
              </g>
            ))}

            {/* Belah ketupat tenun */}
            {diamondCells.map((item, idx) => (
              <rect
                key={`diamond-${idx}`}
                x={item.x}
                y={item.y}
                width={cell}
                height={cell}
                fill={item.fill}
              />
            ))}

            {/* Penghubung antar ketupat */}
            {connectorCells.map((item) => (
              <rect
                key={`conn-${item.col}`}
                x={item.col * cell}
                y={10 * cell}
                width={cell}
                height={cell}
                fill={item.fill}
              />
            ))}

            {/* Rumbai tenun bawah */}
            {Array.from({ length: cols }).map((_, idx) => {
              const isDark = idx % 2 === 0;
              return (
                <rect
                  key={`fringe-${idx}`}
                  x={idx * cell + 1}
                  y={weaveHeight}
                  width={1}
                  height={isDark ? 13 : 11}
                  fill={isDark ? "#07172e" : "#cfc3a8"}
                />
              );
            })}
          </pattern>
        </defs>

        <rect width="100%" height={totalHeight} fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}