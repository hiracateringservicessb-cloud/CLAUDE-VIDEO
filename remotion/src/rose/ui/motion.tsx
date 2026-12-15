import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { C, EASE_OUT, SAFE, W } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 over `dur` frames starting at `start`, soft ease-out. */
export const ease = (frame: number, start: number, dur = 18) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: EASE_OUT });

/** Fade + rise 24px + de-blur. */
export const Reveal: React.FC<{
  delay: number;
  dur?: number;
  rise?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay, dur = 18, rise = 24, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, delay, dur);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * rise}px)`,
        filter: `blur(${(1 - p) * 6}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Hairline gold rule that draws outward from its centre. */
export const GoldLine: React.FC<{ delay: number; width: number; dur?: number; color?: string; style?: React.CSSProperties }> = ({
  delay,
  width,
  dur = 26,
  color = C.gold,
  style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, delay, dur);
  return (
    <div style={{ width, height: 1.5, display: "flex", justifyContent: "center", ...style }}>
      <div style={{ width: width * p, height: 1.5, background: `linear-gradient(90deg, transparent, ${color} 18%, ${color} 82%, transparent)` }} />
    </div>
  );
};

/** Small diamond ornament flanked by hairlines — used as a divider. */
export const Ornament: React.FC<{ delay: number; width?: number; color?: string }> = ({ delay, width = 220, color = C.gold }) => {
  const f = useCurrentFrame();
  const p = ease(f, delay, 24);
  const half = (width / 2 - 14) * p;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, height: 14, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ width: half, height: 1.5, background: `linear-gradient(90deg, transparent, ${color})` }} />
      <div style={{ width: 8, height: 8, transform: `rotate(45deg) scale(${p})`, border: `1.5px solid ${color}` }} />
      <div style={{ width: half, height: 1.5, background: `linear-gradient(90deg, ${color}, transparent)` }} />
    </div>
  );
};

/** Slowly falling rose petals (deterministic). */
export const Petals: React.FC<{ count?: number; seed: string; opacity?: number }> = ({ count = 6, seed, opacity = 0.85 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const speed = 1.6 + r("s") * 1.4;
        const x0 = 80 + r("x") * (W - 160);
        const y = -80 + ((r("y") * 1900 + f * speed) % 2050);
        const x = x0 + Math.sin(f / (28 + r("w") * 20) + r("p") * 6) * 40;
        const rot = r("r") * 360 + f * (0.6 + r("rv"));
        const sc = 0.7 + r("sc") * 0.6;
        const col = r("c") > 0.4 ? C.roseDust : C.rose;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc} ${sc * (0.6 + 0.4 * Math.abs(Math.cos(f / 20 + i)))})`} opacity={opacity}>
            <path d="M0 -16 C 12 -14 16 2 0 16 C -16 2 -12 -14 0 -16 Z" fill={col} />
            <path d="M0 -12 C 3 -2 3 6 0 12" stroke={C.roseDeep} strokeWidth={0.8} fill="none" opacity={0.4} />
          </g>
        );
      })}
    </svg>
  );
};

/** Warm candle-light bokeh that drifts and breathes. */
export const Bokeh: React.FC<{ seed: string; count?: number; area?: [number, number, number, number]; drift?: number; maxR?: number; opacity?: number }> = ({
  seed,
  count = 14,
  area = [0, 0, 1080, 1100],
  drift = 30,
  maxR = 70,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const [ax, ay, aw, ah] = area;
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      <defs>
        <radialGradient id={`bk-${seed}`}>
          <stop offset="0%" stopColor="#FFF4D6" stopOpacity={0.95} />
          <stop offset="55%" stopColor={C.goldLight} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.goldLight} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const rad = 14 + r("r") * maxR;
        const x = ax + r("x") * aw;
        const y = ay + r("y") * ah - (f / 90) * drift * (0.5 + r("d"));
        const breathe = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(f / (16 + r("b") * 14) + r("p") * 6));
        return <circle key={i} cx={x} cy={y} r={rad} fill={`url(#bk-${seed})`} opacity={breathe} />;
      })}
    </svg>
  );
};

/** Studio-only overlay showing the TikTok / Reels safe area. */
export const SafeZoneGuide: React.FC = () => (
  <svg width={W} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <rect x={0} y={0} width={W} height={SAFE.top} fill="rgba(255,0,80,0.18)" />
    <rect x={0} y={SAFE.bottom} width={W} height={1920 - SAFE.bottom} fill="rgba(255,0,80,0.18)" />
    <rect x={SAFE.right} y={SAFE.top} width={W - SAFE.right} height={SAFE.bottom - SAFE.top} fill="rgba(255,0,80,0.12)" />
    <rect x={0} y={SAFE.top} width={SAFE.left} height={SAFE.bottom - SAFE.top} fill="rgba(255,0,80,0.08)" />
    <rect x={SAFE.left} y={SAFE.top} width={SAFE.right - SAFE.left} height={SAFE.bottom - SAFE.top} fill="none" stroke="#ff0050" strokeWidth={3} strokeDasharray="14 10" />
  </svg>
);
