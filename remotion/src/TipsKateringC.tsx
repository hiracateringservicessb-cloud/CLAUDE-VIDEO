import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { continueRender, delayRender } from "remotion";
import { CAPTIONS_C, CUE_C as C, SEG_C } from "./tipsKateringCData";

// ---------- font (Baloo 2, local) ----------
const fontFamily = "Baloo2LocalC";
if (typeof document !== "undefined") {
  const handle = delayRender("Loading Baloo 2 (C)");
  const face = new FontFace(fontFamily, `url(${staticFile("fonts/baloo2-latin.woff2")}) format("woff2")`, { weight: "400 800" });
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
}

// ---------- tokens ----------
const YEL = "#ffd21f";
const GREEN = "#0f4a2a";
const GREEN2 = "#1b7a45";
const INK = "#13261a";
const CREAM = "#fff6e2";
const RED = "#e63946";
const TEAL = "#3fb6a8";
const WA = "#25d366";
const VIDEO = "tips/baseC.mp4";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outExpo = Easing.bezier(0.16, 1, 0.3, 1);

const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: f / fps, f, fps };
};
const usePop = (at: number, damping = 11, stiffness = 180) => {
  const { f, fps } = useT();
  return spring({ frame: f - Math.round(at * fps), fps, config: { damping, stiffness, mass: 0.7 } });
};
const ramp = (t: number, a: number, b: number, ease = outExpo) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

const Window: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  if (t < from || t >= to) return null;
  return <>{children}</>;
};

const rich = (s: string, hi = YEL) =>
  s.split(/(\*[^*]+\*)/g).map((p, i) =>
    p.startsWith("*") ? (
      <span key={i} style={{ color: hi }}>
        {p.slice(1, -1)}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );

const txt = (size: number, color = INK, weight = 800): React.CSSProperties => ({
  fontFamily,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.02,
  color,
});

// ======================================================================
// Base footage: punch-in on every cut, slow push + hit zoom in the hook
// ======================================================================
const CUTS = Object.values(SEG_C).sort((a, b) => a - b);
const Footage: React.FC = () => {
  const { t } = useT();
  const last = CUTS.filter((c) => c <= t).pop() ?? 0;
  const k = Math.exp(-(t - last) * 9);
  let scale = 1 + 0.07 * k;
  let dx = 0;
  let dy = 0;
  if (t < SEG_C.jawab) {
    // hook: slow push, extra hit on "makanan", small shake
    scale = 1.02 + 0.03 * (t / 2.7) + 0.08 * ramp(t, C.makanan, C.makanan + 0.18);
    const sh = Math.max(0, 1 - (t - C.makanan) / 0.5) * (t > C.makanan ? 1 : 0);
    dx = Math.sin(t * 90) * 10 * sh;
    dy = Math.cos(t * 77) * 8 * sh;
  }
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) scale(${scale})` }}>
      <OffthreadVideo src={staticFile(VIDEO)} />
    </AbsoluteFill>
  );
};

// soft top/bottom gradient so white text always reads
const Shade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.5) 100%)",
    }}
  />
);

// ======================================================================
// Captions
// ======================================================================
const Captions: React.FC = () => {
  const { t, fps, f } = useT();
  const cap = CAPTIONS_C.find(([s, e]) => t >= s && t < e);
  if (!cap) return null;
  const p = spring({ frame: f - Math.round(cap[0] * fps), fps, config: { damping: 14, stiffness: 260, mass: 0.5 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 320 }}>
      <div
        style={{
          ...txt(76, "white"),
          lineHeight: 1.08,
          textAlign: "center",
          maxWidth: 960,
          padding: "0 30px",
          transform: `translateY(${(1 - p) * 26}px) scale(${0.85 + 0.15 * p})`,
          opacity: Math.min(1, p * 1.6),
          WebkitTextStroke: "12px rgba(0,0,0,0.95)",
          paintOrder: "stroke fill",
          textShadow: "0 8px 22px rgba(0,0,0,0.5)",
        }}
      >
        {rich(cap[2])}
      </div>
    </AbsoluteFill>
  );
};

// ======================================================================
// Small vector icons (original artwork)
// ======================================================================
const Envelope: React.FC<{ w: number; seal?: string }> = ({ w, seal = RED }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 200 140">
    <rect x="4" y="4" width="192" height="132" rx="14" fill="#fffdf6" stroke={GREEN} strokeWidth="6" />
    <path d="M8 12 L100 78 L192 12" fill="none" stroke={GREEN} strokeWidth="6" strokeLinejoin="round" />
    <path d="M8 132 L78 64 M192 132 L122 64" stroke={GREEN} strokeWidth="4" opacity="0.5" />
    <circle cx="100" cy="78" r="18" fill={seal} />
    <path d="M100 86 c-10 -7 -12 -16 -5 -18 c3 -1 5 1 5 3 c0 -2 2 -4 5 -3 c7 2 5 11 -5 18z" fill="#fff" />
  </svg>
);

const Person: React.FC<{ s: number; color?: string; kid?: boolean }> = ({ s, color = GREEN2, kid }) => {
  const k = kid ? 0.78 : 1;
  return (
    <svg width={s * k} height={s * 1.25 * k} viewBox="0 0 80 100">
      <circle cx="40" cy="24" r="17" fill={color} />
      <path d="M10 98 C10 62 22 48 40 48 C58 48 70 62 70 98 Z" fill={color} />
    </svg>
  );
};

const Ring: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx="50" cy="62" r="28" fill="none" stroke={YEL} strokeWidth="10" />
    <path d="M38 22 L50 8 L62 22 L50 38 Z" fill="#bfefff" stroke="#fff" strokeWidth="3" />
  </svg>
);

const Heart: React.FC<{ s: number; color?: string }> = ({ s, color = "#ff4d6d" }) => (
  <svg width={s} height={s} viewBox="0 0 100 92">
    <path d="M50 90 C20 66 2 50 2 28 C2 12 14 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C86 2 98 12 98 28 C98 50 80 66 50 90 Z" fill={color} />
  </svg>
);

const Check: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: s, background: GREEN2, display: "grid", placeItems: "center", border: "5px solid white", boxShadow: "0 6px 14px rgba(0,0,0,0.25)" }}>
    <svg width={s * 0.55} height={s * 0.55} viewBox="0 0 24 24">
      <path d="M4 12.5 L10 18 L20 6" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

const Pill: React.FC<{ bg?: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  bg = YEL,
  color = INK,
  size = 56,
  children,
  style,
}) => (
  <div
    style={{
      ...txt(size, color),
      background: bg,
      padding: `${size * 0.2}px ${size * 0.42}px ${size * 0.12}px`,
      borderRadius: size * 0.36,
      display: "inline-block",
      whiteSpace: "nowrap",
      boxShadow: "0 10px 24px rgba(0,0,0,0.28)",
      ...style,
    }}
  >
    {children}
  </div>
);

// ======================================================================
// HOOK (0 – 2.7)
// ======================================================================
const Hook: React.FC = () => {
  const { t } = useT();
  const p = usePop(0, 9, 220);
  const p2 = usePop(0.05, 9, 220);
  const hit = usePop(C.makanan, 6, 300);
  const shake = t > C.makanan && t < C.makanan + 0.45 ? Math.sin(t * 80) * 6 : 0;
  const red = interpolate(t, [C.makanan, C.makanan + 0.08, C.makanan + 0.5], [0, 0.32, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(230,57,70,0) 40%, rgba(230,57,70,${red}) 100%)` }} />
      <div style={{ position: "absolute", top: 190, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ transform: `rotate(-3deg) scale(${p}) translateX(${shake}px)` }}>
          <Pill bg={RED} color="white" size={60}>
            KENDURI KAHWIN
          </Pill>
        </div>
        <div
          style={{
            ...txt(118, "white"),
            textAlign: "center",
            transform: `scale(${(0.6 + 0.4 * p2) * (t > C.makanan ? 1 + 0.12 * Math.sin(Math.min(1, hit) * Math.PI) : 1)}) rotate(${(1 - p2) * 6}deg) translateX(${-shake}px)`,
            opacity: Math.min(1, p2 * 2),
            WebkitTextStroke: "14px " + INK,
            paintOrder: "stroke fill",
            textShadow: "0 12px 30px rgba(0,0,0,0.5)",
          }}
        >
          MAKANAN
          <br />
          <span style={{ color: YEL }}>TAK CUKUP?!</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// white flash transition
const Flash: React.FC<{ at: number; d?: number }> = ({ at, d = 0.22 }) => {
  const { t } = useT();
  const o = interpolate(t, [at - 0.03, at, at + d], [0, 0.9, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: "white", opacity: o }} />;
};

// ======================================================================
// ANSWER: lower third + formula teaser (2.7 – 8.9)
// ======================================================================
const LowerThird: React.FC = () => {
  const { t } = useT();
  const pin = ramp(t, C.lowerIn, C.lowerIn + 0.45);
  const pout = ramp(t, C.lowerOut, C.lowerOut + 0.3, Easing.in(Easing.cubic));
  const x = (1 - pin) * -700 + pout * -700;
  return (
    <div style={{ position: "absolute", left: 50, top: 1130, transform: `translateX(${x}px)` }}>
      <div style={{ background: GREEN, borderRadius: 26, padding: "16px 34px 10px", borderLeft: `14px solid ${YEL}`, boxShadow: "0 12px 28px rgba(0,0,0,0.35)" }}>
        <div style={txt(64, "white")}>Kak Sam</div>
        <div style={{ ...txt(38, YEL, 700), marginTop: 2 }}>Katering Anda</div>
      </div>
    </div>
  );
};

const Teaser: React.FC = () => {
  const { t } = useT();
  const ph = usePop(C.teaserHead, 12);
  const chips = ["Senarai", "× 3", "− 20%"];
  const out = ramp(t, C.p1In - 0.3, C.p1In, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", top: 170, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - out }}>
      <div style={{ transform: `scale(${ph}) rotate(-2deg)` }}>
        <Pill bg={YEL} size={66}>
          FORMULA KAK SAM
        </Pill>
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 26 }}>
        {chips.map((c, i) => (
          <ChipStep key={c} n={i + 1} label={c} at={C.chips[i]} />
        ))}
      </div>
    </div>
  );
};
const ChipStep: React.FC<{ n: number; label: string; at: number }> = ({ n, label, at }) => {
  const p = usePop(at, 10, 200);
  return (
    <div
      style={{
        transform: `translateY(${(1 - p) * 60}px) scale(${p})`,
        opacity: Math.min(1, p * 2),
        background: "white",
        borderRadius: 24,
        padding: "12px 24px 6px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        boxShadow: "0 10px 22px rgba(0,0,0,0.3)",
      }}
    >
      <div style={{ ...txt(40, "white"), background: GREEN2, width: 54, height: 54, borderRadius: 54, display: "grid", placeItems: "center", paddingTop: 6 }}>{n}</div>
      <div style={txt(50, INK)}>{label}</div>
    </div>
  );
};

// ======================================================================
// Graphic panel shell: cream full-screen B-roll with ambient pattern + PiP
// ======================================================================
type Focus = { s: number; x: number; y: number }; // zoom and focus point (0..1) of the PiP
const Panel: React.FC<{ from: number; to: number; focus: Focus; step: number; title: string; children: React.ReactNode }> = ({
  from,
  to,
  focus,
  step,
  title,
  children,
}) => {
  const { t, fps } = useT();
  const pin = ramp(t, from, from + 0.42);
  const pout = ramp(t, to - 0.28, to, Easing.in(Easing.cubic));
  const r = 2000 * pin * (1 - pout);
  const drift = (t - from) * 30;
  const pipP = ramp(t, from + 0.15, from + 0.6);
  const head = ramp(t, from + 0.1, from + 0.55);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at 880px 360px)` }}>
      {/* background + ambient pattern */}
      <AbsoluteFill style={{ background: CREAM }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${GREEN}14 3px, transparent 3.5px)`,
          backgroundSize: "46px 46px",
          backgroundPosition: `${drift}px ${drift * 0.6}px`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 20% 85%, ${YEL}55 0%, transparent 45%), radial-gradient(circle at 90% 10%, ${TEAL}40 0%, transparent 40%)` }} />
      {/* header */}
      <div style={{ position: "absolute", left: 64, top: 250, transform: `translateX(${(1 - head) * -120}px)`, opacity: head }}>
        <Pill bg={GREEN} color={YEL} size={44}>
          LANGKAH {step}
        </Pill>
        <div style={{ ...txt(100, INK), marginTop: 18, maxWidth: 620 }}>{title}</div>
      </div>
      {/* PiP of Kak Sam (same base video, muted, in sync) */}
      <div
        style={{
          position: "absolute",
          left: 730,
          top: 210,
          width: 300,
          height: 300,
          borderRadius: 300,
          overflow: "hidden",
          border: `10px solid ${YEL}`,
          boxShadow: "0 14px 30px rgba(0,0,0,0.3)",
          transform: `scale(${pipP})`,
        }}
      >
        <Sequence from={Math.round(from * fps)} layout="none">
          <div
            style={{
              position: "absolute",
              width: 1080,
              height: 1920,
              left: 140 - 1080 * focus.x,
              top: 140 - 1920 * focus.y,
              transform: `scale(${focus.s})`,
              transformOrigin: `${1080 * focus.x}px ${1920 * focus.y}px`,
            }}
          >
            <OffthreadVideo src={staticFile(VIDEO)} muted startFrom={Math.round(from * fps)} />
          </div>
        </Sequence>
      </div>
      {children}
    </AbsoluteFill>
  );
};

// progress steps at the top during the formula
const Steps: React.FC = () => {
  const { t } = useT();
  const cur = t < C.p2In - 1.7 ? 1 : t < SEG_C.semua ? 2 : 3;
  const labels = ["Senarai", "× 3", "− 20%"];
  const pin = ramp(t, C.p1In, C.p1In + 0.4);
  const pout = ramp(t, C.p3Out - 0.25, C.p3Out, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", top: 86, left: 0, width: "100%", display: "flex", justifyContent: "center", gap: 14, transform: `translateY(${(1 - pin) * -140 + pout * -140}px)` }}>
      {labels.map((l, i) => {
        const n = i + 1;
        const on = n === cur;
        const done = n < cur;
        return (
          <div
            key={l}
            style={{
              ...txt(36, on ? INK : "white"),
              background: on ? YEL : done ? GREEN2 : "rgba(0,0,0,0.42)",
              border: on ? "4px solid white" : "4px solid transparent",
              borderRadius: 40,
              padding: "10px 26px 4px",
              transform: `scale(${on ? 1.08 : 0.94})`,
              boxShadow: "0 8px 18px rgba(0,0,0,0.25)",
            }}
          >
            {done ? "✓ " : `${n}. `}
            {l}
          </div>
        );
      })}
    </div>
  );
};

// ---------------- Langkah 1: invitation cards ----------------
const CardPop: React.FC<{ at: number; label: string; i: number }> = ({ at, label, i }) => {
  const { t } = useT();
  const p = usePop(at, 10, 190);
  const pc = usePop(at + 0.25, 9, 260);
  const rot = [-6, 5, -4, 6][i];
  const bob = Math.sin((t - at) * 2.4 + i) * 6;
  if (t < at - 0.05) return null;
  return (
    <div
      style={{
        width: 430,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${(1 - p) * 260 + bob}px) rotate(${rot * p}deg) scale(${0.4 + 0.6 * p})`,
        opacity: Math.min(1, p * 2),
        position: "relative",
      }}
    >
      <div style={{ background: "white", borderRadius: 28, padding: 22, boxShadow: "0 18px 34px rgba(15,74,42,0.25)" }}>
        <Envelope w={300} seal={[RED, TEAL, "#f4a261", GREEN2][i]} />
      </div>
      <div style={{ ...txt(54, "white"), background: GREEN, borderRadius: 18, padding: "10px 24px 4px", marginTop: -24 }}>{label}</div>
      <div style={{ position: "absolute", right: 22, top: -18, transform: `scale(${pc})` }}>
        <Check s={78} />
      </div>
    </div>
  );
};
const Langkah1: React.FC = () => (
  <Panel from={C.p1In} to={C.p1Out} focus={{ s: 1.15, x: 0.46, y: 0.28 }} step={1} title="Senaraikan jemputan">
    <div style={{ position: "absolute", top: 640, left: 40, width: 1000, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "40px 60px" }}>
      {["Jemputan", "Kenalan", "Kawan-kawan", "Ahli keluarga"].map((l, i) => (
        <CardPop key={l} at={C.cards[i]} label={l} i={i} />
      ))}
    </div>
  </Panel>
);

// ---------------- Langkah 2: 500 x 3 = 1,500 ----------------
const Counter: React.FC<{ from: number; to: number; at: number; d?: number }> = ({ from, to, at, d = 0.6 }) => {
  const { t } = useT();
  const v = Math.round(interpolate(t, [at, at + d], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return <>{v.toLocaleString("en-US")}</>;
};
const Langkah2: React.FC = () => {
  const { t } = useT();
  const p500 = usePop(C.n500, 11);
  const px = usePop(C.times, 8, 220);
  const peq = usePop(C.eq1500, 10, 200);
  return (
    <Panel from={C.p2In} to={C.p2Out} focus={{ s: 2.2, x: 0.45, y: 0.36 }} step={2} title="Darab 3 orang">
      {/* 500 card */}
      <div style={{ position: "absolute", top: 600, left: 70, display: "flex", alignItems: "center", gap: 24, transform: `scale(${p500})`, transformOrigin: "left center" }}>
        <div style={{ background: "white", borderRadius: 26, padding: 16, boxShadow: "0 14px 30px rgba(15,74,42,0.25)" }}>
          <Envelope w={170} />
        </div>
        <div>
          <div style={txt(170, GREEN)}>500</div>
          <div style={{ ...txt(46, INK, 700), marginTop: -10 }}>jemputan</div>
        </div>
      </div>
      {/* x3 badge */}
      <div
        style={{
          position: "absolute",
          top: 610,
          left: 690,
          width: 300,
          height: 300,
          borderRadius: 300,
          background: YEL,
          border: "10px solid white",
          boxShadow: "0 16px 34px rgba(0,0,0,0.25)",
          display: "grid",
          placeItems: "center",
          transform: `scale(${px}) rotate(${(1 - px) * -40}deg)`,
          ...txt(150, INK),
          paddingTop: 20,
        }}
      >
        ×3
      </div>
      {/* family of 3 */}
      <div style={{ position: "absolute", top: 960, width: "100%", display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 40 }}>
        {[
          { l: "Suami", c: GREEN2 },
          { l: "Isteri", c: TEAL },
          { l: "Anak", c: "#f4a261", kid: true },
        ].map((m, i) => (
          <FamilyMember key={m.l} at={C.family[i]} label={m.l} color={m.c} kid={m.kid} />
        ))}
        <div style={{ ...txt(44, INK, 700), marginLeft: 10, opacity: ramp(t, C.family[2] + 0.2, C.family[2] + 0.5), paddingBottom: 60 }}>
          = 1 jemputan
        </div>
      </div>
      {/* result */}
      <div style={{ position: "absolute", top: 1255, width: "100%", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            background: GREEN,
            borderRadius: 36,
            padding: "22px 54px 10px",
            transform: `scale(${peq}) rotate(${(1 - peq) * 5}deg)`,
            boxShadow: "0 18px 36px rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "baseline",
            gap: 20,
          }}
        >
          <span style={txt(120, YEL)}>
            = <Counter from={500} to={1500} at={C.eq1500} />
          </span>
          <span style={txt(54, "white", 700)}>orang</span>
        </div>
      </div>
    </Panel>
  );
};
const FamilyMember: React.FC<{ at: number; label: string; color: string; kid?: boolean }> = ({ at, label, color, kid }) => {
  const { t } = useT();
  const p = usePop(at, 8, 230);
  const hop = Math.abs(Math.sin((t - at) * 5)) * 10 * Math.exp(-(t - at) * 1.5) * (t > at ? 1 : 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${-hop}px) scale(${p})`, transformOrigin: "bottom center" }}>
      <Person s={150} color={color} kid={kid} />
      <div style={{ ...txt(38, INK, 700), marginTop: 6 }}>{label}</div>
    </div>
  );
};

// ---------------- Langkah 3: crowd grid, 20% drop, 1,200 stamp ----------------
const COLS = 10;
const ROWS = 7;
const N = COLS * ROWS; // 70 icons; 14 = 20%
// deterministic 20% of icons (every 5th, shifted per row so they look scattered)
const DROP = Array.from({ length: N }, (_, i) => i).filter((i) => (i + 2 * Math.floor(i / COLS)) % 5 === 2);
const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const dt = t - at;
  if (dt < 0 || dt > 2.2) return null;
  const cols = [YEL, RED, TEAL, GREEN2, "#ffffff", "#f4a261"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const a = (i / 46) * Math.PI * 2 + (i % 3) * 0.3;
        const v = 900 + (i % 7) * 140;
        const x = 540 + Math.cos(a) * v * dt;
        const y = 1060 + Math.sin(a) * v * dt + 1400 * dt * dt;
        const r = dt * (300 + i * 20);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 18 + (i % 3) * 6,
              height: 10 + (i % 2) * 8,
              background: cols[i % cols.length],
              borderRadius: i % 4 === 0 ? 20 : 3,
              transform: `rotate(${r}deg)`,
              opacity: 1 - Math.max(0, dt - 1.6) / 0.6,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
const Langkah3: React.FC = () => {
  const { t } = useT();
  const from = C.p3In;
  const tag = usePop(C.takDatang + 0.25, 10);
  const eq = usePop(C.tolak, 11);
  const stamp = usePop(C.eq1200, 9, 160);
  return (
    <Panel from={from} to={C.p3Out} focus={{ s: 2.0, x: 0.46, y: 0.35 }} step={3} title="Tolak 20%">
      <div style={{ position: "absolute", top: 560, left: 70, ...txt(50, INK, 700), opacity: ramp(t, from + 0.3, from + 0.7) }}>
        Jemputan: <span style={{ color: GREEN2 }}>1,500</span>
      </div>
      {/* grid */}
      <div style={{ position: "absolute", top: 640, left: 75, width: 930, display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, rowGap: 6 }}>
        {Array.from({ length: N }).map((_, i) => {
          const appear = ramp(t, from + 0.3 + i * 0.008, from + 0.6 + i * 0.008);
          const di = DROP.indexOf(i);
          const dropAt = C.takDatang + Math.max(0, di) * 0.035;
          const d = di >= 0 ? ramp(t, dropAt, dropAt + 0.5, Easing.in(Easing.quad)) : 0;
          const grey = di >= 0 ? ramp(t, dropAt - 0.15, dropAt) : 0;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "center",
                transform: `translateY(${d * 260}px) rotate(${d * (i % 2 ? 40 : -40)}deg) scale(${appear})`,
                opacity: 1 - d * 0.85,
              }}
            >
              <Person s={70} color={grey > 0.5 ? "#a8b0aa" : i % 3 === 0 ? TEAL : GREEN2} kid={i % 5 === 4} />
            </div>
          );
        })}
      </div>
      {/* 20% tag */}
      <div style={{ position: "absolute", top: 548, right: 60, transform: `scale(${tag}) rotate(4deg)` }}>
        <Pill bg={RED} color="white" size={46}>
          20% tak datang
        </Pill>
      </div>
      {/* equation + stamp */}
      <div style={{ position: "absolute", top: 1300, width: "100%", display: "flex", justifyContent: "center" }}>
        {t < C.eq1200 ? (
          <div style={{ transform: `scale(${eq})`, ...txt(96, INK), background: "white", borderRadius: 30, padding: "18px 40px 6px", boxShadow: "0 14px 30px rgba(0,0,0,0.2)" }}>
            1,500 <span style={{ color: RED }}>− 20%</span>
          </div>
        ) : (
          <div
            style={{
              transform: `scale(${2.2 - 1.2 * stamp}) rotate(${-6 + (1 - stamp) * -10}deg)`,
              opacity: Math.min(1, stamp * 2),
              background: YEL,
              border: `10px solid ${GREEN}`,
              borderRadius: 34,
              padding: "16px 46px 2px",
              boxShadow: "0 22px 44px rgba(0,0,0,0.35)",
              ...txt(150, GREEN),
            }}
          >
            1,200 <span style={{ fontSize: 80 }}>PAX</span>
          </div>
        )}
      </div>
      <Confetti at={C.eq1200} />
    </Panel>
  );
};

// ======================================================================
// NIAT (34 – 38.5)
// ======================================================================
const Niat: React.FC = () => {
  const { t } = useT();
  const p = usePop(C.niat, 12);
  const p2 = usePop(C.cukup - 0.2, 9);
  const warm = ramp(t, SEG_C.niat, SEG_C.niat + 0.6) * (1 - ramp(t, SEG_C.promo - 0.3, SEG_C.promo));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,190,90,0.22), rgba(255,140,60,0.08))", opacity: warm }} />
      <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ transform: `scale(${p}) rotate(-2deg)` }}>
          <Pill bg="white" color={GREEN} size={62}>
            Niat baik
          </Pill>
        </div>
        <div style={{ transform: `scale(${p2}) rotate(2deg)` }}>
          <Pill bg={GREEN} color={YEL} size={72}>
            InsyaAllah cukup ✓
          </Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================================================================
// PROMO (38.5 – 44.67)
// ======================================================================
const Promo: React.FC = () => {
  const { t } = useT();
  const p = usePop(C.promo, 8, 200);
  const pc = usePop(C.pairs - 0.15, 11);
  const rot = (t - C.promo) * 25;
  const wob = Math.sin(t * 6) * 2;
  return (
    <AbsoluteFill>
      {/* sunburst */}
      <div style={{ position: "absolute", left: 540 - 520, top: 330 - 520, width: 1040, height: 1040, opacity: 0.45 * p, transform: `rotate(${rot}deg) scale(${p})` }}>
        <svg viewBox="-100 -100 200 200" width="1040" height="1040">
          {Array.from({ length: 16 }).map((_, i) => (
            <path key={i} d="M0 0 L-9 -100 L9 -100 Z" fill={YEL} transform={`rotate(${i * 22.5})`} />
          ))}
        </svg>
      </div>
      <div style={{ position: "absolute", top: 240, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${p}) rotate(${-4 + wob}deg)` }}>
        <div style={{ ...txt(150, YEL), background: RED, borderRadius: 30, padding: "20px 50px 0", border: "8px solid white", boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }}>PROMOSI!</div>
      </div>
      {/* 10 pairs card */}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 90,
          width: 900,
          background: "rgba(255,255,255,0.96)",
          borderRadius: 34,
          padding: "26px 30px 20px",
          boxShadow: "0 18px 36px rgba(0,0,0,0.3)",
          transform: `translateY(${(1 - pc) * 120}px) scale(${0.7 + 0.3 * pc})`,
          opacity: Math.min(1, pc * 2),
        }}
      >
        <div style={{ ...txt(64, GREEN), textAlign: "center" }}>
          HANYA <span style={{ color: RED }}>10</span> PASANGAN
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", justifyItems: "center", marginTop: 10 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <RingPop key={i} at={C.pairs + i * 0.07} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const RingPop: React.FC<{ at: number }> = ({ at }) => {
  const p = usePop(at, 8, 260);
  return (
    <div style={{ transform: `scale(${p}) rotate(${(1 - p) * 90}deg)` }}>
      <div style={{ background: GREEN, borderRadius: 100, padding: 8 }}>
        <Ring s={110} />
      </div>
    </div>
  );
};

// ======================================================================
// WHATSAPP + hearts (44.67 – 50.27)
// ======================================================================
const WhatsApp: React.FC = () => {
  const { t } = useT();
  const p = usePop(C.whatsapp, 9);
  const press = interpolate(t, [C.tap - 0.05, C.tap, C.tap + 0.15], [1, 0.9, 1], clamp);
  const ringT = ((t - C.whatsapp) % 1.1) / 1.1;
  const hand = ramp(t, C.tap - 0.5, C.tap - 0.05);
  const handOut = ramp(t, C.tap + 0.5, C.tap + 0.8);
  return (
    <div style={{ position: "absolute", top: 260, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", transform: `scale(${p * press})` }}>
        <div
          style={{
            position: "absolute",
            inset: -10,
            borderRadius: 80,
            border: `8px solid ${WA}`,
            transform: `scale(${1 + ringT * 0.35})`,
            opacity: (1 - ringT) * 0.8,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 20, background: WA, borderRadius: 80, padding: "22px 46px 16px 26px", boxShadow: "0 18px 36px rgba(0,0,0,0.35)" }}>
          <div style={{ width: 92, height: 92, borderRadius: 92, background: "white", display: "grid", placeItems: "center" }}>
            <svg width="58" height="58" viewBox="0 0 24 24">
              <path d="M12 3C7 3 3 6.6 3 11c0 2.2 1 4.2 2.7 5.6L5 21l4.3-2.2c.9.2 1.8.3 2.7.3 5 0 9-3.6 9-8.1S17 3 12 3z" fill={WA} />
              <path d="M9 8.5c.3-.5.6-.5.9-.5h.6c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.6c0 .3 0 .6-.5.9-.5.3-1.4.5-2.6 0-1.9-.8-3.6-2.5-4.4-4.4-.5-1.2-.3-2.1 0-2.6z" fill="white" />
            </svg>
          </div>
          <div style={txt(72, "white")}>WhatsApp Kak Sam</div>
        </div>
        {/* tapping hand */}
        <div style={{ position: "absolute", right: 30, bottom: -150, transform: `translate(${(1 - hand) * 200}px, ${(1 - hand) * 200}px)`, opacity: hand * (1 - handOut), fontSize: 140 }}>
          <svg width="130" height="150" viewBox="0 0 64 74">
            <path
              d="M24 6c0-3 2-5 5-5s5 2 5 5v22l3-1c3-1 6 0 7 3l1 2 3-1c3-1 6 1 6 4v2c3-1 6 1 6 4v14c0 10-7 18-17 18h-6c-6 0-11-3-14-8L8 50c-2-3-1-6 2-8 2-1 5-1 7 1l7 7V6z"
              fill="white"
              stroke={INK}
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
const Hearts: React.FC = () => {
  const { t } = useT();
  const dt = t - C.hearts;
  if (dt < 0) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: 14 }).map((_, i) => {
        const st = i * 0.09;
        const k = dt - st;
        if (k < 0 || k > 1.6) return null;
        const x = 540 + Math.sin(i * 2.1) * 260 + Math.sin(k * 4 + i) * 30;
        const y = 1100 - k * 620;
        const s = 50 + (i % 4) * 18;
        return (
          <div key={i} style={{ position: "absolute", left: x - s / 2, top: y, opacity: Math.min(1, k * 4) * (1 - Math.max(0, k - 1.1) / 0.5), transform: `scale(${Math.min(1, k * 5)}) rotate(${Math.sin(i) * 20}deg)` }}>
            <Heart s={s} color={i % 3 === 0 ? "#ff4d6d" : i % 3 === 1 ? "#ff8fab" : YEL} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ======================================================================
// KOMEN UI (50.27 – 53.87)
// ======================================================================
const Komen: React.FC = () => {
  const { t } = useT();
  const p = usePop(C.komenUi, 12);
  const typed = "PART 2!!";
  const n = Math.max(0, Math.min(typed.length, Math.floor((t - C.typing) / 0.07)));
  const sent = usePop(C.typing + typed.length * 0.07 + 0.1, 10);
  const caret = Math.floor(t * 3) % 2 === 0;
  const arrow = Math.sin(t * 8) * 14;
  return (
    <div style={{ position: "absolute", top: 230, left: 60, width: 960, transform: `translateY(${(1 - p) * -300}px)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ background: "white", borderRadius: 40, padding: "22px 26px", display: "flex", alignItems: "center", gap: 20, boxShadow: "0 18px 36px rgba(0,0,0,0.35)" }}>
        <div style={{ width: 84, height: 84, borderRadius: 84, background: TEAL, display: "grid", placeItems: "center" }}>
          <Person s={52} color="white" />
        </div>
        <div style={{ flex: 1, ...txt(58, n ? INK : "#9aa39d", n ? 800 : 600), paddingTop: 8 }}>
          {n ? typed.slice(0, n) : "Tulis komen..."}
          {caret && t < C.typing + 1 ? <span style={{ color: GREEN2 }}>|</span> : null}
        </div>
        <div style={{ width: 92, height: 92, borderRadius: 92, background: n === typed.length ? GREEN2 : "#cfd6d1", display: "grid", placeItems: "center", transform: `scale(${1 + 0.2 * sent * (1 - sent)})` }}>
          <svg width="46" height="46" viewBox="0 0 24 24">
            <path d="M3 11.5L21 3l-6.5 18-3-7.5L3 11.5z" fill="white" />
          </svg>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 30, transform: `translateY(${arrow}px)` }}>
        <div style={{ ...txt(64, "white"), WebkitTextStroke: "10px " + INK, paintOrder: "stroke fill" }}>Komen kat bawah ⬇</div>
      </div>
    </div>
  );
};

// ======================================================================
// BLOOPER + end card (53.87 – end)
// ======================================================================
const Blooper: React.FC = () => {
  const { t, f } = useT();
  const p = usePop(C.blooper, 8, 220);
  const ha = usePop(C.lupa, 7, 240);
  const rec = f % 30 < 18;
  const hahas = [
    { x: 30, y: 820, r: -12, d: 0 },
    { x: 720, y: 780, r: 10, d: 0.12 },
    { x: 50, y: 1080, r: 6, d: 0.24 },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(0,0,0,0.65)" }} />
      <div style={{ position: "absolute", top: 120, right: 70, display: "flex", alignItems: "center", gap: 12, ...txt(48, "white") }}>
        <div style={{ width: 30, height: 30, borderRadius: 30, background: RED, opacity: rec ? 1 : 0.2 }} />
        REC
      </div>
      <div style={{ position: "absolute", top: 210, left: 60, transform: `scale(${p}) rotate(-7deg)` }}>
        <Pill bg={YEL} size={96}>
          BLOOPER 😂
        </Pill>
      </div>
      {hahas.map((h, i) => {
        const k = popLike(t, C.lupa + h.d);
        return (
          <div key={i} style={{ position: "absolute", left: h.x, top: h.y, transform: `scale(${k}) rotate(${h.r}deg)`, ...txt(110, YEL), WebkitTextStroke: "12px " + INK, paintOrder: "stroke fill", opacity: ha > 0 ? 1 : 0 }}>
            HAHA
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
// non-hook spring helper for use inside loops
const popLike = (t: number, at: number) => {
  if (t < at) return 0;
  const k = t - at;
  return 1 + Math.exp(-k * 7) * Math.sin(k * 22) * 0.35 - Math.exp(-k * 18) * 1;
};

const EndCard: React.FC = () => {
  const { t } = useT();
  const p = ramp(t, C.endIn, C.endIn + 0.5);
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        bottom: 260,
        transform: `translateY(${(1 - p) * 500}px)`,
        background: GREEN,
        borderRadius: 40,
        padding: "28px 34px",
        display: "flex",
        alignItems: "center",
        gap: 28,
        border: `6px solid ${YEL}`,
        boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
      }}
    >
      <div style={{ width: 170, height: 170, borderRadius: 30, background: "white", display: "grid", placeItems: "center", overflow: "hidden" }}>
        <Img src={staticFile("hira-logo.png")} style={{ width: 150, height: 150, objectFit: "contain" }} />
      </div>
      <div>
        <div style={txt(62, "white")}>Kak Sam · Katering Anda</div>
        <div style={{ ...txt(44, YEL, 700), marginTop: 8 }}>Follow untuk PART 2 →</div>
      </div>
    </div>
  );
};

// ======================================================================
export const TipsKateringC: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Footage />
      <Shade />
      <Window from={0} to={SEG_C.jawab}>
        <Hook />
      </Window>
      <Window from={SEG_C.jawab} to={C.p1In}>
        <Teaser />
        <LowerThird />
      </Window>
      <Window from={C.p1In} to={C.p1Out}>
        <Langkah1 />
      </Window>
      <Window from={C.p2In} to={C.p2Out}>
        <Langkah2 />
      </Window>
      <Window from={C.p3In} to={C.p3Out}>
        <Langkah3 />
      </Window>
      <Window from={C.p1In} to={C.p3Out}>
        <Steps />
      </Window>
      <Window from={SEG_C.niat} to={SEG_C.promo}>
        <Niat />
      </Window>
      <Window from={SEG_C.promo} to={SEG_C.jalan}>
        <Promo />
      </Window>
      <Window from={SEG_C.jalan} to={SEG_C.komen}>
        <WhatsApp />
        <Hearts />
      </Window>
      <Window from={SEG_C.komen} to={SEG_C.blooper}>
        <Komen />
      </Window>
      <Window from={SEG_C.blooper} to={99}>
        <Blooper />
        <EndCard />
      </Window>
      <Captions />
      <Flash at={SEG_C.jawab} />
      <Flash at={SEG_C.promo} d={0.18} />
      <Flash at={SEG_C.blooper} d={0.18} />
    </AbsoluteFill>
  );
};
