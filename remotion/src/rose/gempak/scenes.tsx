/**
 * The five scenes of the "gempak" cut, premium pass: gold-foil type, god rays, lens flares,
 * shock rings, gold dust, rose petals, satin sheen and luxe cards. Every cue uses absolute
 * frames from timeline.json (built from the voice), so each hit lands on its word.
 * Safe zone: x 90–930, y 250–1480.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FIXED, PAX_ORDER, ROSE_VARIANTS } from "../data";
import { C, SERIF } from "../theme";
import { Chafing, Couple, Defs, Pelamin } from "../ui/illus";
import { LineIcon } from "../ui/icons";
import { Petals } from "../ui/motion";
import {
  BEAT,
  Confetti,
  Flare,
  GoldDust,
  GoldFoil,
  HEAVY,
  LightLeak,
  Pop,
  Rays,
  Ring,
  Satin,
  Shine,
  Slam,
  TL,
  Ticker,
  clamp,
  countAt,
  fit,
  fmt,
  useSpring,
} from "./fx";

const ESPRESSO_BG = "radial-gradient(120% 80% at 50% 35%, #4E3D33 0%, #2B211D 55%, #160F0C 100%)";
const IVORY_BG = "radial-gradient(120% 80% at 50% 30%, #FFFDF7 0%, #F7F1E6 55%, #EADCC4 100%)";
const ROSE_BG = "linear-gradient(170deg, #DDA9A7 0%, #C98F8F 45%, #9E6468 100%)";
const GOLD_FILL = "linear-gradient(180deg, #F7E3B0 0%, #E2C17F 40%, #C39A55 70%, #E7C886 100%)";
const MIN_PRICE = (pax: (typeof PAX_ORDER)[number]) =>
  Math.min(...Object.values(ROSE_VARIANTS[pax].prices).map((p) => Number(p.replace(/[^0-9]/g, ""))));

const Center: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div style={{ position: "absolute", top, left: 90, width: 900, display: "flex", flexDirection: "column", alignItems: "center", gap, textAlign: "center" }}>{children}</div>
);

const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.gold }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 60, height: 1.5, background: `linear-gradient(90deg, transparent, ${color})` }} />
    <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 26, letterSpacing: "0.42em", paddingLeft: "0.42em", color }}>{children}</div>
    <div style={{ width: 60, height: 1.5, background: `linear-gradient(90deg, ${color}, transparent)` }} />
  </div>
);

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={style}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Slow cinematic push-in for a whole scene. */
const Push: React.FC<{ from: number; to: number; amount?: number; children: React.ReactNode }> = ({ from, to, amount = 0.05, children }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [from, to], [1, 1 + amount], clamp);
  return <AbsoluteFill style={{ transform: `scale(${s})` }}>{children}</AbsoluteFill>;
};

/** Stamp/badge that slams in, rings and flares. */
const Stamp: React.FC<{ at: number; y: number; children: React.ReactNode; rotate?: number; dark?: boolean }> = ({ at, y, children, rotate = -3, dark = false }) => (
  <>
    <Ring at={at} x={540} y={y + 40} max={620} />
    <div style={{ position: "absolute", top: y, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <Slam at={at} from={2.8} rotate={-12}>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            transform: `rotate(${rotate}deg)`,
            background: dark ? "linear-gradient(180deg, #4A3A32 0%, #241B17 100%)" : "linear-gradient(180deg, #B97C80 0%, #8E5A5E 100%)",
            padding: "16px 44px",
            borderRadius: 18,
            border: "3px solid #E2C17F",
            boxShadow: "0 18px 40px rgba(0,0,0,0.4), 0 0 0 6px rgba(226,193,127,0.25), inset 0 1px 0 rgba(255,255,255,0.25)",
          }}
        >
          {children}
          <Shine at={at + 6} every={60} />
        </div>
      </Slam>
    </div>
    <Flare at={at} x={540} y={y + 40} len={1300} />
  </>
);

/* ------------------------------------------------------------------ 1 · HOOK */
const HOOK_CHIPS: [string, number, number][] = [
  // label, x (centre), y (centre)
  ["MAKANAN", 212, 930],
  ["PELAMIN", 838, 930],
  ["BAJU", 212, 1080],
  ["ANDAMAN", 838, 1080],
  ["FOTOGRAFI", 212, 1230],
  ["DJ", 838, 1230],
];

/** One word of the kinetic headline: drops in on its spoken word with a gold underline flash. */
const HookWord: React.FC<{ at: number; children: string; gold?: boolean }> = ({ at, children, gold = false }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 320, 13);
  if (f < at) return <span style={{ opacity: 0 }}>{children}</span>;
  const flash = Math.exp(-(f - at) / 5);
  return (
    <span
      style={{
        display: "inline-block",
        transform: `translateY(${(1 - s) * -70}px) scale(${1.6 - 0.6 * s})`,
        color: gold ? "#F0D28E" : C.ivory,
        textShadow: `0 4px 18px rgba(0,0,0,0.55), 0 0 ${30 * flash}px rgba(255,236,190,${flash})`,
      }}
    >
      {children}
    </span>
  );
};

/** Checklist chip that shoots in from the side with a tick ("lengkap" made visible). */
const HookChip: React.FC<{ at: number; label: string; x: number; y: number }> = ({ at, label, x, y }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 260, 14);
  if (f < at) return null;
  const side = x < 540 ? -1 : 1;
  const tick = interpolate(f, [at + 3, at + 10], [0, 1], clamp);
  const bob = Math.sin((f - at) / 14 + x) * 6;
  const glow = Math.exp(-(f - at) / 7);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 122,
        top: y - 34 + bob,
        width: 244,
        height: 68,
        transform: `translateX(${(1 - s) * side * 420}px) rotate(${(1 - s) * side * 14 + side * -2}deg)`,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 14px 0 9px",
        boxSizing: "border-box",
        borderRadius: 999,
        background: "linear-gradient(180deg, rgba(78,61,51,0.92) 0%, rgba(36,27,23,0.94) 100%)",
        border: "2px solid #E2C17F",
        boxShadow: `0 12px 26px rgba(0,0,0,0.45), 0 0 ${34 * glow}px rgba(240,210,142,${glow})`,
      }}
    >
      <div style={{ width: 42, height: 42, borderRadius: 21, background: GOLD_FILL, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg width={26} height={26} viewBox="0 0 26 26">
          <path d="M5 13.5 L10.5 19 L21 7" fill="none" stroke={C.espresso} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
        </svg>
      </div>
      <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 25, letterSpacing: "0.04em", color: "#F7E9CC", whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

/** Frame 0: "BAJET KAHWIN KETAT?" fills the screen; it is smashed away by the answer (the price). */
const QuestionHook: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [out - 1, out + 4], [0, 1], { ...clamp, easing: (t) => t * t });
  const thump = f >= at + 9 ? Math.exp(-(f - at - 9) / 4) : 0;
  const wob = Math.sin((f - at) / 2.2) * 2.5 * Math.exp(-(f - at) / 14);
  const drift = interpolate(f, [at, out], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, #3A2C26 0%, #1E1714 60%, #110B09 100%)", opacity: 1 - k }}>
      <Rays x={540} y={860} size={2600} color="rgba(201,143,143,0.22)" speed={0.6} />
      <GoldDust seed="question" count={36} />
      <AbsoluteFill style={{ transform: `scale(${drift * (1 + 1.4 * k)})`, filter: k > 0.02 ? `blur(${18 * k}px)` : undefined }}>
        <div style={{ position: "absolute", top: 560, left: 90, width: 900, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.ivory, letterSpacing: "0.02em", textShadow: "0 8px 0 #2B211D, 0 18px 40px rgba(0,0,0,0.6)" }}>BAJET</div>
          <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.ivory, letterSpacing: "0.02em", marginTop: 6, textShadow: "0 8px 0 #2B211D, 0 18px 40px rgba(0,0,0,0.6)" }}>KAHWIN</div>
          <div style={{ marginTop: 18, transform: `rotate(${-4 + wob}deg) scale(${1 + 0.12 * thump})` }}>
            <div
              style={{
                fontFamily: HEAVY,
                fontWeight: 900,
                fontSize: 196,
                lineHeight: 1,
                padding: "6px 34px 14px",
                borderRadius: 26,
                background: "linear-gradient(180deg, #D79A9C 0%, #A86F72 100%)",
                color: "#FFF6EC",
                border: "4px solid #E2C17F",
                boxShadow: `0 22px 50px rgba(0,0,0,0.55), 0 0 ${50 * thump}px rgba(226,143,143,${thump})`,
                textShadow: "0 6px 0 rgba(90,40,42,0.55)",
              }}
            >
              KETAT?
            </div>
          </div>
          <div style={{ marginTop: 34, fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: "#F0D28E", opacity: interpolate(f, [at + 12, at + 18], [0, 1], clamp) }}>
            tengok harga ni…
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Frame 0 hits: giant RM12,300 crashes in through a gold explosion while the camera pulls back;
 *  the headline lands word by word, a checklist of everything included shoots in around the
 *  couple, and "je!" stamps SEMUA SIAP!. */
export const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const { je, price, kenduri, kahwin, lengkap, dari, chips, chipStep, question } = TL.hook;
  const end = TL.cuts[1];
  // camera: violent pull-back as the price lands, then a slow push-in for the rest of the hook
  const pull = interpolate(f, [price, price + 14], [1.2, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 4 });
  const push = interpolate(f, [price + 14, end], [1, 1.06], clamp);
  const camBlur = 0;
  const zoom = interpolate(f, [price, end], [1.0, 1.08], clamp);
  const rise = interpolate(f, [price, price + 22], [260, 0], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  // price thumps on every spoken part of the number and on "je!"
  const thumps = [price, dari + 10, dari + 24, dari + 38, je];
  const thump = thumps.reduce((m, t) => (f >= t ? Math.max(m, Math.exp(-(f - t) / 5)) : m), 0);
  const priceScale = 1 + 0.07 * thump;
  const rayBoost = 1 + 0.6 * Math.exp(-Math.max(0, f - price) / 10);
  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG }}>
      {f < price + 5 ? <QuestionHook at={question} out={price} /> : null}
      <AbsoluteFill style={{ opacity: f >= price ? 1 : 0, transform: `scale(${pull * push})`, filter: camBlur > 0.3 ? `blur(${camBlur}px)` : undefined }}>
        <Rays x={540} y={540} size={2800} opacity={Math.min(1, 0.85 * rayBoost)} speed={0.5} />
        <Rays x={540} y={1150} size={2200} color="rgba(255,236,200,0.22)" speed={-0.3} />
        <LightLeak />
        {/* couple rises into a warm spotlight */}
        <div style={{ position: "absolute", left: 540 - 420, top: 800 + rise, width: 840, height: 840, borderRadius: 420, background: "radial-gradient(circle, rgba(255,246,228,0.98) 0%, rgba(247,236,214,0.85) 48%, rgba(247,241,230,0) 71%)" }} />
        <Svg style={{ transform: `translateY(${rise}px) scale(${zoom * 0.92})`, transformOrigin: "50% 75%" }}>
          <Pelamin cx={540} top={840} w={560} base={1370} />
          <Couple x={532} y={1390} s={0.76} veilSway={Math.sin(f / 18) * 6} />
        </Svg>
        <Petals count={18} seed="hook-petals" opacity={0.9} />
        <GoldDust seed="hook" count={60} />
        {/* kinetic headline, word by word on the voice */}
        <div style={{ position: "absolute", top: 268, left: 90, width: 900, display: "flex", justifyContent: "center", gap: 20, fontFamily: HEAVY, fontWeight: 800, fontSize: 58, letterSpacing: "0.04em" }}>
          <HookWord at={kenduri}>KENDURI</HookWord>
          <HookWord at={kahwin}>KAHWIN</HookWord>
          <HookWord at={lengkap} gold>
            LENGKAP
          </HookWord>
        </div>
        <Center top={352}>
          <Pop at={dari}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: C.roseDust, lineHeight: 1 }}>dari</div>
          </Pop>
        </Center>
        <Center top={410}>
          <Slam at={price} from={0.98} instant>
            <div style={{ transform: `scale(${priceScale})`, padding: "0 10px" }}>
              <GoldFoil size={196} depth={9} sheenAt={price + 10} every={45} glow={0.6 + 0.4 * thump}>
                <span style={{ fontSize: 96, marginRight: 12 }}>RM</span>
                {fmt(MIN_PRICE("300"))}
              </GoldFoil>
            </div>
          </Slam>
        </Center>
        {HOOK_CHIPS.map(([label, x, y], i) => (
          <HookChip key={label} at={chips + i * chipStep} label={label} x={x} y={y} />
        ))}
      </AbsoluteFill>
      {/* frame-0 gold explosion */}
      <Ring at={price} x={540} y={510} max={1100} />
      <Ring at={price + 5} x={540} y={510} max={800} color="#FFF3CF" />
      <Flare at={price} x={540} y={510} len={1700} dur={34} />
      <Confetti at={price} x={540} y={510} count={70} seed="open" />
      <Flare at={dari + 38} x={540} y={510} len={1200} dur={20} strength={0.6} />
      <Stamp at={je} y={656}>
        <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 66, letterSpacing: "0.04em", color: C.ivory, textShadow: "0 3px 0 rgba(0,0,0,0.25)" }}>SEMUA SIAP!</div>
      </Stamp>
      <Confetti at={je} x={540} y={700} count={110} seed="hook" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2 · MENU */
export const MenuScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, nine, items, step, extras } = TL.menu;
  return (
    <AbsoluteFill style={{ background: IVORY_BG }}>
      <Push from={TL.cuts[1]} to={TL.cuts[2]} amount={0.04}>
        <Rays x={540} y={420} size={2200} color="rgba(201,169,110,0.16)" />
        <Ticker y={1560} text="MENU KENDURI LENGKAP" color={C.ivory} bg={C.rose} angle={-6} />
        <Svg style={{ transform: `translateY(${interpolate(f, [head, head + 140], [40, 0], clamp)}px)` }}>
          <Chafing x={170} y={1790} s={1.1} lidLift={Math.max(0, Math.sin((f - head) / 8)) * 14} />
          <Chafing x={540} y={1800} s={1.1} lidLift={Math.max(0, Math.sin((f - head) / 8 + 2)) * 14} />
          <Chafing x={910} y={1790} s={1.1} lidLift={Math.max(0, Math.sin((f - head) / 8 + 4)) * 14} />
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
            WebkitTextStroke: `2px ${C.goldLight}`,
            transform: `translateX(${interpolate(f, [head, head + 150], [60, -60], clamp)}px)`,
          }}
        >
          MENU
        </div>
        <GoldDust seed="menu" count={34} dark opacity={0.55} />
        <Center top={292}>
          <Slam at={head} from={1.8}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 92, color: C.espresso, letterSpacing: "0.02em" }}>MENU KENDURI</div>
          </Slam>
          <Pop at={nine} rotate={-3}>
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                marginTop: 6,
                background: GOLD_FILL,
                color: "#3B2F2A",
                borderRadius: 999,
                padding: "8px 34px",
                fontFamily: HEAVY,
                fontWeight: 800,
                fontSize: 42,
                letterSpacing: "0.08em",
                border: "2px solid #FFF3CF",
                boxShadow: "0 10px 26px rgba(168,135,78,0.45)",
              }}
            >
              9 HIDANGAN
              <Shine at={nine + 4} every={50} />
            </div>
          </Pop>
        </Center>
        <Flare at={nine} x={540} y={420} len={900} strength={0.6} />
        <div style={{ position: "absolute", top: 560, left: 110, width: 860, display: "flex", flexDirection: "column", gap: 10 }}>
          {FIXED.menuMain.map((item, i) => {
            const at = Math.round(items + i * step);
            const hot = interpolate(f, [at, at + 4, at + 14], [0, 1, 0], clamp);
            return (
              <Pop key={item} at={at} dx={i % 2 ? -260 : 260}>
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    margin: "0 auto",
                    width: "fit-content",
                    padding: "8px 30px 8px 12px",
                    borderRadius: 999,
                    background: "linear-gradient(180deg, #FFFEFA 0%, #F8EFDF 100%)",
                    border: `1.5px solid ${C.gold}`,
                    boxShadow: `0 8px 22px rgba(90,64,40,0.12), 0 0 ${26 * hot}px rgba(226,193,127,${0.9 * hot})`,
                  }}
                >
                  <div style={{ width: 42, height: 42, borderRadius: 21, background: GOLD_FILL, color: C.espresso, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAVY, fontWeight: 800, fontSize: 21, border: "1.5px solid #FFF3CF" }}>
                    {i + 1}
                  </div>
                  <div style={{ fontFamily: HEAVY, fontWeight: 500, fontSize: 38, color: C.espresso, whiteSpace: "nowrap" }}>{item}</div>
                  <Shine at={at + 2} dur={14} />
                </div>
              </Pop>
            );
          })}
        </div>
      </Push>
      <Stamp at={extras} y={1320}>
        <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 36, letterSpacing: "0.04em", color: C.ivory, whiteSpace: "nowrap" }}>
          + SAMBAL JAWA & BIHUN SUP <span style={{ fontWeight: 400, fontSize: 26 }}>(100 PAX)</span>
        </div>
      </Stamp>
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
      <Push from={TL.cuts[2]} to={TL.cuts[3]} amount={0.04}>
        <Satin opacity={0.55} />
        <Rays x={540} y={380} size={2200} color="rgba(255,238,215,0.18)" speed={0.2} />
        <LightLeak strength={0.6} seed={2} />
        <Petals count={12} seed="pakej-petals" opacity={0.7} />
        <GoldDust seed="pakej" count={40} />
        <Center top={286}>
          <Slam at={head} from={1.8}>
            <Kicker color="#FFF1DA">Satu pakej · semua ada</Kicker>
          </Slam>
          <Slam at={head + 4}>
            <div style={{ marginTop: 14 }}>
              <GoldFoil size={112} depth={7} sheenAt={head + 10} every={70} glow={0.35}>
                TERMASUK
              </GoldFoil>
            </div>
          </Slam>
        </Center>
        {/* counter */}
        <div style={{ position: "absolute", top: 300, right: 100, fontFamily: HEAVY, fontWeight: 800, fontSize: 44, color: "#FFF1DA", opacity: shown ? 1 : 0, textShadow: "0 3px 10px rgba(0,0,0,0.3)" }}>
          {shown}/6
        </div>
        <div style={{ position: "absolute", top: 540, left: 130, width: 820, display: "grid", gridTemplateColumns: "400px 400px", gap: 20 }}>
          {FIXED.pakejItems.map((name, i) => {
            const at = items[i];
            const p = interpolate(f, [at, at + 16], [0, 1], clamp);
            const glow = interpolate(f, [at, at + 5, at + 22], [0, 1, 0.25], clamp);
            return (
              <Pop key={name} at={at} rotate={i % 2 ? 2 : -2}>
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    height: 220,
                    borderRadius: 26,
                    background: "linear-gradient(180deg, #FFFDF8 0%, #F6ECDC 100%)",
                    border: "2px solid #E2C17F",
                    boxShadow: `0 16px 36px rgba(90,40,40,0.25), 0 0 ${40 * glow}px rgba(255,236,190,${glow})`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                  }}
                >
                  <div style={{ position: "absolute", inset: 8, borderRadius: 20, border: "1px solid rgba(201,169,110,0.55)" }} />
                  <LineIcon name={name} p={p} size={82} color={C.goldDeep} />
                  <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 34, color: C.espresso, whiteSpace: "nowrap" }}>{name}</div>
                  <Shine at={at + 3} dur={16} />
                </div>
              </Pop>
            );
          })}
        </div>
      </Push>
      <Stamp at={done} y={1300} dark>
        <GoldFoil size={50} depth={3} glow={0.2} sheenAt={done + 4} every={50}>
          ✓ SEMUA DAH TERMASUK
        </GoldFoil>
      </Stamp>
      <Confetti at={done} x={540} y={1330} count={60} seed="done" />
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
      <Push from={TL.cuts[3]} to={TL.cuts[4]} amount={0.05}>
        <Rays x={540} y={440} size={2600} speed={0.4} opacity={interpolate(f, [head, head + 10], [0, 1], clamp)} />
        <LightLeak seed={4} />
        <Ticker y={1580} text="PERCUMA · PERCUMA · PERCUMA" color={C.espresso} bg="linear-gradient(90deg, #C39A55, #F7E3B0, #C39A55)" angle={6} speed={7} />
        <Petals count={10} seed="free-petals" opacity={0.75} />
        <GoldDust seed="free" count={56} />
        <Center top={320}>
          <Slam at={head} from={3}>
            <div style={{ transform: `rotate(${-4 + wobble}deg)` }}>
              <GoldFoil size={fit("PERCUMA!", 860, 190)} weight={900} depth={10} sheenAt={head + 6} every={55} glow={0.6}>
                PERCUMA!
              </GoldFoil>
            </div>
          </Slam>
          <Pop at={head + 10}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: C.roseDust, marginTop: 10 }}>untuk semua pakej</div>
          </Pop>
        </Center>
        <div style={{ position: "absolute", top: 760, left: 110, width: 860, display: "flex", flexDirection: "column", gap: 26, alignItems: "center" }}>
          {FIXED.freeItems.map((item, i) => {
            const m = item.match(/^(.*?)\s*(\(.*\))$/);
            const glow = interpolate(f, [items[i], items[i] + 5, items[i] + 24], [0, 1, 0.2], clamp);
            return (
              <Pop key={item} at={items[i]} rotate={i % 2 ? 2.5 : -2.5} dx={i % 2 ? 300 : -300}>
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "16px 38px 16px 18px",
                    borderRadius: 22,
                    background: "linear-gradient(180deg, #FFFCF5 0%, #F3E7D3 100%)",
                    border: "2px solid #E2C17F",
                    boxShadow: `0 14px 30px rgba(0,0,0,0.4), 0 0 ${44 * glow}px rgba(240,210,142,${0.85 * glow})`,
                  }}
                >
                  <div style={{ width: 64, height: 64, borderRadius: 32, background: GOLD_FILL, border: "2px solid #FFF3CF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width={34} height={34} viewBox="0 0 34 34" fill="none" stroke={C.espresso} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                      <rect x={4} y={13} width={26} height={17} rx={2} />
                      <path d="M2 9 H32 V13 H2 Z M17 9 V30 M17 9 C13 2 6 4 9 8 M17 9 C21 2 28 4 25 8" />
                    </svg>
                  </div>
                  <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 46, color: C.espresso, whiteSpace: "nowrap" }}>
                    {m ? m[1] : item}
                    {m ? <span style={{ fontWeight: 400, fontSize: 28, color: C.roseDeep }}> {m[2]}</span> : null}
                  </div>
                  <Shine at={items[i] + 3} dur={16} />
                </div>
              </Pop>
            );
          })}
        </div>
      </Push>
      <Ring at={head} x={540} y={420} max={900} />
      <Flare at={head} x={540} y={420} len={1600} dur={30} />
      <Confetti at={head} x={540} y={450} count={110} seed="free" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 5 · HARGA */
const PriceCard: React.FC<{ pax: (typeof PAX_ORDER)[number]; at: number; side: number; top: number }> = ({ pax, at, side, top }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 200, 17);
  if (f < at) return null;
  const v = ROSE_VARIANTS[pax];
  const cs = at + 4;
  const ce = cs + TL.harga.count;
  const n = countAt(f, cs, ce, MIN_PRICE(pax));
  const landed = f >= ce;
  const glow = landed ? Math.exp(-(f - ce) / 8) : 0;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 110,
        width: 860,
        height: 250,
        boxSizing: "border-box",
        overflow: "hidden",
        transform: `translateX(${(1 - s) * side * 900}px) rotate(${(1 - s) * side * 6}deg)`,
        borderRadius: 30,
        background: "linear-gradient(160deg, #4E3D33 0%, #2B211D 60%, #1E1714 100%)",
        border: "2px solid #E2C17F",
        boxShadow: `0 22px 44px rgba(60,40,25,0.35), inset 0 1px 0 rgba(255,236,190,0.35), 0 0 ${50 * glow}px rgba(240,210,142,${0.95 * glow})`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 44px",
      }}
    >
      <div style={{ position: "absolute", inset: 9, borderRadius: 22, border: "1px solid rgba(226,193,127,0.4)" }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 110, lineHeight: 1, color: C.ivory }}>{pax}</div>
          <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 28, letterSpacing: "0.2em", color: "#E2C17F" }}>PAX</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, color: C.roseDust, lineHeight: 1 }}>dari</div>
          <div style={{ transform: `scale(${1 + 0.1 * glow})`, transformOrigin: "right center", marginTop: 4 }}>
            <GoldFoil size={76} depth={4} glow={0.3 + 0.5 * glow} sheenAt={ce} every={90}>
              <span style={{ fontSize: 42 }}>RM</span>
              {fmt(n)}
            </GoldFoil>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(226,193,127,0.45)", display: "flex", justifyContent: "space-between", opacity: interpolate(f, [ce, ce + 8], [0, 1], clamp) }}>
        {(["rumah", "khemah", "dewan"] as const).map((k) => (
          <div key={k} style={{ fontFamily: HEAVY, fontSize: 26, color: C.ivory }}>
            <span style={{ fontWeight: 600, letterSpacing: "0.12em", fontSize: 20, color: "#E2C17F", marginRight: 8 }}>{k.toUpperCase()}</span>
            {v.prices[k]}
          </div>
        ))}
      </div>
      <Shine at={ce} dur={20} every={120} opacity={0.35} />
    </div>
  );
};

/** Prices, then "TEMPAH SEKARANG" and the phone numbers on the same screen (last frame = full info). */
export const HargaScene: React.FC = () => {
  const f = useCurrentFrame();
  const { head, cards } = TL.harga;
  const cta = TL.cta;
  const out = interpolate(f, [cta.head - 3, cta.head], [1, 0], clamp);
  const beat = Math.exp(-(Math.max(0, f - cta.phones) % BEAT) / 5);
  return (
    <AbsoluteFill style={{ background: IVORY_BG }}>
      <Rays x={540} y={380} size={2400} color="rgba(201,169,110,0.18)" speed={0.2} />
      <LightLeak strength={0.5} seed={6} />
      <GoldDust seed="harga" count={30} dark opacity={0.5} />
      <Ticker y={1560} text="TEMPAH SEKARANG · HIRA CATERING" color={C.ivory} bg={C.roseDeep} angle={-5} opacity={interpolate(f, [cta.head, cta.head + 6], [0, 1], clamp)} />
      {f < cta.head ? (
        <Center top={290}>
          <div style={{ opacity: out, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Slam at={head} from={2}>
              <Kicker color={C.roseDeep}>Pakej Rose · 3 saiz</Kicker>
            </Slam>
            <Slam at={head + 3}>
              <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: C.espresso, marginTop: 12 }}>PILIH SAIZ ANDA</div>
            </Slam>
          </div>
        </Center>
      ) : (
        <Center top={272}>
          <Slam at={cta.head} from={2.4}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 96, lineHeight: 1, color: C.espresso }}>TEMPAH</div>
          </Slam>
          <Slam at={cta.sekarang} from={2.4}>
            <div style={{ marginTop: 4 }}>
              <GoldFoil size={98} depth={6} sheenAt={cta.sekarang + 6} every={50} glow={0.4}>
                SEKARANG!
              </GoldFoil>
            </div>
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
              position: "relative",
              overflow: "hidden",
              transform: `scale(${1 + 0.035 * beat})`,
              background: GOLD_FILL,
              border: "2px solid #FFF3CF",
              borderRadius: 999,
              padding: "16px 42px",
              fontFamily: HEAVY,
              fontWeight: 800,
              fontSize: 42,
              color: C.espresso,
              letterSpacing: "0.02em",
              boxShadow: `0 12px 30px rgba(120,85,40,0.35), 0 0 ${24 + 30 * beat}px rgba(226,193,127,0.75)`,
            }}
          >
            {FIXED.phones[0]} <span style={{ opacity: 0.45, margin: "0 12px" }}>|</span> {FIXED.phones[1]}
            <Shine at={cta.phones + 4} every={45} dur={16} />
          </div>
        </Pop>
        <Pop at={cta.brand}>
          <div style={{ marginTop: 18 }}>
            <Kicker color={C.goldDeep}>WhatsApp · Hira Catering</Kicker>
          </div>
        </Pop>
      </Center>
      <Ring at={cta.head} x={540} y={340} max={700} color="#C9A96E" />
      <Flare at={cta.sekarang} x={540} y={400} len={1200} dur={26} strength={0.8} />
      <Confetti at={cta.head} x={540} y={360} count={90} seed="cta" />
    </AbsoluteFill>
  );
};
