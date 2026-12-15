/**
 * Scenes used only by the combined 22 s ad (all three packages):
 * free gifts on their own, then the 3 × 3 price table + CTA.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FIXED } from "../data";
import { C, SANS, SERIF } from "../theme";
import { Ornament, Reveal } from "../ui/motion";
import { Couple, DetoxJar, Dome, Pelamin, Plate, Room, Server, Table } from "../ui/illus";
import { PriceTable } from "../ui/PriceTable";
import { Card, Layer, easeAt, labelStyle, useDrift } from "./common";

const Gift: React.FC = () => (
  <svg width={30} height={30} viewBox="-16 -16 32 32">
    <circle r={13} fill="none" stroke={C.rose} strokeWidth={1.6} />
    <path d="M -6 2 A 7 7 0 0 1 6 -4 M 5 1 A 5 5 0 0 1 -2 6" stroke={C.rose} strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </svg>
);

/** 0:11–0:15 — table with food-test plates, detox, domes, server; free items card above. */
export const ScenePercumaAll: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const zoom = useDrift(len, 1.0, 1.05);
  const drift = useDrift(len, 0, 1);
  return (
    <AbsoluteFill>
      <Layer scale={zoom} y={-10 * drift}>
        <Room floorY={1180} />
      </Layer>
      <Layer scale={zoom} y={-24 * drift} origin="50% 80%">
        <Server x={170} y={1390} s={1.0} tray />
        <Table y={1450} x0={-40} x1={1120} depth={80} skirt={500} />
        <Plate x={360} y={1425} s={1.1} />
        <Plate x={590} y={1435} s={1.1} variant={1} />
        <DetoxJar x={850} y={1435} s={1.0} t={f} />
      </Layer>
      <Layer scale={zoom * 1.03} y={-40 * drift} filter="blur(5px)">
        <Dome x={120} y={1760} s={1.3} />
        <Dome x={970} y={1780} s={1.3} />
      </Layer>
      <Card top={470} height={560} p={easeAt(f, 2, 20)} opacity={0.93}>
        <div style={{ height: 50 }} />
        <Reveal delay={6}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Gift />
            <div style={{ ...labelStyle(32, C.roseDeep), letterSpacing: "0.38em" }}>{FIXED.freeLabel}</div>
            <Gift />
          </div>
        </Reveal>
        <div style={{ marginTop: 14, width: "100%" }}>
          <Ornament delay={10} width={340} />
        </div>
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
          {FIXED.freeItems.map((item, i) => {
            const m = item.match(/^(.*?)\s*(\(.*\))$/);
            return (
              <Reveal key={item} delay={14 + i * 9} rise={16}>
                <div style={{ fontFamily: SERIF, fontSize: 54, lineHeight: 1.2, color: C.espresso }}>
                  <span style={{ fontFamily: SANS, fontSize: 24, color: C.gold, marginRight: 18, verticalAlign: "0.4em" }}>0{i + 1}</span>
                  {m ? m[1] : item}
                  {m ? <span style={{ fontStyle: "italic", fontSize: 38, color: C.roseDeep }}> {m[2]}</span> : null}
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={56} style={{ marginTop: 22 }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, color: C.roseDeep }}>untuk semua pakej</div>
        </Reveal>
      </Card>
    </AbsoluteFill>
  );
};

/** 0:15–0:22 — all nine prices side by side, starting price ringed, then the CTA. */
export const SceneHargaAll: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const zoom = useDrift(len, 1.0, 1.04);
  return (
    <AbsoluteFill>
      <Layer scale={zoom} filter="blur(4px)">
        <Room floorY={900} />
        <Pelamin cx={540} top={300} w={460} base={780} />
        <Couple x={530} y={800} s={0.62} />
      </Layer>
      <AbsoluteFill style={{ background: "rgba(247,241,230,0.35)" }} />
      <Card top={440} height={900} left={120} width={840} p={easeAt(f, 2, 22)} opacity={0.94}>
        <div style={{ height: 58 }} />
        <Reveal delay={6}>
          <div style={labelStyle(30)}>Pakej Rose</div>
        </Reveal>
        <Reveal delay={10} style={{ marginTop: 6 }}>
          <div style={{ fontFamily: SERIF, fontSize: 64, lineHeight: 1.1, color: C.espresso }}>Pilih saiz kenduri anda</div>
        </Reveal>
        <div style={{ marginTop: 14, width: "100%" }}>
          <Ornament delay={14} width={380} />
        </div>
        <div style={{ marginTop: 26 }}>
          <PriceTable lf={f} at={18} width={720} priceSize={42} paxSize={56} startAt={66} sheenAt={150} />
        </div>
        <Reveal delay={72} style={{ marginTop: 26 }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: C.roseDeep }}>
            Harga bermula <span style={{ fontStyle: "normal", fontWeight: 500, color: "#9C7A43" }}>RM12,300</span>
          </div>
        </Reveal>
        <Reveal delay={96} style={{ marginTop: 34 }}>
          <div style={labelStyle(22, C.goldDeep)}>Tempah · WhatsApp</div>
        </Reveal>
        <Reveal delay={102} style={{ marginTop: 14 }}>
          <div
            style={{
              fontFamily: SANS,
              fontSize: 40,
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
      </Card>
    </AbsoluteFill>
  );
};
