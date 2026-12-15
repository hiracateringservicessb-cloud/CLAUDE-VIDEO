/**
 * Editorial vector illustrations for Pakej Rose — fashion-sketch style:
 * faceless figures, soft flat fills, hairline champagne-gold outlines.
 * All pieces are <g> groups drawn in a 1080×1920 space.
 */
import React from "react";
import { C } from "../theme";

const SAGE = "#A9B39A";
const SAGE_DEEP = "#8E9A80";
const LINE = { stroke: C.goldDeep, strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Shared gradients — render once inside every <svg> that uses the pieces. */
export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#EAD8AE" />
      <stop offset="0.5" stopColor={C.gold} />
      <stop offset="1" stopColor={C.goldDeep} />
    </linearGradient>
    <linearGradient id="g-silver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FBF6EC" />
      <stop offset="0.45" stopColor="#E3D6BC" />
      <stop offset="1" stopColor="#B99B66" />
    </linearGradient>
    <linearGradient id="g-arch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F3E2D9" />
      <stop offset="1" stopColor="#FBF5EC" />
    </linearGradient>
    <linearGradient id="g-gown" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFDF8" />
      <stop offset="0.7" stopColor="#F6EEE1" />
      <stop offset="1" stopColor="#E9DCC6" />
    </linearGradient>
    <linearGradient id="g-baju" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#F1E4C9" />
      <stop offset="1" stopColor="#E0CDA8" />
    </linearGradient>
    <linearGradient id="g-cloth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFDF8" />
      <stop offset="1" stopColor="#EFE5D5" />
    </linearGradient>
    <linearGradient id="g-drape" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#F4E6DF" />
      <stop offset="0.5" stopColor="#FBF4EE" />
      <stop offset="1" stopColor="#EBD6CF" />
    </linearGradient>
    <linearGradient id="g-glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75} />
      <stop offset="0.5" stopColor="#F4F1E8" stopOpacity={0.35} />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.6} />
    </linearGradient>
    <radialGradient id="g-glow">
      <stop offset="0" stopColor="#FFF1CC" stopOpacity={0.95} />
      <stop offset="1" stopColor="#FFE7B0" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="g-room" cx="0.5" cy="0.32" r="0.75">
      <stop offset="0" stopColor="#FFF8EA" />
      <stop offset="0.6" stopColor={C.ivory} />
      <stop offset="1" stopColor="#EADFCB" />
    </radialGradient>
  </defs>
);

export const Room: React.FC<{ floorY?: number }> = ({ floorY = 1250 }) => (
  <g>
    <rect width={1080} height={1920} fill="url(#g-room)" />
    <rect y={floorY} width={1080} height={1920 - floorY} fill="#EFE4D2" />
    <rect y={floorY} width={1080} height={2} fill={C.goldLight} opacity={0.8} />
  </g>
);

/** A rose head seen from above: base + spiral petal lines. */
export const Rose: React.FC<{ x: number; y: number; r: number; color?: string; line?: string }> = ({ x, y, r, color = C.roseDust, line = C.roseDeep }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={color} />
    <path
      d={`M ${-r * 0.75} ${r * 0.1} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.55} ${-r * 0.55}
          M ${r * 0.7} ${-r * 0.1} A ${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.2} ${r * 0.7}
          M ${-r * 0.4} ${r * 0.35} A ${r * 0.45} ${r * 0.45} 0 0 1 ${r * 0.2} ${-r * 0.35}
          M ${r * 0.28} ${-r * 0.05} A ${r * 0.22} ${r * 0.22} 0 0 1 ${-r * 0.1} ${r * 0.18}`}
      stroke={line}
      strokeWidth={Math.max(1, r * 0.07)}
      fill="none"
      opacity={0.55}
      strokeLinecap="round"
    />
  </g>
);

const Leaf: React.FC<{ x: number; y: number; len: number; rot: number; color?: string }> = ({ x, y, len, rot, color = SAGE }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0 0 C ${len * 0.35} ${-len * 0.28} ${len * 0.75} ${-len * 0.22} ${len} 0 C ${len * 0.75} ${len * 0.22} ${len * 0.35} ${len * 0.28} 0 0 Z`} fill={color} />
    <path d={`M0 0 L ${len * 0.92} 0`} stroke={SAGE_DEEP} strokeWidth={1} opacity={0.6} />
  </g>
);

/** Organic flower cluster: leaves underneath, roses on top. */
export const Cluster: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => {
  const roses: [number, number, number, string][] = [
    [0, 0, 38, "#FFFBF5"],
    [-52, 14, 30, C.roseDust],
    [50, 10, 32, "#F6E7DC"],
    [-20, -42, 26, C.rose],
    [28, -38, 24, "#FFFBF5"],
    [-78, -18, 20, "#F6E7DC"],
    [80, -22, 20, C.roseDust],
  ];
  const leaves: [number, number, number, number][] = [
    [-60, 20, 70, 160],
    [60, 20, 70, 20],
    [-30, -50, 56, 230],
    [40, -48, 56, -50],
    [-95, -5, 50, 190],
    [96, -8, 50, -10],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${seed * 7})`}>
      {leaves.map(([lx, ly, len, rot], i) => (
        <Leaf key={i} x={lx} y={ly} len={len} rot={rot} color={i % 2 ? SAGE : "#B9C1AA"} />
      ))}
      {roses.map(([rx, ry, r, col], i) => (
        <Rose key={i} x={rx} y={ry} r={r} color={col} line={col === "#FFFBF5" ? C.gold : C.roseDeep} />
      ))}
      <circle cx={-6} cy={46} r={5} fill={C.goldLight} />
      <circle cx={70} cy={30} r={4} fill={C.goldLight} />
      <circle cx={-90} cy={20} r={4} fill={C.goldLight} />
    </g>
  );
};

/** Floral pelamin: arched backdrop, gold double outline, dais and flowers. */
export const Pelamin: React.FC<{ cx?: number; top?: number; w?: number; base?: number }> = ({ cx = 540, top = 360, w = 700, base = 1180 }) => {
  const l = cx - w / 2;
  const r = cx + w / 2;
  const rr = w / 2;
  const arch = `M ${l} ${base} L ${l} ${top + rr} A ${rr} ${rr} 0 0 1 ${r} ${top + rr} L ${r} ${base} Z`;
  const inset = 26;
  const arch2 = `M ${l + inset} ${base} L ${l + inset} ${top + rr} A ${rr - inset} ${rr - inset} 0 0 1 ${r - inset} ${top + rr} L ${r - inset} ${base}`;
  return (
    <g>
      <path d={arch} fill="url(#g-arch)" />
      <path d={arch} fill="none" stroke="url(#g-gold)" strokeWidth={3} />
      <path d={arch2} fill="none" stroke={C.gold} strokeWidth={1.2} opacity={0.8} />
      {/* soft lattice inside the arch */}
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={i} x1={l + 60 + i * ((w - 120) / 6)} y1={top + rr + 40} x2={l + 60 + i * ((w - 120) / 6)} y2={base - 40} stroke={C.goldLight} strokeWidth={1} opacity={0.55} />
      ))}
      {/* hanging florals along the arch */}
      {[0.92, 0.72, 0.5, 0.28, 0.08].map((t, i) => {
        const ang = Math.PI * t;
        const x = cx + Math.cos(ang) * rr;
        const y = top + rr - Math.sin(ang) * rr;
        return <Cluster key={i} x={x} y={y} s={i === 2 ? 0.95 : 0.7} seed={i} />;
      })}
      {/* side floral columns */}
      <Cluster x={l + 10} y={top + rr + 140} s={0.75} seed={3} />
      <Cluster x={r - 10} y={top + rr + 120} s={0.75} seed={5} />
      {/* dais */}
      <rect x={l - 50} y={base} width={w + 100} height={44} rx={6} fill="#F3E9DA" />
      <rect x={l - 50} y={base} width={w + 100} height={44} rx={6} fill="none" stroke={C.gold} strokeWidth={1.5} />
      <rect x={l - 80} y={base + 44} width={w + 160} height={30} rx={4} fill="#EADCC6" />
      <line x1={l - 80} y1={base + 46} x2={r + 80} y2={base + 46} stroke={C.gold} strokeWidth={1} />
      {/* floor florals */}
      <Cluster x={l - 40} y={base + 10} s={0.9} seed={1} />
      <Cluster x={r + 40} y={base + 10} s={0.9} seed={2} />
    </g>
  );
};

/** Groom in baju Melayu with samping & songkok — faceless fashion sketch. Origin at feet. */
export const Groom: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* trousers */}
    <path d="M -44 -270 L -50 0 L -6 0 L 0 -190 L 6 0 L 50 0 L 44 -270 Z" fill="url(#g-baju)" {...LINE} />
    {/* baju body */}
    <path d="M -70 -462 C -82 -440 -84 -380 -78 -250 L 78 -250 C 84 -380 82 -440 70 -462 C 40 -476 -40 -476 -70 -462 Z" fill="url(#g-baju)" {...LINE} />
    {/* sleeves */}
    <path d="M -70 -460 C -96 -440 -104 -360 -102 -270 L -80 -268 C -80 -340 -76 -410 -66 -440 Z" fill="#E7D6B4" {...LINE} />
    <path d="M 70 -460 C 96 -440 104 -360 102 -270 L 80 -268 C 80 -340 76 -410 66 -440 Z" fill="#E7D6B4" {...LINE} />
    {/* samping */}
    <path d="M -84 -312 L 84 -312 L 96 -170 C 40 -160 -40 -160 -96 -170 Z" fill={C.rose} {...LINE} />
    <path d="M -88 -270 L 88 -270 M -92 -222 L 92 -222" stroke={C.goldLight} strokeWidth={2} opacity={0.9} />
    <path d="M 20 -312 L 40 -166" stroke={C.roseDeep} strokeWidth={1.5} opacity={0.6} />
    {/* collar + buttons */}
    <path d="M -16 -468 L 0 -440 L 16 -468" fill="none" {...LINE} />
    <circle cx={0} cy={-425} r={3} fill={C.gold} />
    <circle cx={0} cy={-405} r={3} fill={C.gold} />
    <circle cx={0} cy={-385} r={3} fill={C.gold} />
    {/* hands */}
    <ellipse cx={-92} cy={-260} rx={11} ry={14} fill={C.skin} />
    <ellipse cx={92} cy={-260} rx={11} ry={14} fill={C.skin} />
    {/* neck + head */}
    <rect x={-12} y={-492} width={24} height={28} fill={C.skin} />
    <ellipse cx={0} cy={-522} rx={32} ry={38} fill={C.skin} />
    {/* songkok */}
    <path d="M -34 -540 L -32 -580 C -10 -588 10 -588 32 -580 L 34 -540 C 12 -546 -12 -546 -34 -540 Z" fill={C.espresso} />
    <path d="M -34 -548 C -12 -554 12 -554 34 -548" stroke={C.gold} strokeWidth={1.5} fill="none" opacity={0.8} />
  </g>
);

/** Bride in flowing gown, tudung, veil and bouquet. Origin at feet. */
export const Bride: React.FC<{ x: number; y: number; s?: number; veilSway?: number }> = ({ x, y, s = 1, veilSway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* veil (behind) */}
    <path
      d={`M -10 -560 C 60 -540 ${110 + veilSway} -400 ${150 + veilSway * 1.6} -60 L ${40 + veilSway} -40 C 40 -300 30 -480 -10 -560 Z`}
      fill="#FFFFFF"
      opacity={0.55}
      stroke={C.goldLight}
      strokeWidth={1.2}
    />
    {/* gown + train */}
    <path d="M -40 -330 C -70 -240 -120 -110 -150 0 L 170 0 C 210 0 236 -8 250 -18 C 200 -30 150 -60 120 -110 C 90 -180 60 -260 40 -330 Z" fill="url(#g-gown)" {...LINE} />
    {/* gown folds */}
    <path d="M -10 -320 C -30 -220 -60 -110 -78 -4 M 16 -320 C 24 -220 40 -110 60 -4 M -24 -300 C -70 -190 -96 -100 -120 -6" stroke={C.goldLight} strokeWidth={1.4} fill="none" />
    {/* lace dots */}
    {[...Array(9)].map((_, i) => (
      <circle key={i} cx={-130 + i * 34} cy={-14 - (i % 2) * 8} r={2.4} fill={C.gold} opacity={0.7} />
    ))}
    {/* bodice */}
    <path d="M -50 -470 C -58 -420 -50 -360 -42 -326 L 42 -326 C 50 -360 58 -420 50 -470 Z" fill="#FBF6EE" {...LINE} />
    <path d="M -44 -330 L 44 -330" stroke={C.gold} strokeWidth={3} />
    {/* sleeves */}
    <path d="M -50 -468 C -72 -440 -80 -380 -70 -320 L -48 -322 C -54 -380 -52 -430 -44 -452 Z" fill="#FBF6EE" {...LINE} />
    <path d="M 50 -468 C 72 -440 80 -380 70 -320 L 48 -322 C 54 -380 52 -430 44 -452 Z" fill="#FBF6EE" {...LINE} />
    {/* tudung drape */}
    <path d="M -40 -548 C -64 -510 -70 -470 -56 -420 C -20 -404 20 -404 56 -420 C 70 -470 64 -510 40 -548 C 20 -566 -20 -566 -40 -548 Z" fill={C.roseDust} {...LINE} />
    {/* face */}
    <ellipse cx={0} cy={-512} rx={24} ry={30} fill={C.skin} />
    <path d="M -28 -520 C -26 -552 26 -552 28 -520" fill="none" stroke={C.roseDust} strokeWidth={8} />
    {/* tiara */}
    <path d="M -26 -556 L -16 -568 L -6 -558 L 0 -574 L 6 -558 L 16 -568 L 26 -556" fill="none" stroke="url(#g-gold)" strokeWidth={2.6} strokeLinejoin="round" />
    <circle cx={0} cy={-576} r={3.4} fill={C.goldLight} />
    {/* bouquet */}
    <path d="M -6 -300 L -14 -220 M 4 -300 L 10 -222" stroke={SAGE_DEEP} strokeWidth={3} />
    <path d="M -14 -248 L 12 -248" stroke={C.gold} strokeWidth={4} />
    <Leaf x={-14} y={-320} len={42} rot={200} />
    <Leaf x={14} y={-322} len={42} rot={-20} />
    <Leaf x={0} y={-300} len={36} rot={100} color="#B9C1AA" />
    <Rose x={-16} y={-328} r={17} color="#FFFBF5" line={C.gold} />
    <Rose x={16} y={-330} r={16} color={C.rose} />
    <Rose x={0} y={-352} r={15} color={C.roseDust} />
    <Rose x={0} y={-316} r={12} color="#F6E7DC" />
    {/* hands on bouquet */}
    <ellipse cx={-20} cy={-306} rx={10} ry={8} fill={C.skin} />
    <ellipse cx={20} cy={-306} rx={10} ry={8} fill={C.skin} />
  </g>
);

export const Couple: React.FC<{ x: number; y: number; s?: number; veilSway?: number }> = ({ x, y, s = 1, veilSway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={20} cy={4} rx={230} ry={16} fill={C.espresso} opacity={0.08} />
    <Groom x={-88} y={0} />
    <Bride x={88} y={0} veilSway={veilSway} />
  </g>
);

/** Fabric swags across the top + tied side curtains. */
export const Drapes: React.FC<{ sway?: number; swagY?: number }> = ({ sway = 0, swagY = 0 }) => {
  const swags = 4;
  const sw = 1080 / swags;
  return (
    <g>
      {[0, 1].map((side) => {
        const x = side === 0 ? 0 : 1080;
        const dir = side === 0 ? 1 : -1;
        const d = `M ${x} 0 L ${x + dir * 190} 0 C ${x + dir * (170 + sway)} 500 ${x + dir * 60} 900 ${x + dir * (110 + sway * 0.5)} 1100
                   C ${x + dir * 160} 1300 ${x + dir * (200 + sway)} 1600 ${x + dir * 170} 1920 L ${x} 1920 Z`;
        return (
          <g key={side}>
            <path d={d} fill="url(#g-drape)" stroke={C.goldLight} strokeWidth={1.5} />
            {[50, 95, 140].map((o) => (
              <path
                key={o}
                d={`M ${x + dir * o} 0 C ${x + dir * (o - 10 + sway * 0.6)} 500 ${x + dir * (o * 0.4)} 900 ${x + dir * (o * 0.6)} 1100 C ${x + dir * o * 0.8} 1400 ${x + dir * (o + sway * 0.4)} 1700 ${x + dir * o} 1920`}
                stroke="#E2CBC2"
                strokeWidth={1.4}
                fill="none"
              />
            ))}
            {/* tie-back */}
            <ellipse cx={x + dir * 105} cy={1100} rx={46} ry={12} fill="url(#g-gold)" />
            <Rose x={x + dir * 105} y={1098} r={18} color={C.roseDust} />
          </g>
        );
      })}
      {Array.from({ length: swags }).map((_, i) => {
        const x0 = i * sw;
        const dip = 150 + (i % 2) * 20 + swagY;
        return (
          <g key={i}>
            <path d={`M ${x0} 0 Q ${x0 + sw / 2} ${dip * 2} ${x0 + sw} 0 Z`} fill="url(#g-drape)" stroke={C.goldLight} strokeWidth={1.4} />
            <path d={`M ${x0 + 20} 10 Q ${x0 + sw / 2} ${dip * 1.5} ${x0 + sw - 20} 10`} fill="none" stroke="#E2CBC2" strokeWidth={1.2} />
            <path d={`M ${x0 + 40} 6 Q ${x0 + sw / 2} ${dip} ${x0 + sw - 40} 6`} fill="none" stroke="#E2CBC2" strokeWidth={1.2} />
            <Rose x={x0} y={6} r={22} color={i % 2 ? C.roseDust : "#FFFBF5"} line={C.gold} />
          </g>
        );
      })}
      <Rose x={1080} y={6} r={22} color={C.roseDust} />
    </g>
  );
};

/** Chafing dish with a domed lid. Origin = centre of the table top line. */
export const Chafing: React.FC<{ x: number; y: number; s?: number; lidLift?: number }> = ({ x, y, s = 1, lidLift = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={110} ry={12} fill={C.espresso} opacity={0.1} />
    {/* stand legs */}
    <path d="M -92 0 L -84 -44 M 92 0 L 84 -44 M -40 0 L -46 -44 M 40 0 L 46 -44" stroke="url(#g-gold)" strokeWidth={5} strokeLinecap="round" />
    {/* fuel glow */}
    <ellipse cx={0} cy={-14} rx={40} ry={14} fill="url(#g-glow)" />
    {/* pan */}
    <rect x={-100} y={-74} width={200} height={34} rx={6} fill="url(#g-silver)" stroke={C.goldDeep} strokeWidth={1.4} />
    <rect x={-108} y={-80} width={216} height={10} rx={5} fill="url(#g-gold)" />
    {/* lid */}
    <g transform={`translate(0 ${-lidLift})`}>
      <path d="M -98 -80 C -98 -150 98 -150 98 -80 Z" fill="url(#g-silver)" stroke={C.goldDeep} strokeWidth={1.4} />
      <path d="M -70 -104 C -50 -128 -10 -136 20 -134" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
      <ellipse cx={0} cy={-136} rx={16} ry={7} fill="url(#g-gold)" />
      <rect x={-5} y={-150} width={10} height={14} rx={4} fill="url(#g-gold)" />
    </g>
  </g>
);

/** Pillar candle in a slim gold holder; `t` animates the flame. */
export const Candle: React.FC<{ x: number; y: number; h?: number; t: number; s?: number }> = ({ x, y, h = 120, t, s = 1 }) => {
  const flick = 1 + Math.sin(t * 0.5) * 0.06 + Math.sin(t * 1.3) * 0.04;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-h - 24} r={70 * flick} fill="url(#g-glow)" opacity={0.75} />
      <path d={`M -24 0 L 24 0 L 10 -18 L -10 -18 Z`} fill="url(#g-gold)" />
      <rect x={-5} y={-40} width={10} height={24} fill="url(#g-gold)" />
      <rect x={-20} y={-46} width={40} height={8} rx={3} fill="url(#g-gold)" />
      <rect x={-14} y={-46 - h + 40} width={28} height={h - 40} rx={4} fill="#FFFBF2" stroke={C.goldLight} strokeWidth={1.2} />
      <path d={`M 0 ${-h - 34 * flick} C 9 ${-h - 18} 7 ${-h - 6} 0 ${-h - 4} C -7 ${-h - 6} -9 ${-h - 18} 0 ${-h - 34 * flick} Z`} fill="#FFD98A" />
      <path d={`M 0 ${-h - 20} C 4 ${-h - 12} 3 ${-h - 7} 0 ${-h - 6} C -3 ${-h - 7} -4 ${-h - 12} 0 ${-h - 20} Z`} fill="#FFF6DE" />
    </g>
  );
};

/** Server (pramusaji): torso-up figure in waistcoat; origin at waist. */
export const Server: React.FC<{ x: number; y: number; s?: number; tray?: boolean }> = ({ x, y, s = 1, tray = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -62 0 C -66 -90 -64 -160 -52 -196 C -30 -210 30 -210 52 -196 C 64 -160 66 -90 62 0 Z" fill="#FBF8F2" {...LINE} />
    <path d="M -50 0 L -46 -170 L -16 -196 L 0 -120 L 16 -196 L 46 -170 L 50 0 Z" fill={C.espresso} />
    <path d="M -8 -198 L 0 -188 L 8 -198 L 8 -184 L 0 -188 L -8 -184 Z" fill={C.gold} />
    <circle cx={0} cy={-90} r={3} fill={C.gold} />
    <circle cx={0} cy={-60} r={3} fill={C.gold} />
    <rect x={-10} y={-224} width={20} height={22} fill={C.skin} />
    <ellipse cx={0} cy={-252} rx={27} ry={32} fill={C.skin} />
    <path d="M -28 -262 C -26 -292 26 -292 28 -262 C 18 -272 -18 -272 -28 -262 Z" fill={C.espresso} />
    {tray ? (
      <g>
        <path d="M 52 -190 C 80 -160 92 -120 96 -96" stroke="#FBF8F2" strokeWidth={22} strokeLinecap="round" fill="none" />
        <ellipse cx={120} cy={-100} rx={70} ry={10} fill="url(#g-gold)" />
        <ellipse cx={96} cy={-100} rx={11} ry={9} fill={C.skin} />
        <Glass x={100} y={-108} />
        <Glass x={138} y={-108} />
      </g>
    ) : null}
  </g>
);

const Glass: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -11 0 L -13 -46 L 13 -46 L 11 0 Z" fill="url(#g-glass)" stroke={C.goldLight} strokeWidth={1} />
    <rect x={-11} y={-30} width={22} height={28} fill={C.roseDust} opacity={0.6} />
  </g>
);

/** Long banquet table with skirting. */
export const Table: React.FC<{ y: number; x0?: number; x1?: number; depth?: number; skirt?: number }> = ({ y, x0 = -40, x1 = 1120, depth = 60, skirt = 300 }) => (
  <g>
    <path d={`M ${x0 + 40} ${y - depth} L ${x1 - 40} ${y - depth} L ${x1} ${y} L ${x0} ${y} Z`} fill="url(#g-cloth)" />
    <path d={`M ${x0 + 20} ${y - depth / 2} L ${x1 - 20} ${y - depth / 2}`} stroke={C.goldLight} strokeWidth={14} opacity={0.6} />
    <rect x={x0} y={y} width={x1 - x0} height={skirt} fill="url(#g-cloth)" />
    {Array.from({ length: Math.floor((x1 - x0) / 46) }).map((_, i) => (
      <path key={i} d={`M ${x0 + 23 + i * 46} ${y + 30} C ${x0 + 18 + i * 46} ${y + 140} ${x0 + 28 + i * 46} ${y + 220} ${x0 + 23 + i * 46} ${y + skirt}`} stroke="#E6D9C3" strokeWidth={2} fill="none" />
    ))}
    {/* swag garland on skirt */}
    {Array.from({ length: Math.ceil((x1 - x0) / 240) }).map((_, i) => (
      <g key={i}>
        <path d={`M ${x0 + i * 240} ${y + 8} Q ${x0 + i * 240 + 120} ${y + 90} ${x0 + i * 240 + 240} ${y + 8}`} stroke={C.roseDust} strokeWidth={14} fill="none" strokeLinecap="round" />
        <Rose x={x0 + i * 240} y={y + 10} r={16} color="#FFFBF5" line={C.gold} />
      </g>
    ))}
    <rect x={x0} y={y} width={x1 - x0} height={3} fill={C.gold} opacity={0.8} />
  </g>
);

/** Plated food-test portion. */
export const Plate: React.FC<{ x: number; y: number; s?: number; variant?: number }> = ({ x, y, s = 1, variant = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={74} ry={22} fill={C.espresso} opacity={0.08} />
    <ellipse cx={0} cy={0} rx={72} ry={22} fill="#FFFFFF" stroke={C.goldLight} strokeWidth={1.5} />
    <ellipse cx={0} cy={0} rx={60} ry={17} fill="none" stroke={C.gold} strokeWidth={1.4} />
    {variant === 0 ? (
      <g>
        <ellipse cx={-10} cy={-4} rx={28} ry={10} fill="#F4EAD8" />
        <ellipse cx={18} cy={-2} rx={16} ry={7} fill="#B9603F" />
        <circle cx={-24} cy={-8} r={4} fill={SAGE_DEEP} />
      </g>
    ) : (
      <g>
        <ellipse cx={0} cy={-4} rx={34} ry={11} fill="#E9C58E" />
        <path d="M -24 -6 C -12 -12 10 -12 24 -6" stroke="#D2A267" strokeWidth={3} fill="none" />
        <circle cx={12} cy={-8} r={4} fill={SAGE_DEEP} />
      </g>
    )}
  </g>
);

/** Detox drink dispenser with fruit slices. Origin at base. */
export const DetoxJar: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -50 0 L 50 0 L 40 -26 L -40 -26 Z" fill="url(#g-gold)" />
    <path d="M -56 -26 C -64 -120 -60 -200 -46 -236 L 46 -236 C 60 -200 64 -120 56 -26 Z" fill="#F7E2DC" opacity={0.55} stroke={C.goldLight} strokeWidth={1.5} />
    <path d="M -56 -26 C -64 -120 -60 -200 -46 -236 L 46 -236 C 60 -200 64 -120 56 -26 Z" fill="url(#g-glass)" />
    {[
      [-20, -80, "#F2C66D"],
      [18, -120, "#E79A8C"],
      [-12, -170, "#F2C66D"],
      [22, -60, "#B9C1AA"],
    ].map(([cx, cy, col], i) => (
      <g key={i} transform={`translate(${cx as number} ${(cy as number) + Math.sin(t / 20 + i) * 3})`}>
        <circle r={16} fill={col as string} opacity={0.85} />
        <circle r={11} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.7} />
      </g>
    ))}
    <rect x={-50} y={-248} width={100} height={14} rx={5} fill="url(#g-gold)" />
    <path d="M 56 -60 L 76 -60 L 76 -48" stroke="url(#g-gold)" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/** Cloche dome on a charger. Origin at base. */
export const Dome: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={92} ry={16} fill={C.espresso} opacity={0.08} />
    <ellipse cx={0} cy={0} rx={90} ry={16} fill="url(#g-gold)" />
    <path d="M -76 -4 C -76 -120 76 -120 76 -4 Z" fill="url(#g-silver)" stroke={C.goldDeep} strokeWidth={1.4} />
    <path d="M -50 -44 C -36 -74 -6 -86 18 -86" stroke="#FFFFFF" strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" />
    <circle cx={0} cy={-96} r={10} fill="url(#g-gold)" />
  </g>
);

/** Photographer's viewfinder corners. `p` 0→1 draws them in. */
export const Viewfinder: React.FC<{ x: number; y: number; w: number; h: number; p: number }> = ({ x, y, w, h, p }) => {
  const L = 70 * p;
  const st = { stroke: C.gold, strokeWidth: 3, fill: "none", strokeLinecap: "round" as const };
  return (
    <g opacity={Math.min(1, p * 1.4)}>
      <path d={`M ${x} ${y + L} L ${x} ${y} L ${x + L} ${y}`} {...st} />
      <path d={`M ${x + w - L} ${y} L ${x + w} ${y} L ${x + w} ${y + L}`} {...st} />
      <path d={`M ${x} ${y + h - L} L ${x} ${y + h} L ${x + L} ${y + h}`} {...st} />
      <path d={`M ${x + w - L} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y + h - L}`} {...st} />
      <circle cx={x + w / 2} cy={y + h / 2} r={10 * p} {...st} strokeWidth={1.5} />
      <circle cx={x + 34} cy={y + 34} r={6} fill={C.rose} opacity={p > 0.5 ? 0.6 + 0.4 * Math.round(p) : 0} />
    </g>
  );
};
