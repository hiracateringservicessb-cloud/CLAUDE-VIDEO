/**
 * Pakej Rose — Hira Catering Services Sdn Bhd. 9:16 doodle explainer, no host.
 *
 * Every frame is a pure function of time: sceneSvg(t) and captionSvg(t)
 * return SVG strings for 1080x1920. Remotion (PakejRose916) and HyperFrames
 * (hyperframes-pakej-rose/) both draw these, and the Three.js confetti
 * (shared/confetti.js) sits between the two layers.
 *
 * Look comes from analysis-speed/ANALYSIS.md: black ink on white, green and
 * red accents, letter-by-letter write-on (~1 letter/frame), green underline
 * ~6 frames, circle ~7 frames, red cross in 2 strokes of ~5 frames, line
 * "boil" every 2 frames, cards that grow from the left in ~3 frames with text
 * sliding up, a navy CTA bar wiped in from the left in ~4 frames, slow
 * push-in (~1.2 %/s) with hidden punch-ins.
 *
 * All scene times hang off the voiceover word timings (VO_WORDS), so the
 * picture follows the voice.
 */
import { QR_ROWS, VO_WORDS } from "./pakejRoseData.js";

export const FPS = 24;
export const W = 1080;
export const H = 1920;
export const DURATION = 46.5; // s (VO ends ~43.5 s, then the CTA holds)
export const FRAMES = Math.round(DURATION * FPS); // 1116
/** animation slow-down: every animation frame-count is stretched by this */
export const SLOW = 1.5;

// ---------- palette ----------
export const C = {
  paper: "#FFFFFF",
  ink: "#111111",
  green: "#2B713F",
  greenLite: "#3BB273",
  red: "#C8102E",
  rose: "#D94F70",
  roseLite: "#F8D7DF",
  yellow: "#FFD200",
  navy: "#141831",
  card: "#F5F5F5",
  grey: "#6B6B6B",
};
const HAND = "'Patrick Hand', 'Comic Sans MS', cursive";
const INTER = "Inter, Arial, sans-serif";
const POP = "Poppins, Arial, sans-serif";

// ---------- timing ----------
const ws = (i) => VO_WORDS[i][1]; // word start
const we = (i) => VO_WORDS[i][2]; // word end

export const SCENES = {
  s1: 0,
  s2: we(7) + 0.08, // the sigh after "vendor?"
  s3: ws(16) - 0.15, // "Pelamin"
  s4: ws(28) - 0.15, // "Menu"
  s5: ws(43) - 0.2, // "Tiga ratus pax"
  s6: ws(59) - 0.25, // "Eh, ada lagi!"
  s7: ws(75) - 0.15, // "Kahwin tenang"
  end: DURATION,
};
export const CONFETTI_T = ws(59) + 0.05; // lid pops on "Eh"

// ---------- helpers ----------
const F = SLOW / FPS; // one "animation frame" (stretched by SLOW)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** progress 0..1 of an animation that starts at t0 and lasts n frames */
const pf = (t, t0, n) => clamp((t - t0) / (n * F));
/** scale with overshoot ("pop"), 7 frames */
function popScale(t, t0, n = 7) {
  const p = pf(t, t0, n);
  if (p <= 0) return 0;
  const s = 1.70158 * 1.4;
  const q = p - 1;
  return 1 + (s + 1) * q * q * q + s * q * q;
}
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const frameOf = (t) => Math.floor(t * FPS + 1e-6);

/** letters visible for a write-on that starts at t0 at `lpf` letters per frame */
const lettersAt = (t, t0, lpf = 1) => (t < t0 ? 0 : Math.floor(((t - t0) / F) * lpf + 1e-6) + 1);

/**
 * Text with coloured segments, written on letter by letter.
 * segs: [[text, fill], ...]; n = letters visible (Infinity = all)
 */
function text(x, y, segs, o = {}) {
  const n = o.n === undefined ? Infinity : o.n;
  if (n <= 0) return "";
  if (typeof segs === "string") segs = [[segs, o.fill || C.ink]];
  let left = n;
  let spans = "";
  for (const [s, fill] of segs) {
    if (left <= 0) break;
    const part = s.slice(0, left);
    left -= s.length;
    spans += `<tspan fill="${fill}">${esc(part)}</tspan>`;
  }
  const extra =
    (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 8}" paint-order="stroke" stroke-linejoin="round"` : "") +
    (o.ls ? ` letter-spacing="${o.ls}"` : "") +
    (o.wsp ? ` word-spacing="${o.wsp}"` : "") +
    (o.opacity !== undefined ? ` opacity="${o.opacity}"` : "") +
    (o.transform ? ` transform="${o.transform}"` : "");
  return `<text x="${x}" y="${y}" font-family="${o.font || INTER}" font-size="${o.size || 60}" font-weight="${
    o.weight || 400
  }" text-anchor="${o.anchor || "middle"}" style="white-space:pre"${extra}>${spans}</text>`;
}

/** a path drawn on over n frames from t0 (pathLength trick) */
function draw(d, t, t0, n, o = {}) {
  const p = o.p !== undefined ? o.p : pf(t, t0, n);
  if (p <= 0) return "";
  return `<path d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - easeOut(p)).toFixed(4)}" fill="none" stroke="${
    o.color || C.ink
  }" stroke-width="${o.w || 7}" stroke-linecap="round" stroke-linejoin="round"${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ""}/>`;
}

/** hand-drawn ellipse (slightly overshooting loop, like a marker circle) */
function circlePath(cx, cy, rx, ry) {
  const k = 0.5523;
  return (
    `M ${cx - rx * 0.9} ${cy - ry * 0.55} ` +
    `C ${cx - rx * 0.6} ${cy - ry * 1.1} ${cx + rx * k} ${cy - ry * 1.05} ${cx + rx} ${cy - ry * 0.1} ` +
    `C ${cx + rx * 1.05} ${cy + ry * k} ${cx + rx * 0.4} ${cy + ry * 1.05} ${cx - rx * 0.2} ${cy + ry} ` +
    `C ${cx - rx * 0.9} ${cy + ry * 0.95} ${cx - rx * 1.1} ${cy + ry * 0.2} ${cx - rx * 0.95} ${cy - ry * 0.35} ` +
    `L ${cx - rx * 0.75} ${cy - ry * 0.85}`
  );
}
const tickPath = (x, y, s = 1) => `M ${x - 22 * s} ${y} L ${x - 6 * s} ${y + 18 * s} L ${x + 26 * s} ${y - 22 * s}`;

const g = (inner, transform, extra = "") =>
  inner ? `<g${transform ? ` transform="${transform}"` : ""}${extra}>${inner}</g>` : "";
/** scale around a point */
const sAt = (x, y, s) => `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`;

// ---------- doodle characters ----------
function face(mood, t, cx, cy) {
  let o = "";
  if (mood === "dizzy") {
    const r = (frameOf(t) * 25) % 360;
    for (const ex of [-16, 16]) {
      o += `<path d="M ${cx + ex} ${cy - 6} m -9 0 a 9 9 0 1 1 9 9 a 5 5 0 1 1 -5 -5" fill="none" stroke="${C.ink}" stroke-width="4" transform="rotate(${r} ${cx + ex} ${cy - 6})"/>`;
    }
    o += `<path d="M ${cx - 14} ${cy + 20} q 7 -8 14 0 q 7 8 14 0" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (mood === "calm") {
    o += `<path d="M ${cx - 24} ${cy - 4} q 8 7 16 0 M ${cx + 8} ${cy - 4} q 8 7 16 0" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
    o += `<path d="M ${cx - 12} ${cy + 16} q 12 9 24 0" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  } else {
    o += `<circle cx="${cx - 15}" cy="${cy - 6}" r="5" fill="${C.ink}"/><circle cx="${cx + 15}" cy="${cy - 6}" r="5" fill="${C.ink}"/>`;
    o += `<path d="M ${cx - 20} ${cy + 10} q 20 22 40 0 z" fill="${C.ink}"/>`;
    o += `<circle cx="${cx - 28}" cy="${cy + 8}" r="7" fill="${C.rose}" opacity="0.45"/><circle cx="${cx + 28}" cy="${cy + 8}" r="7" fill="${C.rose}" opacity="0.45"/>`;
  }
  return o;
}

/** groom: songkok + samping. Origin at the feet. */
function groom(x, y, s, mood, t) {
  const bob = mood === "happy" ? Math.abs(Math.sin(t * 7)) * -10 : 0;
  const k = C.ink;
  let arms;
  if (mood === "dizzy")
    arms = `M 0 -180 L -48 -228 L -34 -268 M 0 -180 L 48 -228 L 34 -268`; // hands on head
  else if (mood === "calm") arms = `M 0 -180 L -50 -128 L -62 -92 M 0 -180 L 50 -128 L 62 -92`;
  else arms = `M 0 -180 L -55 -140 L -78 -178 M 0 -180 L 55 -140 L 80 -${180 + 12 * Math.sin(t * 9)}`;
  const o =
    `<circle cx="0" cy="-250" r="42" fill="#fff" stroke="${k}" stroke-width="7"/>` +
    `<path d="M -37 -276 L -33 -316 L 33 -316 L 37 -276 Z" fill="${k}"/>` +
    `<path d="M 0 -208 L 0 -92 ${arms} M 0 -92 L -30 0 L -46 0 M 0 -92 L 30 0 L 46 0" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M -30 -122 L 30 -122 L 40 -66 L -40 -66 Z" fill="${C.green}" stroke="${k}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M -30 -100 L 34 -100 M -34 -84 L 37 -84" stroke="${C.yellow}" stroke-width="4"/>` +
    face(mood, t, 0, -246);
  return g(o, `translate(${x} ${y + bob}) scale(${s})`);
}

/** bride: selendang + sanggul. Origin at the feet. */
function bride(x, y, s, mood, t) {
  const bob = mood === "happy" ? Math.abs(Math.sin(t * 7 + 1.2)) * -10 : 0;
  const k = C.ink;
  const arms =
    mood === "happy"
      ? `M 0 -180 L -52 -140 L -78 -${176 + 12 * Math.sin(t * 9 + 1)} M 0 -180 L 52 -140 L 70 -110`
      : `M 0 -180 L -48 -130 L -58 -96 M 0 -180 L 48 -130 L 58 -96`;
  const o =
    `<circle cx="32" cy="-282" r="18" fill="${k}"/>` +
    `<circle cx="0" cy="-250" r="42" fill="#fff" stroke="${k}" stroke-width="7"/>` +
    `<path d="M -50 -236 Q -46 -310 0 -306 Q 46 -310 50 -236 Q 58 -200 46 -178" fill="none" stroke="${C.rose}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M 0 -208 L -66 0 L 66 0 Z" fill="${C.roseLite}" stroke="${k}" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="${arms}" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M -28 -40 L 28 -40" stroke="${C.rose}" stroke-width="5"/>` +
    face(mood, t, 0, -246);
  return g(o, `translate(${x} ${y + bob}) scale(${s})`);
}

function heart(x, y, s, fill = C.rose) {
  return `<path d="M ${x} ${y + 18 * s} C ${x - 40 * s} ${y - 10 * s} ${x - 22 * s} ${y - 42 * s} ${x} ${y - 20 * s} C ${x + 22 * s} ${y - 42 * s} ${x + 40 * s} ${y - 10 * s} ${x} ${y + 18 * s} Z" fill="${fill}" stroke="${C.ink}" stroke-width="${4}"/>`;
}

/** Hira Catering Services logo (trimmed, transparent) */
export const LOGO_FILE = "hira-logo-catering.png";
const LOGO_W = 1466;
const LOGO_H = 1587;

function logo(x, y, w, href, o = {}) {
  const h = (w * LOGO_H) / LOGO_W; // hira-logo-catering.png
  return `<image href="${href}" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"${
    o.opacity !== undefined ? ` opacity="${o.opacity}"` : ""
  }${o.transform ? ` transform="${o.transform}"` : ""} preserveAspectRatio="xMidYMid meet"/>`;
}

/** 1-frame horizontal smear on entry (as in the reference kinetic text) */
function smear(t, t0, cx, cy) {
  const f = frameOf(t) - frameOf(t0);
  if (f < 0) return null;
  if (f === 0) return { transform: `translate(${cx} ${cy}) scale(1.9 0.92) translate(${-cx} ${-cy})`, opacity: 0.55 };
  if (f === 1) return { transform: `translate(${cx} ${cy}) scale(1.12 0.98) translate(${-cx} ${-cy})`, opacity: 1 };
  return { transform: "", opacity: 1 };
}

// ---------- scenes ----------
const VENDORS = ["Katering", "Pelamin", "Mak Andam", "Jurugambar", "DJ", "Khemah"];

function scene1(t) {
  const t0 = SCENES.s1;
  let o = "";
  o += text(540, 330, [["KAHWIN = ", C.ink], ["PENING?", C.red]], { size: 88, weight: 900, n: lettersAt(t, t0 + 0.05) });
  // vendors orbit the dizzy groom
  let vend = "";
  VENDORS.forEach((v, i) => {
    const ti = t0 + 0.4 + i * 0.3;
    const sc = popScale(t, ti);
    if (sc <= 0) return;
    const a = (i / VENDORS.length) * Math.PI * 2 + t * 0.3 - Math.PI / 2;
    const x = 540 + Math.cos(a) * 360;
    const y = 960 + Math.sin(a) * 400;
    const w = v.length * 24 + 56;
    const wob = Math.sin(t * 6 + i) * 4;
    vend += g(
      `<rect x="${x - w / 2}" y="${y - 40}" width="${w}" height="80" rx="40" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
        text(x, y + 15, v, { font: HAND, size: 46 }),
      `${sAt(x, y, sc)} rotate(${wob} ${x} ${y})`
    );
  });
  o += `<g filter="url(#boil)">${groom(540, 1180, 1.25, "dizzy", t)}`;
  // sweat drops + question marks
  if (t > t0 + 0.6) {
    const f = frameOf(t) % 12;
    o += `<path d="M ${640} ${800 + f * 3} q -12 22 0 30 q 12 -8 0 -30 z" fill="#7FC8F8" stroke="${C.ink}" stroke-width="3"/>`;
    o += text(400, 760 - (frameOf(t) % 6), "?", { font: HAND, size: 110, fill: C.red });
    o += text(690, 720, "?!", { font: HAND, size: 90, fill: C.red, n: lettersAt(t, t0 + 1.0) });
  }
  o += `</g>`;
  o += g(vend, "", ` filter="url(#boil)"`);
  return o;
}

function scene2(t) {
  const t0 = SCENES.s2;
  let o = "";
  // vendors frozen where they were, crossed out, then gone
  const tv = t0; // freeze orbit at scene start
  const gone = pf(t, t0 + 0.55, 5);
  if (gone < 1) {
    let vend = "";
    VENDORS.forEach((v, i) => {
      const a = (i / VENDORS.length) * Math.PI * 2 + tv * 0.3 - Math.PI / 2;
      const x = 540 + Math.cos(a) * 360;
      const y = 960 + Math.sin(a) * 400;
      const w = v.length * 24 + 56;
      vend += `<rect x="${x - w / 2}" y="${y - 40}" width="${w}" height="80" rx="40" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` + text(x, y + 15, v, { font: HAND, size: 46 });
    });
    o += g(vend, sAt(540, 960, 1 - 0.3 * gone), ` opacity="${1 - gone}" filter="url(#boil)"`);
    o += g(
      draw("M 170 520 L 910 1400", t, t0 + 0.02, 5, { color: C.red, w: 26 }) + draw("M 910 520 L 170 1400", t, t0 + 0.02 + 5 * F, 5, { color: C.red, w: 26 }),
      "",
      ` opacity="${1 - gone}" filter="url(#boil)"`
    );
  }
  // groom relaxes and steps to the side
  const relax = ws(8);
  const mv = easeInOut(pf(t, relax - 0.1, 10));
  const mood = t < relax ? "dizzy" : "calm";
  o += `<g filter="url(#boil)">${groom(lerp(540, 250, mv), lerp(1180, 1440, mv), lerp(1.25, 0.95, mv), mood, t)}</g>`;
  if (t >= relax) {
    o += text(260, 1100, "Relaks...", { font: HAND, size: 60, n: lettersAt(t, relax, 0.7), transform: "rotate(-6 260 1100)" });
  }
  // CUKUP SATU JE.
  o += text(540, 300, [["CUKUP ", C.ink], ["SATU", C.green], [" JE.", C.ink]], { size: 116, weight: 900, n: lettersAt(t, ws(9)) });
  if (t >= ws(10) + 0.1) o += draw("M 380 330 Q 470 350 600 332", t, ws(10) + 0.1, 6, { color: C.green, w: 14 });
  // Hira logo smears in, then PAKEJ ROSE
  const sm = smear(t, ws(12) - 0.05, 540, 590);
  if (sm) {
    const sc = popScale(t, ws(12) - 0.05, 8);
    const fl = Math.sin(t * 2.4) * 6;
    o += logo(540, 590 + fl, 400, "%LOGO%", { opacity: sm.opacity, transform: `${sm.transform} ${sAt(540, 590, sc)}` });
  }
  o += text(540, 930, [["PAKEJ ", C.ink], ["ROSE", C.rose]], { font: POP, size: 120, weight: 800, n: lettersAt(t, ws(12) + 0.05) });
  if (t >= ws(13) + 0.25) o += draw("M 220 968 Q 540 994 860 962", t, ws(13) + 0.25, 6, { color: C.green, w: 14 });
  if (t >= ws(14)) {
    const p = popScale(t, ws(14), 6);
    o += g(text(700, 1250, "by Hira Catering", { font: HAND, size: 60, fill: C.green }), `${sAt(700, 1230, p)} rotate(-4 700 1250)`);
    o += g(heart(900, 1170, 1.1), sAt(900, 1170, popScale(t, ws(15))), ` filter="url(#boil)"`);
  }
  return o;
}

const ITEMS = [
  ["Dekorasi Pelamin", 16],
  ["Andaman", 17],
  ["Baju Sanding & Aksesori (L&P)", 18],
  ["Fotografi", 21],
  ["PA Sistem & DJ", 22],
  ["Set Khemah / Dewan Lengkap", 23],
  ["Pintu Gerbang", 24],
  ["Santapan Raja Sehari", 26],
];

function scene3(t) {
  const t0 = SCENES.s3;
  let o = "";
  o += text(540, 250, [["PAKEJ ROSE: ", C.ink], ["SEMUA ADA", C.green]], { size: 68, weight: 900, n: lettersAt(t, t0 + 0.02, 1.5) });
  let doodles = "";
  ITEMS.forEach(([label, wi], i) => {
    const ti = ws(wi) - 0.05;
    if (t < ti) return;
    const y = 410 + i * 118;
    const sc = popScale(t, ti, 6);
    doodles += g(
      `<circle cx="120" cy="${y - 18}" r="38" fill="${i % 2 ? C.roseLite : "#fff"}" stroke="${C.ink}" stroke-width="6"/>`,
      sAt(120, y - 18, sc)
    );
    o += g(text(120, y + 2, String(i + 1), { font: POP, size: 46, weight: 800 }), sAt(120, y - 18, sc));
    o += text(190, y, label, { font: HAND, size: 60, anchor: "start", n: lettersAt(t, ti + 2 * F, 2.2) });
    const done = ti + 2 * F + (label.length / 2.2) * F;
    doodles += draw(tickPath(950, y - 22, 1.1), t, done, 5, { color: C.green, w: 11 });
  });
  o += g(doodles, "", ` filter="url(#boil)"`);
  // stamp on "satu pakej!"
  const st = ws(26) + 0.1;
  if (t >= st) {
    const sc = 1 + 0.6 * (1 - easeOut(pf(t, st, 4)));
    o += g(
      `<rect x="110" y="1300" width="860" height="140" rx="24" fill="${C.red}"/>` +
        `<rect x="124" y="1314" width="832" height="112" rx="16" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 10"/>` +
        text(540, 1390, "SEMUA DALAM 1 PAKEJ!", { font: POP, size: 56, weight: 800, fill: "#fff", ls: 1 }),
      `${sAt(540, 1370, sc)} rotate(-3 540 1370)`,
      ` opacity="${clamp(pf(t, st, 2))}"`
    );
  }
  return o;
}

const MENU_L = ["Nasi Putih", "Ayam Goreng Berempah", "Daging Gulai Kawah", "Sayur Campur", "Sambal Belacan"];
const MENU_R = ["Ulaman", "Ikan Masin", "Buah Oren & Tembikai", "Air Sirap Sejuk", "& Air Kosong"];

function plate(t, t0) {
  let o = "";
  o += draw("M 240 560 a 300 115 0 1 0 600 0 a 300 115 0 1 0 -600 0", t, t0, 8, { w: 8 });
  o += draw("M 320 560 a 220 78 0 1 0 440 0 a 220 78 0 1 0 -440 0", t, t0 + 4 * F, 8, { w: 6 });
  if (t >= t0 + 8 * F) {
    const p = popScale(t, t0 + 8 * F, 6);
    // rice mound + drumstick + gulai bowl
    o += g(
      `<path d="M 360 560 q 10 -60 60 -70 q 30 -30 70 -10 q 40 -10 60 30 q 20 30 0 50 z" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
        `<path d="M 560 545 q 30 -60 100 -40 q 40 20 10 60 q -30 25 -80 8 l -30 22 q -20 8 -14 -14 z" fill="#C8792A" stroke="${C.ink}" stroke-width="6"/>` +
        `<path d="M 680 548 a 50 22 0 1 0 100 0 z" fill="#8B3A1A" stroke="${C.ink}" stroke-width="6"/>` +
        `<path d="M 455 560 q 15 -25 30 0" fill="${C.red}" stroke="${C.ink}" stroke-width="4"/>`,
      sAt(540, 540, p)
    );
    // steam
    const f = frameOf(t) % 8;
    for (const sx of [420, 540, 660]) {
      o += `<path d="M ${sx} ${440 - f} q -18 -25 0 -50 q 18 -25 0 -50" fill="none" stroke="${C.grey}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
    }
  }
  return o;
}

function scene4(t) {
  const t0 = SCENES.s4;
  let o = "";
  o += text(540, 250, [["MENU PUN ", C.ink], ["PADU!", C.green]], { size: 104, weight: 900, n: lettersAt(t, t0 + 0.02) });
  let d = plate(t, t0 + 0.1);
  const start = t0 + 0.55;
  const rows = MENU_L.length;
  for (let i = 0; i < rows; i++) {
    const y = 830 + i * 92;
    o += text(82, y, MENU_L[i], { font: HAND, size: 48, anchor: "start", n: lettersAt(t, start + i * 0.16, 3) });
    o += text(612, y, MENU_R[i], { font: HAND, size: 48, anchor: "start", n: lettersAt(t, start + 0.08 + i * 0.16, 3) });
    if (t >= start + i * 0.16) d += `<circle cx="56" cy="${y - 16}" r="8" fill="${C.green}"/>`;
    if (t >= start + 0.08 + i * 0.16 && i < 4) d += `<circle cx="590" cy="${y - 16}" r="8" fill="${C.green}"/>`;
  }
  // circle what she says
  d += draw(circlePath(282, 906, 236, 50), t, ws(31), 7, { color: C.red, w: 9 });
  d += draw(circlePath(262, 998, 212, 50), t, ws(34), 7, { color: C.red, w: 9 });
  o += g(d, "", ` filter="url(#boil)"`);
  // side dishes badge
  const b = ws(38) - 0.05;
  if (t >= b) {
    const sc = popScale(t, b, 7);
    let badge =
      `<rect x="110" y="1250" width="860" height="200" rx="28" fill="${C.green}"/>` +
      text(540, 1302, "LAUK TAMBAHAN", { font: POP, size: 34, weight: 700, fill: C.yellow, ls: 4 });
    badge += text(540, 1365, "+ Sambal Jawa (100 pax)", { font: POP, size: 50, weight: 700, fill: "#fff", n: lettersAt(t, b + 3 * F, 2) });
    badge += text(540, 1425, "+ Bihun Sup (100 pax)", { font: POP, size: 50, weight: 700, fill: "#fff", n: lettersAt(t, ws(41) - 0.05, 2) });
    o += g(badge, `${sAt(540, 1350, sc)} rotate(-2 540 1350)`);
  }
  return o;
}

const PRICES = [
  ["300", ["RM12,300", "RM13,800", "RM14,600"]],
  ["500", ["RM16,500", "RM15,500", "RM14,500"]],
  ["1000", ["RM19,700", "RM20,500", "RM21,200"]],
];
const COLS = [["RUMAH", 53], ["KHEMAH", 54], ["DEWAN", 56]];
const COL_X = [415, 630, 845];

function scene5(t) {
  const t0 = SCENES.s5;
  let o = "";
  o += text(540, 250, [["HARGA ", C.ink], ["PAKEJ ROSE", C.rose]], { size: 92, weight: 900, n: lettersAt(t, t0 + 0.02, 1.5) });
  // card: fades in over ~10 frames, slight scale
  const cp = easeOut(pf(t, t0, 10));
  let card = `<rect x="60" y="330" width="960" height="900" rx="40" fill="${C.ink}"/>`;
  COLS.forEach(([c, wi], i) => {
    card += text(COL_X[i], 440, c, { font: POP, size: 38, weight: 700, fill: C.yellow });
    if (t >= ws(wi)) {
      const p = easeOut(pf(t, ws(wi), 5));
      card += `<rect x="${COL_X[i] - 90}" y="458" width="${180 * p}" height="8" rx="4" fill="${C.yellow}"/>`;
    }
  });
  card += `<line x1="100" y1="490" x2="980" y2="490" stroke="#333" stroke-width="3"/>`;
  const rowT = [ws(43) - 0.05, ws(52), ws(53) + 0.1];
  PRICES.forEach(([pax, vals], r) => {
    const y = 610 + r * 220;
    const tr = rowT[r];
    if (t < tr) return;
    const lp = easeOut(pf(t, tr, 5));
    card += text(180, y + 4 - 14 * (1 - lp), pax, { font: POP, size: 76, weight: 800, fill: "#fff", opacity: lp });
    card += text(180, y + 52, "PAX", { font: POP, size: 30, weight: 700, fill: "#9a9a9a", opacity: lp, ls: 4 });
    vals.forEach((v, i) => {
      const p = easeOut(pf(t, tr + (i + 1) * 2 * F, 5));
      if (p <= 0) return;
      card += text(COL_X[i], y + 20 + 14 * (1 - p), v, { font: POP, size: 38, weight: 700, fill: "#fff", opacity: p });
    });
    if (r < 2) card += `<line x1="100" y1="${y + 110}" x2="980" y2="${y + 110}" stroke="#2a2a2a" stroke-width="2"/>`;
  });
  // "dari" circle around RM12,300 (green, 7 frames)
  card += g(draw(circlePath(415, 607, 104, 52), t, ws(47), 7, { color: C.greenLite, w: 9 }), "", ` filter="url(#boil)"`);
  if (t >= ws(47) + 0.2) {
    card += g(text(415, 535, "dari je!", { font: HAND, size: 50, fill: C.greenLite }), `${sAt(415, 520, popScale(t, ws(47) + 0.2))} rotate(-8 415 535)`);
  }
  o += g(card, sAt(540, 780, lerp(0.92, 1, cp)), ` opacity="${cp}"`);
  // sticker: screenshot dulu
  const st = ws(57) - 0.05;
  if (t >= st) {
    const sc = popScale(t, st, 7);
    const cam =
      `<rect x="-56" y="-34" width="112" height="76" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
      `<circle cx="0" cy="4" r="22" fill="none" stroke="${C.ink}" stroke-width="6"/>` +
      `<rect x="-22" y="-48" width="44" height="16" rx="4" fill="${C.ink}"/>`;
    o += g(
      `<rect x="210" y="1290" width="660" height="140" rx="70" fill="${C.yellow}" stroke="${C.ink}" stroke-width="7"/>` +
        text(600, 1382, "Screenshot dulu!", { font: HAND, size: 70 }) +
        g(cam, "translate(320 1360)"),
      `${sAt(540, 1360, sc)} rotate(-5 540 1360)`,
      ` filter="url(#boil)"`
    );
  }
  return o;
}

const BONUS = [
  ["Food Test", "maksimum 5 pax", 63],
  ["Air Detox", "FREE FLOW!", 65],
  ["Dome Stainless Steel", "2 set", 69],
  ["Pramusaji", "sepanjang majlis", 72],
];

function giftBox(t, burstT) {
  const shake = t < burstT ? Math.sin(frameOf(t) * 2.2) * 6 : 0;
  const lp = clamp((t - burstT) / 0.75);
  const lidY = -260 * easeOut(lp);
  const lidR = 35 * easeOut(lp);
  let o = "";
  o += `<g transform="rotate(${shake} 0 0)">`;
  o += `<rect x="-150" y="-100" width="300" height="210" fill="${C.rose}" stroke="${C.ink}" stroke-width="7"/>`;
  o += `<rect x="-22" y="-100" width="44" height="210" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/>`;
  o += g(
    `<rect x="-170" y="-150" width="340" height="56" fill="${C.rose}" stroke="${C.ink}" stroke-width="7"/>` +
      `<rect x="-22" y="-150" width="44" height="56" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/>` +
      `<path d="M 0 -150 q -70 -70 -90 -20 q 10 30 90 20 q 80 10 90 -20 q -20 -50 -90 20" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/>`,
    `translate(${70 * easeOut(lp)} ${lidY}) rotate(${lidR})`,
    lp >= 1 ? ` opacity="${1 - clamp((t - burstT - 0.75) / 0.3)}"` : ""
  );
  o += `</g>`;
  return o;
}

function scene6(t) {
  const t0 = SCENES.s6;
  let o = "";
  o += text(540, 230, [["EH, ", C.ink], ["ADA LAGI!", C.red]], { size: 112, weight: 900, n: lettersAt(t, ws(59)) });
  o += text(540, 335, [["SEMUA ", C.ink], ["PERCUMA:", C.green]], { size: 72, weight: 900, n: lettersAt(t, ws(62) - 0.05, 1.5) });
  // gift: centre, then shrinks to the corner
  const mv = easeInOut(pf(t, CONFETTI_T + 1.1, 9));
  const gx = lerp(540, 900, mv);
  const gy = lerp(960, 1395, mv);
  const gs = lerp(1.35, 0.5, mv);
  o += g(giftBox(t, CONFETTI_T), `translate(${gx} ${gy}) scale(${gs})`, ` filter="url(#boil)"`);
  BONUS.forEach(([title, sub, wi], i) => {
    const ti = ws(wi) - 0.08;
    if (t < ti) return;
    const y = 420 + i * 215;
    const grow = easeOut(pf(t, ti, 3)); // card grows from the left in ~3 frames
    const tp = easeOut(pf(t, ti + 3 * F, 5)); // then text slides up
    let c = `<rect x="80" y="${y}" width="${920 * grow}" height="180" rx="26" fill="${C.card}"/>`;
    c += `<rect x="112" y="${y + 40}" width="34" height="34" fill="${C.green}"/>`;
    c += text(176, y + 80 + 18 * (1 - tp), title, { font: POP, size: 56, weight: 700, anchor: "start", opacity: tp });
    c += text(176, y + 140 + 18 * (1 - tp), sub, { font: HAND, size: 50, anchor: "start", fill: C.grey, opacity: tp });
    c += g(
      `<rect x="790" y="${y + 52}" width="170" height="64" rx="12" fill="none" stroke="${C.red}" stroke-width="6"/>` +
        text(875, y + 97, "PERCUMA", { font: POP, size: 32, weight: 800, fill: C.red }),
      `rotate(-8 875 ${y + 84}) ${sAt(875, y + 84, 1 + 0.5 * (1 - easeOut(pf(t, ti + 8 * F, 4))))}`,
      ` opacity="${pf(t, ti + 8 * F, 2)}"`
    );
    o += c;
  });
  return o;
}

function ctaBar(t, t0) {
  const p = easeOut(pf(t, t0, 4)); // wipe from the left in ~4 frames
  if (p <= 0) return "";
  const y = 1190;
  const h = 270;
  let o = `<clipPath id="ctaClip"><rect x="0" y="${y}" width="${1080 * p}" height="${h}"/></clipPath>`;
  let inner = `<rect x="0" y="${y}" width="1080" height="${h}" fill="${C.navy}"/>`;
  // QR tile
  const n = QR_ROWS.length;
  const q = 200;
  const m = q / (n + 2);
  let qr = `<rect x="60" y="${y + 35}" width="${q}" height="${q}" rx="10" fill="#fff"/>`;
  let d = "";
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) if (QR_ROWS[r][c] === "1") d += `M${(60 + m * (c + 1)).toFixed(2)} ${(y + 35 + m * (r + 1)).toFixed(2)}h${m.toFixed(2)}v${m.toFixed(2)}h-${m.toFixed(2)}z`;
  qr += `<path d="${d}" fill="#000" shape-rendering="crispEdges"/>`;
  inner += qr;
  const tp = easeOut(pf(t, t0 + 3 * F, 5));
  const dy = 16 * (1 - tp);
  inner += text(300, y + 70 + dy, "WhatsApp / Call:", { font: POP, size: 34, weight: 700, fill: C.yellow, anchor: "start", opacity: tp });
  inner += text(300, y + 140 + dy, "019-643 9355", { font: POP, size: 66, weight: 800, fill: "#fff", anchor: "start", opacity: tp });
  inner += text(300, y + 210 + dy, "010-228 4430", { font: POP, size: 66, weight: 800, fill: "#fff", anchor: "start", opacity: tp });
  inner += text(300, y + 252 + dy, "Hira Catering Services Sdn Bhd", { font: POP, size: 26, weight: 700, fill: "#9aa0c0", anchor: "start", opacity: tp });
  o += `<g clip-path="url(#ctaClip)">${inner}</g>`;
  return o;
}

function scene7(t) {
  const t0 = SCENES.s7;
  let o = "";
  const sm = smear(t, t0, 540, 240);
  o += text(540, 250, [["KAHWIN = ", C.ink], ["PENING?", C.red]], { size: 88, weight: 900, transform: sm.transform, opacity: sm.opacity });
  // red scribble over PENING?, then TENANG! in green
  const cx = ws(76) - 0.1;
  o += g(
    draw("M 590 232 L 990 204", t, cx, 5, { color: C.red, w: 18 }) + draw("M 596 204 L 984 238", t, cx + 5 * F, 5, { color: C.red, w: 20 }),
    "",
    ` filter="url(#boil)"`
  );
  if (t >= cx + 8 * F) {
    o += g(text(790, 380, "TENANG!", { font: HAND, size: 110, fill: C.green, n: lettersAt(t, cx + 8 * F) }), "rotate(-6 790 360)");
  }
  o += text(540, 500, "Kahwin tanpa pening kepala", { font: HAND, size: 70, n: lettersAt(t, ws(77) - 0.1, 2) });
  // couple + hearts
  let c = groom(400, 1150, 1.05, "happy", t) + bride(680, 1150, 1.05, "happy", t);
  for (let i = 0; i < 4; i++) {
    const ph = ((t - t0) * 0.4 + i * 0.25) % 1;
    c += heart(540 + Math.sin(i * 2 + t * 2) * 60, 960 - ph * 110, 0.7, C.rose).replace("<path", `<path opacity="${(1 - ph).toFixed(3)}"`);
  }
  o += g(c, sAt(540, 1150, popScale(t, t0, 6)), ` filter="url(#boil)"`);
  o += logo(540, 690, 250, "%LOGO%", { transform: sAt(540, 690, popScale(t, t0 + 4 * F, 7)) });
  o += ctaBar(t, ws(79) - 0.1);
  return o;
}

const SCENE_FNS = [
  ["s1", scene1],
  ["s2", scene2],
  ["s3", scene3],
  ["s4", scene4],
  ["s5", scene5],
  ["s6", scene6],
  ["s7", scene7],
];
const ORDER = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "end"];

export function sceneAt(t) {
  for (let i = ORDER.length - 2; i >= 0; i--) if (t >= SCENES[ORDER[i]]) return ORDER[i];
  return "s1";
}

/** camera: slow push-in per scene + hidden punch-ins (whole composite) */
export function cameraAt(t) {
  const id = sceneAt(t);
  const t0 = SCENES[id];
  let s = 1 + 0.006 * (t - t0);
  if (id === "s3" && t >= ws(24)) s *= 1.035;
  if (id === "s5" && t >= ws(47)) s *= 1.04;
  if (id === "s6" && t >= ws(69)) s *= 1.03;
  return { scale: s, cx: 540, cy: 860 };
}

const DEFS = (t) => {
  const seed = Math.floor(frameOf(t) / 2) % 7; // boil: redraw every 2 frames
  return (
    `<defs><filter id="boil" x="-5%" y="-5%" width="110%" height="110%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="${seed}" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter></defs>`
  );
};

/** Main picture (everything except captions and confetti). */
export function sceneSvg(t, opts = {}) {
  const logoHref = opts.logoHref || LOGO_FILE;
  const id = sceneAt(t);
  const fn = SCENE_FNS.find(([k]) => k === id)[1];
  const cam = cameraAt(t);
  const body = fn(t).split("%LOGO%").join(esc(logoHref));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    DEFS(t) +
    `<rect width="${W}" height="${H}" fill="${C.paper}"/>` +
    `<g transform="${sAt(cam.cx, cam.cy, cam.scale.toFixed(5))}">${body}</g>` +
    `</svg>`
  );
}

// ---------- captions (burned-in subtitles) ----------
function buildChunks() {
  const chunks = [];
  let cur = [];
  VO_WORDS.forEach((w, i) => {
    cur.push(i);
    const punct = /[,.!?:]$/.test(w[0]) || /\.\.\.$/.test(w[0]);
    if (punct || cur.length >= 3) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  return chunks.map((ids, k) => ({
    ids,
    start: VO_WORDS[ids[0]][1] - 0.04,
    end: k + 1 < chunks.length ? Math.min(VO_WORDS[chunks[k + 1][0]][1] - 0.04, VO_WORDS[ids[ids.length - 1]][2] + 0.5) : DURATION,
  }));
}
const CHUNKS = buildChunks();

export function captionSvg(t) {
  const ch = CHUNKS.find((c) => t >= c.start && t < c.end);
  let inner = "";
  if (ch) {
    const segs = [];
    ch.ids.forEach((i, k) => {
      const w = VO_WORDS[i];
      const active = t >= w[1] - 0.04 && t < w[2] + 0.05;
      const label = w[0].replace(/\.\.\.$/, "...").toUpperCase();
      segs.push([label + (k < ch.ids.length - 1 ? " " : ""), active ? C.yellow : "#FFFFFF"]);
    });
    const p = popScale(t, ch.start, 4);
    inner = g(
      text(540, 1585, segs, { size: 62, weight: 900, stroke: "#000", sw: 9, ls: 2, wsp: 14 }),
      sAt(540, 1565, 0.85 + 0.15 * p)
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`;
}

// ---------- sound design cue list (used by tools/pakej-rose-audio.py) ----------
export function sfxCues() {
  const S = SCENES;
  const q = [];
  const add = (t, type, gain = 1) => q.push({ t: +t.toFixed(3), type, gain });
  add(0.05, "scribble_long");
  VENDORS.forEach((_, i) => add(0.4 + i * 0.3, "pop", 0.7));
  add(S.s2 + 0.02, "cross");
  add(S.s2 + 0.02 + 5 * F, "cross");
  add(ws(9), "scribble_long", 0.8);
  add(ws(12) - 0.05, "whoosh");
  add(ws(12) - 0.02, "sparkle", 0.8);
  add(ws(13) + 0.25, "swish", 0.6);
  add(S.s3, "cut", 0.6);
  ITEMS.forEach(([, wi]) => add(ws(wi) - 0.05, "pop", 0.6));
  ITEMS.forEach(([label, wi]) => add(ws(wi) - 0.05 + 2 * F + (label.length / 2.2) * F, "tick", 0.5));
  add(ws(26) + 0.1, "stamp");
  add(S.s4, "cut", 0.6);
  add(S.s4 + 0.1, "scribble_long", 0.7);
  add(ws(31), "circle", 0.7);
  add(ws(34), "circle", 0.7);
  add(ws(38) - 0.05, "pop", 0.9);
  add(S.s5, "swish", 0.8);
  add(ws(47), "ding");
  add(ws(57) - 0.05, "pop", 0.9);
  add(ws(57) + 0.1, "shutter", 0.8);
  add(S.s6, "cut", 0.6);
  add(CONFETTI_T, "burst");
  BONUS.forEach(([, , wi]) => add(ws(wi) - 0.08, "swish", 0.6));
  BONUS.forEach(([, , wi]) => add(ws(wi) - 0.08 + 8 * F, "stamp", 0.45));
  add(S.s7, "whoosh", 0.8);
  add(ws(76) - 0.1, "cross");
  add(ws(76) - 0.1 + 5 * F, "cross");
  add(ws(79) - 0.1, "whoosh", 0.8);
  add(ws(79) + 0.2, "ding", 0.7);
  return q.sort((a, b) => a.t - b.t);
}
