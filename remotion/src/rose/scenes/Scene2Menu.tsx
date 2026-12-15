import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FIXED } from "../data";
import { Bokeh, Ornament, Reveal } from "../ui/motion";
import { Candle, Chafing, Cluster, Server, Table } from "../ui/illus";
import { C, SANS, SERIF } from "../theme";
import { Card, IvoryWash, Layer, easeAt, labelStyle, useDrift } from "./common";

/** 0:03–0:07 — exclusive buffet: chafing dishes, candle light, servers. */
export const Scene2Menu: React.FC<{ len: number; start: number }> = ({ len, start }) => {
  const f = useCurrentFrame();
  const G = (g: number) => g - start; // storyboard frames are global
  const zoom = useDrift(len, 1.02, 1.07);
  const pan = useDrift(len, 40, -40);
  const cardP = easeAt(f, G(98), 20);
  return (
    <AbsoluteFill>
      <Layer scale={zoom} x={pan * 0.4} y={-120}>
        <rect width={1080} height={1920} fill={C.ivory} />
        {/* back wall arched panels */}
        {[90, 400, 710].map((x) => (
          <g key={x}>
            <path d={`M ${x} 940 V 480 A 140 140 0 0 1 ${x + 280} 480 V 940`} fill="#F2E8D8" stroke={C.goldLight} strokeWidth={2} />
            <path d={`M ${x + 18} 940 V 484 A 122 122 0 0 1 ${x + 262} 484 V 940`} fill="none" stroke={C.goldLight} strokeWidth={1} />
          </g>
        ))}
        {/* hanging string lights */}
        {[0, 1].map((k) => (
          <path key={k} d={`M -40 ${300 + k * 60} Q 540 ${470 + k * 70} 1120 ${300 + k * 60}`} stroke={C.goldLight} strokeWidth={1.4} fill="none" />
        ))}
      </Layer>
      <Layer scale={zoom} x={pan * 0.4} y={-120} svg={false}>
        <Bokeh seed="s2" count={22} area={[0, 260, 1080, 280]} maxR={26} drift={10} />
      </Layer>
      <Layer scale={zoom} x={pan * 0.4} y={-120} svg={false} filter="blur(3px)">
        <Bokeh seed="s2b" count={8} area={[0, 420, 1080, 400]} maxR={80} drift={16} opacity={0.6} />
      </Layer>
      {/* buffet line */}
      <Layer scale={zoom} x={pan} y={-120}>
        <Server x={290} y={870} s={1.05} />
        <Server x={800} y={870} s={1.05} />
        <Table y={930} x0={-200} x1={1280} depth={70} skirt={420} />
        <Chafing x={130} y={905} s={0.95} />
        <Chafing x={420} y={905} s={0.95} lidLift={Math.max(0, Math.sin((f - 20) / 18)) * 10} />
        <Chafing x={700} y={905} s={0.95} />
        <Chafing x={980} y={905} s={0.95} />
        <Candle x={275} y={912} h={130} t={f} s={0.9} />
        <Candle x={560} y={912} h={160} t={f + 9} s={0.9} />
        <Candle x={845} y={912} h={130} t={f + 17} s={0.9} />
        <Cluster x={560} y={930} s={0.7} seed={6} />
      </Layer>
      <IvoryWash from={840} strength={0.75} />

      <Card top={878} height={584} p={cardP}>
        <div style={{ height: 46 }} />
        <Reveal delay={G(100)}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 54, height: 1.5, background: C.gold }} />
            <div style={labelStyle(28)}>{FIXED.menuLabel}</div>
            <div style={{ width: 54, height: 1.5, background: C.gold }} />
          </div>
        </Reveal>
        {/* menu majlis — 2 columns, last item spans */}
        <div style={{ display: "grid", gridTemplateColumns: "350px 350px", columnGap: 20, rowGap: 4, marginTop: 22, textAlign: "center" }}>
          {FIXED.menuMain.map((item, i) => (
            <Reveal key={item} delay={G(108) + i * 4} rise={14} dur={16} style={i === FIXED.menuMain.length - 1 ? { gridColumn: "1 / span 2" } : undefined}>
              <div style={{ fontFamily: SERIF, fontSize: 35, lineHeight: 1.32, color: C.espresso, whiteSpace: "nowrap" }}>{item}</div>
            </Reveal>
          ))}
        </div>
        <div style={{ marginTop: 18, width: "100%" }}>
          <Ornament delay={G(140)} width={420} />
        </div>
        <Reveal delay={G(146)} style={{ marginTop: 16 }}>
          <div style={labelStyle(22, C.roseDeep)}>{FIXED.menuExtraLabel}</div>
        </Reveal>
        <div style={{ display: "flex", gap: 18, marginTop: 14, alignItems: "baseline" }}>
          {FIXED.menuExtras.map(([dish, pax], i) => (
            <Reveal key={dish} delay={G(152) + i * 8} rise={16}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                {i > 0 ? <div style={{ width: 6, height: 6, borderRadius: 3, background: C.gold, marginRight: 16, transform: "translateY(-10px)" }} /> : null}
                <span style={{ fontFamily: SERIF, fontSize: 44, color: C.espresso, lineHeight: 1.1 }}>{dish}</span>
                <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: C.roseDeep }}>({pax})</span>
              </div>
            </Reveal>
          ))}
        </div>
      </Card>
    </AbsoluteFill>
  );
};
