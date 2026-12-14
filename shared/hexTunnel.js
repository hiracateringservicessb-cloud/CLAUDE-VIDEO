/**
 * Hex Kaleido Tunnel — shared Three.js core.
 *
 * Recreates the Pinterest GIF (pin 626211523158547702): a 12-fold mirrored
 * (D6) kaleidoscope of broken flat-top hexagon outlines flying toward the
 * camera, 540x540 @ 25 fps, seamless 36-frame / 1.44 s loop.
 *
 * Everything is a pure function of time: `renderAt(seconds)` sets the whole
 * scene from `t` alone, so Remotion, HyperFrames and the realtime player all
 * produce identical frames.
 *
 * Usage:
 *   import * as THREE from "three";
 *   import { createHexTunnel } from "./hexTunnel.js";
 *   const tunnel = createHexTunnel(THREE);
 *   tunnel.update(t);                 // sets uniforms + camera for time t
 *   renderer.render(tunnel.scene, tunnel.camera);
 */

// ---- Timing measured from the reference (see analysis/ANALYSIS.md) -------
export const FPS = 25;
export const BEAT_FRAMES = 6; // one tunnel slice passes every 6 frames
export const LOOP_FRAMES = 36; // 6 beats = one seamless loop
export const LOOP_SECONDS = LOOP_FRAMES / FPS; // 1.44 s

// ---- Palette sampled from the GIF ------------------------------------------
export const PALETTE = {
  background: 0x000000,
  white: [1.0, 1.0, 1.0],
  red: [1.0, 0.0, 0.0],
  orange: [1.0, 0.54, 0.12],
  cyan: [0.0, 1.0, 1.0],
  lavender: [0.93, 0.72, 0.97],
};

const DESIGNS = 6; // slice designs cycle every 6 slices -> seamless loop
const VISIBLE_SLICES = 34; // how deep the tunnel goes
const SLICE_SPACING = 1.0;
// Fraction of "hot" (red) hexes per design. Designs 4,5,0 hold the big red
// rings seen in beats 3-4 of the reference.
const HOT_P = [0.08, 0.05, 0.03, 0.04, 0.09, 0.09];
// Designs whose big-hex ring is red: these ignite in beats 2,3,4 (frames
// 16, 22, 28) and give the big red rings of frames 17-35.
const BIG_HOT = [true, false, false, false, true, true];

// Roles stored per vertex
const ROLE_WHITE = 0;
const ROLE_GRAY = 1;
const ROLE_HOT = 2;
const ROLE_ACCENT = 3;
const ROLE_PULSE = 4;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 12 symmetry ops of D6: 6 rotations x (identity | mirror across x-axis). */
const SYM = [];
for (let r = 0; r < 6; r++) {
  const a = (r * Math.PI) / 3;
  const c = Math.cos(a);
  const s = Math.sin(a);
  SYM.push((x, y) => [c * x - s * y, s * x + c * y]);
  SYM.push((x, y) => [c * x + s * y, s * x - c * y]);
}

/**
 * Build one slice design: a list of ribbons
 * {x0,y0,z0,x1,y1,z1,w,role,shade} already expanded by D6 symmetry.
 */
function buildDesign(m) {
  const rnd = mulberry32(0x9e3779b1 ^ (m * 7919 + 13));
  const raw = [];
  const hotP = HOT_P[m];
  // Each slice is a ring of the tunnel wall seen head-on. Measured: a red
  // ring spans r=120..190 px when 1.33 slices ahead -> radius ~0.6..0.95.
  const RC = 0.7 + rnd() * 0.08; // radius of the big-hex ring
  const bigAxis = m % 2 === 0 ? 0 : Math.PI / 6; // big hexes on 0 or 30 deg axis
  const otherAxis = bigAxis === 0 ? Math.PI / 6 : 0;

  // flat-top hexagon vertex k (pointy left/right, like the centre hole)
  const hv = (cx, cy, r, k) => [
    cx + r * Math.cos((k * Math.PI) / 3),
    cy + r * Math.sin((k * Math.PI) / 3),
  ];

  const pickRole = () => {
    const u = rnd();
    if (u < hotP) return [ROLE_HOT, rnd()];
    if (u < hotP + 0.16) return [ROLE_GRAY, 0.3 + rnd() * 0.5];
    if (u < hotP + 0.47) return [ROLE_PULSE, 1];
    return [ROLE_WHITE, 1];
  };

  const addEdge = (p0, p1, z0, z1, w, role, shade, t0 = 0, t1 = 1, ext = 0) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const L = Math.hypot(dx, dy) || 1;
    const e0 = t0 === 0 ? -ext / L : t0;
    const e1 = t1 === 1 ? 1 + ext / L : t1;
    raw.push({
      x0: p0[0] + dx * e0,
      y0: p0[1] + dy * e0,
      z0: z0 + (z1 - z0) * e0,
      x1: p0[0] + dx * e1,
      y1: p0[1] + dy * e1,
      z1: z0 + (z1 - z0) * e1,
      w,
      role,
      shade,
    });
  };

  const polar = (R, th) => [R * Math.cos(th), R * Math.sin(th)];

  // A broken flat-top hexagon outline (edges dropped / cut, tapered in z)
  const addHex = (cx, cy, r, w, role, shade, dropP = 0.25, cutP = 0.45) => {
    const vz = [0, 1, 2, 3, 4, 5].map(() => (rnd() - 0.5) * 0.22);
    for (let k = 0; k < 6; k++) {
      if (rnd() < dropP) continue;
      const p0 = hv(cx, cy, r, k);
      const p1 = hv(cx, cy, r, k + 1);
      let t0 = 0;
      let t1 = 1;
      if (rnd() < cutP) {
        if (rnd() < 0.5) t0 = 0.12 + rnd() * 0.4;
        else t1 = 0.48 + rnd() * 0.4;
      }
      addEdge(p0, p1, vz[k], vz[(k + 1) % 6], w, role, shade, t0, t1, w * 0.29);
    }
  };

  // 1) Ring of big hexes on one symmetry axis (-> 6 big hexes per slice)
  {
    const [cx, cy] = polar(RC, bigAxis);
    const s = RC * (0.34 + rnd() * 0.1);
    const hr = rnd();
    const role = BIG_HOT[m] ? [ROLE_HOT, hr] : pickRole();
    const w = 0.02 + rnd() * 0.008;
    // red rings in the GIF are thinner and more broken than white ones
    if (role[0] === ROLE_HOT) addHex(cx, cy, s, w * 0.55, role[0], role[1], 0.3, 0.55);
    else addHex(cx, cy, s, w, role[0], role[1], 0.15, 0.4);
    if (rnd() < 0.6) {
      const r2 = pickRole();
      addHex(cx, cy, s * (0.5 + rnd() * 0.15), w * 0.75, r2[0], r2[1]);
    }
    if (rnd() < 0.5) {
      const r3 = pickRole();
      addHex(cx, cy, s * 0.28, w * 0.6, r3[0], r3[1], 0.4, 0.3);
    }
  }
  // 2) Medium hexes on the other axis, inner and outer
  for (const f of [0.62 + rnd() * 0.08, 1.15 + rnd() * 0.15]) {
    if (rnd() < 0.25) continue;
    const [cx, cy] = polar(RC * f, otherAxis);
    const s = RC * (0.12 + rnd() * 0.1) * f;
    const role = pickRole();
    addHex(cx, cy, s, 0.012 + rnd() * 0.006, role[0], role[1], 0.3, 0.5);
  }
  // 3) Off-axis medium/small hexes (become mirrored pairs)
  const nOff = 1 + Math.floor(rnd() * 2);
  for (let i = 0; i < nOff; i++) {
    const R = RC * (0.62 + rnd() * 0.75);
    const th = (0.15 + rnd() * 0.7) * (Math.PI / 6);
    const [cx, cy] = polar(R, th);
    const s = R * (0.07 + rnd() * 0.08);
    const role = pickRole();
    addHex(cx, cy, s, 0.008 + rnd() * 0.006, role[0], role[1], 0.35, 0.5);
  }
  // 4) Accent brackets: little "L"/chevron corners (cyan / lavender)
  const nAcc = 4 + Math.floor(rnd() * 3);
  for (let i = 0; i < nAcc; i++) {
    const R = RC * (0.6 + rnd() * 0.8);
    const th = rnd() * (Math.PI / 6);
    const [cx, cy] = polar(R, th);
    const r = R * (0.05 + rnd() * 0.04);
    const k = Math.floor(rnd() * 6);
    const v = hv(cx, cy, r, k);
    const pa = hv(cx, cy, r, k - 1);
    const pb = hv(cx, cy, r, k + 1);
    const w = 0.006 + rnd() * 0.004;
    const sh = rnd();
    addEdge(v, [(v[0] + pa[0]) / 2, (v[1] + pa[1]) / 2], 0, 0, w, ROLE_ACCENT, sh, 0, 1, w * 0.3);
    addEdge(v, [(v[0] + pb[0]) / 2, (v[1] + pb[1]) / 2], 0, 0, w, ROLE_ACCENT, sh, 0, 1, w * 0.3);
  }
  // 5) Short bars parallel to the axes (the straight "spokes" / ticks)
  const nBar = 1 + Math.floor(rnd() * 2);
  for (let i = 0; i < nBar; i++) {
    const th = rnd() < 0.5 ? 0 : Math.PI / 6;
    const r0 = RC * (0.55 + rnd() * 0.9);
    const len = RC * (0.06 + rnd() * 0.18);
    const off = RC * (0.03 + rnd() * 0.12);
    const c = Math.cos(th);
    const s = Math.sin(th);
    const p0 = [c * r0 - s * off, s * r0 + c * off];
    const p1 = [c * (r0 + len) - s * off, s * (r0 + len) + c * off];
    const [role, shade] = pickRole();
    addEdge(p0, p1, (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.2, 0.011 + rnd() * 0.009, role, shade);
  }

  // D6 symmetrisation -> kaleidoscope
  const out = [];
  for (const e of raw) {
    for (const f of SYM) {
      const [x0, y0] = f(e.x0, e.y0);
      const [x1, y1] = f(e.x1, e.y1);
      out.push({ ...e, x0, y0, x1, y1 });
    }
  }
  return out;
}

function designGeometry(THREE, ribbons) {
  const n = ribbons.length;
  const pos = new Float32Array(n * 4 * 3);
  const nrm = new Float32Array(n * 4 * 2);
  const role = new Float32Array(n * 4);
  const shade = new Float32Array(n * 4);
  const idx = new Uint32Array(n * 6);
  ribbons.forEach((e, i) => {
    const dx = e.x1 - e.x0;
    const dy = e.y1 - e.y0;
    const L = Math.hypot(dx, dy) || 1;
    const nx = (-dy / L) * e.w * 0.5;
    const ny = (dx / L) * e.w * 0.5;
    // centre-line points; the vertex shader pushes them out by aNormal
    const v = [
      [e.x0, e.y0, e.z0],
      [e.x0, e.y0, e.z0],
      [e.x1, e.y1, e.z1],
      [e.x1, e.y1, e.z1],
    ];
    const nv = [[nx, ny], [-nx, -ny], [nx, ny], [-nx, -ny]];
    v.forEach((p, k) => {
      pos.set(p, (i * 4 + k) * 3);
      nrm.set(nv[k], (i * 4 + k) * 2);
      role[i * 4 + k] = e.role;
      shade[i * 4 + k] = e.shade;
    });
    const b = i * 4;
    idx.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], i * 6);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aNormal", new THREE.BufferAttribute(nrm, 2));
  g.setAttribute("aRole", new THREE.BufferAttribute(role, 1));
  g.setAttribute("aShade", new THREE.BufferAttribute(shade, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  return g;
}

const vert = /* glsl */ `
  attribute vec2 aNormal;   // half-width offset in the slice plane
  attribute float aRole;
  attribute float aShade;
  uniform float uPxPerWorld; // reference px (540 frame) per world unit at d=1
  uniform float uMinHalfPx;  // far lines never get thinner than this
  varying float vRole;
  varying float vShade;
  void main() {
    vRole = aRole;
    vShade = aShade;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float d = max(-mv.z, 1e-3);
    float halfPx = length(aNormal) * uPxPerWorld / d;
    float widen = max(1.0, uMinHalfPx / max(halfPx, 1e-4));
    mv.xy += (mat3(modelViewMatrix) * vec3(aNormal * widen, 0.0)).xy;
    gl_Position = projectionMatrix * mv;
  }
`;

const frag = /* glsl */ `
  uniform float uRedOn;     // 0 during the frames 12-15 "white-out"
  uniform float uFlash;     // orange ignition flash for this slice
  uniform float uAccentMode;// 0 cyan, 1 lavender, 2 hidden
  uniform float uPulse;     // 0..1 gray->white pulse (beats 4,5)
  uniform vec3 uWhite, uRed, uOrange, uCyan, uLav;
  varying float vRole;
  varying float vShade;
  void main() {
    vec3 c = uWhite;
    int r = int(vRole + 0.5);
    if (r == 1) {
      c = vec3(vShade);
    } else if (r == 2) {
      c = mix(uWhite * 0.96, uRed, uRedOn);
      // only part of the hot ring catches the orange flash
      c = mix(c, uOrange, uFlash * step(0.3, vShade));
    } else if (r == 3) {
      if (uAccentMode < 0.5) c = uCyan;
      else if (uAccentMode < 1.5) {
        if (vShade < 0.62) discard; // fewer lavender bits than cyan
        c = uLav;
      } else discard;
    } else if (r == 4) {
      c = mix(vec3(0.5), uWhite, uPulse);
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;

/**
 * Global colour state for a given frame (float, 25 fps).
 * Exported so the analysis table and tests can check it.
 */
export function colorState(frame) {
  const F = ((frame % LOOP_FRAMES) + LOOP_FRAMES) % LOOP_FRAMES;
  const beat = Math.floor(F / BEAT_FRAMES);
  const local = F - beat * BEAT_FRAMES;
  const redOn = F >= 12 && F < 15.5 ? 0 : 1;
  const accentMode = beat <= 1 ? 0 : beat <= 3 ? 1 : 2;
  // gray->white pulse at the start of beats 4 and 5
  const pulse = beat >= 4 ? Math.min(1, local / 2.5) : 1;
  // orange flash centred on beat-local frame 4
  const flash = Math.exp(-Math.pow((local - 4.05) / 0.6, 2));
  return { F, beat, local, redOn, accentMode, pulse, flash };
}

export function createHexTunnel(THREE, opts = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.background);

  const camera = new THREE.PerspectiveCamera(90, opts.aspect ?? 1, 0.02, 200);

  const geos = [];
  for (let m = 0; m < DESIGNS; m++) geos.push(designGeometry(THREE, buildDesign(m)));

  // opts.palette may override any colour as [r,g,b] (0..1) or "#rrggbb"
  const col = (k) => {
    const v = opts.palette?.[k] ?? PALETTE[k];
    if (typeof v === "string") {
      const c = new THREE.Color(v);
      return new THREE.Vector3(c.r, c.g, c.b);
    }
    return new THREE.Vector3(...v);
  };
  const common = {
    uWhite: { value: col("white") },
    uRed: { value: col("red") },
    uOrange: { value: col("orange") },
    uCyan: { value: col("cyan") },
    uLav: { value: col("lavender") },
    uRedOn: { value: 1 },
    uAccentMode: { value: 0 },
    uPulse: { value: 1 },
    uPxPerWorld: { value: 270 }, // fov 90 -> tan(45)=1 -> 270 px at d=1
    uMinHalfPx: { value: 0.6 },
  };

  const slices = [];
  for (let i = 0; i < VISIBLE_SLICES + 2; i++) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...common, uFlash: { value: 0 } },
      vertexShader: vert,
      fragmentShader: frag,
      side: THREE.DoubleSide,
      depthTest: true,
      depthWrite: true,
    });
    const mesh = new THREE.Mesh(geos[0], mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    slices.push(mesh);
  }

  // Fixed screen-space black hexagon at the vanishing point (r = 12px / 270)
  const holeShape = new THREE.Shape();
  for (let k = 0; k <= 6; k++) {
    const x = Math.cos((k * Math.PI) / 3);
    const y = Math.sin((k * Math.PI) / 3);
    k ? holeShape.lineTo(x, y) : holeShape.moveTo(x, y);
  }
  const hole = new THREE.Mesh(
    new THREE.ShapeGeometry(holeShape),
    new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false })
  );
  const HOLE_Z = 0.05;
  const holeNdc = 12 / 270;
  hole.scale.setScalar(holeNdc * HOLE_Z * Math.tan((camera.fov * Math.PI) / 360));
  hole.position.set(0, 0, -HOLE_Z);
  hole.renderOrder = 999;
  camera.add(hole);
  scene.add(camera);

  function update(t) {
    const frame = t * FPS;
    const st = colorState(frame);
    const camPos = (frame / BEAT_FRAMES) * SLICE_SPACING; // distance travelled
    camera.position.set(0, 0, -camPos);
    camera.lookAt(0, 0, -camPos - 1);
    common.uRedOn.value = st.redOn;
    common.uAccentMode.value = st.accentMode;
    common.uPulse.value = st.pulse;

    // the slice that ignites is the one ~1.33 units ahead at local frame 4
    const beatAbs = Math.floor(frame / BEAT_FRAMES);
    const igniteK = beatAbs + 2;
    const first = Math.floor(camPos / SLICE_SPACING) + 1;
    slices.forEach((mesh, i) => {
      const k = first + i - 1;
      const z = -k * SLICE_SPACING;
      const d = camPos - k * SLICE_SPACING; // negative = in front
      mesh.visible = -d > 0.03 && -d < VISIBLE_SLICES;
      mesh.position.z = z;
      mesh.geometry = geos[((k % DESIGNS) + DESIGNS) % DESIGNS];
      mesh.material.uniforms.uFlash.value = k === igniteK ? st.flash : 0;
    });
  }

  function dispose() {
    geos.forEach((g) => g.dispose());
    slices.forEach((s) => s.material.dispose());
  }

  return { scene, camera, update, dispose };
}
