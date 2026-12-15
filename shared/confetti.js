/**
 * Confetti burst for Pakej Rose babak 6 (gift box opens).
 * Pure function of time: update(t) places every piece from closed-form
 * ballistics, so any frame can be rendered in any order (Remotion and
 * HyperFrames give identical frames). Pixel space: x 0..1080, y 0..1920
 * (y down), drawn with an orthographic camera on a transparent canvas.
 */
const COLORS = ["#FFD200", "#2B713F", "#D94F70", "#C8102E", "#3BB273", "#1E88E5", "#F8A5C2"];
export const CONFETTI_LIFE = 3.2; // s

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createConfetti(THREE, opts = {}) {
  const width = opts.width || 1080;
  const height = opts.height || 1920;
  const count = opts.count || 260;
  const origin = opts.origin || [540, 900];
  const rnd = mulberry32(opts.seed || 20261215);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, width, 0, -height, -2000, 2000);
  camera.position.z = 1000;

  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const P = [];
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.25; // upward fan
    const sp = 900 + rnd() * 1500; // px/s
    P.push({
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      w: 14 + rnd() * 14,
      h: 22 + rnd() * 18,
      rz: rnd() * Math.PI * 2,
      wz: (rnd() - 0.5) * 14,
      wx: 4 + rnd() * 10,
      ph: rnd() * Math.PI * 2,
      sway: 20 + rnd() * 50,
      delay: rnd() * 0.06,
      drag: 2.2 + rnd() * 1.6,
    });
    col.set(COLORS[i % COLORS.length]);
    mesh.setColorAt(i, col);
  }
  scene.add(mesh);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const G = 1400; // px/s^2

  /** tau = seconds since the burst (negative or past life = nothing shows) */
  function update(tau) {
    let visible = 0;
    for (let i = 0; i < count; i++) {
      const p = P[i];
      const s = tau - p.delay;
      if (s < 0 || s > CONFETTI_LIFE) {
        scl.set(0, 0, 0);
        m.compose(pos.set(-9999, 0, 0), q, scl);
        mesh.setMatrixAt(i, m);
        continue;
      }
      visible++;
      // velocity with linear drag k: x(s) = v/k (1 - e^-ks); gravity reaches terminal speed G/k
      const k = p.drag;
      const ek = 1 - Math.exp(-k * s);
      const x = origin[0] + (p.vx / k) * ek + Math.sin(p.ph + s * 5) * p.sway * Math.min(1, s * 2);
      const y = origin[1] + (p.vy / k) * ek + (G / k) * (s - ek / k);
      e.set(s * p.wx, s * p.wx * 0.6, p.rz + s * p.wz);
      q.setFromEuler(e);
      const fade = Math.min(1, (CONFETTI_LIFE - s) / 0.5);
      scl.set(p.w * fade, p.h * fade, 1);
      m.compose(pos.set(x, -y, 0), q, scl);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return visible;
  }

  return { scene, camera, update };
}
