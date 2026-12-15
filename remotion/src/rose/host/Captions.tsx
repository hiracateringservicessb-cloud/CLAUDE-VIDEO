import React from "react";
import { interpolate } from "remotion";
import { C, EASE_OUT, SANS } from "../theme";
import { HostTiming } from "./timing";

/**
 * Speech bubble beside the presenter. Shows the current phrase; when the
 * on-screen text equals what is said, words light up as they are spoken.
 */
export const Captions: React.FC<{ t: HostTiming; sec: number; appear: number }> = ({ t, sec, appear }) => {
  const ps = t.phrases;
  let idx = -1;
  for (let i = 0; i < ps.length; i++) if (ps[i].start - 0.05 <= sec) idx = i;
  const p = idx >= 0 ? ps[idx] : null;
  const next = idx + 1 < ps.length ? ps[idx + 1].start : Infinity;
  const isLast = idx === ps.length - 1;
  const visible = p && (isLast || sec < Math.min(next, p.end + 1.2)) ? 1 : 0;
  const pin = p ? interpolate(sec, [p.start - 0.05, p.start + 0.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 0;
  const karaoke = p && p.show === p.say;
  return (
    <div
      style={{
        position: "absolute",
        left: 536,
        top: 1180,
        width: 394,
        minHeight: 150,
        opacity: appear,
        transform: `translateY(${(1 - appear) * 20}px)`,
      }}
    >
      <div
        style={{
          position: "relative",
          background: "rgba(252,248,241,0.95)",
          border: `1px solid rgba(201,169,110,0.7)`,
          borderRadius: 26,
          padding: "26px 28px 24px",
          boxShadow: "0 18px 44px rgba(90,64,40,0.12)",
          minHeight: 150,
          display: "flex",
          alignItems: "center",
        }}
      >
        {/* tail toward the presenter */}
        <svg width={40} height={36} style={{ position: "absolute", left: -32, top: 44 }} viewBox="0 0 40 36">
          <path d="M 40 4 L 2 18 L 40 32" fill="rgba(252,248,241,0.95)" stroke="rgba(201,169,110,0.7)" strokeWidth={1} />
          <rect x={38} y={5} width={4} height={26} fill="rgba(252,248,241,0.95)" />
        </svg>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 40,
            lineHeight: 1.25,
            color: C.espresso,
            opacity: visible * pin,
            transform: `translateY(${(1 - pin) * 8}px)`,
          }}
        >
          {p
            ? karaoke
              ? p.words.map((w, i) => {
                  const said = sec >= w.start;
                  const now = sec >= w.start && sec < w.end + 0.05;
                  return (
                    <span key={i} style={{ color: now ? C.goldDeep : C.espresso, opacity: said ? 1 : 0.38 }}>
                      {w.w}
                      {i < p.words.length - 1 ? " " : ""}
                    </span>
                  );
                })
              : p.show.split(/(RM[\d,]+|\d+)/).map((part, i) =>
                  /^(RM[\d,]+|\d+)$/.test(part) ? (
                    <span key={i} style={{ color: "#9C7A43", fontWeight: 500 }}>
                      {part}
                    </span>
                  ) : (
                    <span key={i}>{part}</span>
                  ),
                )
            : null}
        </div>
      </div>
    </div>
  );
};
