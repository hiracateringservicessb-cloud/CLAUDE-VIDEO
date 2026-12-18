// Tips Katering #1 — Versi E: whiteboard explainer (hand + marker) with Kak Sam's
// own voice and real footage pinned to the board as photos.
// Timeline data: src/tipsKateringEData.json (storyboard-tips-katering/build/genE.py).
// Footage: public/tips/baseE.mp4 (4:5, cutE.py). Voice, music and SFX are mixed
// afterwards (mixE.py), so this composition is silent.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import DATA from "./tipsKateringEData.json";

export const TOTAL_E: number = DATA.total;

type El = {
  k: string;
  sc: number;
  t0: number;
  t1?: number;
  until?: number | null;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  s?: string;
  size?: number;
  color?: string;
  font?: string;
  align?: string;
  rot?: number;
  maxw?: number;
  d?: string;
  head?: string;
  cap?: string;
};
const ELS = DATA.els as El[];
const SCENES = DATA.scenes as [number, number][];

const BRUSH = "CaveatBrushLocal";
const KALAM = "KalamLocal";
const FAM: Record<string, string> = { brush: BRUSH, kalam: KALAM };
const W = 1080;
const H = 1920;
const TR = 0.36; // board slide transition length
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eio = Easing.inOut(Easing.cubic);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);

// ---------- measuring helpers (browser only) ----------
let ctx: CanvasRenderingContext2D | null = null;
const textW = (font: string, size: number, s: string) => {
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  ctx!.font = `${size}px ${font}`;
  return ctx!.measureText(s).width;
};
const NS = "http://www.w3.org/2000/svg";
const pathCache = new Map<string, { el: SVGPathElement; len: number }>();
const getPath = (d: string) => {
  let p = pathCache.get(d);
  if (!p) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
    const el = document.createElementNS(NS, "path");
    el.setAttribute("d", d);
    svg.appendChild(el);
    document.body.appendChild(svg);
    p = { el, len: el.getTotalLength() };
    pathCache.set(d, p);
  }
  return p;
};

// text layout: resolved size, left x, width
const layout = (e: El) => {
  const fam = FAM[e.font ?? "brush"];
  let size = e.size!;
  let w = textW(fam, size, e.s!);
  if (e.maxw && w > e.maxw) {
    size = (size * e.maxw) / w;
    w = e.maxw;
  }
  const left = e.align === "left" ? e.x! : e.x! - w / 2;
  return { fam, size, w, left };
};

const rotPt = (x: number, y: number, cx: number, cy: number, deg: number) => {
  if (!deg) return { x, y };
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) };
};

// pen progress (slight ease so strokes start/finish naturally)
const prog = (t: number, e: El) =>
  interpolate(t, [e.t0, e.t1!], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.7, 0.95) });

// point of the marker tip for a pen element at progress p (board coordinates)
const penPoint = (e: El, p: number) => {
  if (e.k === "path") {
    const { el, len } = getPath(e.d!);
    const pt = el.getPointAtLength(len * p);
    return { x: pt.x, y: pt.y };
  }
  const L = layout(e);
  const x = L.left + L.w * p;
  const y = e.y! - L.size * 0.32 + Math.sin(p * L.w * 0.09) * L.size * 0.13;
  return rotPt(x, y, e.x!, e.y!, e.rot ?? 0);
};

// board transform for scene `sc` at time t: horizontal slide + slow push-in + punch-in zooms
const ZOOMS = (DATA as unknown as { zooms?: number[][] }).zooms ?? [];
const zoomAt = (t: number) => {
  for (const [a, b, cx, cy, k] of ZOOMS) {
    if (t >= a - 0.01 && t <= b + 0.5) {
      const zin = interpolate(t, [a, a + 0.55], [0, 1], { ...clamp, easing: eio });
      const zout = interpolate(t, [b, b + 0.45], [1, 0], { ...clamp, easing: eio });
      return { z: 1 + (k - 1) * Math.min(zin, zout), cx, cy };
    }
  }
  return { z: 1, cx: W / 2, cy: H / 2 };
};
const board = (sc: number, t: number) => {
  const [s, e] = SCENES[sc];
  let dx = 0;
  if (sc > 0) dx = interpolate(t, [s - TR / 2, s + TR / 2], [W, 0], { ...clamp, easing: eio });
  if (sc < SCENES.length - 1) dx += interpolate(t, [e - TR / 2, e + TR / 2], [0, -W], { ...clamp, easing: eio });
  const k = interpolate(t, [s, e], [1, 1.03], clamp);
  const { z, cx, cy } = zoomAt(t);
  const sc_ = z * k;
  const tx = (z * W * (1 - k)) / 2 + cx * (1 - z) + dx;
  const ty = (z * H * (1 - k)) / 2 + cy * (1 - z);
  return { s: sc_, tx, ty };
};
const visibleScene = (sc: number, t: number) => {
  const [s, e] = SCENES[sc];
  return t >= (sc > 0 ? s - TR / 2 : -1) && t <= (sc < SCENES.length - 1 ? e + TR / 2 : 1e9);
};
const toScreen = (sc: number, t: number, p: { x: number; y: number }) => {
  const b = board(sc, t);
  return { x: b.s * p.x + b.tx, y: b.s * p.y + b.ty };
};
const fadeUntil = (e: El, t: number) =>
  e.until ? interpolate(t, [e.until - 0.22, e.until], [1, 0], clamp) : 1;

// ---------- elements ----------
const PenText: React.FC<{ e: El; t: number; i: number }> = ({ e, t, i }) => {
  const p = prog(t, e);
  if (p <= 0) return null;
  const L = layout(e);
  const id = `clipT${i}`;
  // emphasis: once written, the word bounces in place (scale about its own centre, stays inside the frame)
  let k = 1;
  if ((e as unknown as { pop?: number }).pop && t > e.t1!) {
    const u = t - e.t1!;
    k = 1 + 0.1 * Math.sin(Math.min(u / 0.42, 1) * Math.PI) * Math.exp(-u * 1.5);
  }
  const cx = L.left + L.w / 2, cy = e.y! - L.size * 0.32;
  const tr = [e.rot ? `rotate(${e.rot} ${e.x} ${e.y})` : "", k !== 1 ? `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})` : ""].join(" ").trim();
  return (
    <g opacity={fadeUntil(e, t)} transform={tr || undefined}>
      <clipPath id={id}>
        <rect x={L.left - 12} y={e.y! - L.size * 1.25} width={(L.w + 24) * p} height={L.size * 1.75} />
      </clipPath>
      <text
        x={L.left}
        y={e.y}
        fontFamily={L.fam}
        fontSize={L.size}
        fill={e.color}
        clipPath={`url(#${id})`}
        style={{ fontKerning: "normal" }}
      >
        {e.s}
      </text>
    </g>
  );
};

const PenPath: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  const p = prog(t, e);
  if (p <= 0) return null;
  return (
    <path
      d={e.d}
      pathLength={1}
      fill="none"
      stroke={e.color}
      strokeWidth={e.w as unknown as number}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      opacity={fadeUntil(e, t)}
    />
  );
};

const popIn = (t: number, t0: number) =>
  t0 <= 0.001 ? 1 : interpolate(t, [t0, t0 + 0.32], [0, 1], { ...clamp, easing: pop });

const Photo: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  if (t < e.t0) return null;
  const a = popIn(t, e.t0);
  const sc = interpolate(a, [0, 1], [1.18, 1]);
  const o = interpolate(t, [e.t0, e.t0 + 0.08], [e.t0 <= 0.001 ? 1 : 0, 1], clamp) * fadeUntil(e, t);
  const pad = 16;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x! - pad,
        top: e.y! - pad,
        width: e.w! + pad * 2,
        height: e.h! + pad * 2 + 22,
        background: "#ffffff",
        borderRadius: 6,
        boxShadow: "0 22px 46px rgba(0,0,0,0.22), 0 4px 10px rgba(0,0,0,0.10)",
        transform: `rotate(${(e.rot ?? 0) * (2 - a)}deg) scale(${sc})`,
        opacity: o,
      }}
    >
      <div style={{ position: "absolute", left: pad, top: pad, width: e.w, height: e.h, overflow: "hidden", borderRadius: 3 }}>
        <OffthreadVideo
          src={staticFile("tips/baseE.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      {/* tape */}
      {[-1, 1].map((s) => (
        <div
          key={s}
          style={{
            position: "absolute",
            top: -20,
            left: s < 0 ? 28 : undefined,
            right: s > 0 ? 28 : undefined,
            width: 150,
            height: 46,
            background: "rgba(246, 236, 200, 0.78)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
            transform: `rotate(${s * 9}deg)`,
          }}
        />
      ))}
    </div>
  );
};

const Note: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  if (t < e.t0) return null;
  const a = popIn(t, e.t0);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        height: e.h,
        background: "linear-gradient(160deg, #fff27a 0%, #ffe04a 70%, #f8d43c 100%)",
        boxShadow: "0 16px 30px rgba(0,0,0,0.16)",
        transform: `rotate(${e.rot}deg) scale(${interpolate(a, [0, 1], [0.6, 1])})`,
        opacity: Math.min(1, a * 3) * fadeUntil(e, t),
      }}
    />
  );
};

// newspaper clipping (real case from the research), pen writes on top of it
const News: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  if (t < e.t0) return null;
  const a = popIn(t, e.t0);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        height: e.h,
        background: "#f6f3ea",
        boxShadow: "0 18px 36px rgba(0,0,0,0.18)",
        transform: `rotate(${e.rot}deg) scale(${interpolate(a, [0, 1], [0.7, 1])})`,
        opacity: Math.min(1, a * 3) * fadeUntil(e, t),
        clipPath: "polygon(0 2%, 4% 0, 12% 1.5%, 22% 0, 35% 1.2%, 50% 0, 63% 1.4%, 77% 0, 90% 1.2%, 100% 0, 100% 97%, 94% 100%, 80% 98.5%, 66% 100%, 50% 98.4%, 35% 100%, 20% 98.6%, 8% 100%, 0 98%)",
      }}
    >
      <div
        style={{
          margin: "34px 40px 0",
          padding: "8px 0 10px",
          borderTop: "5px solid #222",
          borderBottom: "2px solid #222",
          fontFamily: BRUSH,
          fontSize: 56,
          letterSpacing: 4,
          color: "#222",
          textAlign: "center",
        }}
      >
        {e.head}
      </div>
      {[0, 1, 2, 3].map((k) => (
        <div
          key={k}
          style={{ position: "absolute", left: 40, right: 40, top: 400 + k * 30, height: 8, borderRadius: 4, background: "rgba(0,0,0,0.09)" }}
        />
      ))}
      <div
        style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: KALAM, fontSize: 34, color: "#666" }}
      >
        {e.cap}
      </div>
    </div>
  );
};

const Highlight: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  const p = prog(t, e);
  if (p <= 0) return null;
  return (
    <rect
      x={e.x}
      y={e.y}
      width={e.w! * p}
      height={e.h}
      rx={14}
      fill={e.color}
      opacity={0.75 * fadeUntil(e, t)}
      style={{ mixBlendMode: "multiply" }}
    />
  );
};

const Pill: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  if (t < e.t0) return null;
  const a = popIn(t, e.t0);
  const pulse = 1 + 0.025 * Math.sin((t - e.t0) * 7);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        height: e.h,
        borderRadius: e.h! / 2,
        background: "linear-gradient(180deg, #2fd26a 0%, #1fae52 100%)",
        boxShadow: "0 14px 30px rgba(31,174,82,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        transform: `scale(${interpolate(a, [0, 1], [0.4, 1]) * pulse})`,
        opacity: Math.min(1, a * 3),
      }}
    >
      <svg width={70} height={70} viewBox="0 0 70 70">
        <circle cx={35} cy={35} r={28} fill="none" stroke="#fff" strokeWidth={6} />
        <path d="M12 62 L18 46" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        <path
          d="M25 24 q3 -4 6 0 l3 5 q1 3 -2 5 q3 6 9 9 q2 -3 5 -2 l5 3 q4 3 0 6 q-5 5 -12 1 q-10 -6 -15 -16 q-3 -7 1 -11z"
          fill="#fff"
        />
      </svg>
      <span style={{ fontFamily: BRUSH, fontSize: 70, color: "#fff", letterSpacing: 1 }}>{e.s}</span>
    </div>
  );
};

const Logo: React.FC<{ e: El; t: number }> = ({ e, t }) => {
  if (t < e.t0) return null;
  const a = popIn(t, e.t0);
  return (
    <Img
      src={staticFile("hira-catering-logo.png")}
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.w,
        transform: `scale(${interpolate(a, [0, 1], [0.3, 1])}) rotate(${interpolate(a, [0, 1], [-15, 0])}deg)`,
        opacity: Math.min(1, a * 3),
      }}
    />
  );
};

// ---------- hand ----------
const HAND_W = 925;
const HAND_TIP = { x: 6, y: 4 };
const HAND_K = 0.58;
const OFF = { x: 1240, y: 2350 };
const PEN = ELS.filter((e) => e.k === "text" || e.k === "path").sort((a, b) => a.t0 - b.t0);
const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => ({
  x: a.x + (b.x - a.x) * u,
  y: a.y + (b.y - a.y) * u,
});

const handPos = (t: number) => {
  const cur = PEN.filter((e) => t >= e.t0 && t <= e.t1!);
  if (cur.length) {
    const e = cur[cur.length - 1];
    return { ...toScreen(e.sc, t, penPoint(e, prog(t, e))), writing: true };
  }
  let prev: El | null = null;
  let next: El | null = null;
  for (const e of PEN) {
    if (e.t1! < t && (!prev || e.t1! > prev.t1!)) prev = e;
    if (e.t0 > t && (!next || e.t0 < next.t0)) next = e;
  }
  const pe = prev ? toScreen(prev.sc, t, penPoint(prev, 1)) : OFF;
  const ns = next ? toScreen(next.sc, t, penPoint(next, 0)) : OFF;
  if (prev && next && next.t0 - prev.t1! <= 0.7 && next.sc === prev.sc) {
    const u = eio((t - prev.t1!) / (next.t0 - prev.t1!));
    const lift = Math.sin(u * Math.PI) * 30;
    const p = lerp(pe, ns, u);
    return { x: p.x, y: p.y - lift, writing: false };
  }
  if (prev && t - prev.t1! < 0.32) return { ...lerp(pe, OFF, eio((t - prev.t1!) / 0.32)), writing: false };
  if (next && next.t0 - t < 0.32) return { ...lerp(OFF, ns, eio(1 - (next.t0 - t) / 0.32)), writing: false };
  return { ...OFF, writing: false };
};

const Hand: React.FC<{ t: number }> = ({ t }) => {
  const p = handPos(t);
  if (p.y > H + 40) return null;
  const jiggle = p.writing ? Math.sin(t * 38) * 1.5 : 0;
  return (
    <Img
      src={staticFile("tips/wb/hand.png")}
      style={{
        position: "absolute",
        left: p.x - HAND_TIP.x * HAND_K,
        top: p.y - HAND_TIP.y * HAND_K + jiggle,
        width: HAND_W * HAND_K,
        transformOrigin: `${HAND_TIP.x * HAND_K}px ${HAND_TIP.y * HAND_K}px`,
        transform: `rotate(${p.writing ? -2 + Math.sin(t * 9) * 1.2 : 0}deg)`,
        filter: "drop-shadow(-14px 18px 18px rgba(0,0,0,0.22))",
      }}
    />
  );
};

// ---------- board ----------
const Board: React.FC<{ sc: number; t: number }> = ({ sc, t }) => {
  const b = board(sc, t);
  const els = ELS.map((e, i) => ({ e, i })).filter(({ e }) => e.sc === sc && (!e.until || t < e.until));
  const svgEls = els.filter(({ e }) => ["text", "path", "hl"].includes(e.k));
  const domBelow = els.filter(({ e }) => e.k === "photo" || e.k === "note" || e.k === "news");
  const domAbove = els.filter(({ e }) => e.k === "pill" || e.k === "logo");
  return (
    <AbsoluteFill style={{ transform: `translate(${b.tx}px, ${b.ty}px) scale(${b.s})`, transformOrigin: "0 0" }}>
      {domBelow.map(({ e, i }) =>
        e.k === "photo" ? <Photo key={i} e={e} t={t} /> : e.k === "news" ? <News key={i} e={e} t={t} /> : <Note key={i} e={e} t={t} />,
      )}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {svgEls.map(({ e, i }) =>
          e.k === "text" ? (
            <PenText key={i} e={e} t={t} i={i} />
          ) : e.k === "path" ? (
            <PenPath key={i} e={e} t={t} />
          ) : (
            <Highlight key={i} e={e} t={t} />
          ),
        )}
      </svg>
      {domAbove.map(({ e, i }) => (e.k === "pill" ? <Pill key={i} e={e} t={t} /> : <Logo key={i} e={e} t={t} />))}
    </AbsoluteFill>
  );
};

export const TipsKateringE: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading whiteboard fonts (E)"));
  useEffect(() => {
    const faces = [
      new FontFace(BRUSH, `url(${staticFile("tips/wb/CaveatBrush-Regular.ttf")})`),
      new FontFace(KALAM, `url(${staticFile("tips/wb/Kalam-Bold.ttf")})`),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((fs) => fs.forEach((f) => document.fonts.add(f)))
      .finally(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#fdfdfb" }} />;
  return (
    <AbsoluteFill style={{ background: "#fdfdfb", overflow: "hidden" }}>
      {/* whiteboard paper: soft light falloff */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0) 55%, rgba(120,120,110,0.12) 100%)" }}
      />
      {SCENES.map((_, sc) => (visibleScene(sc, t) ? <Board key={sc} sc={sc} t={t} /> : null))}
      <Hand t={t} />
    </AbsoluteFill>
  );
};
