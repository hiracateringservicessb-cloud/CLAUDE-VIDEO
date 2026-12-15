/**
 * 3 × 3 price comparison: rows = 300 / 500 / 1000 pax, columns = Rumah / Khemah / Dewan.
 * `lf` is the local frame; rows rise in one after another from `at`.
 */
import React from "react";
import { interpolate } from "remotion";
import { PAX_ORDER, ROSE_VARIANTS } from "../data";
import { C, SANS, SERIF } from "../theme";
import { easeAt, labelStyle } from "../scenes/common";

const PRICE_GOLD = "#9C7A43";
const COLS = [
  ["Rumah", "rumah"],
  ["Khemah", "khemah"],
  ["Dewan", "dewan"],
] as const;

export const PriceTable: React.FC<{
  lf: number;
  at?: number;
  width?: number;
  priceSize?: number;
  paxSize?: number;
  /** local frame at which the "harga bermula" cell gets its gold ring (or undefined) */
  startAt?: number;
  sheenAt?: number;
}> = ({ lf, at = 0, width = 700, priceSize = 44, paxSize = 52, startAt, sheenAt }) => {
  const first = Math.round(width * 0.17);
  const col = Math.floor((width - first) / 3);
  const head = easeAt(lf, at, 16);
  const ring = startAt === undefined ? 0 : easeAt(lf, startAt, 14);
  const sheen = sheenAt === undefined ? -40 : interpolate(lf, [sheenAt, sheenAt + 24], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "relative", overflow: "hidden", width, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", opacity: head, paddingBottom: 12, borderBottom: `1px solid ${C.gold}` }}>
        <div style={{ width: first }} />
        {COLS.map(([label]) => (
          <div key={label} style={{ width: col, textAlign: "center", ...labelStyle(21, C.espresso) }}>
            {label}
          </div>
        ))}
      </div>
      {PAX_ORDER.map((pax, r) => {
        const p = easeAt(lf, at + 8 + r * 12, 18);
        const v = ROSE_VARIANTS[pax];
        return (
          <div
            key={pax}
            style={{
              display: "flex",
              alignItems: "center",
              height: priceSize * 2.05,
              opacity: p,
              transform: `translateY(${(1 - p) * 16}px)`,
              filter: `blur(${(1 - p) * 4}px)`,
              borderBottom: r < 2 ? `1px solid ${C.goldLight}` : "none",
            }}
          >
            <div style={{ width: first, display: "flex", flexDirection: "column", alignItems: "flex-start", paddingLeft: 6 }}>
              <div style={{ fontFamily: SERIF, fontSize: paxSize, lineHeight: 0.95, color: C.espresso }}>{pax}</div>
              <div style={{ fontFamily: SANS, fontSize: 15, letterSpacing: "0.32em", color: C.goldDeep }}>PAX</div>
            </div>
            {COLS.map(([label, key], c) => {
              const isStart = r === 0 && c === 0;
              return (
                <div key={label} style={{ width: col, display: "flex", justifyContent: "center", borderLeft: `1px solid ${C.goldLight}` }}>
                  <div
                    style={{
                      fontFamily: SERIF,
                      fontWeight: 500,
                      fontSize: priceSize,
                      lineHeight: 1,
                      color: PRICE_GOLD,
                      whiteSpace: "nowrap",
                      padding: "8px 9px",
                      borderRadius: 999,
                      boxShadow: isStart ? `0 0 0 ${1.6 * ring}px ${C.rose}` : undefined,
                      background: isStart ? `rgba(232,207,203,${0.35 * ring})` : undefined,
                    }}
                  >
                    {v.prices[key]}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${sheen}%`,
          width: "20%",
          background: "linear-gradient(100deg, transparent, rgba(255,250,235,0.85), transparent)",
          transform: "skewX(-18deg)",
        }}
      />
    </div>
  );
};
