import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FIXED } from "../data";
import { Bokeh, Reveal } from "../ui/motion";
import { LineIcon } from "../ui/icons";
import { Couple, Drapes, Pelamin, Room, Viewfinder } from "../ui/illus";
import { C, SANS } from "../theme";
import { Card, IvoryWash, Layer, easeAt, labelStyle, useDrift } from "./common";

/** Gentle audio waveform: thin gold bars breathing in a travelling sine. */
const AudioWave: React.FC<{ f: number; p: number }> = ({ f, p }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 7, height: 44, opacity: p }}>
    {Array.from({ length: 28 }).map((_, i) => {
      const env = Math.sin((i / 27) * Math.PI);
      const h = 6 + env * 30 * (0.45 + 0.55 * Math.abs(Math.sin(f / 9 + i * 0.55))) * p;
      return <div key={i} style={{ width: 3, height: h, borderRadius: 2, background: C.gold, opacity: 0.55 + env * 0.45 }} />;
    })}
  </div>
);

/** 0:07–0:11 — elegant couple in a draped hall; package items + photo/audio motifs. */
export const Scene3Pakej: React.FC<{ len: number; start: number }> = ({ len, start }) => {
  const f = useCurrentFrame();
  const G = (g: number) => g - start;
  const zoom = useDrift(len, 1.08, 1.0);
  const drift = useDrift(len, 0, 1);
  const vf = easeAt(f, G(246), 22) * (1 - easeAt(f, G(292), 24));
  return (
    <AbsoluteFill>
      <Layer scale={zoom} y={-10 * drift}>
        <Room floorY={930} />
      </Layer>
      <Layer scale={zoom} svg={false}>
        <Bokeh seed="s3" count={12} area={[200, 260, 680, 520]} maxR={50} drift={20} />
      </Layer>
      <Layer scale={zoom} y={-20 * drift}>
        <Pelamin cx={540} top={420} w={540} base={890} />
        <Couple x={530} y={910} s={0.74} veilSway={Math.sin(f / 22) * 6} />
        <Viewfinder x={300} y={420} w={480} h={520} p={vf} />
      </Layer>
      <Layer scale={zoom * 1.02} x={Math.sin(f / 40) * 8} y={-40 * drift}>
        <Drapes sway={Math.sin(f / 30) * 10} />
      </Layer>
      <IvoryWash from={900} strength={0.7} />

      <Card top={985} height={470} p={easeAt(f, G(214), 20)}>
        <div style={{ height: 44 }} />
        <Reveal delay={G(218)}>
          <div style={labelStyle(28)}>{FIXED.pakejLabel}</div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "300px 300px", columnGap: 40, rowGap: 22, marginTop: 30 }}>
          {[0, 3, 1, 4, 2, 5].map((idx, k) => {
            const name = FIXED.pakejItems[idx];
            const d = G(226) + idx * 10;
            return (
              <Reveal key={name} delay={d} rise={16}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <LineIcon name={name} p={easeAt(f, d, 30)} size={54} />
                  <div style={{ fontFamily: SANS, fontSize: 31, fontWeight: 400, color: C.espresso, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{name}</div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div style={{ marginTop: 26 }}>
          <AudioWave f={f} p={easeAt(f, G(240), 24)} />
        </div>
      </Card>
    </AbsoluteFill>
  );
};
