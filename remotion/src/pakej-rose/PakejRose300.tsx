import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BuffetTable,
  Couple,
  IconBadge,
  IconCamera,
  IconChecklist,
  IconDetox,
  IconDome,
  IconFoodTest,
  IconHall,
  IconSpeaker,
  IconTent,
  IconWaiter,
  Pelamin,
} from "./Art";
import { ensureFonts } from "./fonts";
import { C, FONT_SANS, FONT_SERIF, H, SAFE, SAFE_W, SCENES, TRANSITION, W } from "./theme";

ensureFonts();

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.33, 0, 0.2, 1);

/** Fade + rise in, starting at local frame `start`. */
const fadeUp = (f: number, start: number, dur = 14, dist = 40): React.CSSProperties => {
  const p = interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: ease });
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
};

/** Springy pop-in scale. */
const usePop = () => {
  const { fps } = useVideoConfig();
  return (f: number, start: number, damping = 9) =>
    spring({ frame: f - start, fps, config: { damping, stiffness: 170, mass: 0.8 } });
};

/* ------------------------------------------------------------------ */
/* Layout helpers                                                      */
/* ------------------------------------------------------------------ */

/** Box placed in absolute frame coordinates, horizontally centred in the safe zone. */
const Block: React.FC<{ top: number; height?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  top,
  height,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: SAFE.left,
      width: SAFE_W,
      top,
      height,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

const Kicker: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      fontFamily: FONT_SANS,
      fontWeight: 600,
      fontSize: 34,
      letterSpacing: 6,
      color: C.roseDeep,
      textTransform: "uppercase",
      ...style,
    }}
  >
    {children}
  </div>
);

const Headline: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  children,
  size = 104,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT_SERIF,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.08,
      color: C.plum,
      ...style,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Persistent background + brand header                                */
/* ------------------------------------------------------------------ */

const PETALS = Array.from({ length: 16 }).map((_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * W, speed: 0.6 + r(2) * 0.9, size: 18 + r(3) * 22, phase: r(4) * 2000, sway: 20 + r(5) * 40, rot: r(6) * 360 };
});

const Background: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.cream} 0%, ${C.cream2} 100%)` }}>
    <div
      style={{
        position: "absolute",
        left: -260,
        top: 120 + Math.sin(f / 60) * 30,
        width: 760,
        height: 760,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${C.blush} 0%, rgba(246,213,211,0) 70%)`,
        opacity: 0.8,
      }}
    />
    <div
      style={{
        position: "absolute",
        right: -300,
        top: 1100 + Math.cos(f / 70) * 30,
        width: 880,
        height: 880,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${C.blush} 0%, rgba(246,213,211,0) 70%)`,
        opacity: 0.75,
      }}
    />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {PETALS.map((p, i) => {
        const y = ((p.phase + f * p.speed * 2.2) % (H + 120)) - 60;
        const x = p.x + Math.sin((f + p.phase) / 40) * p.sway;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={p.size * 0.5}
            ry={p.size * 0.32}
            fill={i % 3 === 0 ? C.roseMid : C.rose}
            opacity={0.28}
            transform={`rotate(${p.rot + f * p.speed * 1.5} ${x} ${y})`}
          />
        );
      })}
    </svg>
  </AbsoluteFill>
);

const BrandHeader: React.FC<{ f: number }> = ({ f }) => {
  const o = interpolate(f, [4, 18], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top,
        left: SAFE.left,
        width: SAFE_W,
        height: 76,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        opacity: o,
      }}
    >
      <Img src={staticFile("hira-logo.png")} style={{ height: 62 }} />
      <div style={{ fontFamily: FONT_SANS, fontWeight: 600, fontSize: 28, color: C.plumSoft, letterSpacing: 1 }}>
        Hira Catering Services Sdn Bhd
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 1: Hook (0:00-0:03)                                           */
/* ------------------------------------------------------------------ */

const FLOATERS = [
  { label: "?", a: 0, r: 330, size: 92 },
  { label: "RM", a: 72, r: 340, size: 86 },
  { label: "?", a: 144, r: 320, size: 76 },
  { label: "!", a: 216, r: 335, size: 80 },
  { label: "?", a: 288, r: 325, size: 88 },
];

const SceneHook: React.FC<{ f: number }> = ({ f }) => {
  const pop = usePop();
  // slow zoom-in on the couple across the whole scene
  const zoom = interpolate(f, [0, 98], [1, 1.16], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const titlePop = pop(f, 6, 11);
  const paxPop = pop(f, 16, 8);

  return (
    <AbsoluteFill>
      {/* Title */}
      <Block top={360}>
        <Headline size={116} style={{ whiteSpace: "nowrap", transform: `scale(${0.6 + 0.4 * titlePop})`, opacity: Math.min(1, titlePop * 1.4) }}>
          PAKEJ ROSE
        </Headline>
        <div
          style={{
            marginTop: 14,
            padding: "8px 44px",
            borderRadius: 999,
            background: C.roseDeep,
            color: C.ivory,
            fontFamily: FONT_SANS,
            fontWeight: 800,
            fontSize: 78,
            letterSpacing: 2,
            boxShadow: "0 10px 30px rgba(185,87,108,0.35)",
            transform: `scale(${paxPop})`,
          }}
        >
          300 PAX
        </div>
      </Block>

      {/* Illustration with slow zoom */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 690,
          width: W,
          height: 620,
          transform: `scale(${zoom})`,
          transformOrigin: "540px 300px",
        }}
      >
        <Couple mood="confused" t={f} style={{ position: "absolute", left: 270, top: 20, width: 540, height: 576 }} />

        {/* orbiting worry icons */}
        {FLOATERS.map((fl, i) => {
          const a = ((fl.a + f * 1.4) * Math.PI) / 180;
          const x = 540 + Math.cos(a) * fl.r;
          const y = 250 + Math.sin(a) * fl.r * 0.42;
          const s = pop(f, 4 + i * 4, 8);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - fl.size / 2,
                top: y - fl.size / 2,
                width: fl.size,
                height: fl.size,
                borderRadius: "50%",
                background: C.ivory,
                border: `5px solid ${C.rose}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SANS,
                fontWeight: 800,
                fontSize: fl.label === "RM" ? fl.size * 0.36 : fl.size * 0.55,
                color: C.roseDeep,
                transform: `scale(${s}) rotate(${Math.sin((f + i * 10) / 8) * 12}deg)`,
                boxShadow: "0 6px 16px rgba(91,43,58,0.12)",
              }}
            >
              {fl.label}
            </div>
          );
        })}

        {/* checklist */}
        <svg
          viewBox="0 0 120 120"
          width={170}
          height={170}
          style={{
            position: "absolute",
            left: 455,
            top: 330,
            transform: `scale(${pop(f, 10, 9)}) rotate(${-8 + Math.sin(f / 6) * 6}deg)`,
          }}
        >
          <IconChecklist checked={[0, 1, 2, 3].map((i) => interpolate(f, [46 + i * 7, 52 + i * 7], [0, 1], clamp))} />
        </svg>
      </div>

      {/* Subtext */}
      <Block top={1370}>
        <div
          style={{
            ...fadeUp(f, 34, 14),
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 52,
            whiteSpace: "nowrap",
            color: C.plum,
            background: C.ivory,
            padding: "14px 40px",
            borderRadius: 28,
            border: `4px solid ${C.rose}`,
            boxShadow: "0 10px 30px rgba(91,43,58,0.10)",
          }}
        >
          Bajet <span style={{ color: C.roseDeep }}>ngam</span>, semua siap!
        </div>
      </Block>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 2: Menu (0:03-0:07)                                           */
/* ------------------------------------------------------------------ */

const DISH_TAGS = [
  { label: "Lauk Kenduri", x: 170 },
  { label: "Sambal Jawa", x: 450 },
  { label: "Bihun Sup", x: 730 },
];

const SceneMenu: React.FC<{ f: number }> = ({ f }) => {
  const pop = usePop();
  const lids = [14, 24, 34].map((s) => interpolate(f, [s, s + 14], [0, 1], { ...clamp, easing: ease }));
  // gentle drift: camera eases in and pans slightly
  const drift = interpolate(f, [0, 120], [1, 1.05], clamp);
  const panX = interpolate(f, [0, 120], [10, -10], clamp);
  const tableW = 860;
  const k = tableW / 900;
  const tableLeft = (W - tableW) / 2;
  const tableTop = 640;

  return (
    <AbsoluteFill>
      <Block top={360}>
        <Kicker style={fadeUp(f, 4)}>Hidangan Utama</Kicker>
        <Headline size={110} style={{ ...fadeUp(f, 8), marginTop: 10 }}>
          Menu Kenduri
          <br />
          <span style={{ color: C.roseDeep }}>Lengkap</span>
        </Headline>
      </Block>

      <div
        style={{
          position: "absolute",
          left: tableLeft,
          top: tableTop,
          width: tableW,
          height: 620 * k,
          transform: `translateX(${panX}px) scale(${drift})`,
          transformOrigin: "50% 60%",
        }}
      >
        <BuffetTable t={f} lids={lids} style={{ width: "100%", height: "100%" }} />
        {DISH_TAGS.map((d, i) => {
          const s = pop(f, 20 + i * 10, 10);
          return (
            <div
              key={d.label}
              style={{
                position: "absolute",
                left: d.x * k - 130,
                width: 260,
                top: 452 * k,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s})`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 32,
                  color: C.ivory,
                  background: i === 0 ? C.plumSoft : C.roseDeep,
                  padding: "6px 20px",
                  borderRadius: 999,
                  whiteSpace: "nowrap",
                  boxShadow: "0 6px 14px rgba(91,43,58,0.2)",
                }}
              >
                {d.label}
              </div>
            </div>
          );
        })}
      </div>

      <Block top={1270}>
        <div style={{ ...fadeUp(f, 40), fontFamily: FONT_SANS, fontWeight: 700, fontSize: 50, color: C.plum, lineHeight: 1.15, whiteSpace: "nowrap" }}>
          + Sambal Jawa &amp; Bihun Sup
        </div>
        <div
          style={{
            ...fadeUp(f, 50),
            marginTop: 14,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 44,
            color: C.ivory,
            background: C.roseMid,
            padding: "4px 30px",
            borderRadius: 999,
          }}
        >
          (100 pax)
        </div>
      </Block>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 3: Pakej (0:07-0:11)                                          */
/* ------------------------------------------------------------------ */

const PAKEJ_ICONS = [
  { icon: <IconCamera />, label: "Foto", x: 230, y: 820 },
  { icon: <IconSpeaker />, label: "DJ", x: 850, y: 820 },
  { icon: <IconTent />, label: "Khemah", x: 230, y: 1130 },
  { icon: <IconHall />, label: "Dewan", x: 850, y: 1130 },
];

const ScenePakej: React.FC<{ f: number }> = ({ f }) => {
  const pop = usePop();
  const pelIn = interpolate(f, [0, 18], [0, 1], { ...clamp, easing: ease });
  const coupleIn = pop(f, 8, 12);

  return (
    <AbsoluteFill>
      <Block top={355}>
        <Kicker style={fadeUp(f, 4)}>Termasuk Dalam Pakej</Kicker>
        <Headline size={74} style={{ ...fadeUp(f, 8), marginTop: 12, lineHeight: 1.12 }}>
          Pelamin, Baju L&amp;P,
          <br />
          Andaman, Foto, DJ
          <br />
          <span style={{ color: C.roseDeep }}>&amp; Khemah/Dewan</span>
        </Headline>
      </Block>

      {/* pelamin backdrop */}
      <div
        style={{
          position: "absolute",
          left: (W - 780) / 2,
          top: 700,
          width: 780,
          height: 741,
          opacity: pelIn,
          transform: `scale(${0.92 + 0.08 * pelIn})`,
          transformOrigin: "50% 100%",
        }}
      >
        <Pelamin t={f} style={{ width: "100%", height: "100%" }} />
      </div>

      {/* happy couple */}
      <Couple
        mood="happy"
        t={f}
        style={{
          position: "absolute",
          left: (W - 520) / 2,
          top: 1440 - 555,
          width: 520,
          height: 555,
          transform: `translateY(${(1 - coupleIn) * 80}px)`,
          opacity: Math.min(1, coupleIn * 1.5),
        }}
      />

      {/* staged spring pop-ups */}
      {PAKEJ_ICONS.map((ic, i) => {
        const s = pop(f, 22 + i * 9, 7);
        const float = Math.sin((f + i * 15) / 12) * 6;
        return (
          <div
            key={ic.label}
            style={{
              position: "absolute",
              left: ic.x - 85,
              top: ic.y - 85 + float,
              width: 170,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${s})`,
            }}
          >
            <IconBadge size={150}>{ic.icon}</IconBadge>
            <div
              style={{
                marginTop: -8,
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 32,
                color: C.ivory,
                background: C.plum,
                padding: "2px 18px",
                borderRadius: 999,
              }}
            >
              {ic.label}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 4: Free gift + CTA (0:11-0:15)                                */
/* ------------------------------------------------------------------ */

const GIFTS = [
  { icon: <IconFoodTest />, label: "Food Test" },
  { icon: <IconDetox />, label: "Air Detox" },
  { icon: <IconDome />, label: "2 Dome" },
  { icon: <IconWaiter />, label: "Pramusaji" },
];

const PRICES = [
  { place: "Rumah", price: "RM12,300" },
  { place: "Khemah", price: "RM13,800" },
  { place: "Dewan", price: "RM14,600" },
];

const PhoneIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path
      d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"
      fill={C.ivory}
    />
  </svg>
);

const SceneCta: React.FC<{ f: number }> = ({ f }) => {
  const pop = usePop();
  const ribbon = pop(f, 4, 10);
  const shine = interpolate(f, [16, 40], [-40, 140], clamp);
  const coupleIn = interpolate(f, [10, 30], [0, 1], { ...clamp, easing: ease });
  const cardIn = interpolate(f, [34, 50], [0, 1], { ...clamp, easing: ease });
  const contactIn = pop(f, 62, 12);
  const pulse = 1 + Math.max(0, Math.sin((f - 80) / 6)) * 0.03 * (f > 80 ? 1 : 0);

  return (
    <AbsoluteFill>
      {/* PERCUMA highlight */}
      <Block top={350}>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            transform: `scale(${ribbon}) rotate(-2deg)`,
            background: `linear-gradient(90deg, ${C.gold}, ${C.goldLight}, ${C.gold})`,
            color: C.plum,
            fontFamily: FONT_SANS,
            fontWeight: 800,
            fontSize: 60,
            letterSpacing: 8,
            padding: "6px 46px",
            borderRadius: 16,
            boxShadow: "0 10px 26px rgba(201,164,106,0.45)",
          }}
        >
          PERCUMA
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(110deg, rgba(255,255,255,0) ${shine - 20}%, rgba(255,255,255,0.8) ${shine}%, rgba(255,255,255,0) ${
                shine + 20
              }%)`,
            }}
          />
        </div>
        <Headline size={64} style={{ ...fadeUp(f, 10), marginTop: 18, lineHeight: 1.14 }}>
          Food Test, Air Detox,
          <br />
          2 Dome, Pramusaji
        </Headline>
      </Block>

      {/* gift icons */}
      <div
        style={{
          position: "absolute",
          top: 640,
          left: SAFE.left,
          width: SAFE_W,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        {GIFTS.map((g, i) => (
          <div
            key={g.label}
            style={{
              width: 190,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${pop(f, 14 + i * 6, 13)}) translateY(${Math.sin((f + i * 12) / 16) * 4}px)`,
            }}
          >
            <IconBadge size={140} ring={C.gold}>
              {g.icon}
            </IconBadge>
            <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 30, color: C.plum, whiteSpace: "nowrap" }}>
              {g.label}
            </div>
          </div>
        ))}
      </div>

      {/* calm couple peeking above the price card */}
      <Couple
        mood="calm"
        t={f}
        style={{
          position: "absolute",
          left: (W - 400) / 2,
          top: 740 + (1 - coupleIn) * 40,
          width: 400,
          height: 427,
          opacity: coupleIn,
        }}
      />

      {/* price card */}
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          width: SAFE_W,
          top: 1066,
          background: C.ivory,
          borderRadius: 32,
          border: `5px solid ${C.rose}`,
          boxShadow: "0 18px 40px rgba(91,43,58,0.14)",
          padding: "14px 44px 14px",
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 60}px)`,
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontWeight: 600, fontSize: 28, color: C.roseDeep, letterSpacing: 3, textAlign: "center" }}>
          HARGA PAKEJ BERMULA
        </div>
        {PRICES.map((p, i) => (
          <div
            key={p.place}
            style={{
              ...fadeUp(f, 44 + i * 6, 12, 20),
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              borderTop: i ? `2px dashed ${C.blush}` : "none",
              padding: "2px 0",
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontWeight: 600, fontSize: 36, color: C.plumSoft }}>
              Mula · {p.place}
            </span>
            <span style={{ fontFamily: FONT_SERIF, fontWeight: 800, fontSize: 52, color: C.plum }}>{p.price}</span>
          </div>
        ))}
      </div>

      {/* contact */}
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          width: SAFE_W,
          top: 1384,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${contactIn * pulse})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: C.roseDeep,
            borderRadius: 999,
            padding: "14px 30px",
            boxShadow: "0 12px 30px rgba(185,87,108,0.4)",
          }}
        >
          <PhoneIcon size={42} />
          <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 41, color: C.ivory, whiteSpace: "nowrap" }}>
            019-643 9355 <span style={{ opacity: 0.6 }}>/</span> 010-228 4430
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Timeline + transitions                                              */
/* ------------------------------------------------------------------ */

const half = TRANSITION / 2;
const tp = (frame: number, boundary: number) =>
  interpolate(frame, [boundary - half, boundary + half], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

export const PakejRose300: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const frame = useCurrentFrame();

  const b1 = SCENES.menu.from; // hook -> menu: horizontal slide
  const b2 = SCENES.pakej.from; // menu -> pakej: slide up
  const b3 = SCENES.cta.from; // pakej -> cta: soft cross-zoom
  const p1 = tp(frame, b1);
  const p2 = tp(frame, b2);
  const p3 = tp(frame, b3);

  const visible = (from: number, to: number) => frame >= from - half && frame < to + half;

  return (
    <AbsoluteFill style={{ backgroundColor: C.cream, overflow: "hidden" }}>
      <Background f={frame} />

      {visible(SCENES.hook.from, SCENES.hook.to) && p1 < 1 ? (
        <AbsoluteFill style={{ transform: `translateX(${-p1 * W}px)` }}>
          <SceneHook f={frame - SCENES.hook.from} />
        </AbsoluteFill>
      ) : null}

      {visible(SCENES.menu.from, SCENES.menu.to) && p2 < 1 ? (
        <AbsoluteFill
          style={{
            transform: `translateX(${(1 - p1) * W}px) translateY(${-p2 * H * 0.35}px) scale(${1 - p2 * 0.08})`,
            opacity: 1 - p2,
          }}
        >
          <SceneMenu f={frame - SCENES.menu.from} />
        </AbsoluteFill>
      ) : null}

      {visible(SCENES.pakej.from, SCENES.pakej.to) && p3 < 1 ? (
        <AbsoluteFill
          style={{
            transform: `translateY(${(1 - p2) * H}px) scale(${1 + p3 * 0.06})`,
            opacity: 1 - p3,
          }}
        >
          <ScenePakej f={frame - SCENES.pakej.from} />
        </AbsoluteFill>
      ) : null}

      {visible(SCENES.cta.from, SCENES.cta.to) ? (
        <AbsoluteFill style={{ opacity: p3, transform: `scale(${0.94 + 0.06 * p3})` }}>
          <SceneCta f={frame - SCENES.cta.from} />
        </AbsoluteFill>
      ) : null}

      <BrandHeader f={frame} />

      {showSafeZone ? <SafeZoneOverlay /> : null}
    </AbsoluteFill>
  );
};

/** Debug overlay: shaded areas are covered by TikTok / Reels UI. */
const SafeZoneOverlay: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: SAFE.top, background: "rgba(255,0,0,0.18)" }} />
    <div style={{ position: "absolute", left: 0, top: SAFE.bottom, width: W, height: H - SAFE.bottom, background: "rgba(255,0,0,0.18)" }} />
    <div style={{ position: "absolute", left: SAFE.right, top: SAFE.top, width: W - SAFE.right, height: SAFE.bottom - SAFE.top, background: "rgba(255,0,0,0.12)" }} />
    <div style={{ position: "absolute", left: 0, top: SAFE.top, width: SAFE.left, height: SAFE.bottom - SAFE.top, background: "rgba(255,0,0,0.06)" }} />
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        top: SAFE.top,
        width: SAFE_W,
        height: SAFE.bottom - SAFE.top,
        border: "3px dashed rgba(255,0,0,0.6)",
      }}
    />
  </AbsoluteFill>
);
