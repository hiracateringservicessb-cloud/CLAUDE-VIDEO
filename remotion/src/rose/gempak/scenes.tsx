/**
 * The six beats of the "gempak" cut. Every scene uses absolute frames from timeline.json.
 * Safe zone: x 90–930, y 250–1480.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FIXED, PAX_ORDER, ROSE_VARIANTS } from "../data";
import { C, SERIF } from "../theme";
import { Chafing, Couple, Defs, Pelamin } from "../ui/illus";
import { LineIcon } from "../ui/icons";
import { BEAT, Confetti, GOLD_TEXT, HEAVY, LightLeak, Pop, Slam, TL, Ticker, clamp, countAt, fit, fmt, useSpring } from "./fx";

const ESPRESSO_BG = "radial-gradient(120% 80% at 50% 35%, #4A3A32 0%, #2B211D 55%, #1E1714 100%)";
const IVORY_BG = "radial-gradient(120% 80% at 50% 30%, #FFFBF3 0%, #F7F1E6 60%, #EFE4D2 100%)";
const ROSE_BG = "linear-gradient(170deg, #D9A3A3 0%, #C98F8F 45%, #A86F72 100%)";
const MIN_PRICE = (pax: (typeof PAX_ORDER)[number]) =>
  Math.min(...Object.values(ROSE_VARIANTS[pax].prices).map((p) => Number(p.replace(/[^0-9]/g, ""))));

const Center: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div style={{ position: "absolute", top, left: 90, width: 900, display: "flex", flexDirection: "column", alignItems: "center", gap, textAlign: "center" }}>{children}</div>
);

const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.gold }) => (
  <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 26, letterSpacing: "0.42em", paddingLeft: "0.42em", color }}>{children}</div>
);

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={style}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      {children}
    </svg>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ 1 · HOOK */
export const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const [c0, c1] = TL.hook.count;
  const n = countAt(f, c0, c1, MIN_PRICE("300"));
  const landed = f >= c1;
  const under = interpolate(f, [c1, c1 + 8], [0, 1], clamp);
  const zoom = interpolate(f, [0, 60], [1.15, 1.0], clamp);
  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG }}>
      <Svg style={{ opacity: 0.22, transform: `scale(${zoom})`, filter: "blur(1px)" }}>
        <Pelamin cx={540} top={330} w={860} base={1250} />
      </Svg>
      <LightLeak />
      <Center top={380}>
        <Slam at={0} from={1.6}>
          <Kicker>Pakej Rose · Hira Catering</Kicker>
        </Slam>
      </Center>
      <Center top={520}>
        <Slam at={TL.hook.words[0]}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: fit("KENDURI"), lineHeight: 0.95, color: C.ivory, letterSpacing: "0.02em" }}>KENDURI</div>
        </Slam>
        <Slam at={TL.hook.words[1]}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: fit("LENGKAP"), lineHeight: 0.95, letterSpacing: "0.02em", ...GOLD_TEXT }}>LENGKAP</div>
        </Slam>
      </Center>
      {f >= c0 ? (
        <Center top={960}>
          <Slam at={c0} from={1.8}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: C.roseDust }}>dari</div>
          </Slam>
          <div style={{ transform: `scale(${landed ? 1 + 0.12 * Math.exp(-(f - c1) / 4) : 1})` }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 150, lineHeight: 1, color: landed ? undefined : C.ivory, ...(landed ? GOLD_TEXT : {}) }}>
              <span style={{ fontSize: 80, marginRight: 8 }}>RM</span>
              {fmt(n)}
            </div>
          </div>
          <div style={{ marginTop: 18, height: 6, width: 560 * under, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
          <Pop at={c1 + 4}>
            <div style={{ marginTop: 26, fontFamily: HEAVY, fontWeight: 500, fontSize: 38, letterSpacing: "0.14em", color: C.ivory }}>300 · 500 · 1000 PAX</div>
          </Pop>
        </Center>
      ) : null}
      <Confetti at={c1} x={540} y={1060} count={40} seed="hook" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2 · MENU */
export const MenuScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, items, step, extras } = TL.menu;
  return (
    <AbsoluteFill style={{ background: IVORY_BG }}>
      <Ticker y={1560} text="MENU KENDURI LENGKAP" color={C.ivory} bg={C.rose} angle={-6} />
      <Svg style={{ transform: `translateY(${interpolate(f, [head, head + 120], [40, 0], clamp)}px)` }}>
        <Chafing x={170} y={1790} s={1.1} lidLift={Math.max(0, Math.sin((f - head) / 6)) * 14} />
        <Chafing x={540} y={1800} s={1.1} lidLift={Math.max(0, Math.sin((f - head) / 6 + 2)) * 14} />
        <Chafing x={910} y={1790} s={1.1} lidLift={Math.max(0, Math.sin((f - head) / 6 + 4)) * 14} />
      </Svg>
      {/* giant outline word behind */}
      <div
        style={{
          position: "absolute",
          top: 270,
          left: 0,
          width: 1080,
          textAlign: "center",
          fontFamily: HEAVY,
          fontWeight: 900,
          fontSize: 300,
          color: "transparent",
          WebkitTextStroke: `2px ${C.roseDust}`,
          transform: `translateX(${interpolate(f, [head, head + 120], [60, -60], clamp)}px)`,
        }}
      >
        MENU
      </div>
      <Center top={300}>
        <Slam at={head} from={1.8}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 92, color: C.espresso, letterSpacing: "0.02em" }}>MENU KENDURI</div>
        </Slam>
        <Pop at={head + 6}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: C.roseDeep, marginTop: -6 }}>lengkap, terus siap hidang</div>
        </Pop>
      </Center>
      <div style={{ position: "absolute", top: 560, left: 110, width: 860, display: "flex", flexDirection: "column", gap: 10 }}>
        {FIXED.menuMain.map((item, i) => {
          const at = Math.round(items + i * step);
          const hot = f >= at && f < at + 8;
          return (
            <Pop key={item} at={at} dx={i % 2 ? -260 : 260}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  alignSelf: "center",
                  margin: "0 auto",
                  width: "fit-content",
                  padding: "8px 28px 8px 12px",
                  borderRadius: 999,
                  background: hot ? C.espresso : "rgba(255,252,246,0.95)",
                  border: `1.5px solid ${C.gold}`,
                  boxShadow: "0 8px 20px rgba(90,64,40,0.10)",
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 20, background: C.gold, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAVY, fontWeight: 700, fontSize: 20 }}>
                  {i + 1}
                </div>
                <div style={{ fontFamily: HEAVY, fontWeight: 500, fontSize: 38, color: hot ? C.ivory : C.espresso, whiteSpace: "nowrap" }}>{item}</div>
              </div>
            </Pop>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1330, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <Slam at={extras} from={2} rotate={-14}>
          <div
            style={{
              transform: "rotate(-4deg)",
              background: C.roseDeep,
              color: C.ivory,
              padding: "14px 34px",
              borderRadius: 16,
              fontFamily: HEAVY,
              fontWeight: 700,
              fontSize: 36,
              letterSpacing: "0.04em",
              boxShadow: "0 12px 30px rgba(120,60,60,0.3)",
            }}
          >
            + SAMBAL JAWA & BIHUN SUP <span style={{ fontWeight: 400, fontSize: 26 }}>(100 PAX)</span>
          </div>
        </Slam>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3 · PAKEJ */
export const PakejScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, items, step, done } = TL.pakej;
  const shown = FIXED.pakejItems.filter((_, i) => f >= items + i * step).length;
  return (
    <AbsoluteFill style={{ background: ROSE_BG }}>
      <LightLeak strength={0.6} seed={2} />
      <Center top={290}>
        <Slam at={head} from={1.8}>
          <Kicker color={C.ivory}>Satu pakej · semua ada</Kicker>
        </Slam>
        <Slam at={head + 4}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 104, lineHeight: 1, color: C.ivory, marginTop: 14 }}>TERMASUK</div>
        </Slam>
      </Center>
      {/* counter */}
      <div style={{ position: "absolute", top: 300, right: 100, fontFamily: HEAVY, fontWeight: 800, fontSize: 44, color: "#F4E2B8", opacity: shown ? 1 : 0 }}>
        {shown}/6
      </div>
      <div style={{ position: "absolute", top: 540, left: 130, width: 820, display: "grid", gridTemplateColumns: "400px 400px", gap: 20 }}>
        {FIXED.pakejItems.map((name, i) => {
          const at = items + i * step;
          const p = interpolate(f, [at, at + 14], [0, 1], clamp);
          return (
            <Pop key={name} at={at} rotate={i % 2 ? 2 : -2}>
              <div
                style={{
                  height: 220,
                  borderRadius: 26,
                  background: "rgba(255,251,243,0.97)",
                  boxShadow: "0 16px 36px rgba(90,40,40,0.22)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                }}
              >
                <LineIcon name={name} p={p} size={82} color={C.goldDeep} />
                <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 34, color: C.espresso, whiteSpace: "nowrap" }}>{name}</div>
              </div>
            </Pop>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1310, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <Slam at={done} from={2.6} rotate={10}>
          <div
            style={{
              transform: "rotate(-3deg)",
              background: C.espresso,
              padding: "18px 40px",
              borderRadius: 18,
              border: `3px solid ${C.gold}`,
              fontFamily: HEAVY,
              fontWeight: 800,
              fontSize: 50,
              letterSpacing: "0.03em",
              ...{ color: "#F4E2B8" },
            }}
          >
            ✓ SEMUA DAH TERMASUK
          </div>
        </Slam>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4 · PERCUMA */
export const PercumaScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, items, step } = TL.percuma;
  const wobble = Math.sin((f - head) / 3) * 3 * Math.exp(-(f - head) / 20);
  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG }}>
      <LightLeak seed={4} />
      <Ticker y={1580} text="PERCUMA · PERCUMA · PERCUMA" color={C.espresso} bg={C.gold} angle={6} speed={9} />
      <Center top={330}>
        <Slam at={head} from={3}>
          <div style={{ transform: `rotate(${-4 + wobble}deg)`, fontFamily: HEAVY, fontWeight: 900, fontSize: fit("PERCUMA!", 860, 190), lineHeight: 1, ...GOLD_TEXT, filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.45))" }}>
            PERCUMA!
          </div>
        </Slam>
        <Pop at={head + 8}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: C.roseDust, marginTop: 4 }}>untuk semua pakej</div>
        </Pop>
      </Center>
      <div style={{ position: "absolute", top: 760, left: 110, width: 860, display: "flex", flexDirection: "column", gap: 26, alignItems: "center" }}>
        {FIXED.freeItems.map((item, i) => {
          const m = item.match(/^(.*?)\s*(\(.*\))$/);
          return (
            <Pop key={item} at={Math.round(items + i * step)} rotate={i % 2 ? 2.5 : -2.5}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "16px 36px 16px 18px",
                  borderRadius: 22,
                  background: C.ivory,
                  boxShadow: "0 14px 30px rgba(0,0,0,0.35)",
                }}
              >
                <div style={{ width: 62, height: 62, borderRadius: 31, background: C.rose, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width={34} height={34} viewBox="0 0 34 34" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                    <rect x={4} y={13} width={26} height={17} rx={2} />
                    <path d="M2 9 H32 V13 H2 Z M17 9 V30 M17 9 C13 2 6 4 9 8 M17 9 C21 2 28 4 25 8" />
                  </svg>
                </div>
                <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 46, color: C.espresso, whiteSpace: "nowrap" }}>
                  {m ? m[1] : item}
                  {m ? <span style={{ fontWeight: 400, fontSize: 28, color: C.roseDeep }}> {m[2]}</span> : null}
                </div>
              </div>
            </Pop>
          );
        })}
      </div>
      <Confetti at={head} x={540} y={450} count={80} seed="free" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 5 · HARGA */
const PriceCard: React.FC<{ pax: (typeof PAX_ORDER)[number]; at: number; side: number; top: number }> = ({ pax, at, side, top }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 240, 16);
  if (f < at) return null;
  const v = ROSE_VARIANTS[pax];
  const cs = at + 4;
  const ce = cs + TL.harga.count;
  const n = countAt(f, cs, ce, MIN_PRICE(pax));
  const landed = f >= ce;
  const glow = landed ? Math.exp(-(f - ce) / 6) : 0;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 110,
        width: 860,
        height: 280,
        boxSizing: "border-box",
        transform: `translateX(${(1 - s) * side * 900}px) rotate(${(1 - s) * side * 6}deg)`,
        borderRadius: 30,
        background: "rgba(255,252,246,0.98)",
        border: `2px solid ${C.gold}`,
        boxShadow: `0 18px 40px rgba(90,64,40,0.16), 0 0 ${40 * glow}px rgba(217,184,119,${0.9 * glow})`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 44px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 110, lineHeight: 1, color: C.espresso }}>{pax}</div>
          <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 28, letterSpacing: "0.2em", color: C.goldDeep }}>PAX</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, color: C.roseDeep, lineHeight: 1 }}>dari</div>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 76, lineHeight: 1.05, ...GOLD_TEXT, transform: `scale(${1 + 0.1 * glow})`, transformOrigin: "right center" }}>
            <span style={{ fontSize: 42 }}>RM</span>
            {fmt(n)}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${C.goldLight}`, display: "flex", justifyContent: "space-between", opacity: interpolate(f, [ce, ce + 8], [0, 1], clamp) }}>
        {(["rumah", "khemah", "dewan"] as const).map((k) => (
          <div key={k} style={{ fontFamily: HEAVY, fontSize: 26, color: C.espresso }}>
            <span style={{ fontWeight: 600, letterSpacing: "0.12em", fontSize: 20, color: C.goldDeep, marginRight: 8 }}>{k.toUpperCase()}</span>
            {v.prices[k]}
          </div>
        ))}
      </div>
    </div>
  );
};

export const HargaScene: React.FC = () => {
  const { head, cards } = TL.harga;
  return (
    <AbsoluteFill style={{ background: IVORY_BG }}>
      <LightLeak strength={0.5} seed={6} />
      <Center top={290}>
        <Slam at={head} from={2}>
          <Kicker color={C.roseDeep}>Pakej Rose</Kicker>
        </Slam>
        <Slam at={head + 3}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: C.espresso, marginTop: 10 }}>PILIH SAIZ ANDA</div>
        </Slam>
      </Center>
      {PAX_ORDER.map((pax, i) => (
        <PriceCard key={pax} pax={pax} at={cards[i]} side={i % 2 ? 1 : -1} top={520 + i * 310} />
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 6 · CTA */
export const CtaScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, phones, brand } = TL.cta;
  const beat = Math.exp(-((f - head) % BEAT) / 4);
  const zoom = interpolate(f, [head, head + 75], [1.08, 1], clamp);
  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG }}>
      <LightLeak seed={8} />
      <div style={{ position: "absolute", left: 540 - 300, top: 300, width: 600, height: 600, borderRadius: 300, background: "radial-gradient(circle, rgba(247,241,230,0.95) 0%, rgba(247,241,230,0.75) 55%, rgba(247,241,230,0) 72%)" }} />
      <Svg style={{ transform: `scale(${zoom})`, transformOrigin: "50% 30%" }}>
        <Pelamin cx={540} top={350} w={420} base={790} />
        <Couple x={532} y={800} s={0.55} veilSway={Math.sin(f / 20) * 6} />
      </Svg>
      <Center top={900}>
        <Slam at={head}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 118, lineHeight: 0.95, color: C.ivory }}>TEMPAH</div>
        </Slam>
        <Slam at={head + 5}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: fit("SEKARANG", 760, 118), lineHeight: 1, ...GOLD_TEXT }}>SEKARANG</div>
        </Slam>
      </Center>
      <Center top={1170}>
        <Pop at={phones}>
          <div
            style={{
              transform: `scale(${1 + 0.04 * beat})`,
              background: "linear-gradient(180deg, #F4E2B8 0%, #D9B877 50%, #B8955A 100%)",
              borderRadius: 999,
              padding: "20px 44px",
              fontFamily: HEAVY,
              fontWeight: 700,
              fontSize: 44,
              color: C.espresso,
              letterSpacing: "0.02em",
              boxShadow: `0 0 ${30 + 30 * beat}px rgba(217,184,119,0.55)`,
            }}
          >
            {FIXED.phones[0]} <span style={{ opacity: 0.5, margin: "0 12px" }}>|</span> {FIXED.phones[1]}
          </div>
        </Pop>
        <Pop at={brand}>
          <div style={{ marginTop: 30 }}>
            <Kicker>WhatsApp · Hira Catering</Kicker>
          </div>
        </Pop>
      </Center>
      <Confetti at={brand} x={540} y={1180} count={50} seed="cta" />
    </AbsoluteFill>
  );
};
