import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FIXED, RoseVariant } from "../data";
import { Ornament, Reveal } from "../ui/motion";
import { Couple, DetoxJar, Dome, Pelamin, Plate, Room, Server, Table } from "../ui/illus";
import { C, SANS, SERIF } from "../theme";
import { Layer, easeAt, labelStyle, useDrift } from "./common";

const PRICE_GOLD = "#9C7A43"; // deeper champagne for legibility on ivory

/** 0:11–0:15 — calm couple among food-test plates, detox, domes, server; info card + CTA. */
export const Scene4Cta: React.FC<{ v: RoseVariant; len: number; start: number }> = ({ v, len, start }) => {
  const f = useCurrentFrame();
  const G = (g: number) => g - start;
  const zoom = useDrift(len, 1.0, 1.04);
  const panelP = easeAt(f, G(332), 22);
  const priceP = easeAt(f, G(378), 22);
  const sheen = interpolate(f, [G(428), G(446)], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const prices: [string, string][] = [
    ["Rumah", v.prices.rumah],
    ["Khemah", v.prices.khemah],
    ["Dewan", v.prices.dewan],
  ];
  return (
    <AbsoluteFill>
      {/* softened scene behind the card */}
      <Layer scale={zoom} filter="blur(4px)">
        <Room floorY={900} />
        <Pelamin cx={540} top={300} w={440} base={760} />
        <Couple x={530} y={780} s={0.6} />
        <Server x={170} y={1180} s={1.0} tray />
        <Table y={1240} x0={-40} x1={1120} depth={80} skirt={700} />
        <Plate x={330} y={1215} s={1.1} />
        <Plate x={560} y={1225} s={1.1} variant={1} />
        <DetoxJar x={850} y={1225} s={1.0} t={f} />
        <Dome x={130} y={1600} s={1.2} />
        <Dome x={960} y={1620} s={1.2} />
      </Layer>
      <AbsoluteFill style={{ background: "rgba(247,241,230,0.35)" }} />

      {/* info panel */}
      <div
        style={{
          position: "absolute",
          left: 120,
          width: 840,
          top: 470 + (1 - panelP) * 30,
          height: 950,
          opacity: panelP,
          borderRadius: 32,
          background: "rgba(250,246,238,0.93)",
          border: "1px solid rgba(201,169,110,0.6)",
          boxShadow: "0 30px 80px rgba(90,64,40,0.14)",
        }}
      >
        <div style={{ position: "absolute", inset: 12, borderRadius: 22, border: "1px solid rgba(201,169,110,0.3)" }} />
      </div>

      <AbsoluteFill style={{ top: 540, alignItems: "center", textAlign: "center" }}>
        <Reveal delay={G(338)}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width={30} height={30} viewBox="-16 -16 32 32">
              <circle r={13} fill="none" stroke={C.rose} strokeWidth={1.6} />
              <path d="M -6 2 A 7 7 0 0 1 6 -4 M 5 1 A 5 5 0 0 1 -2 6" stroke={C.rose} strokeWidth={1.6} fill="none" strokeLinecap="round" />
            </svg>
            <div style={{ ...labelStyle(32, C.roseDeep), letterSpacing: "0.38em" }}>{FIXED.freeLabel}</div>
            <svg width={30} height={30} viewBox="-16 -16 32 32">
              <circle r={13} fill="none" stroke={C.rose} strokeWidth={1.6} />
              <path d="M -6 2 A 7 7 0 0 1 6 -4 M 5 1 A 5 5 0 0 1 -2 6" stroke={C.rose} strokeWidth={1.6} fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </Reveal>

        <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 6 }}>
          {FIXED.freeItems.map((item, i) => {
            const m = item.match(/^(.*?)\s*(\(.*\))$/);
            return (
              <Reveal key={item} delay={G(346) + i * 8} rise={16}>
                <div style={{ fontFamily: SERIF, fontSize: 50, lineHeight: 1.18, color: C.espresso }}>
                  {m ? m[1] : item}
                  {m ? <span style={{ fontStyle: "italic", fontSize: 38, color: C.roseDeep }}> {m[2]}</span> : null}
                </div>
                {i < FIXED.freeItems.length - 1 ? <div style={{ width: 5, height: 5, borderRadius: 3, background: C.gold, margin: "6px auto 0" }} /> : null}
              </Reveal>
            );
          })}
        </div>

        <div style={{ marginTop: 34 }}>
          <Ornament delay={G(374)} width={520} />
        </div>

        {/* price card */}
        <div
          style={{
            marginTop: 30,
            position: "relative",
            overflow: "hidden",
            display: "flex",
            width: 760,
            padding: "26px 0",
            opacity: priceP,
            transform: `translateY(${(1 - priceP) * 30}px)`,
            borderTop: `1px solid ${C.gold}`,
            borderBottom: `1px solid ${C.gold}`,
          }}
        >
          {prices.map(([label, price], i) => (
            <div key={label} style={{ flex: 1, borderLeft: i ? `1px solid ${C.goldLight}` : "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={labelStyle(22, C.espresso)}>{label}</div>
              <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 52, lineHeight: 1, color: PRICE_GOLD }}>{price}</div>
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${sheen}%`,
              width: "22%",
              background: "linear-gradient(100deg, transparent, rgba(255,250,235,0.85), transparent)",
              transform: "skewX(-18deg)",
            }}
          />
        </div>

        {/* CTA */}
        <Reveal delay={G(400)} style={{ marginTop: 40 }}>
          <div style={labelStyle(22, C.goldDeep)}>Tempah · WhatsApp</div>
        </Reveal>
        <Reveal delay={G(406)} style={{ marginTop: 14 }}>
          <div
            style={{
              fontFamily: SANS,
              fontSize: 40,
              fontWeight: 400,
              color: C.espresso,
              letterSpacing: "0.04em",
              border: `1.5px solid ${C.gold}`,
              borderRadius: 999,
              padding: "14px 40px",
              background: "rgba(255,252,246,0.9)",
            }}
          >
            {FIXED.phones[0]}
            <span style={{ color: C.gold, margin: "0 22px" }}>|</span>
            {FIXED.phones[1]}
          </div>
        </Reveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
