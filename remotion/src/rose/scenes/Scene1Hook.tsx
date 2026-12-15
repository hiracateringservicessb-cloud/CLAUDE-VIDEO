import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RoseVariant } from "../data";
import { Bokeh, GoldLine, Ornament, Petals, Reveal } from "../ui/motion";
import { Cluster, Couple, Pelamin, Room } from "../ui/illus";
import { C, SANS, SERIF } from "../theme";
import { IvoryWash, Layer, labelStyle, useDrift } from "./common";

/** 0:00–0:03 — couple before the floral pelamin, slow zoom + parallax, hook text. */
export const Scene1Hook: React.FC<{ v: RoseVariant; len: number }> = ({ v, len }) => {
  const f = useCurrentFrame();
  const zoom = useDrift(len, 1.0, 1.06);
  const drift = useDrift(len, 0, 1);
  const multi = v.pax.includes("·"); // combined ad: "300 · 500 · 1000"
  const paxSize = multi ? 98 : v.pax.length > 3 ? 140 : 156;
  return (
    <AbsoluteFill>
      {/* far: room + warm light */}
      <Layer scale={zoom} y={-12 * drift}>
        <Room floorY={1060} />
      </Layer>
      <Layer scale={zoom} y={-30 * drift} svg={false}>
        <Bokeh seed="s1" count={16} area={[60, 180, 960, 820]} maxR={60} drift={30} />
      </Layer>
      {/* mid: pelamin + couple */}
      <Layer scale={zoom} y={-24 * drift} origin="50% 40%">
        <Pelamin cx={540} top={430} w={700} base={1020} />
        <Couple x={530} y={1040} s={0.92} veilSway={Math.sin(f / 22) * 6} />
      </Layer>
      {/* near: blurred foreground blooms */}
      <Layer scale={zoom * 1.04} y={-48 * drift} x={-10 * drift} filter="blur(6px)">
        <Cluster x={60} y={1700} s={2.2} seed={2} />
        <Cluster x={1040} y={1760} s={2.1} seed={4} />
      </Layer>
      <IvoryWash from={930} to={1920} tail={0.35} />
      <Petals seed="p1" count={5} />

      {/* hook text — centred, y ≈ 1070–1390 */}
      <AbsoluteFill style={{ top: 1070, height: 360, alignItems: "center", textAlign: "center" }}>
        <Reveal delay={18}>
          <div style={labelStyle(34)}>Pakej Rose</div>
        </Reveal>
        <div style={{ height: 14 }} />
        <Ornament delay={14} width={300} />
        <Reveal delay={24} rise={30} style={{ marginTop: 4 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 400, fontSize: paxSize, lineHeight: 1, color: C.espresso, letterSpacing: "0.02em" }}>
            {v.pax}
            <span style={{ fontFamily: SANS, fontSize: multi ? 30 : 40, fontWeight: 400, letterSpacing: "0.3em", color: C.goldDeep, marginLeft: 18, verticalAlign: multi ? "0.5em" : "0.9em" }}>PAX</span>
          </div>
        </Reveal>
        <Reveal delay={36} style={{ marginTop: 18 }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: C.roseDeep, lineHeight: 1.15 }}>{v.tagline}</div>
        </Reveal>
        <GoldLine delay={12} width={320} style={{ marginTop: 22 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
