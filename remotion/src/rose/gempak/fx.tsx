/**
 * Motion kit for the "gempak" cut: slams, pops, count-ups, shake, flashes, confetti, grain.
 * All functions take absolute frames so they line up with timeline.json (and the audio cues).
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, EASE_OUT } from "../theme";
import TL from "./timeline.json";

export { TL };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const BEAT = (TL.fps * 60) / TL.bpm; // 15 frames
export const HEAVY = "Jost";

export const GOLD_TEXT: React.CSSProperties = {
  background: "linear-gradient(180deg, #F4E2B8 0%, #D9B877 45%, #A8874E 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

/** Font size that fits `text` into `width` px for heavy uppercase Jost. */
export const fit = (text: string, width = 840, max = 200, k = 0.68) => Math.min(max, Math.floor(width / (text.length * k)));

/** 0→1 spring with overshoot, starting at absolute frame `at`. */
export const useSpring = (at: number, stiff = 220, damping = 13) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { stiffness: stiff, damping, mass: 0.6 } });
};

/** Big word that slams in from 2.4× with blur, then settles. */
export const Slam: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode; from?: number; rotate?: number }> = ({
  at,
  style,
  children,
  from = 2.4,
  rotate = 0,
}) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 260, 14);
  if (f < at) return null;
  const scale = from + (1 - from) * s;
  const blur = interpolate(f, [at, at + 5], [14, 0], clamp);
  const o = interpolate(f, [at, at + 3], [0, 1], clamp);
  return <div style={{ transform: `scale(${scale}) rotate(${rotate * (1 - s) }deg)`, filter: `blur(${blur}px)`, opacity: o, ...style }}>{children}</div>;
};

/** Small element that pops 0 → 1.12 → 1. */
export const Pop: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode; dx?: number; rotate?: number }> = ({ at, style, children, dx = 0, rotate = 0 }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 300, 12);
  if (f < at) return null;
  return (
    <div style={{ transform: `translateX(${(1 - s) * dx}px) scale(${0.2 + 0.8 * s}) rotate(${rotate}deg)`, opacity: Math.min(1, s * 2), ...style }}>{children}</div>
  );
};

/** Number counting up from 0 between frames [a, b], formatted 12,300. */
export const countAt = (f: number, a: number, b: number, target: number) => {
  const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: EASE_OUT });
  return Math.round((target * p) / 100) * 100;
};
export const fmt = (n: number) => n.toLocaleString("en-US");

/** Beat pulse 0..1 (decays after every beat). */
export const pulseAt = (f: number) => {
  const d = f % BEAT;
  return Math.exp(-d / 3.5);
};

/** Frames that get a hit (shake + flash). */
export const HITS: number[] = [
  ...TL.hook.words,
  TL.hook.count[1],
  TL.pakej.done,
  TL.percuma.head,
  TL.harga.head,
  TL.cta.head,
];

export const shakeAt = (f: number) => {
  let x = 0;
  let y = 0;
  for (const h of HITS) {
    const d = f - h;
    if (d >= 0 && d < 10) {
      const a = 14 * Math.exp(-d / 3);
      x += (random(`sx${h}-${d}`) - 0.5) * 2 * a;
      y += (random(`sy${h}-${d}`) - 0.5) * 2 * a;
    }
  }
  return { x, y };
};

/** White flash on every cut and hit. */
export const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const c of TL.cuts.slice(1, -1)) {
    const d = f - c;
    if (d >= 0 && d < 6) o = Math.max(o, 0.75 * (1 - d / 6));
  }
  for (const h of HITS) {
    const d = f - h;
    if (d >= 0 && d < 4) o = Math.max(o, 0.35 * (1 - d / 4));
  }
  return o > 0 ? <AbsoluteFill style={{ background: "#FFF8EC", opacity: o, pointerEvents: "none" }} /> : null;
};

/** Gold/rose confetti burst from (x, y) at frame `at`. */
export const Confetti: React.FC<{ at: number; x?: number; y?: number; count?: number; seed: string }> = ({ at, x = 540, y = 700, count = 60, seed }) => {
  const f = useCurrentFrame();
  const t = (f - at) / 30;
  if (t < 0 || t > 3) return null;
  const colors = [C.gold, "#F4E2B8", C.rose, C.roseDust, "#FFFFFF", C.goldDeep];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = 600 + random(`${seed}v${i}`) * 1100;
        const px = x + Math.cos(a) * v * t * 0.9;
        const py = y + Math.sin(a) * v * t * 0.7 + 900 * t * t;
        const rot = (random(`${seed}r${i}`) - 0.5) * 1400 * t;
        const w = 10 + random(`${seed}w${i}`) * 14;
        const o = interpolate(t, [0, 0.1, 2.2, 3], [0, 1, 1, 0], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: w,
              height: w * 0.45,
              background: colors[i % colors.length],
              opacity: o,
              transform: `rotate(${rot}deg) scaleX(${Math.cos(rot / 40)})`,
              borderRadius: 2,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Film grain, re-seeded every 2 frames. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Slowly drifting warm light leaks. */
export const LightLeak: React.FC<{ strength?: number; seed?: number }> = ({ strength = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const a = f / 40 + seed;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55 * strength, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 540 + Math.cos(a) * 380 - 600,
          top: 500 + Math.sin(a * 0.7) * 300 - 600,
          width: 1200,
          height: 1200,
          background: "radial-gradient(circle, rgba(232,190,120,0.55) 0%, rgba(232,190,120,0) 60%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540 + Math.cos(a * 0.8 + 2) * 420 - 500,
          top: 1300 + Math.sin(a * 0.9 + 1) * 280 - 500,
          width: 1000,
          height: 1000,
          background: "radial-gradient(circle, rgba(201,143,143,0.5) 0%, rgba(201,143,143,0) 60%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Diagonal ticker strip behind the content. */
export const Ticker: React.FC<{ y: number; text: string; color: string; bg: string; speed?: number; angle?: number; opacity?: number }> = ({
  y,
  text,
  color,
  bg,
  speed = 6,
  angle = -8,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const line = Array.from({ length: 8 }).map(() => text).join("   ✦   ");
  return (
    <div style={{ position: "absolute", left: -300, top: y, width: 1680, transform: `rotate(${angle}deg)`, background: bg, padding: "16px 0", overflow: "hidden", opacity }}>
      <div style={{ whiteSpace: "nowrap", transform: `translateX(${-((f * speed) % 900)}px)`, fontFamily: HEAVY, fontWeight: 700, fontSize: 34, letterSpacing: "0.22em", color }}>
        {line}
      </div>
    </div>
  );
};
