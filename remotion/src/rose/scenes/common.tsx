import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Defs } from "../ui/illus";
import { C, EASE_IN_OUT, EASE_OUT, H, SANS, W, XFADE } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** One parallax plane: an SVG in the 1080×1920 space with its own transform. */
export const Layer: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  origin?: string;
  filter?: string;
  svg?: boolean;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, scale = 1, origin = "50% 45%", filter, svg = true, children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: origin, filter }}>
    {svg ? (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        {children}
      </svg>
    ) : (
      children
    )}
  </AbsoluteFill>
);

/** Scene wrapper: soft cross-fade + 40px glide in (skipped for the first scene). */
export const SceneShell: React.FC<{ enter: boolean; children: React.ReactNode }> = ({ enter, children }) => {
  const f = useCurrentFrame();
  const p = enter ? interpolate(f, [0, XFADE], [0, 1], { ...clamp, easing: EASE_IN_OUT }) : 1;
  return (
    <AbsoluteFill style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>{children}</AbsoluteFill>
  );
};

/** Slow Ken Burns value across the scene. */
export const useDrift = (len: number, from: number, to: number) => {
  const f = useCurrentFrame();
  return interpolate(f, [0, len], [from, to], { ...clamp, easing: EASE_OUT });
};

/** Ivory wash behind text so it reads over the illustration. */
export const IvoryWash: React.FC<{ from: number; to?: number; strength?: number; tail?: number }> = ({ from, to = H, strength = 0.94, tail = strength }) => (
  <AbsoluteFill
    style={{
      top: from,
      height: to - from,
      background: `linear-gradient(180deg, rgba(247,241,230,0) 0%, rgba(247,241,230,${strength}) 28%, rgba(247,241,230,${strength}) 72%, rgba(247,241,230,${tail}) 100%)`,
    }}
  />
);

/** Frosted ivory card. */
export const Card: React.FC<{ top: number; height: number; left?: number; width?: number; opacity?: number; p?: number; children: React.ReactNode }> = ({
  top,
  height,
  left = 140,
  width = 800,
  opacity = 0.9,
  p = 1,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      top: top + (1 - p) * 30,
      left,
      width,
      height,
      opacity: p,
      borderRadius: 28,
      background: `rgba(250,246,238,${opacity})`,
      boxShadow: "0 24px 60px rgba(90,64,40,0.10), 0 2px 10px rgba(90,64,40,0.06)",
      border: `1px solid rgba(201,169,110,0.55)`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    }}
  >
    <div style={{ position: "absolute", inset: 10, borderRadius: 20, border: `1px solid rgba(201,169,110,0.28)` }} />
    {children}
  </div>
);

export const labelStyle = (size = 30, color = C.goldDeep): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: 400,
  letterSpacing: "0.32em",
  textTransform: "uppercase",
  color,
  paddingLeft: "0.32em", // optically re-centre tracked caps
});

export const easeAt = (f: number, start: number, dur = 18) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: EASE_OUT });
