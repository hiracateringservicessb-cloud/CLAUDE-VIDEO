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
export const BEAT = (TL.fps * 60) / TL.bpm; // 18 frames at 100 BPM
export const HEAVY = "Jost";

export const GOLD_TEXT: React.CSSProperties = {
  background: "linear-gradient(180deg, #F4E2B8 0%, #D9B877 45%, #A8874E 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

/** Font size that fits `text` into `width` px for heavy uppercase Jost. */
export const fit = (text: string, width = 820, max = 200, k = 0.8) => Math.min(max, Math.floor(width / (text.length * k)));

/** 0→1 spring with overshoot, starting at absolute frame `at`. */
export const useSpring = (at: number, stiff = 220, damping = 13) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { stiffness: stiff, damping, mass: 0.6 } });
};

/** Big word that slams in from 2.4× with blur, then settles. */
export const Slam: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode; from?: number; rotate?: number; instant?: boolean }> = ({
  at,
  style,
  children,
  from = 2.4,
  rotate = 0,
  instant = false,
}) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 260, 14);
  if (f < at) return null;
  const scale = from + (1 - from) * s;
  // `instant`: fully visible and sharp on its first frame (used for the frame-0 hook)
  const blur = instant ? 0 : interpolate(f, [at, at + 5], [14, 0], clamp);
  const o = instant ? 1 : interpolate(f, [at, at + 3], [0, 1], clamp);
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
  TL.hook.question,
  TL.hook.price,
  TL.hook.je,
  TL.menu.extras,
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
      const a = 9 * Math.exp(-d / 2.6);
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
    if (d >= -2 && d < 10) o = Math.max(o, 0.7 * Math.exp(-Math.abs(d) / 3));
  }
  for (const h of HITS) {
    const d = f - h;
    if (d >= 0 && d < 8) o = Math.max(o, 0.3 * Math.exp(-d / 2.5));
  }
  return o > 0.01 ? (
    <AbsoluteFill
      style={{ background: "radial-gradient(circle at 50% 45%, #FFFBF0 0%, #F6DFA8 45%, rgba(201,169,110,0.4) 100%)", opacity: o, mixBlendMode: "screen", pointerEvents: "none" }}
    />
  ) : null;
};

/** Gold/rose confetti burst from (x, y) at frame `at`. */
export const Confetti: React.FC<{ at: number; x?: number; y?: number; count?: number; seed: string }> = ({ at, x = 540, y = 700, count = 60, seed }) => {
  const f = useCurrentFrame();
  const t = (f - at) / 30;
  if (t < 0 || t > 3) return null;
  const colors = ["#E9C987", "#F7E7BF", "#C9A96E", C.rose, "#FFF6E0", "#B8914F", C.roseDust, "#D9B877"];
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
              filter: `brightness(${0.85 + 0.7 * Math.max(0, Math.sin(rot / 25))})`,
              boxShadow: Math.sin(rot / 25) > 0.85 ? "0 0 10px rgba(255,240,200,0.9)" : undefined,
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


/* ================================================================== premium kit */

/** Gold-foil headline: dark-gold extrusion behind, metallic gradient on top, a specular sheen
 *  that sweeps across from `sheenAt` (and again every `every` frames), and a soft glow. */
export const GoldFoil: React.FC<{
  children: React.ReactNode;
  size: number;
  weight?: number;
  depth?: number;
  sheenAt?: number;
  every?: number;
  family?: string;
  style?: React.CSSProperties;
  glow?: number;
}> = ({ children, size, weight = 800, depth = 6, sheenAt = 0, every = 75, family = HEAVY, style, glow = 0.45 }) => {
  const f = useCurrentFrame();
  const t = f - sheenAt;
  const k = t < 0 ? -1 : (t % every) / 22; // 0..1 during the sweep
  const pos = k >= 0 && k <= 1 ? 130 - 160 * k : -40;
  const ext = Array.from({ length: depth })
    .map((_, i) => `0 ${i + 1}px 0 ${i < depth / 2 ? "#8C6B38" : "#5E4524"}`)
    .join(", ");
  const base: React.CSSProperties = { fontFamily: family, fontWeight: weight, fontSize: size, lineHeight: 1, whiteSpace: "nowrap" };
  return (
    <div style={{ position: "relative", display: "inline-block", ...style }}>
      <div aria-hidden style={{ ...base, color: "#7A5C30", textShadow: `${ext}, 0 ${depth + 10}px 30px rgba(0,0,0,0.45), 0 0 ${60 * glow}px rgba(233,201,135,${glow})` }}>
        {children}
      </div>
      <div
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${pos - 12}%, rgba(255,253,240,0.95) ${pos}%, rgba(255,255,255,0) ${pos + 12}%), linear-gradient(180deg, #FFF3CF 0%, #F0D28E 28%, #C9A05A 52%, #E9C987 70%, #A9813F 100%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Floating gold dust: tiny glints and four-point stars drifting up, twinkling. */
export const GoldDust: React.FC<{ count?: number; seed?: string; opacity?: number; dark?: boolean }> = ({ count = 46, seed = "dust", opacity = 1, dark = false }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: dark ? "normal" : "screen" }}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id={`gd-${seed}`}>
            <stop offset="0%" stopColor={dark ? "#B8914F" : "#FFF6DC"} stopOpacity={1} />
            <stop offset="40%" stopColor={dark ? "#C9A96E" : "#F0D28E"} stopOpacity={0.7} />
            <stop offset="100%" stopColor="#E9C987" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({ length: count }).map((_, i) => {
          const r = (k: string) => random(`${seed}${i}${k}`);
          const depth = 0.35 + r("z") * 0.9; // parallax
          const x = r("x") * 1080 + Math.sin(f / (40 + r("w") * 30) + r("p") * 6) * 30 * depth;
          const y = ((r("y") * 2100 - f * 1.6 * depth) % 2100 + 2100) % 2100 - 90;
          const tw = Math.max(0, Math.sin(f / (6 + r("t") * 10) + r("q") * 6));
          const star = r("s") > 0.72;
          const rad = (2 + r("r") * 5) * depth;
          if (star) {
            const L = rad * (3 + 5 * tw);
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${r("a") * 40 - 20})`} opacity={0.35 + 0.65 * tw}>
                <circle r={rad * 2.2} fill={`url(#gd-${seed})`} />
                <path d={`M0 ${-L} Q1.2 -1.2 ${L} 0 Q1.2 1.2 0 ${L} Q-1.2 1.2 ${-L} 0 Q-1.2 -1.2 0 ${-L} Z`} fill={dark ? "#B8914F" : "#FFF8E6"} />
              </g>
            );
          }
          return <circle key={i} cx={x} cy={y} r={rad * 1.6} fill={`url(#gd-${seed})`} opacity={0.3 + 0.6 * tw} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Slowly rotating god-rays behind a hero element. */
export const Rays: React.FC<{ x?: number; y?: number; size?: number; color?: string; opacity?: number; speed?: number }> = ({
  x = 540,
  y = 900,
  size = 2600,
  color = "rgba(240,210,142,0.32)",
  opacity = 1,
  speed = 0.25,
}) => {
  const f = useCurrentFrame();
  const stops = Array.from({ length: 18 })
    .map((_, i) => `${color} ${i * 20}deg ${i * 20 + 6}deg, transparent ${i * 20 + 6}deg ${i * 20 + 20}deg`)
    .join(", ");
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        opacity,
        background: `conic-gradient(from ${f * speed}deg, ${stops})`,
        WebkitMaskImage: "radial-gradient(circle, black 0%, rgba(0,0,0,0.6) 25%, transparent 60%)",
        maskImage: "radial-gradient(circle, black 0%, rgba(0,0,0,0.6) 25%, transparent 60%)",
        pointerEvents: "none",
      }}
    />
  );
};

/** Anamorphic lens flare (horizontal streak + bloom + ghost) that fires at `at`. */
export const Flare: React.FC<{ at: number; x?: number; y?: number; len?: number; dur?: number; strength?: number }> = ({ at, x = 540, y = 600, len = 1400, dur = 24, strength = 1 }) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < 0 || d > dur) return null;
  const k = interpolate(d, [0, 3, dur], [0, 1, 0], { ...clamp, easing: (t) => t });
  const w = len * (0.6 + 0.4 * Math.min(1, d / 6));
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", opacity: k * strength }}>
      <div style={{ position: "absolute", left: x - w / 2, top: y - 5, width: w, height: 10, borderRadius: 10, background: "linear-gradient(90deg, transparent, rgba(255,226,160,0.9) 30%, #FFFDF2 50%, rgba(255,226,160,0.9) 70%, transparent)", filter: "blur(2px)" }} />
      <div style={{ position: "absolute", left: x - w * 0.35, top: y - 22, width: w * 0.7, height: 44, borderRadius: 44, background: "linear-gradient(90deg, transparent, rgba(240,200,120,0.45), transparent)", filter: "blur(10px)" }} />
      <div style={{ position: "absolute", left: x - 170, top: y - 170, width: 340, height: 340, borderRadius: 170, background: "radial-gradient(circle, rgba(255,250,232,0.95) 0%, rgba(240,205,140,0.5) 25%, transparent 65%)" }} />
      <div style={{ position: "absolute", left: 1080 - x - 50, top: 1920 - y - 50 - 300, width: 100, height: 100, borderRadius: 50, border: "3px solid rgba(240,205,140,0.35)", filter: "blur(1px)" }} />
    </AbsoluteFill>
  );
};

/** Expanding thin gold ring (shockwave) at `at`. */
export const Ring: React.FC<{ at: number; x?: number; y?: number; max?: number; color?: string }> = ({ at, x = 540, y = 600, max = 900, color = "#F0D28E" }) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < 0 || d > 22) return null;
  const p = interpolate(d, [0, 22], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const r = 40 + p * max;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        border: `${6 * (1 - p) + 1}px solid ${color}`,
        boxShadow: `0 0 30px ${color}, inset 0 0 30px ${color}`,
        opacity: 1 - p,
        pointerEvents: "none",
      }}
    />
  );
};

/** Art-deco gold frame with fan corners that draws itself in, then stays. */
export const DecoFrame: React.FC<{ at?: number; color?: string; inset?: number; opacity?: number }> = ({ at = 0, color = "#D9B877", inset = 44, opacity = 0.9 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 26], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const W = 1080 - inset * 2;
  const H = 1920 - inset * 2;
  const per = 2 * (W + H);
  const corner = (tx: number, ty: number, sx: number, sy: number) => (
    <g transform={`translate(${tx} ${ty}) scale(${sx} ${sy})`} opacity={p}>
      {[26, 44, 62].map((r) => (
        <path key={r} d={`M ${r} 0 A ${r} ${r} 0 0 1 0 ${r}`} fill="none" stroke={color} strokeWidth={1.6} />
      ))}
      {[15, 45, 75].map((a) => (
        <line key={a} x1={0} y1={0} x2={70 * Math.cos((a * Math.PI) / 180)} y2={70 * Math.sin((a * Math.PI) / 180)} stroke={color} strokeWidth={1.2} />
      ))}
      <rect x={-6} y={-6} width={12} height={12} transform="rotate(45)" fill={color} />
    </g>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width={1080} height={1920}>
        <rect x={inset} y={inset} width={W} height={H} rx={6} fill="none" stroke={color} strokeWidth={2} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
        <rect x={inset + 12} y={inset + 12} width={W - 24} height={H - 24} rx={4} fill="none" stroke={color} strokeWidth={0.8} opacity={0.7} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
        {corner(inset + 12, inset + 12, 1, 1)}
        {corner(1080 - inset - 12, inset + 12, -1, 1)}
        {corner(inset + 12, 1920 - inset - 12, 1, -1)}
        {corner(1080 - inset - 12, 1920 - inset - 12, -1, -1)}
      </svg>
    </AbsoluteFill>
  );
};

/** Cinematic vignette. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(20,12,8,${strength}) 100%)` }} />
);

/** Diagonal shine that sweeps once across its parent (parent needs position + overflow hidden). */
export const Shine: React.FC<{ at: number; dur?: number; every?: number; opacity?: number }> = ({ at, dur = 18, every = 0, opacity = 0.75 }) => {
  const f = useCurrentFrame();
  let d = f - at;
  if (d < 0) return null;
  if (every) d %= every;
  if (d > dur) return null;
  const x = interpolate(d, [0, dur], [-40, 140], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <div
      style={{
        position: "absolute",
        top: "-20%",
        bottom: "-20%",
        left: `${x}%`,
        width: "26%",
        background: `linear-gradient(100deg, transparent, rgba(255,250,232,${opacity}), transparent)`,
        transform: "skewX(-20deg)",
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    />
  );
};

/** Satin/silk sheen drifting across a coloured background. */
export const Satin: React.FC<{ tint?: string; opacity?: number }> = ({ tint = "255,236,220", opacity = 0.5 }) => {
  const f = useCurrentFrame();
  const a = f / 50;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "soft-light" }}>
      <div
        style={{
          position: "absolute",
          inset: -400,
          background: `repeating-linear-gradient(${120 + Math.sin(a) * 8}deg, rgba(${tint},0) 0px, rgba(${tint},0.9) ${180 + Math.sin(a * 1.3) * 40}px, rgba(${tint},0) ${420 + Math.cos(a) * 60}px)`,
          transform: `translateX(${Math.sin(a * 0.7) * 120}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
