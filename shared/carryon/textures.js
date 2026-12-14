// Procedural canvas textures (no image files needed, identical in every host).
import { makeCanvas, mulberry32 } from "./util.js";

const FONT = "Arial Black, 'Helvetica Neue', Helvetica, Arial, sans-serif";

function tex(THREE, canvas, { srgb = true, repeat, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

/**
 * Hot-rod flame livery for the big faces of the case. Orange body, yellow
 * tongues rising from the rear (left) edge and curling upward, like the
 * reference's transformed shell.
 */
export function flameTexture(THREE, { base = "#f8500e", base2 = "#ff6512", flame = "#ffb01a", flameEdge = "#ffc93a" } = {}) {
  const W = 512, H = 720;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const bg = g.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0, base2);
  bg.addColorStop(1, base);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // yellow fade on the rear edge (it blends into the yellow rear panel)
  const fade = g.createLinearGradient(0, 0, W * 0.28, 0);
  fade.addColorStop(0, flame);
  fade.addColorStop(1, "rgba(255,194,58,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, W, H);

  // flame tongues: each starts at the left edge, sweeps right and curls up
  const tongues = [
    [0.1, 0.78, 0.82], [0.22, 0.6, 0.7], [0.36, 0.72, 0.78], [0.5, 0.55, 0.66],
    [0.64, 0.68, 0.74], [0.78, 0.5, 0.6], [0.92, 0.62, 0.7],
  ];
  const lg = g.createLinearGradient(0, 0, W, 0);
  lg.addColorStop(0, flameEdge);
  lg.addColorStop(1, flame);
  g.fillStyle = lg;
  for (const [yy, len, curl] of tongues) {
    const y = yy * H, L = len * W, th = 0.075 * H;
    g.beginPath();
    g.moveTo(0, y - th);
    g.bezierCurveTo(L * 0.35, y - th * 1.3, L * 0.55, y - th * 0.2, L * 0.72, y - th * 0.9);
    // tip curls upward
    g.bezierCurveTo(L * 0.86, y - th * 1.6, L * curl, y - th * 2.6, L * 0.98, y - th * 3.1);
    g.bezierCurveTo(L * 1.02, y - th * 1.9, L * 0.96, y - th * 0.2, L * 0.8, y + th * 0.35);
    g.bezierCurveTo(L * 0.62, y + th * 0.9, L * 0.35, y + th * 0.1, 0, y + th * 0.55);
    g.closePath();
    g.fill();
  }
  return tex(THREE, c);
}

/** Sidewall lettering for the monster tyres: brand word twice around the ring. */
export function tyreTextTexture(THREE, word = "HIRA") {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  g.clearRect(0, 0, S, S);
  g.translate(S / 2, S / 2);
  g.fillStyle = "#f4f4f2";
  g.font = `900 ${S * 0.11}px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const r = S * 0.405;
  for (let k = 0; k < 2; k++) {
    const start = k * Math.PI - 0.55;
    const letters = word.split("");
    letters.forEach((ch, i) => {
      const a = start + (i / Math.max(1, letters.length - 1)) * 1.25;
      g.save();
      g.rotate(a);
      g.translate(0, -r);
      g.fillText(ch, 0, 0);
      g.restore();
    });
  }
  return tex(THREE, c);
}

/** Small gradient for anodised titanium exhaust tips (gold -> blue -> purple). */
export function titaniumTexture(THREE) {
  const c = makeCanvas(16, 256);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 256, 0, 0);
  gr.addColorStop(0, "#c9b06a");
  gr.addColorStop(0.3, "#6a64d8");
  gr.addColorStop(0.55, "#2f5fe0");
  gr.addColorStop(0.8, "#8c4fd0");
  gr.addColorStop(1, "#d98b5a");
  g.fillStyle = gr;
  g.fillRect(0, 0, 16, 256);
  return tex(THREE, c);
}

/** Polished airport terrazzo tiles with grout lines. */
export function tileTexture(THREE) {
  const S = 1024;
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  g.fillStyle = "#aeb3bb";
  g.fillRect(0, 0, S, S);
  const rnd = mulberry32(7);
  for (let i = 0; i < 26000; i++) {
    const v = 110 + rnd() * 120;
    g.fillStyle = `rgba(${v},${v + 3},${v + 9},${0.35 + rnd() * 0.5})`;
    const s = 1 + rnd() * 2.6;
    g.fillRect(rnd() * S, rnd() * S, s, s);
  }
  // 2 x 2 tiles per texture repeat, thin light grout
  g.strokeStyle = "rgba(236,238,242,0.95)";
  g.lineWidth = 5;
  for (let k = 0; k <= 2; k++) {
    g.beginPath(); g.moveTo(k * S / 2, 0); g.lineTo(k * S / 2, S); g.stroke();
    g.beginPath(); g.moveTo(0, k * S / 2); g.lineTo(S, k * S / 2); g.stroke();
  }
  return tex(THREE, c, { repeat: [1, 1] });
}

/** Soft daylight sky seen through the terminal glass. */
export function skyTexture(THREE) {
  const W = 1024, H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#6f95cf");
  gr.addColorStop(0.45, "#a9c1e4");
  gr.addColorStop(0.75, "#dfe7f2");
  gr.addColorStop(1, "#eef1f5");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const rnd = mulberry32(3);
  g.filter = "blur(18px)";
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.25})`;
    g.beginPath();
    g.ellipse(rnd() * W, H * (0.2 + rnd() * 0.45), 60 + rnd() * 160, 14 + rnd() * 30, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.filter = "none";
  return tex(THREE, c);
}

/** Yellow wayfinding sign (generic airport words, arrows, pictogram dots). */
export function signTexture(THREE, rows = [["← Transfer", "Baggage Claim →"], ["← Arrivals", "Toilets →"]]) {
  const W = 1024, H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  g.fillStyle = "#f2b705";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#1d1d1f";
  g.fillRect(W / 2 - 3, 0, 6, H);
  g.fillRect(0, H / 2 - 2, W, 4);
  g.font = `700 52px Helvetica, Arial, sans-serif`;
  g.textBaseline = "middle";
  rows.forEach((row, r) => {
    const y = H * (r + 0.5) / rows.length;
    g.textAlign = "left";
    g.fillText(row[0], 26, y);
    g.textAlign = "right";
    g.fillText(row[1], W - 26, y);
  });
  // pictogram dots like the reference (teal / orange)
  g.fillStyle = "#18a3b8"; g.beginPath(); g.arc(W * 0.36, H * 0.25, 22, 0, 7); g.fill();
  g.fillStyle = "#ef6a2a"; g.beginPath(); g.arc(W * 0.42, H * 0.25, 22, 0, 7); g.fill();
  return tex(THREE, c);
}

/** "Caution wet floor" A-frame panel. */
export function wetFloorTexture(THREE) {
  const W = 256, H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  g.fillStyle = "#f6c512";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#1c1c1c";
  g.font = `900 40px ${FONT}`;
  g.textAlign = "center";
  g.fillText("CAUTION!", W / 2, 70);
  // warning triangle
  g.lineWidth = 12;
  g.strokeStyle = "#1c1c1c";
  g.beginPath();
  g.moveTo(W / 2, 130); g.lineTo(W / 2 + 85, 290); g.lineTo(W / 2 - 85, 290); g.closePath();
  g.stroke();
  // slipping figure (simple strokes)
  g.lineWidth = 9;
  g.beginPath(); g.arc(W / 2 + 6, 190, 11, 0, 7); g.fill();
  g.beginPath(); g.moveTo(W / 2 + 2, 205); g.lineTo(W / 2 - 14, 250); g.lineTo(W / 2 - 40, 262);
  g.moveTo(W / 2 - 14, 250); g.lineTo(W / 2 + 22, 270);
  g.moveTo(W / 2 - 4, 222); g.lineTo(W / 2 + 30, 214);
  g.stroke();
  g.font = `900 34px ${FONT}`;
  g.fillText("WET FLOOR", W / 2, 350);
  return tex(THREE, c);
}

/** Travel poster: beach, palms and the brand wordmark (replaces the original ad). */
export function posterTexture(THREE, brand = "HIRA") {
  const W = 640, H = 900;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, H * 0.68);
  sky.addColorStop(0, "#2d6fc0");
  sky.addColorStop(0.55, "#9cc4ea");
  sky.addColorStop(1, "#f1eee6");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const sea = g.createLinearGradient(0, H * 0.66, 0, H * 0.76);
  sea.addColorStop(0, "#3f86b5");
  sea.addColorStop(1, "#8fc6d2");
  g.fillStyle = sea;
  g.fillRect(0, H * 0.66, W, H * 0.1);
  const sand = g.createLinearGradient(0, H * 0.76, 0, H);
  sand.addColorStop(0, "#e5d6b4");
  sand.addColorStop(1, "#b99b6c");
  g.fillStyle = sand;
  g.fillRect(0, H * 0.76, W, H * 0.24);
  g.fillStyle = "rgba(255,255,255,0.8)";
  g.fillRect(0, H * 0.755, W, 6);
  // palms
  const palm = (x, y, h, lean) => {
    g.strokeStyle = "#1d2a22";
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + lean * 0.5, y - h * 0.6, x + lean, y - h);
    g.stroke();
    g.fillStyle = "#1f3a26";
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      g.save();
      g.translate(x + lean, y - h);
      g.rotate(a);
      g.beginPath();
      g.ellipse(46, 6, 52, 10, 0.35, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  };
  palm(40, H * 0.8, 380, 40);
  palm(W - 30, H * 0.78, 420, -50);
  palm(W - 90, H * 0.8, 300, -20);
  // wordmark
  g.fillStyle = "#ffffff";
  g.strokeStyle = "#1b3c78";
  g.lineWidth = 10;
  g.font = `900 150px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "top";
  g.strokeText(brand, W / 2, 34);
  g.fillText(brand, W / 2, 34);
  g.lineWidth = 16;
  g.strokeStyle = "#ffffff";
  g.strokeRect(8, 8, W - 16, H - 16);
  return tex(THREE, c);
}

/** Digital ad screen (abstract sunglasses ad, brand-free). */
export function screenTexture(THREE) {
  const W = 400, H = 640;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#cfe6f7");
  gr.addColorStop(1, "#7fb2dc");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#123a5c";
  g.font = `700 44px Georgia, serif`;
  g.textAlign = "center";
  g.fillText("Own the sun.", W / 2, 130);
  g.fillStyle = "#c1452e";
  g.fillRect(W * 0.12, 300, W * 0.76, 10);
  g.fillStyle = "#1b1b1b";
  g.beginPath(); g.ellipse(W * 0.32, 330, 62, 46, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(W * 0.68, 330, 62, 46, 0, 0, 7); g.fill();
  return tex(THREE, c);
}

/** Black rubber skid rings left by the donuts. */
export function skidTexture(THREE) {
  const S = 1024;
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  g.clearRect(0, 0, S, S);
  const rnd = mulberry32(11);
  g.translate(S / 2, S / 2);
  for (let i = 0; i < 26; i++) {
    const r = S * (0.18 + rnd() * 0.26);
    g.strokeStyle = `rgba(10,10,12,${0.15 + rnd() * 0.3})`;
    g.lineWidth = 3 + rnd() * 10;
    g.beginPath();
    g.ellipse(rnd() * 30 - 15, rnd() * 30 - 15, r, r * (0.92 + rnd() * 0.08), rnd() * 3, rnd() * 6, rnd() * 6 + 4);
    g.stroke();
  }
  return tex(THREE, c);
}

/** Radial soft blob used for contact shadows and glows. */
export function blobTexture(THREE, inner = "rgba(0,0,0,0.85)") {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.45, inner.replace(/[\d.]+\)$/, "0.45)"));
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);
  return tex(THREE, c, { srgb: false });
}

/** Airliner fuselage livery: white with cabin windows and a navy belly line (no airline marks). */
export function fuselageTexture(THREE) {
  const W = 2048, H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  g.fillStyle = "#f3f4f6";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#c9ccd2";
  g.fillRect(0, H * 0.62, W, H * 0.38);
  g.fillStyle = "#2a3550";
  for (let x = 160; x < W - 260; x += 22) {
    g.beginPath(); g.ellipse(x, H * 0.38, 5, 8, 0, 0, 7); g.fill();
  }
  g.fillRect(W - 230, H * 0.3, 40, 52); // door
  g.fillRect(250, H * 0.3, 34, 52);
  return tex(THREE, c);
}
