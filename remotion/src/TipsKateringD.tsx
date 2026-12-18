// Tips Katering #1 — Versi D: clean / premium.
// Base video public/tips/baseD.mp4 (storyboard-tips-katering/build/cutD.py),
// AI B-roll stills in public/tips/broll/, music mixed afterwards (mixD.py).
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { continueRender, delayRender } from "remotion";

export const TOTAL_D = 56.76;

// ---------- fonts (local, offline) ----------
const SANS = "MontserratLocal";
const SERIF = "PlayfairLocal";
const SERIF_I = "PlayfairItalicLocal";
if (typeof document !== "undefined") {
  const handle = delayRender("Loading fonts (D)");
  const faces = [
    new FontFace(SANS, `url(${staticFile("fonts/montserrat-var.woff2")}) format("woff2")`, { weight: "100 900" }),
    new FontFace(SERIF, `url(${staticFile("fonts/playfair-var.woff2")}) format("woff2")`, { weight: "400 900" }),
    new FontFace(SERIF_I, `url(${staticFile("fonts/playfair-italic.woff2")}) format("woff2")`, { weight: "400 900", style: "italic" }),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
}

// ---------- tokens ----------
const GOLD = "#e8c98a";
const CREAM = "#f7f1e6";
const DEEP = "#16241b";
const VIDEO = "tips/baseD.mp4";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: f / fps, f };
};
// fade in over `d` at `a`, fade out ending at `b`
const inOut = (t: number, a: number, b: number, d = 0.45) =>
  interpolate(t, [a, a + d, b - d, b], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
const rise = (t: number, a: number, d = 0.7) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: ease });

// segment starts (for gentle per-shot push-in)
const SEG = [0, 2.7, 6.567, 19.733, 28.733, 30.233, 33.133, 37.9, 44.067, 49.667, 53.267];

// ---------- captions (spoken words; key numbers in gold) ----------
type Cap = [number, number, string];
const CAPS: Cap[] = [
  [2.83, 3.87, "Assalamualaikum."],
  [3.87, 5.2, "Akak Kak Sam,"],
  [5.2, 6.5, "akak Katering Anda."],
  [6.69, 9.6, "Cara yang paling tepat dan ideal,"],
  [10.21, 13.0, "kita perlu senaraikan"],
  [13.05, 15.3, "jumlah jemputan,"],
  [15.41, 17.1, "kenalan,"],
  [17.17, 18.6, "kawan-kawan,"],
  [18.67, 19.7, "ahli keluarga."],
  [19.97, 21.85, "Contohnya jemputan kita"],
  [21.87, 23.0, "*500* pax."],
  [23.07, 24.75, "Jadi daripada *500* itu,"],
  [24.79, 26.3, "kita akan kalikan dengan *3* orang."],
  [26.37, 27.8, "So kita akan dapat"],
  [27.81, 28.7, "*1,500.*"],
  [28.84, 30.2, "Itu kalau semua datanglah."],
  [30.35, 32.1, "Mungkin jemputan kita"],
  [32.13, 33.1, "ada yang tak dapat datang."],
  [33.27, 34.8, "So kalau *1,500*"],
  [34.81, 35.8, "kita tolak *20%*,"],
  [35.83, 36.7, "kita akan dapat"],
  [36.71, 37.85, "*1,200.*"],
  [38.06, 39.8, "Kak Sam ada buat promosi tau."],
  [39.9, 41.5, "Tapi promosi ini hanya"],
  [41.52, 44.0, "untuk *10 pasangan* pengantin sahaja."],
  [44.07, 45.1, "Cepat-cepat"],
  [45.11, 47.0, "contact Kak Sam sekarang."],
  [47.09, 48.4, "Okay? Bye!"],
  [49.87, 51.9, "Nak tips lagi dari Kak Sam?"],
  [52.35, 53.25, "Komen *part 2.*"],
];
const gold = (s: string) =>
  s.split(/(\*[^*]+\*)/g).map((p, i) =>
    p.startsWith("*") ? (
      <span key={i} style={{ color: GOLD }}>
        {p.slice(1, -1)}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );

const Captions: React.FC = () => {
  const { t } = useT();
  const c = CAPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const k = rise(t, c[0], 0.35);
  const out = interpolate(t, [c[1] - 0.12, c[1]], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 54,
          lineHeight: 1.2,
          color: "white",
          textAlign: "center",
          maxWidth: 900,
          opacity: k * out,
          transform: `translateY(${(1 - k) * 10}px)`,
          textShadow: "0 2px 6px rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.35)",
          letterSpacing: 0.2,
        }}
      >
        {gold(c[2])}
      </div>
    </AbsoluteFill>
  );
};

// ---------- footage with slow push-in per shot ----------
const Footage: React.FC = () => {
  const { t } = useT();
  const s0 = SEG.filter((s) => s <= t).pop() ?? 0;
  const s1 = SEG.find((s) => s > t) ?? TOTAL_D;
  const p = (t - s0) / Math.max(0.1, s1 - s0);
  return (
    <AbsoluteFill style={{ transform: `scale(${1.0 + 0.035 * p})` }}>
      <OffthreadVideo src={staticFile(VIDEO)} />
    </AbsoluteFill>
  );
};

// ---------- B-roll still: Ken Burns + soft crossfade ----------
const BRoll: React.FC<{ src: string; from: number; to: number; z0?: number; z1?: number; y0?: number; y1?: number }> = ({
  src,
  from,
  to,
  z0 = 1.04,
  z1 = 1.14,
  y0 = 0,
  y1 = -30,
}) => {
  const { t } = useT();
  if (t < from - 0.01 || t > to) return null;
  const o = inOut(t, from, to, 0.4);
  const p = interpolate(t, [from, to], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: from === 0 ? interpolate(t, [to - 0.4, to], [1, 0], clamp) : o, overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translateY(${y0 + (y1 - y0) * p}px) scale(${z0 + (z1 - z0) * p})`,
        }}
      />
      <div style={{ position: "absolute", right: 34, bottom: 120, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.7)", letterSpacing: 1 }}>
        Gambar hiasan
      </div>
    </AbsoluteFill>
  );
};

// ---------- typographic pieces ----------
const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = GOLD, style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 7, textTransform: "uppercase", color, ...style }}>{children}</div>
);
const softShadow = "0 2px 10px rgba(0,0,0,0.45), 0 0 40px rgba(0,0,0,0.3)";

const Block: React.FC<{ a: number; b: number; top: number; children: React.ReactNode; align?: "center" | "left" }> = ({ a, b, top, children, align = "center" }) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  const o = inOut(t, a, b, 0.5);
  const k = rise(t, a, 0.9);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: align === "center" ? 0 : 80,
        width: align === "center" ? "100%" : 920,
        textAlign: align,
        opacity: o,
        transform: `translateY(${(1 - k) * 18}px)`,
        textShadow: softShadow,
      }}
    >
      {children}
    </div>
  );
};

const Rule: React.FC<{ a: number; w?: number; center?: boolean }> = ({ a, w = 120, center = true }) => {
  const { t } = useT();
  const k = rise(t, a + 0.15, 0.8);
  return <div style={{ height: 2, width: w * k, background: GOLD, margin: center ? "22px auto" : "22px 0" }} />;
};

// top darkening so titles read on bright footage
const TopShade: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const { t } = useT();
  const o = inOut(t, a, b, 0.5);
  return <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,18,12,0.72) 0%, rgba(10,18,12,0.35) 22%, rgba(10,18,12,0) 42%)", opacity: o }} />;
};

const BottomShade: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const { t } = useT();
  const o = inOut(t, a, b, 0.5);
  return <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,18,12,0.75) 0%, rgba(10,18,12,0.45) 30%, rgba(10,18,12,0) 50%)", opacity: o }} />;
};

// ---------- film finish: vignette + grain ----------
const Finish: React.FC = () => {
  const { f } = useT();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
        <svg width="1080" height="1920">
          <filter id="g">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} />
          </filter>
          <rect width="1080" height="1920" filter="url(#g)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

// ---------- scenes ----------
const Hook: React.FC = () => (
  <>
    <TopShade a={0} b={2.85} />
    <Block a={0.15} b={2.75} top={300}>
      <Eyebrow>Tips Katering · Kak Sam</Eyebrow>
      <Rule a={0.15} />
    </Block>
    <Block a={0.9} b={2.75} top={420}>
      <div style={{ fontFamily: SERIF_I, fontStyle: "italic", fontWeight: 500, fontSize: 112, lineHeight: 1.05, color: "white" }}>
        Makanan
        <br />
        tak cukup?
      </div>
    </Block>
  </>
);

const LowerThird: React.FC = () => {
  const { t } = useT();
  const a = 3.0;
  const b = 6.4;
  if (t < a || t > b) return null;
  const o = inOut(t, a, b, 0.5);
  const k = rise(t, a, 1.0);
  return (
    <div style={{ position: "absolute", left: 80, top: 1180, opacity: o, textShadow: softShadow }}>
      <div style={{ height: 2, width: 90 * k, background: GOLD, marginBottom: 18 }} />
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 70, color: "white", transform: `translateX(${(1 - k) * -20}px)` }}>Kak Sam</div>
      <Eyebrow style={{ fontSize: 26, marginTop: 6, color: CREAM }}>Katering Anda</Eyebrow>
    </div>
  );
};

const Chapter: React.FC = () => (
  <>
    <BottomShade a={6.6} b={10.3} />
    <Block a={6.7} b={10.3} top={1170} align="left">
      <Eyebrow>Tip #1</Eyebrow>
      <Rule a={6.7} w={80} center={false} />
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 84, lineHeight: 1.08, color: "white" }}>
        Cara kira
        <br />
        <span style={{ fontFamily: SERIF_I, fontStyle: "italic", fontWeight: 500 }}>jemputan</span>
      </div>
    </Block>
  </>
);

const StepTitle: React.FC<{ a: number; b: number; n: number; title: string }> = ({ a, b, n, title }) => (
  <>
    <TopShade a={a} b={b} />
    <Block a={a} b={b} top={240}>
      <Eyebrow>Langkah {n}</Eyebrow>
      <Rule a={a} w={80} />
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 76, lineHeight: 1.1, color: "white" }}>{title}</div>
    </Block>
  </>
);

// numbers that fade in one by one
const Eq: React.FC<{ parts: { at: number; text: string; gold?: boolean; italic?: boolean }[]; a: number; b: number; top: number; size?: number }> = ({
  parts,
  a,
  b,
  top,
  size = 120,
}) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  const o = inOut(t, a, b, 0.4);
  return (
    <div style={{ position: "absolute", top, width: "100%", display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26, opacity: o, textShadow: softShadow }}>
      {parts.map((p, i) => {
        const k = rise(t, p.at, 0.7);
        return (
          <span
            key={i}
            style={{
              fontFamily: p.italic ? SERIF_I : SERIF,
              fontStyle: p.italic ? "italic" : "normal",
              fontWeight: 600,
              fontSize: size,
              color: p.gold ? GOLD : "white",
              opacity: k,
              transform: `translateY(${(1 - k) * 16}px)`,
              display: "inline-block",
            }}
          >
            {p.text}
          </span>
        );
      })}
    </div>
  );
};

const Sub: React.FC<{ a: number; b: number; top: number; children: React.ReactNode }> = ({ a, b, top, children }) => (
  <Block a={a} b={b} top={top}>
    <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, letterSpacing: 1, color: CREAM }}>{children}</div>
  </Block>
);

const Promo: React.FC = () => {
  const { t } = useT();
  const a = 38.3;
  const b = 43.95;
  if (t < a || t > b) return null;
  const o = inOut(t, a, b, 0.5);
  const k = rise(t, a, 1.0);
  const k2 = rise(t, 41.9, 0.8);
  return (
    <>
      <TopShade a={a} b={b} />
      <div style={{ position: "absolute", top: 230, left: 140, width: 800, opacity: o, textAlign: "center" }}>
        <div style={{ border: `2px solid ${GOLD}`, padding: "40px 30px 36px", transform: `scale(${0.97 + 0.03 * k})`, background: "rgba(16,24,18,0.35)" }}>
          <Eyebrow>Promosi Istimewa</Eyebrow>
          <div style={{ height: 2, width: 60, background: GOLD, margin: "20px auto" }} />
          <div style={{ fontFamily: SERIF_I, fontStyle: "italic", fontWeight: 500, fontSize: 64, lineHeight: 1.15, color: "white", opacity: k2, transform: `translateY(${(1 - k2) * 12}px)` }}>
            Untuk 10 pasangan
            <br />
            pengantin sahaja
          </div>
        </div>
      </div>
    </>
  );
};

const WhatsApp: React.FC = () => {
  const { t } = useT();
  const a = 44.9;
  const b = 49.5;
  if (t < a || t > b) return null;
  const o = inOut(t, a, b, 0.5);
  const k = rise(t, a, 0.9);
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", display: "flex", justifyContent: "center", opacity: o }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "20px 40px 18px 24px",
          borderRadius: 60,
          border: "2px solid rgba(255,255,255,0.85)",
          background: "rgba(16,24,18,0.38)",
          transform: `translateY(${(1 - k) * 16}px)`,
        }}
      >
        <svg width="54" height="54" viewBox="0 0 24 24">
          <path d="M12 2.5C6.8 2.5 2.6 6.4 2.6 11.2c0 2.3 1 4.4 2.7 6L4.6 21.5l4.6-2.3c.9.3 1.8.4 2.8.4 5.2 0 9.4-3.9 9.4-8.6S17.2 2.5 12 2.5z" fill="none" stroke={GOLD} strokeWidth="1.6" />
          <path d="M9 8.3c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.3l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.2.1.3.3.3.5v.5c0 .3-.1.6-.4.8-.5.3-1.4.5-2.6 0-1.9-.8-3.6-2.5-4.4-4.4-.4-1.2-.3-2.1-.1-2.7z" fill={GOLD} />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: "white", letterSpacing: 1 }}>WhatsApp Kak Sam</div>
      </div>
    </div>
  );
};

const Komen: React.FC = () => (
  <>
    <TopShade a={52.2} b={53.35} />
    <Block a={52.25} b={53.3} top={270}>
      <Eyebrow>Komen</Eyebrow>
      <div style={{ fontFamily: SERIF_I, fontStyle: "italic", fontWeight: 500, fontSize: 96, color: "white", marginTop: 10 }}>“Part 2”</div>
    </Block>
  </>
);

const EndCard: React.FC = () => {
  const { t } = useT();
  const a = 53.27;
  if (t < a - 0.01) return null;
  const bg = interpolate(t, [a - 0.5, a + 0.4], [0, 1], clamp);
  const k1 = rise(t, a + 0.3, 1.0);
  const k2 = rise(t, a + 0.8, 1.0);
  const k3 = rise(t, a + 1.3, 1.0);
  const fadeEnd = interpolate(t, [TOTAL_D - 0.5, TOTAL_D], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: CREAM, opacity: bg }}>
      <AbsoluteFill style={{ opacity: fadeEnd, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <Img src={staticFile("hira-logo.png")} style={{ width: 300, height: 300, objectFit: "contain", opacity: k1, transform: `scale(${0.96 + 0.04 * k1})` }} />
        <div style={{ height: 2, width: 100 * k2, background: "#b8965a", margin: "40px 0 34px" }} />
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 70, color: DEEP, opacity: k2 }}>Kak Sam</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: "uppercase", color: "#8a6d3b", marginTop: 12, opacity: k2 }}>
          Katering Anda
        </div>
        <div style={{ fontFamily: SERIF_I, fontStyle: "italic", fontWeight: 500, fontSize: 46, color: DEEP, marginTop: 70, opacity: k3 }}>
          Tempah melalui WhatsApp
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- composition ----------
export const TipsKateringD: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Footage />
    {/* B-roll cutaways over the spoken track */}
    <BRoll src="tips/broll/kosong.png" from={0} to={2.85} z0={1.12} z1={1.02} y0={-20} y1={10} />
    <BRoll src="tips/broll/jemputan.png" from={10.55} to={17.0} z0={1.02} z1={1.12} />
    <BRoll src="tips/broll/keluarga.png" from={24.6} to={28.75} z0={1.05} z1={1.15} y0={10} y1={-20} />
    <Finish />
    {/* titles */}
    <Hook />
    <LowerThird />
    <Chapter />
    <StepTitle a={11.0} b={16.8} n={1} title="Senaraikan jemputan" />
    <StepTitle a={20.1} b={24.5} n={2} title="Darab 3 orang" />
    <TopShade a={24.7} b={28.7} />
    <Eq a={24.85} b={28.7} top={250} size={116} parts={[{ at: 24.85, text: "500" }, { at: 25.6, text: "×", italic: true }, { at: 25.75, text: "3" }]} />
    <Eq a={27.75} b={28.7} top={420} size={110} parts={[{ at: 27.8, text: "= 1,500", gold: true }]} />
    <StepTitle a={30.4} b={33.1} n={3} title="Tolak 20%" />
    <Sub a={31.2} b={33.1} top={445}>
      sebahagian jemputan tak dapat hadir
    </Sub>
    <TopShade a={33.3} b={37.85} />
    <Eq a={33.3} b={37.85} top={150} size={104} parts={[{ at: 33.6, text: "1,500" }, { at: 34.8, text: "− 20%", italic: true }]} />
    <Eq a={36.6} b={37.85} top={300} size={136} parts={[{ at: 36.65, text: "1,200", gold: true }, { at: 36.95, text: "pax", italic: true }]} />
    <Promo />
    <WhatsApp />
    <Komen />
    <Captions />
    <EndCard />
  </AbsoluteFill>
);
