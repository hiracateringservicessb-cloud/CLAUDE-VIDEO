import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { continueRender, delayRender } from "remotion";
import { CFG_A, CFG_B, Cfg } from "./tipsKateringData";

const Ctx = React.createContext<Cfg>(CFG_A);
const useCfg = () => React.useContext(Ctx);

// Baloo 2 (variable, latin) shipped locally in public/fonts so renders work offline.
const fontFamily = "Baloo2Local";
if (typeof document !== "undefined") {
  const handle = delayRender("Loading Baloo 2");
  const face = new FontFace(fontFamily, `url(${staticFile("fonts/baloo2-latin.woff2")}) format("woff2")`, { weight: "400 800" });
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
}

const YEL = "#ffd21f";
const GREEN = "#0f4a2a";
const INK = "#13261a";

// ---------- helpers ----------
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: f / fps, f, fps };
};

// 0→1 pop-in spring starting at time `at` (seconds)
const usePop = (at: number, damping = 11) => {
  const { f, fps } = useT();
  return spring({ frame: f - Math.round(at * fps), fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

// fade out over `d` seconds ending at `end`
const fadeOut = (t: number, end: number, d = 0.25) =>
  interpolate(t, [end - d, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Window: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  if (t < from || t >= to) return null;
  return <>{children}</>;
};

// render "*word*" as highlighted spans
const rich = (s: string) =>
  s.split(/(\*[^*]+\*)/g).map((p, i) =>
    p.startsWith("*") ? (
      <span key={i} style={{ color: YEL }}>
        {p.slice(1, -1)}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );

// ---------- captions ----------
const Captions: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t, fps, f } = useT();
  const cap = CAPTIONS.find(([s, e]) => t >= s && t < e);
  if (!cap) return null;
  const [s] = cap;
  const p = spring({ frame: f - Math.round(s * fps), fps, config: { damping: 14, stiffness: 260, mass: 0.5 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 74,
          lineHeight: 1.08,
          color: "white",
          textAlign: "center",
          maxWidth: 940,
          padding: "0 30px",
          transform: `scale(${0.86 + 0.14 * p})`,
          opacity: Math.min(1, p * 1.6),
          WebkitTextStroke: "11px rgba(0,0,0,0.92)",
          paintOrder: "stroke fill",
          textShadow: "0 6px 18px rgba(0,0,0,0.45)",
        }}
      >
        {rich(cap[2])}
      </div>
    </AbsoluteFill>
  );
};

// ---------- reusable blocks ----------
const Pill: React.FC<{ bg?: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  bg = YEL,
  color = INK,
  size = 60,
  children,
  style,
}) => (
  <div
    style={{
      fontFamily,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.05,
      background: bg,
      color,
      padding: `${size * 0.22}px ${size * 0.42}px`,
      borderRadius: size * 0.28,
      boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- scenes ----------
const Hook: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const p = usePop(0.05, 9);
  const shake = Math.sin(t * 38) * 4 * Math.max(0, 1 - t * 1.5);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1000, opacity: fadeOut(t, T.hookEnd, 0.15) }}>
      <div style={{ transform: `scale(${p}) rotate(${-3 + shake * 0.4}deg)`, textAlign: "center" }}>
        <Pill size={78} style={{ background: "#e8322b", color: "white" }}>
          MAKANAN TAK CUKUP
        </Pill>
        <Pill size={64} style={{ marginTop: 14, display: "inline-block" }}>
          MASA KENDURI?
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

const LowerThird: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const p = usePop(CUE.name, 14);
  const out = fadeOut(t, T.lowerEnd, 0.35);
  return (
    <AbsoluteFill style={{ top: 1060, left: 70, opacity: out }}>
      <div style={{ transform: `translateX(${(1 - p) * -700}px)` }}>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 92, color: "white", lineHeight: 1, WebkitTextStroke: "8px rgba(0,0,0,.85)", paintOrder: "stroke fill" }}>
          Kak Sam
        </div>
        <Pill size={46} bg={GREEN} color={YEL} style={{ display: "inline-block", marginTop: 10 }}>
          Katering Anda
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

const TitleCard: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const p1 = usePop(CUE.title1, 10);
  const p2 = usePop(CUE.title2, 12);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1010, opacity: fadeOut(t, T.titleEnd, 0.2) }}>
      <div style={{ transform: `scale(${p1}) rotate(-4deg)` }}>
        <Pill size={120} bg={GREEN} color={YEL} style={{ border: `8px solid ${YEL}` }}>
          TIPS #1
        </Pill>
      </div>
      <div style={{ transform: `scale(${p2})`, marginTop: 22 }}>
        <Pill size={62}>CARA KIRA JEMPUTAN</Pill>
      </div>
    </AbsoluteFill>
  );
};

const Checklist: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const ph = usePop(CUE.listHead, 13);
  const pops = CUE.list.map((l) => usePop(l.t, 12));
  return (
    <AbsoluteFill style={{ top: 860, left: 56, opacity: fadeOut(t, T.step1End, 0.25) }}>
      <div style={{ transform: `translateX(${(1 - ph) * -600}px)` }}>
        <Pill size={44} bg={GREEN} color={YEL} style={{ display: "inline-block" }}>
          LANGKAH 1 · Senaraikan
        </Pill>
      </div>
      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        {CUE.list.map((l, i) => (
          <div
            key={l.label}
            style={{
              transform: `translateX(${(1 - pops[i]) * -500}px)`,
              opacity: Math.min(1, pops[i] * 2),
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontFamily,
              fontWeight: 800,
              fontSize: 52,
              color: INK,
              background: "rgba(255,255,255,0.94)",
              borderRadius: 18,
              padding: "6px 26px 6px 12px",
              width: "fit-content",
              boxShadow: "0 10px 26px rgba(0,0,0,.25)",
            }}
          >
            <span style={{ background: GREEN, color: YEL, width: 54, height: 54, borderRadius: 27, display: "grid", placeItems: "center", fontSize: 38 }}>✓</span>
            {l.label}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Equation strip at the top of the frame (above her head in the wide DJI shots).
const Equation: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const step3 = t >= T.step3Start;
  const label = step3 ? "LANGKAH 3 · Tolak yang tak hadir" : "LANGKAH 2 · Darab 3";
  const pLabel = usePop(step3 ? T.step3Start : T.step2Start, 14);
  const a = usePop(CUE.n500, 10);
  const b = usePop(CUE.x3, 10);
  const c = usePop(CUE.eq1500, 16);
  const d = usePop(CUE.minus20, 10);
  const e = usePop(CUE.eq1200, 12);
  const glow = step3 && t >= CUE.eq1200 ? 0.5 + 0.5 * Math.sin((t - CUE.eq1200) * 9) : 0;
  const box: React.CSSProperties = { fontFamily, fontWeight: 800, color: INK, lineHeight: 1 };
  const out = fadeOut(t, T.step3End, 0.25);
  return (
    <AbsoluteFill style={{ top: 200, alignItems: "center", opacity: out }}>
      <div
        style={{
          background: "rgba(255,255,255,0.95)",
          borderRadius: 34,
          padding: "18px 34px 22px",
          minWidth: 820,
          textAlign: "center",
          boxShadow: "0 18px 40px rgba(0,0,0,.3)",
          transform: `scale(${0.9 + 0.1 * pLabel})`,
        }}
      >
        <div style={{ ...box, fontSize: 40, color: GREEN, marginBottom: 10 }}>{label}</div>
        {!step3 ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 22 }}>
            <span style={{ ...box, fontSize: 96, transform: `scale(${a})`, display: "inline-block" }}>500</span>
            <span style={{ ...box, fontSize: 84, color: "#0f7a3c", transform: `scale(${b})`, display: "inline-block" }}>× 3</span>
            <span style={{ ...box, fontSize: 96, background: YEL, borderRadius: 18, padding: "0 16px", transform: `scale(${c})`, transformOrigin: "left center", display: "inline-block" }}>
              = 1,500
            </span>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 20 }}>
            <span style={{ ...box, fontSize: 92 }}>1,500</span>
            <span style={{ ...box, fontSize: 84, color: "#e8322b", transform: `scale(${d})`, display: "inline-block" }}>− 20%</span>
            <span
              style={{
                ...box,
                fontSize: 100,
                background: YEL,
                borderRadius: 18,
                padding: "0 16px",
                transform: `scale(${e * (1 + glow * 0.03)})`,
                transformOrigin: "left center",
                display: "inline-block",
                boxShadow: `0 0 ${30 * glow}px ${YEL}`,
              }}
            >
              = 1,200
            </span>
          </div>
        )}
        <div style={{ ...box, fontSize: 34, color: "#4c5f52", marginTop: 12, fontWeight: 700 }}>
          {!step3
            ? t >= CUE.x3
              ? "purata 3 orang setiap jemputan"
              : "senarai jemputan"
            : t >= CUE.eq1200
              ? "PAX untuk ditempah · cara Kak Sam"
              : t >= CUE.notAllFrom
                ? "tak semua jemputan dapat datang"
                : "kalau semua datang"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Advice: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const p = usePop(CUE.estimate, 12);
  const p2 = usePop(CUE.cukup, 10);
  return (
    <>
      <Window from={CUE.estimate} to={CUE.estimateEnd}>
        <AbsoluteFill style={{ top: 230, alignItems: "center", opacity: fadeOut(t, CUE.estimateEnd, 0.3) }}>
          <div style={{ transform: `scale(${p})` }}>
            <Pill size={54} bg={GREEN} color="white">
              Ini <span style={{ color: YEL }}>anggaran</span>, bukan angka tepat
            </Pill>
          </div>
        </AbsoluteFill>
      </Window>
      <Window from={CUE.cukup} to={T.adviceEnd}>
        <AbsoluteFill style={{ top: 230, alignItems: "center" }}>
          <div style={{ transform: `scale(${p2})` }}>
            <Pill size={64}>InsyaAllah cukup</Pill>
          </div>
        </AbsoluteFill>
      </Window>
    </>
  );
};

const Promo: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const p1 = usePop(CUE.promo, 9);
  const p2 = usePop(CUE.pairs, 9);
  const p3 = usePop(CUE.whatsapp, 10);
  const wob = Math.sin(t * 6) * 2;
  return (
    <AbsoluteFill style={{ top: 190, alignItems: "center", opacity: fadeOut(t, T.promoEnd, 0.2) }}>
      {t >= CUE.promo && (
        <div style={{ transform: `scale(${p1}) rotate(${-5 + wob * 0.5}deg)` }}>
          <Pill size={96} bg="#e8322b" color="white" style={{ border: "7px solid white" }}>
            PROMOSI!
          </Pill>
        </div>
      )}
      {t >= CUE.pairs && (
        <div style={{ transform: `scale(${p2})`, marginTop: 20 }}>
          <Pill size={60}>
            10 PASANGAN <span style={{ fontWeight: 700 }}>sahaja</span>
          </Pill>
        </div>
      )}
      {t >= CUE.whatsapp && (
        <div style={{ transform: `scale(${p3})`, marginTop: 20 }}>
          <Pill size={56} bg="#25d366" color="white">
            WhatsApp Kak Sam
          </Pill>
        </div>
      )}
    </AbsoluteFill>
  );
};

const CommentCta: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const { t } = useT();
  const p = usePop(CUE.comment, 9);
  const p0 = usePop(CUE.nakTips, 14);
  const bob = Math.sin((t - CUE.comment) * 7) * 10;
  return (
    <AbsoluteFill style={{ top: 220, alignItems: "center" }}>
      {t >= CUE.nakTips && (
        <div style={{ transform: `scale(${p0})` }}>
          <Pill size={52} bg={GREEN} color="white">
            Nak tips lagi?
          </Pill>
        </div>
      )}
      {t >= CUE.comment && (
        <div style={{ transform: `scale(${p}) translateY(${bob}px)`, marginTop: 22, position: "relative" }}>
          <Pill size={84}>Komen "PART 2"</Pill>
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: -36,
              marginLeft: -26,
              width: 0,
              height: 0,
              borderLeft: "26px solid transparent",
              borderRight: "26px solid transparent",
              borderTop: `40px solid ${YEL}`,
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const { CAPTIONS, CUE, T } = useCfg();
  const p = usePop(T.logoStart + 0.5, 13);
  return (
    <AbsoluteFill style={{ top: 1330, alignItems: "center" }}>
      <div style={{ transform: `translateY(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 1.5), textAlign: "center" }}>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 64, color: "white", lineHeight: 1.1 }}>Tempah sekarang</div>
        <Pill size={56} bg="#25d366" color="white" style={{ display: "inline-block", marginTop: 16 }}>
          WhatsApp Kak Sam
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// short white flash at the location change into the promo
const Flash: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const o = interpolate(t, [at - 0.04, at, at + 0.2], [0, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  return o > 0 ? <AbsoluteFill style={{ background: "white", opacity: o }} /> : null;
};

const Body: React.FC = () => {
  const { CUE, T, video } = useCfg();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <OffthreadVideo src={staticFile(video)} />
      <Window from={0} to={T.hookEnd}>
        <Hook />
      </Window>
      <Window from={CUE.name} to={T.lowerEnd}>
        <LowerThird />
      </Window>
      <Window from={T.titleStart} to={T.titleEnd}>
        <TitleCard />
      </Window>
      <Window from={CUE.listHead} to={T.step1End}>
        <Checklist />
      </Window>
      <Window from={T.step2Start} to={T.step3End}>
        <Equation />
      </Window>
      <Window from={T.adviceStart} to={T.adviceEnd}>
        <Advice />
      </Window>
      <Window from={CUE.promo} to={T.promoEnd}>
        <Promo />
      </Window>
      <Window from={T.ctaStart} to={T.logoStart}>
        <CommentCta />
      </Window>
      <Window from={T.logoStart} to={999}>
        <EndCard />
      </Window>
      <Captions />
      <Flash at={T.promoStart} />
      <Flash at={T.logoStart} />
    </AbsoluteFill>
  );
};

export const TipsKatering: React.FC = () => (
  <Ctx.Provider value={CFG_A}>
    <Body />
  </Ctx.Provider>
);

export const TipsKateringB: React.FC = () => (
  <Ctx.Provider value={CFG_B}>
    <Body />
  </Ctx.Provider>
);
