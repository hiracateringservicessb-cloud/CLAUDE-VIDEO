/**
 * What sits above the presenter for each part of the script (y ≈ 300–1100).
 * `lf` is the frame count since that section started.
 */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { FIXED, RoseVariant } from "../data";
import { C, SANS, SERIF } from "../theme";
import { Bokeh, Ornament } from "../ui/motion";
import { LineIcon } from "../ui/icons";
import { Candle, Chafing, Couple, DetoxJar, Dome, Drapes, Pelamin, Plate, Server, Table, Viewfinder } from "../ui/illus";
import { Layer, easeAt, labelStyle } from "../scenes/common";
import { PriceTable } from "../ui/PriceTable";
import { SectionId } from "./timing";

const PRICE_GOLD = "#9C7A43";

/** Fade + rise helper keyed on the section's local frame. */
const In: React.FC<{ lf: number; at: number; rise?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ lf, at, rise = 22, style, children }) => {
  const p = easeAt(lf, at, 16);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * rise}px)`, filter: `blur(${(1 - p) * 5}px)`, ...style }}>{children}</div>;
};

const Panel: React.FC<{ top: number; height: number; lf: number; children: React.ReactNode }> = ({ top, height, lf, children }) => {
  const p = easeAt(lf, 0, 18);
  return (
    <div
      style={{
        position: "absolute",
        left: 150,
        width: 780,
        top: top + (1 - p) * 24,
        height,
        opacity: p,
        borderRadius: 28,
        background: "rgba(251,247,240,0.93)",
        border: "1px solid rgba(201,169,110,0.6)",
        boxShadow: "0 22px 56px rgba(90,64,40,0.11)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ position: "absolute", inset: 10, borderRadius: 20, border: "1px solid rgba(201,169,110,0.28)" }} />
      {children}
    </div>
  );
};

const Hook: React.FC<{ lf: number; v: RoseVariant }> = ({ lf, v }) => {
  const zoom = interpolate(lf, [0, 200], [1, 1.05], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Layer scale={zoom} origin="50% 30%">
        <Pelamin cx={540} top={392} w={380} base={700} />
        <Couple x={532} y={714} s={0.48} veilSway={Math.sin(lf / 22) * 6} />
      </Layer>
      <AbsoluteFill style={{ top: 784, alignItems: "center", textAlign: "center" }}>
        <In lf={lf} at={4}>
          <div style={labelStyle(30)}>Pakej Rose</div>
        </In>
        <div style={{ marginTop: 8 }}>
          <Ornament delay={lf >= 0 ? 2 : 0} width={260} />
        </div>
        <In lf={lf} at={10} rise={28}>
          <div style={{ fontFamily: SERIF, fontSize: 108, lineHeight: 1, color: C.espresso }}>
            {v.pax}
            <span style={{ fontFamily: SANS, fontSize: 34, letterSpacing: "0.3em", color: C.goldDeep, marginLeft: 14, verticalAlign: "0.9em" }}>PAX</span>
          </div>
        </In>
        <In lf={lf} at={20}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: C.roseDeep, marginTop: 4 }}>{v.tagline}</div>
        </In>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Menu: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <Layer y={-215} scale={0.78} origin="50% 0%">
      <Server x={290} y={870} s={1.05} />
      <Server x={800} y={870} s={1.05} />
      <Table y={930} x0={-200} x1={1280} depth={70} skirt={120} />
      <Chafing x={130} y={905} s={0.95} />
      <Chafing x={420} y={905} s={0.95} lidLift={Math.max(0, Math.sin((lf - 10) / 18)) * 10} />
      <Chafing x={700} y={905} s={0.95} />
      <Chafing x={980} y={905} s={0.95} />
      <Candle x={275} y={912} h={130} t={lf} s={0.9} />
      <Candle x={560} y={912} h={160} t={lf + 9} s={0.9} />
      <Candle x={845} y={912} h={130} t={lf + 17} s={0.9} />
    </Layer>
    <Panel top={575} height={520} lf={lf}>
      <div style={{ height: 40 }} />
      <In lf={lf} at={4}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 46, height: 1.5, background: C.gold }} />
          <div style={labelStyle(26)}>{FIXED.menuLabel}</div>
          <div style={{ width: 46, height: 1.5, background: C.gold }} />
        </div>
      </In>
      <div style={{ display: "grid", gridTemplateColumns: "330px 330px", columnGap: 20, marginTop: 16, textAlign: "center" }}>
        {FIXED.menuMain.map((item, i) => (
          <In key={item} lf={lf} at={10 + i * 4} rise={12} style={i === FIXED.menuMain.length - 1 ? { gridColumn: "1 / span 2" } : undefined}>
            <div style={{ fontFamily: SERIF, fontSize: 33, lineHeight: 1.3, color: C.espresso, whiteSpace: "nowrap" }}>{item}</div>
          </In>
        ))}
      </div>
      <div style={{ marginTop: 14, width: "100%" }}>
        <Ornament delay={44} width={380} />
      </div>
      <In lf={lf} at={50} style={{ marginTop: 12 }}>
        <div style={labelStyle(20, C.roseDeep)}>{FIXED.menuExtraLabel}</div>
      </In>
      <div style={{ display: "flex", gap: 16, marginTop: 10, alignItems: "baseline" }}>
        {FIXED.menuExtras.map(([dish, pax], i) => (
          <In key={dish} lf={lf} at={56 + i * 8}>
            <span style={{ fontFamily: SERIF, fontSize: 40, color: C.espresso }}>{dish}</span>
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: C.roseDeep }}> ({pax})</span>
            {i === 0 ? <span style={{ color: C.gold, margin: "0 0 0 16px" }}>·</span> : null}
          </In>
        ))}
      </div>
    </Panel>
  </AbsoluteFill>
);

const Pakej: React.FC<{ lf: number }> = ({ lf }) => {
  const vf = easeAt(lf, 20, 20) * (1 - easeAt(lf, 70, 20));
  return (
    <AbsoluteFill>
      <Layer y={-20} x={Math.sin(lf / 40) * 6}>
        <Drapes sway={Math.sin(lf / 30) * 8} />
      </Layer>
      <Layer y={-30} scale={0.6} origin="50% 0%">
        <Pelamin cx={540} top={560} w={540} base={1030} />
        <Couple x={530} y={1050} s={0.74} veilSway={Math.sin(lf / 22) * 6} />
        <Viewfinder x={300} y={560} w={480} h={520} p={vf} />
      </Layer>
      <Panel top={640} height={460} lf={lf}>
        <div style={{ height: 40 }} />
        <In lf={lf} at={4}>
          <div style={labelStyle(26)}>{FIXED.pakejLabel}</div>
        </In>
        <div style={{ display: "grid", gridTemplateColumns: "300px 300px", columnGap: 36, rowGap: 20, marginTop: 28 }}>
          {[0, 3, 1, 4, 2, 5].map((idx) => {
            const name = FIXED.pakejItems[idx];
            const d = 10 + idx * 9;
            return (
              <In key={name} lf={lf} at={d} rise={14}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <LineIcon name={name} p={easeAt(lf, d, 28)} size={52} />
                  <div style={{ fontFamily: SANS, fontSize: 30, color: C.espresso, whiteSpace: "nowrap" }}>{name}</div>
                </div>
              </In>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, height: 40, marginTop: 26, opacity: easeAt(lf, 30, 20) }}>
          {Array.from({ length: 28 }).map((_, i) => {
            const env = Math.sin((i / 27) * Math.PI);
            const h = 6 + env * 26 * (0.45 + 0.55 * Math.abs(Math.sin(lf / 9 + i * 0.55)));
            return <div key={i} style={{ width: 3, height: h, borderRadius: 2, background: C.gold, opacity: 0.55 + env * 0.45 }} />;
          })}
        </div>
      </Panel>
    </AbsoluteFill>
  );
};

const Percuma: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <Layer y={-250} scale={0.78} origin="50% 0%">
      <Table y={1380} x0={-40} x1={1120} depth={90} skirt={160} />
      <Plate x={300} y={1350} s={1.1} />
      <Plate x={520} y={1362} s={1.1} variant={1} />
      <DetoxJar x={790} y={1360} s={0.95} t={lf} />
      <Dome x={110} y={1365} s={0.9} />
      <Dome x={970} y={1370} s={0.9} />
    </Layer>
    <Panel top={330} height={460} lf={lf}>
      <div style={{ height: 42 }} />
      <In lf={lf} at={2}>
        <div style={{ ...labelStyle(30, C.roseDeep), letterSpacing: "0.38em" }}>{FIXED.freeLabel}</div>
      </In>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center" }}>
        {FIXED.freeItems.map((item, i) => {
          const m = item.match(/^(.*?)\s*(\(.*\))$/);
          return (
            <In key={item} lf={lf} at={8 + i * 9} rise={14}>
              <div style={{ fontFamily: SERIF, fontSize: 48, lineHeight: 1.2, color: C.espresso }}>
                <span style={{ fontFamily: SANS, fontSize: 24, color: C.gold, marginRight: 16, verticalAlign: "0.35em" }}>0{i + 1}</span>
                {m ? m[1] : item}
                {m ? <span style={{ fontStyle: "italic", fontSize: 34, color: C.roseDeep }}> {m[2]}</span> : null}
              </div>
            </In>
          );
        })}
      </div>
    </Panel>
  </AbsoluteFill>
);

const Harga: React.FC<{ lf: number; v: RoseVariant }> = ({ lf, v }) => {
  const sheen = interpolate(lf, [70, 92], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const prices: [string, string][] = [
    ["Rumah", v.prices.rumah],
    ["Khemah", v.prices.khemah],
    ["Dewan", v.prices.dewan],
  ];
  return (
    <AbsoluteFill>
      <Layer scale={0.7} y={90} origin="50% 0%" filter="blur(3px)">
        <Pelamin cx={540} top={430} w={620} base={1000} />
      </Layer>
      <Panel top={400} height={660} lf={lf}>
        <div style={{ height: 44 }} />
        <In lf={lf} at={2}>
          <div style={labelStyle(26)}>Pakej Rose · {v.pax} Pax</div>
        </In>
        <div style={{ marginTop: 12, width: "100%" }}>
          <Ornament delay={6} width={300} />
        </div>
        <div style={{ position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", width: 600, marginTop: 18 }}>
          {prices.map(([label, price], i) => (
            <In key={label} lf={lf} at={8 + i * 14} rise={14}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "12px 8px", borderBottom: i < 2 ? `1px solid ${C.goldLight}` : "none" }}>
                <div style={labelStyle(24, C.espresso)}>{label}</div>
                <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 62, lineHeight: 1, color: PRICE_GOLD }}>{price}</div>
              </div>
            </In>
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
        <In lf={lf} at={52} style={{ marginTop: 30 }}>
          <div style={labelStyle(22, C.goldDeep)}>Tempah slot sekarang</div>
        </In>
        <In lf={lf} at={58} style={{ marginTop: 14 }}>
          <div style={{ fontFamily: SANS, fontSize: 38, color: C.espresso, letterSpacing: "0.04em", border: `1.5px solid ${C.gold}`, borderRadius: 999, padding: "12px 34px", background: "rgba(255,252,246,0.9)" }}>
            {FIXED.phones[0]}
            <span style={{ color: C.gold, margin: "0 18px" }}>|</span>
            {FIXED.phones[1]}
          </div>
        </In>
      </Panel>
    </AbsoluteFill>
  );
};

/** Section-local frames of spoken cues, used by the combined ("all") cut. */
export type Cues = { pax300?: number; pax500?: number; pax1000?: number; startPrice?: number; allPrices?: number };

const HookAll: React.FC<{ lf: number; v: RoseVariant; cues: Cues }> = ({ lf, v, cues }) => {
  const zoom = interpolate(lf, [0, 280], [1, 1.05], { extrapolateRight: "clamp" });
  const nums: [string, number][] = [
    ["300", cues.pax300 ?? 30],
    ["500", cues.pax500 ?? 42],
    ["1000", cues.pax1000 ?? 54],
  ];
  return (
    <AbsoluteFill>
      <Layer scale={zoom} origin="50% 30%">
        <Pelamin cx={540} top={392} w={380} base={700} />
        <Couple x={532} y={714} s={0.48} veilSway={Math.sin(lf / 22) * 6} />
      </Layer>
      <AbsoluteFill style={{ top: 784, alignItems: "center", textAlign: "center" }}>
        <In lf={lf} at={4}>
          <div style={labelStyle(30)}>Pakej Rose</div>
        </In>
        <div style={{ marginTop: 8 }}>
          <Ornament delay={2} width={260} />
        </div>
        <div style={{ display: "flex", alignItems: "baseline", fontFamily: SERIF, fontSize: 96, lineHeight: 1.05, color: C.espresso }}>
          {nums.map(([n, at], i) => (
            <In key={n} lf={lf} at={at - 4} rise={26} style={{ display: "flex", alignItems: "baseline" }}>
              {i ? <span style={{ color: C.gold, fontSize: 60, margin: "0 22px" }}>·</span> : null}
              {n}
            </In>
          ))}
          <In lf={lf} at={nums[2][1] + 4}>
            <span style={{ fontFamily: SANS, fontSize: 30, letterSpacing: "0.3em", color: C.goldDeep, marginLeft: 14 }}>PAX</span>
          </In>
        </div>
        <In lf={lf} at={14}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: C.roseDeep, marginTop: 4 }}>{v.tagline}</div>
        </In>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const HargaAll: React.FC<{ lf: number; cues: Cues }> = ({ lf, cues }) => (
  <AbsoluteFill>
    <Layer scale={0.7} y={90} origin="50% 0%" filter="blur(3px)">
      <Pelamin cx={540} top={430} w={620} base={1000} />
    </Layer>
    <Panel top={392} height={610} lf={lf}>
      <div style={{ height: 44 }} />
      <In lf={lf} at={2}>
        <div style={labelStyle(26)}>Pakej Rose · Harga</div>
      </In>
      <div style={{ marginTop: 12, width: "100%" }}>
        <Ornament delay={6} width={300} />
      </div>
      <div style={{ marginTop: 16 }}>
        <PriceTable lf={lf} at={8} width={690} priceSize={40} paxSize={50} startAt={cues.startPrice ?? 24} sheenAt={cues.allPrices ?? 80} />
      </div>
      <In lf={lf} at={(cues.allPrices ?? 80) + 10} style={{ marginTop: 30 }}>
        <div style={labelStyle(22, C.goldDeep)}>Tempah slot sekarang</div>
      </In>
      <In lf={lf} at={(cues.allPrices ?? 80) + 16} style={{ marginTop: 14 }}>
        <div style={{ fontFamily: SANS, fontSize: 38, color: C.espresso, letterSpacing: "0.04em", border: `1.5px solid ${C.gold}`, borderRadius: 999, padding: "12px 34px", background: "rgba(255,252,246,0.9)" }}>
          {FIXED.phones[0]}
          <span style={{ color: C.gold, margin: "0 18px" }}>|</span>
          {FIXED.phones[1]}
        </div>
      </In>
    </Panel>
  </AbsoluteFill>
);

export const SectionVisual: React.FC<{ id: SectionId; lf: number; v: RoseVariant; all?: boolean; cues?: Cues }> = ({ id, lf, v, all = false, cues = {} }) => {
  switch (id) {
    case "hook":
      return all ? <HookAll lf={lf} v={v} cues={cues} /> : <Hook lf={lf} v={v} />;
    case "menu":
      return <Menu lf={lf} />;
    case "pakej":
      return <Pakej lf={lf} />;
    case "percuma":
      return <Percuma lf={lf} />;
    case "harga":
      return all ? <HargaAll lf={lf} cues={cues} /> : <Harga lf={lf} v={v} />;
  }
};

export const HostBokeh: React.FC = () => <Bokeh seed="host" count={14} area={[60, 300, 960, 700]} maxR={50} drift={20} opacity={0.8} />;
