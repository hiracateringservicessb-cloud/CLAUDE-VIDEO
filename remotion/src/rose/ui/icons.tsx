import React from "react";
import { C } from "../theme";

/** Hairline gold icons (64×64), drawn with stroke-dash so they can "write on". */
const PATHS: Record<string, string[]> = {
  Pelamin: ["M14 54 V30 A18 18 0 0 1 50 30 V54", "M20 54 V31 A12 12 0 0 1 44 31 V54", "M8 54 H56", "M26 22 a3 3 0 1 0 0.1 0", "M38 22 a3 3 0 1 0 0.1 0", "M32 15 a3.5 3.5 0 1 0 0.1 0"],
  "Baju L&P": ["M32 12 a4 4 0 1 1 4 4 L32 20", "M32 20 L10 34 H54 Z", "M20 34 L18 54 H46 L44 34"],
  Andaman: ["M20 52 L40 24", "M40 24 L46 14 L50 18 L44 28 Z", "M16 56 L24 46", "M46 40 L48 46 L54 48 L48 50 L46 56 L44 50 L38 48 L44 46 Z", "M20 18 L21 21 L24 22 L21 23 L20 26 L19 23 L16 22 L19 21 Z"],
  Fotografi: ["M10 22 H22 L26 16 H38 L42 22 H54 V50 H10 Z", "M32 26 a10 10 0 1 0 0.1 0", "M32 31 a5 5 0 1 0 0.1 0", "M48 28 h2"],
  "PA Sistem & DJ": ["M26 12 H38 V34 A6 6 0 0 1 26 34 Z", "M20 30 A12 12 0 0 0 44 30", "M32 42 V52", "M24 52 H40", "M10 26 V34 M14 22 V38 M50 22 V38 M54 26 V34"],
  "Khemah/Dewan": ["M8 52 L32 14 L56 52", "M32 14 V52", "M20 52 L32 32 L44 52", "M4 52 H60", "M32 14 L32 8 L40 10 L32 12"],
};

export const LineIcon: React.FC<{ name: string; p: number; size?: number; color?: string }> = ({ name, p, size = 60, color = C.gold }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: "visible" }}>
    {(PATHS[name] ?? []).map((d, i) => (
      <path
        key={i}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    ))}
  </svg>
);
