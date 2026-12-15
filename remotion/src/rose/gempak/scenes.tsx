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
/** Price from frame 0: "KENDURI KAHWIN LENGKAP · dari RM12,300 · SEMUA SIAP!" over a big couple. */
export const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const { je } = TL.hook;
  const zoom = interpolate(f, [0, TL.cuts[1]], [1.0, 1.08], clamp);
  const priceBeat = 1 + 0.08 * Math.exp(-f / 5);
  const sheen = interpolate(f, [10, 34], [-40, 140], clamp);
  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG }}>
      <LightLeak />
      {/* couple under a warm spotlight, bottom half */}
      <div style={{ position: "absolute", left: 540 - 430, top: 760, width: 860, height: 860, borderRadius: 430, background: "radial-gradient(circle, rgba(247,241,230,0.97) 0%, rgba(247,241,230,0.85) 50%, rgba(247,241,230,0) 71%)" }} />
      <Svg style={{ transform: `scale(${zoom})`, transformOrigin: "50% 75%" }}>
        <Pelamin cx={540} top={800} w={640} base={1360} />
        <Couple x={532} y={1380} s={0.86} veilSway={Math.sin(f / 18) * 6} />
      </Svg>
      <Center top={292}>
        <Slam at={0} from={1.5}>
          <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 46, letterSpacing: "0.06em", color: C.ivory }}>KENDURI KAHWIN LENGKAP</div>
        </Slam>
        <Slam at={2} from={1.8}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: C.roseDust, marginTop: 6 }}>dari</div>
        </Slam>
        <Slam at={0} from={2.6}>
          <div style={{ position: "relative", overflow: "hidden", transform: `scale(${priceBeat})`, padding: "0 10px" }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 176, lineHeight: 1, ...GOLD_TEXT, filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.45))" }}>
              <span style={{ fontSize: 88, marginRight: 10 }}>RM</span>
              {fmt(MIN_PRICE("300"))}
            </div>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sheen}%`, width: "18%", background: "linear-gradient(100deg, transparent, rgba(255,250,230,0.55), transparent)", transform: "skewX(-18deg)" }} />
          </div>
        </Slam>
      </Center>
      <div style={{ position: "absolute", top: 700, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <Slam at={je} from={3} rotate={-16}>
          <div style={{ transform: "rotate(-4deg)", background: C.roseDeep, color: C.ivory, padding: "14px 44px", borderRadius: 18, fontFamily: HEAVY, fontWeight: 800, fontSize: 64, letterSpacing: "0.04em", boxShadow: "0 14px 34px rgba(0,0,0,0.4)", border: `3px solid ${C.roseDust}` }}>
            SEMUA SIAP!
          </div>
        </Slam>
      </div>
      <Confetti at={je} x={540} y={760} count={70} seed="hook" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2 · MENU */
export const MenuScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, nine, items, step, extras } = TL.menu;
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
        <Pop at={nine} rotate={-3}>
          <div style={{ marginTop: 4, background: C.gold, color: "#fff", borderRadius: 999, padding: "6px 30px", fontFamily: HEAVY, fontWeight: 800, fontSize: 40, letterSpacing: "0.08em" }}>9 HIDANGAN</div>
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
  const { items, done } = TL.pakej;
  const head = TL.cuts[2] + 2;
  const shown = items.filter((at) => f >= at).length;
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
          const at = items[i];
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
  const { head, items } = TL.percuma;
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
            <Pop key={item} at={items[i]} rotate={i % 2 ? 2.5 : -2.5}>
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
        height: 250,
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
      <div style={{ marginTop: 10, paddingTop: 12, borderTop: `1px solid ${C.goldLight}`, display: "flex", justifyContent: "space-between", opacity: interpolate(f, [ce, ce + 8], [0, 1], clamp) }}>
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

/** Prices, then "TEMPAH SEKARANG" and the phone numbers on the same screen (last frame = full info). */
export const HargaScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, cards } = TL.harga;
  const cta = TL.cta;
  const out = interpolate(f, [cta.head - 3, cta.head], [1, 0], clamp);
  const beat = Math.exp(-((Math.max(0, f - cta.phones)) % BEAT) / 4);
  return (
    <AbsoluteFill style={{ background: IVORY_BG }}>
      <LightLeak strength={0.5} seed={6} />
      <Ticker y={1560} text="TEMPAH SEKARANG · HIRA CATERING" color={C.ivory} bg={C.roseDeep} angle={-5} opacity={interpolate(f, [cta.head, cta.head + 6], [0, 1], clamp)} />
      {f < cta.head ? (
        <Center top={300}>
          <div style={{ opacity: out }}>
            <Slam at={head} from={2}>
              <Kicker color={C.roseDeep}>Pakej Rose · 3 saiz</Kicker>
            </Slam>
            <Slam at={head + 3}>
              <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: C.espresso, marginTop: 10 }}>PILIH SAIZ ANDA</div>
            </Slam>
          </div>
        </Center>
      ) : (
        <Center top={286}>
          <Slam at={cta.head} from={2.4}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 96, lineHeight: 1, color: C.espresso }}>TEMPAH</div>
          </Slam>
          <Slam at={cta.sekarang} from={2.4}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 96, lineHeight: 1, ...GOLD_TEXT, filter: "drop-shadow(0 4px 10px rgba(120,80,30,0.25))" }}>SEKARANG!</div>
          </Slam>
        </Center>
      )}
      {PAX_ORDER.map((pax, i) => (
        <PriceCard key={pax} pax={pax} at={cards[i]} side={i % 2 ? 1 : -1} top={500 + i * 268} />
      ))}
      <Center top={1300}>
        <Pop at={cta.phones}>
          <div
            style={{
              transform: `scale(${1 + 0.04 * beat})`,
              background: "linear-gradient(180deg, #4A3A32 0%, #2B211D 100%)",
              border: `2px solid ${C.gold}`,
              borderRadius: 999,
              padding: "16px 40px",
              fontFamily: HEAVY,
              fontWeight: 700,
              fontSize: 42,
              color: "#F4E2B8",
              letterSpacing: "0.02em",
              boxShadow: `0 0 ${24 + 26 * beat}px rgba(217,184,119,0.6)`,
            }}
          >
            {FIXED.phones[0]} <span style={{ opacity: 0.5, margin: "0 12px" }}>|</span> {FIXED.phones[1]}
          </div>
        </Pop>
        <Pop at={cta.brand}>
          <div style={{ marginTop: 16 }}>
            <Kicker color={C.goldDeep}>WhatsApp · Hira Catering</Kicker>
          </div>
        </Pop>
      </Center>
      <Confetti at={cta.head} x={540} y={420} count={60} seed="cta" />
    </AbsoluteFill>
  );
};
