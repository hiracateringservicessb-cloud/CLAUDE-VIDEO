// Frame-accurate timelines measured from the reference carousel (30 fps).
// Every function is a pure function of the frame number.
import { track, clamp, smooth, noise1, lerp, ease } from "./util.js";

export const FPS = 30;

/* =========================================================================
 * Slide 1 — Studio reveal (181 frames, 6.03 s)
 *  f0-11   empty lavender cyclorama, top-lit vignette
 *  f12-32  case rolls in from the left on red casters, turns to face camera
 *  f32-56  key light dies -> rim-lit silhouette (handle up)
 *  f90     CUT: warm flash, backdrop ramps to orange by f100
 *  f91-97  case leaps, tilts ~35 deg, casters spin
 *  f103-119 monster wheels pop out of the casters one by one, flame livery
 *           wipes on, chrome exhausts grow
 *  f122-136 falls and lands (suspension squash), bounces f142-150
 *  f158-172 drives off to the right, f172-180 empty orange
 * ========================================================================= */
const S1 = {
  x: track([[8, -1.55], [18, -0.4, "outQuad"], [32, 0, "outCubic"], [89, 0]]),
  yaw: track([[8, -1.15], [32, -0.48, "outCubic"], [52, -0.14, "inOutSine"], [89, -0.08]]),
  camZ: track([[0, 3.55], [89, 3.3, "inOutSine"]]),
  key: track([[0, 0], [12, 34, "outQuad"], [30, 34], [56, 0.6, "inOutSine"]]),
  // phase B (after the cut)
  bx: track([[90, 0], [104, 0.03], [130, 0.06], [136, 0.05], [154, 0.05], [166, 0.55, "inQuad"], [174, 2.2, "linear"]]),
  by: track([
    [90, 0], [97, 0.36, "outCubic"], [106, 0.44, "outQuad"], [122, 0.4, "inOutSine"],
    [136, 0, "inQuad"], [145, 0.03, "outQuad"], [150, 0, "inQuad"],
  ]),
  roll: track([[90, 0], [96, 0.62, "outCubic"], [106, 0.52], [118, 0.3], [131, 0.04], [136, 0], [160, 0], [165, 0.07, "outQuad"], [175, 0.02]]),
  byaw: track([[90, 0], [100, 0.06], [120, 0.28], [136, 0.36], [175, 0.36]]),
  pitch: track([[90, 0], [97, 0.12], [118, 0.05], [136, 0]]),
  compress: track([[133, 0], [137, 1, "outQuad"], [142, 0.15, "inOutSine"], [146, 0.4], [151, 0]]),
  fire: () => 0, // no exhaust flames in slide 1 of the reference
};

function backdropStudio(f) {
  // sRGB colours sampled from the reference frames
  const A = { top: [92, 94, 122], center: [214, 216, 228], edge: [100, 102, 132], near: [22, 22, 32], far: [150, 152, 172], hot: [0, 0, 0], hotAmt: 0 };
  const FLASH = { top: [252, 214, 178], center: [255, 236, 214], edge: [251, 196, 150], near: [236, 160, 96], far: [252, 210, 168], hot: [255, 246, 236], hotAmt: 0.5 };
  const B = { top: [178, 80, 22], center: [244, 140, 66], edge: [196, 78, 30], near: [120, 52, 30], far: [206, 110, 64], hot: [255, 178, 110], hotAmt: 0.3 };
  if (f < 90) return A;
  const k = ease.outCubic(clamp((f - 90) / 10));
  const mix = (a, b) => a.map((v, i) => lerp(v, b[i], k));
  return {
    top: mix(FLASH.top, B.top), center: mix(FLASH.center, B.center), edge: mix(FLASH.edge, B.edge),
    near: mix(FLASH.near, B.near), far: mix(FLASH.far, B.far), hot: mix(FLASH.hot, B.hot),
    hotAmt: lerp(FLASH.hotAmt, B.hotAmt, k),
  };
}

export function studioReveal(f) {
  const t = f / FPS;
  if (f < 90) {
    const x = S1.x(f);
    return {
      set: "studio",
      env: "studioDark",
      envIntensity: lerp(0.55, 0.4, smooth(30, 56, f)),
      floorReflect: 0.1,
      backdrop: backdropStudio(f),
      lights: { key: S1.key(f) * 0.35, keyColor: "#ffb860", keyPos: [-2.4, 1.5, 2.6], rim: 110, rimColor: "#ffd9a8", fill: lerp(0, 2.2, smooth(30, 56, f)) },
      camera: { pos: [0, 0.13, S1.camZ(f)], target: [0, 0.13 + S1.camZ(f) * 0.066, 0], fov: 30 },
      wallZ: -0.32,
      vehicle: {
        visible: x > -1.5,
        x, y: 0, z: 0, yaw: S1.yaw(f), roll: 0, pitch: 0,
        handle: 1, grow: [0, 0, 0, 0], livery: 0, exhaust: 0, fire: 0,
        casterSpin: (x + 1.55) / 0.021, spin: 0, time: t,
      },
    };
  }
  const x = S1.bx(f);
  const g = (a) => track([[a + 4, 0], [a + 10, 1, "linear"]])(f);
  const airSpin = clamp(f - 103, 0, 33) * 0.45;
  return {
    set: "studio",
    env: "studioWarm",
    envIntensity: lerp(1.2, 0.55, smooth(90, 100, f)),
    floorReflect: 0.06,
    backdrop: backdropStudio(f),
    lights: {
      key: lerp(70, 26, smooth(90, 100, f)), keyColor: "#ffe9cc", keyPos: [-2.0, 2.4, 3.0],
      rim: 30, rimColor: "#ffc890", fill: 0,
    },
    camera: { pos: [0, 0.13, 3.7], target: [0, 0.13 + 3.7 * 0.052, 0], fov: 30 },
    wallZ: -0.3,
    vehicle: {
      visible: x < 2.5,
      x, y: S1.by(f), z: 0, yaw: S1.byaw(f), roll: S1.roll(f), pitch: S1.pitch(f),
      handle: 0,
      grow: [g(103), g(110), g(106), g(113)],
      livery: track([[115, 0], [120, 1, "outQuad"]])(f),
      exhaust: track([[116, 0], [122, 1, "linear"]])(f),
      fire: S1.fire(f),
      casterSpin: (f - 90) * 0.9,
      spin: airSpin + (x - 0.05) / 0.14,
      compress: S1.compress(f),
      time: t,
    },
  };
}

/* =========================================================================
 * Slides 2-3 — hero portrait (stills in the reference) as a 4 s turntable
 * on the pale grey studio, exhaust flames licking.
 * ========================================================================= */
export function hero(f) {
  const t = f / FPS;
  const yaw = lerp(0.85, -0.55, ease.inOutSine(clamp(f / 119)));
  return {
    set: "studio",
    env: "studioLight",
    envIntensity: 0.55,
    backdrop: { top: [214, 214, 217], center: [232, 232, 234], edge: [205, 205, 209], near: [196, 196, 200], far: [226, 226, 229], hot: [255, 255, 255], hotAmt: 0.1 },
    floorReflect: 0.08,
    lights: { key: 18, keyColor: "#fff6ec", keyPos: [-1.8, 2.4, 2.6], rim: 6, rimColor: "#ffffff", fill: 3 },
    camera: { pos: [0.0, 0.3, 2.15], target: [0, 0.4, 0], fov: 30 },
    vehicle: {
      visible: true, x: 0, y: 0, z: 0, yaw, roll: 0, pitch: 0,
      handle: 0, grow: [1, 1, 1, 1], livery: 1, exhaust: 1,
      fire: 0.55 + 0.45 * Math.max(0, noise1(t * 3.1, 7)),
      spin: 0, compress: 0.05 + 0.03 * Math.sin(t * 9), time: t,
    },
  };
}

/* =========================================================================
 * Slide 4 — donuts around a wet-floor sign (locked-off wide shot).
 * Measured: one orbit = 89 frames (2.97 s); clip = 4 orbits (356 frames).
 * Orbit order seen on screen: right -> behind sign -> left -> front -> right.
 * ========================================================================= */
export const DONUT_PERIOD = 89;
export function donuts(f) {
  const t = f / FPS;
  const phi = (2 * Math.PI * (f % DONUT_PERIOD)) / DONUT_PERIOD;
  const c = [-0.3, -0.05];
  const R = 0.66;
  const x = c[0] + R * Math.cos(phi);
  const z = c[1] - 0.8 * R * Math.sin(phi);
  const drift = 0.55;
  const burst = (p) => Math.exp(-Math.pow(((f % DONUT_PERIOD) - p) / 4, 2));
  return {
    set: "airport",
    env: "airport",
    envIntensity: 1.0,
    floorReflect: 0.5,
    skid: 1,
    skidCenter: c,
    lights: { key: 0, rim: 0, fill: 0, sun: 1 },
    camera: { pos: [0.25, 1.0, 5.9], target: [0.1, 0.62, 0], fov: 30 },
    wetSign: { pos: [-0.3, 0, -0.05], yaw: 0.25 },
    vehicle: {
      visible: true, x, y: 0, z,
      yaw: phi + Math.PI / 2 + drift,
      roll: -0.06, pitch: 0,
      handle: 0, grow: [1, 1, 1, 1], livery: 1, exhaust: 1,
      fire: clamp(burst(22) + burst(52) + burst(78)) + 0.12,
      steer: 0.42, spin: f * 0.55, compress: 0.25 + 0.06 * Math.sin(t * 13), time: t,
    },
  };
}

/* =========================================================================
 * Slide 5 — airport run (475 frames, 15.83 s), six shots:
 *  A f0-91    low dolly past the seats, yellow case waiting, handle up
 *  B f92-205  case leaps, morphs in mid-air, lands, roars off past the jet
 *  C f206-230 low close-up tracking the wheels, ceiling lights streaking
 *  D f231-320 locked shot on the travel poster: slow-mo jump across it
 *  E f321-350 hard landing off the baggage carousel, camera shake
 *  F f351-475 drives at camera, wheelie, swerves and jumps out frame right
 * ========================================================================= */
const RUN = {
  aCamX: track([[0, -2.6], [91, -0.15, "outCubic"]]),
  aCamZ: track([[0, 5.6], [45, 4.4, "outQuad"], [91, 3.6, "inOutSine"]]),
  bx: track([[92, 0], [134, 0.12], [150, 0.45, "inQuad"], [205, 3.2, "linear"]]),
  by: track([[92, 0], [100, 0.5, "outCubic"], [118, 0.56, "outQuad"], [134, 0, "inQuad"], [140, 0.03, "outQuad"], [145, 0, "inQuad"]]),
  broll: track([[92, 0], [99, 0.55, "outCubic"], [114, 0.32], [130, 0.04], [134, 0]]),
  byaw: track([[92, 0], [134, 0.4], [150, 0.25], [205, 0.18]]),
  dx: track([[231, 18.3], [320, 21.3, "linear"]]),
  dy: track([[231, 2.55], [275, 3.0, "outQuad"], [320, 2.7, "inQuad"]]),
  ex: track([[321, 30.9], [334, 30.25, "linear"], [350, 29.95, "outQuad"]]),
  ey: track([[321, 0.85], [334, 0, "inQuad"], [338, 0.04, "outQuad"], [342, 0, "inQuad"]]),
  ez: track([[321, -0.7], [334, 0.05, "linear"], [350, 0.3, "outQuad"]]),
  fx: track([[351, 39.3], [395, 39.9, "inOutSine"], [425, 40.6], [445, 41.6, "inQuad"], [475, 43.2]]),
  fz: track([[351, -0.6], [395, 0.15, "inOutSine"], [425, 0.25], [475, 0.1]]),
  fy: track([[351, 0], [430, 0], [445, 0.5, "outQuad"], [475, 1.3, "linear"]]),
  fyaw: track([[351, -0.55], [395, -0.35], [415, 0.1], [440, 0.35], [475, 0.6]]),
  froll: track([[351, 0], [383, 0], [390, 0.3, "outQuad"], [402, 0.28], [410, 0, "inQuad"], [430, 0], [445, -0.4], [475, -0.9]]),
};

export function airportRun(f) {
  const t = f / FPS;
  const base = {
    set: "airport", env: "airport", envIntensity: 1.0, floorReflect: 0.5, skid: 0,
    lights: { key: 0, rim: 0, fill: 0, sun: 1 },
  };
  if (f <= 91) {
    const cx = RUN.aCamX(f), cz = RUN.aCamZ(f);
    return {
      ...base,
      camera: { pos: [cx, 0.16, cz], target: [cx * 0.25, 0.16 + cz * 0.07, 0], fov: 30 },
      vehicle: { visible: true, x: 0, y: 0, z: 0, yaw: 0.05, handle: 1, grow: [0, 0, 0, 0], livery: 0, exhaust: 0, fire: 0, casterSpin: 0, time: t },
    };
  }
  if (f <= 205) {
    const x = RUN.bx(f);
    const g = (a) => track([[a, 0], [a + 6, 1, "linear"]])(f);
    const camX = lerp(-0.15, 0, smooth(92, 120, f)) + Math.max(0, x - 0.45) * 0.8;
    const camZ = lerp(3.6, 4.6, smooth(92, 120, f));
    const fire = f < 140 ? track([[112, 0], [116, 1], [124, 0.2]])(f) : 0.35 + 0.65 * clamp(Math.max(0, noise1(t * 5, 2)) * 2);
    return {
      ...base,
      camera: { pos: [camX, 0.18, camZ], target: [camX + 0.2, 0.18 + camZ * 0.075, 0], fov: 30 },
      vehicle: {
        visible: true, x, y: RUN.by(f), z: 0, yaw: RUN.byaw(f), roll: RUN.broll(f), pitch: 0.05 * smooth(92, 100, f) * (1 - smooth(120, 134, f)),
        handle: 1 - smooth(92, 104, f), grow: [g(104), g(110), g(107), g(113)],
        livery: track([[110, 0], [117, 1, "outQuad"]])(f), exhaust: track([[112, 0], [119, 1, "linear"]])(f), fire,
        casterSpin: (f - 92) * 0.9, spin: clamp(f - 104, 0, 30) * 0.45 + (x - 0.12) / 0.14,
        compress: track([[132, 0], [135, 1, "outQuad"], [141, 0.1], [145, 0.35], [150, 0.1]])(f), time: t,
      },
    };
  }
  if (f <= 230) {
    const x = 6 + (f - 206) * 0.085;
    const shake = noise1(t * 30, 4) * 0.006;
    return {
      ...base,
      camera: { pos: [x - 0.62, 0.16 + shake, 0.78], target: [x + 0.3, 0.42, -0.1], fov: 38 },
      vehicle: {
        visible: true, x, y: 0, z: 0, yaw: 0.1, roll: 0.02 * Math.sin(t * 20), pitch: 0,
        handle: 0, grow: [1, 1, 1, 1], livery: 1, exhaust: 1, fire: 0.9, spin: x / 0.14,
        compress: 0.2 + 0.1 * noise1(t * 20, 1), time: t,
      },
    };
  }
  if (f <= 320) {
    const x = RUN.dx(f);
    return {
      ...base,
      camera: { pos: [19.75, 1.5, 9.8], target: [19.75, 2.95, 0], fov: 30 },
      vehicle: {
        visible: true, x, y: RUN.dy(f), z: 0.6, yaw: 0.25, roll: track([[231, 0.3], [320, -0.15]])(f), pitch: 0.12,
        handle: 0, grow: [1, 1, 1, 1], livery: 1, exhaust: 1, fire: 0.7 + 0.3 * noise1(t * 4, 9),
        spin: f * 0.12, compress: 0, wheelLift: [-0.02, -0.02, -0.02, -0.02], time: t,
      },
    };
  }
  if (f <= 350) {
    const shake = (1 - smooth(334, 350, f)) * smooth(331, 335, f);
    const sh = [noise1(t * 40, 1) * 0.03 * shake, noise1(t * 40, 2) * 0.03 * shake];
    return {
      ...base,
      camera: { pos: [29.55 + sh[0], 0.3 + sh[1], 3.7], target: [30.15, 0.55, 0], fov: 30 },
      vehicle: {
        visible: true, x: RUN.ex(f), y: RUN.ey(f), z: RUN.ez(f), yaw: track([[321, 2.7], [350, 2.35]])(f),
        roll: track([[321, -0.3], [334, 0], [350, 0]])(f), pitch: track([[321, 0.18], [334, 0]])(f),
        handle: 0, grow: [1, 1, 1, 1], livery: 1, exhaust: 1, fire: 0.8, spin: f * 0.5,
        compress: track([[332, 0], [335, 1, "outQuad"], [341, 0.1], [345, 0.4], [350, 0.15]])(f), time: t,
      },
    };
  }
  const x = RUN.fx(f), z = RUN.fz(f);
  const camX = lerp(39.6, 40.6, ease.inOutSine(clamp((f - 351) / 124)));
  return {
    ...base,
    camera: { pos: [camX, 0.2, 3.7], target: [lerp(camX, Math.min(x, 41.2), 0.55), 0.45, 0], fov: 30 },
    vehicle: {
      visible: true, x, y: RUN.fy(f), z, yaw: RUN.fyaw(f), roll: RUN.froll(f), pitch: 0,
      handle: 0, grow: [1, 1, 1, 1], livery: 1, exhaust: 1,
      fire: 0.4 + 0.6 * clamp(Math.max(0, noise1(t * 4, 5)) * 2), spin: f * 0.45,
      steer: track([[351, 0], [395, -0.3], [420, 0.35], [440, 0]])(f),
      compress: 0.15, time: t,
    },
  };
}

/* ========================================================================= */
export const COMPOSITIONS = {
  studioReveal: { frames: 181, fn: studioReveal },
  hero: { frames: 120, fn: hero },
  donuts: { frames: 356, fn: donuts },
  airportRun: { frames: 475, fn: airportRun },
};
// The whole carousel back to back (hard cuts, like swiping the pin).
export const SEQUENCE = [
  ["studioReveal", 0, 181],
  ["hero", 0, 120],
  ["donuts", 0, 178],
  ["airportRun", 0, 475],
];
COMPOSITIONS.full = {
  frames: SEQUENCE.reduce((a, s) => a + (s[2] - s[1]), 0),
  fn: (f) => {
    let o = 0;
    for (const [id, a, b] of SEQUENCE) {
      const n = b - a;
      if (f < o + n) return COMPOSITIONS[id].fn(a + f - o);
      o += n;
    }
    const [id, , b] = SEQUENCE[SEQUENCE.length - 1];
    return COMPOSITIONS[id].fn(b - 1);
  },
};
