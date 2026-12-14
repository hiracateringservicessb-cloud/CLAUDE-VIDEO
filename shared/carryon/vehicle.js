// Procedural hard-shell carry-on that morphs into a flame-painted monster truck.
//
// Local frame: origin on the ground under the case centre, +x = driving
// direction (front narrow face), big faces = +/-z (flame livery), +y up.
// Units are metres (case body 0.40 x 0.56 x 0.25).
import { clamp, lerp, ease, noise1 } from "./util.js";
import { flameTexture, tyreTextTexture, titaniumTexture } from "./textures.js";

export const BODY = { W: 0.4, H: 0.56, D: 0.25 };
const CASTER_Y = 0.07; // body bottom height on casters
const TRUCK_Y = 0.205; // body bottom height on monster wheels
const TYRE_R = 0.14;
const TYRE_HW = 0.056;
// wheel order: FR(+x,+z) RR(-x,+z) FL(+x,-z) RL(-x,-z)
const WHEELS = [
  { x: 1, z: 1 },
  { x: -1, z: 1 },
  { x: 1, z: -1 },
  { x: -1, z: -1 },
];

function roundedRect(THREE, w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Rounded slab, extruded along z, centred on its own origin. */
function slab(THREE, w, h, d, r, bevel) {
  const b = Math.min(bevel, d / 2 - 0.0005);
  const geo = new THREE.ExtrudeGeometry(roundedRect(THREE, w - 2 * b, h - 2 * b, Math.max(0.002, r - b)), {
    depth: Math.max(0.0005, d - 2 * b),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 5,
    curveSegments: 8,
  });
  geo.translate(0, 0, -(d - 2 * b) / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Shared materials + textures (created once, used by the real and mirrored rigs). */
export function createVehicleMaterials(THREE, opts = {}) {
  const yellow = new THREE.Color(opts.yellow || "#f59c00");
  const orange = new THREE.Color(opts.orange || "#ff5a0e");
  const shell = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.3,
    metalness: 0.0,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
  });
  // Shell colour: plain yellow as a suitcase; as a truck the front half turns
  // orange and the rear stays yellow (blend along local x).
  shell.userData.uMorph = { value: 0 };
  shell.onBeforeCompile = (sh) => {
    sh.uniforms.uMorph = shell.userData.uMorph;
    sh.uniforms.uYellow = { value: yellow };
    sh.uniforms.uOrange = { value: orange };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vLX;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLX = position.x;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vLX;\nuniform float uMorph;\nuniform vec3 uYellow;\nuniform vec3 uOrange;"
      )
      .replace(
        "vec4 diffuseColor = vec4( diffuse, opacity );",
        "vec3 truckCol = mix(uYellow, uOrange, smoothstep(-0.14, 0.02, vLX));\n" +
          "vec4 diffuseColor = vec4( diffuse * mix(uYellow, truckCol, uMorph), opacity );"
      );
  };
  shell.customProgramCacheKey = () => "carryon-shell";

  const black = new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.9, metalness: 0, envMapIntensity: 0.35 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 1 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.35, metalness: 0.9 });
  const casterRed = new THREE.MeshPhysicalMaterial({ color: 0xc4121f, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 });
  const spring = new THREE.MeshPhysicalMaterial({ color: 0xff6a1a, roughness: 0.3, metalness: 0.3, clearcoat: 1 });
  const titanium = new THREE.MeshStandardMaterial({ map: titaniumTexture(THREE), roughness: 0.18, metalness: 1 });
  const livery = new THREE.MeshPhysicalMaterial({
    map: flameTexture(THREE),
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    transparent: true,
    opacity: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const tyreText = new THREE.MeshStandardMaterial({
    map: tyreTextTexture(THREE, opts.tyreWord || "HIRA"),
    transparent: true,
    roughness: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const flame = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 }, uSeed: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime; uniform float uPower; uniform float uSeed;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main() {
        float x = 1.0 - vUv.x;           // 0 = nozzle, 1 = tip
        float y = (vUv.y - 0.5) * 2.0;
        float len = uPower;
        if (len <= 0.001) discard;
        float xx = x / len;
        float turb = n(vec2(x * 7.0 - uTime * 26.0, vUv.y * 3.0 + uSeed)) - 0.5;
        float width = pow(clamp(1.0 - xx, 0.0, 1.0), 0.75) * smoothstep(0.0, 0.08, xx) * 0.95;
        float d = abs(y + turb * 0.5 * xx);
        float a = smoothstep(width, width * 0.35, d) * smoothstep(1.0, 0.55, xx);
        float core = smoothstep(width * 0.55, 0.0, d) * smoothstep(0.65, 0.0, xx);
        vec3 col = mix(vec3(1.0, 0.42, 0.06), vec3(1.0, 0.82, 0.35), smoothstep(0.0, 0.7, a));
        col = mix(col, vec3(1.0, 0.97, 0.85), core);
        float flick = 0.75 + 0.25 * n(vec2(uTime * 18.0, uSeed));
        gl_FragColor = vec4(col * a * flick * 1.6, a * flick);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  return { shell, black, rubber, chrome, darkMetal, casterRed, spring, titanium, livery, tyreText, flame };
}

function buildWheel(THREE, m) {
  const g = new THREE.Group();
  // tyre carcass (lathe around y, then turned so the axle is z)
  const prof = [
    [0.078, -0.05], [0.1, -0.054], [0.118, -TYRE_HW], [0.131, -0.052], [0.138, -0.044],
    [TYRE_R, -0.03], [TYRE_R, 0.03], [0.138, 0.044], [0.131, 0.052], [0.118, TYRE_HW], [0.1, 0.054], [0.078, 0.05],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const tyreGeo = new THREE.LatheGeometry(prof, 56);
  tyreGeo.rotateX(Math.PI / 2);
  const tyre = new THREE.Mesh(tyreGeo, m.rubber);
  tyre.material.side = THREE.DoubleSide;
  g.add(tyre);

  // chevron tread lugs + shoulder lugs (instanced)
  const N = 22;
  const lugGeo = new THREE.BoxGeometry(0.03, 0.022, 0.05);
  const shGeo = new THREE.BoxGeometry(0.026, 0.03, 0.014);
  const lugs = new THREE.InstancedMesh(lugGeo, m.rubber, N * 2);
  const sh = new THREE.InstancedMesh(shGeo, m.rubber, N * 2);
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), q = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i < N; i++) {
    for (const s of [-1, 1]) {
      const a = ((i + (s > 0 ? 0.5 : 0)) / N) * Math.PI * 2;
      const rad = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      const tan = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
      const ax = new THREE.Vector3(0, 0, 1);
      M.makeBasis(tan, rad, ax);
      R.makeRotationY(s * 0.5);
      M.multiply(R);
      q.copy(rad).multiplyScalar(TYRE_R + 0.006).addScaledVector(ax, s * 0.024);
      M.setPosition(q);
      lugs.setMatrixAt(k, M);
      M.makeBasis(tan, rad, ax);
      q.copy(rad).multiplyScalar(0.137).addScaledVector(ax, s * 0.05);
      M.setPosition(q);
      sh.setMatrixAt(k, M);
      k++;
    }
  }
  g.add(lugs, sh);

  // sidewall lettering (outer side only, +z)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.078, 0.118, 64), m.tyreText);
  ring.position.z = 0.0575;
  g.add(ring);

  // deep-dish chrome rim with bead-lock ring and studs
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.1, 40, 1, true), m.darkMetal);
  dish.rotation.x = Math.PI / 2;
  g.add(dish);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.077, 40), m.darkMetal);
  hub.position.z = 0.004;
  g.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.04, 24), m.chrome);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.02;
  g.add(cap);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.004, 10, 48), m.darkMetal);
  lip.position.z = 0.05;
  g.add(lip);
  const bead = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.005, 8, 48), m.chrome);
  bead.position.z = 0.046;
  g.add(bead);
  const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042, 8, 6), m.chrome, 28);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    M.makeTranslation(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0.05);
    studs.setMatrixAt(i, M);
  }
  g.add(studs);
  return g;
}

function buildCaster(THREE, m) {
  const g = new THREE.Group();
  const house = new THREE.Mesh(slab(THREE, 0.038, 0.03, 0.038, 0.008, 0.004), m.black);
  house.position.y = -0.016;
  g.add(house);
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.03, 0.026), m.black);
  fork.position.y = -0.036;
  g.add(fork);
  const spin = new THREE.Group();
  spin.position.y = -0.044;
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 24), m.casterRed);
    w.rotation.z = Math.PI / 2;
    w.position.x = s * 0.0095;
    spin.add(w);
    const hubc = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 12), m.chrome);
    hubc.rotation.z = Math.PI / 2;
    hubc.position.x = s * 0.0105;
    spin.add(hubc);
  }
  g.add(spin);
  g.userData.spin = spin;
  return g;
}

function buildExhaust(THREE, m) {
  const g = new THREE.Group();
  const path = new THREE.CurvePath();
  const a = new THREE.Vector3(0.02, -0.11, 0.17);
  const b = new THREE.Vector3(0.02, 0.1, 0.17);
  const c = new THREE.Vector3(0.02, 0.15, 0.17);
  const d = new THREE.Vector3(-0.03, 0.15, 0.17);
  path.add(new THREE.LineCurve3(a, b));
  path.add(new THREE.QuadraticBezierCurve3(b, c, d));
  path.add(new THREE.LineCurve3(d, new THREE.Vector3(-0.09, 0.15, 0.17)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 48, 0.014, 14), m.chrome));
  // ribbed muffler coil
  const coil = new THREE.Group();
  coil.position.set(-0.135, 0.15, 0.17);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.095, 20), m.chrome);
  core.rotation.z = Math.PI / 2;
  coil.add(core);
  for (let i = 0; i < 9; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0045, 8, 24), m.chrome);
    r.rotation.y = Math.PI / 2;
    r.position.x = -0.04 + i * 0.01;
    coil.add(r);
  }
  g.add(coil);
  // twin titanium tips + flames
  const flames = [];
  [0.016, -0.016].forEach((dy, i) => {
    const tip = new THREE.Group();
    tip.position.set(-0.175, 0.15 + dy, 0.17 + (i ? -0.006 : 0.006));
    tip.rotation.z = -0.25; // points back and slightly up
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.011, 0.055, 20, 1, true), m.titanium);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.x = -0.027;
    tip.add(pipe);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.011, 16), m.black);
    inner.rotation.y = -Math.PI / 2;
    inner.position.x = -0.053;
    tip.add(inner);
    const fl = new THREE.Group();
    fl.position.x = -0.055;
    const mat = m.flame.clone();
    mat.uniforms = THREE.UniformsUtils.clone(m.flame.uniforms);
    mat.uniforms.uSeed.value = i * 3.7 + 1.3;
    for (let k = 0; k < 3; k++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), mat);
      p.geometry.translate(-0.11, 0, 0);
      // UV.x must run 0 at nozzle -> 1 at tip: plane uv.x runs -x..+x, flip.
      p.scale.x = 1;
      p.rotation.x = (k / 3) * Math.PI;
      fl.add(p);
    }
    fl.userData.mat = mat;
    tip.add(fl);
    flames.push(fl);
    g.add(tip);
  });
  g.userData.flames = flames;
  return g;
}

/**
 * Builds one rig. Call twice (real + mirrored reflection) with the same
 * materials and drive both with apply(state).
 */
export function buildVehicle(THREE, m) {
  const { W, H, D } = BODY;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // two hard shells + dark seam band
  const half = D / 2 - 0.004;
  for (const s of [1, -1]) {
    const shell = new THREE.Mesh(slab(THREE, W, H, half, 0.045, 0.016), m.shell);
    shell.position.set(0, H / 2, s * (0.004 + half / 2));
    shell.castShadow = true;
    body.add(shell);
    // vertical ribs (suitcase look; hidden under the flame livery)
    for (const rx of [-0.115, 0.115]) {
      const rib = new THREE.Mesh(slab(THREE, 0.014, H - 0.1, 0.008, 0.006, 0.003), m.shell);
      rib.position.set(rx, H / 2, s * (D / 2 + 0.001));
      rib.userData.rib = true;
      body.add(rib);
    }
    // flame livery decal
    const dec = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.052, H - 0.052), m.livery);
    dec.position.set(0, H / 2, s * (D / 2 + 0.0012));
    if (s < 0) {
      dec.rotation.y = Math.PI;
    }
    body.add(dec);
  }
  const seam = new THREE.Mesh(slab(THREE, W + 0.004, H + 0.004, 0.012, 0.045, 0.004), m.black);
  seam.position.set(0, H / 2, 0);
  body.add(seam);
  // rear narrow face: hinges
  for (const hy of [0.15, H - 0.15]) {
    const hinge = new THREE.Mesh(slab(THREE, 0.014, 0.075, 0.04, 0.004, 0.003), m.black);
    hinge.position.set(-W / 2 - 0.004, hy, 0);
    body.add(hinge);
  }
  // front narrow face: side handle + combination lock
  const sideHandle = new THREE.Mesh(slab(THREE, 0.026, 0.2, 0.03, 0.012, 0.006), m.black);
  sideHandle.position.set(W / 2 + 0.012, H * 0.58, 0.045);
  body.add(sideHandle);
  const lock = new THREE.Mesh(slab(THREE, 0.012, 0.1, 0.03, 0.006, 0.003), m.black);
  lock.position.set(W / 2 + 0.005, H * 0.55, -0.055);
  body.add(lock);
  const lockDot = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), m.casterRed);
  lockDot.position.set(W / 2 + 0.012, H * 0.55 + 0.04, -0.055);
  body.add(lockDot);
  // top carry handle + telescopic trolley handle
  const topHandle = new THREE.Mesh(slab(THREE, 0.15, 0.022, 0.03, 0.01, 0.005), m.black);
  topHandle.position.set(0, H + 0.022, 0.02);
  body.add(topHandle);
  for (const sx of [-0.065, 0.065]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.022, 0.02), m.black);
    post.position.set(sx, H + 0.01, 0.02);
    body.add(post);
  }
  const well = new THREE.Mesh(slab(THREE, 0.26, 0.012, 0.05, 0.01, 0.004), m.black);
  well.position.set(0, H + 0.002, -0.07);
  body.add(well);
  const trolley = new THREE.Group();
  trolley.position.set(0, H, -0.07);
  for (const sx of [-0.105, 0.105]) {
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.4, 0.01), m.black);
    rod.position.set(sx, -0.2, 0);
    trolley.add(rod);
  }
  const grip = new THREE.Mesh(slab(THREE, 0.25, 0.032, 0.036, 0.012, 0.007), m.black);
  grip.position.set(0, 0.012, 0);
  trolley.add(grip);
  body.add(trolley);

  // casters
  const casters = WHEELS.map((w) => {
    const c = buildCaster(THREE, m);
    c.position.set(w.x * 0.155, 0, w.z * 0.085);
    body.add(c);
    return c;
  });

  // monster wheels, springs, axles
  const wheels = WHEELS.map((w) => {
    const pivot = new THREE.Group(); // positioned/steered
    const spin = buildWheel(THREE, m);
    if (w.z < 0) spin.scale.z = -1; // lettering faces outward
    pivot.add(spin);
    pivot.userData.spin = spin;
    root.add(pivot);
    return pivot;
  });
  const springs = WHEELS.map((w) => {
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2 * 7;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.014, i / 120, Math.sin(a) * 0.014));
    }
    const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.0035, 6), m.spring);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 8), m.chrome);
    strut.position.y = 0.5;
    const grp = new THREE.Group();
    grp.add(sp, strut);
    grp.userData.w = w;
    root.add(grp);
    return grp;
  });
  const axles = [1, -1].map(() => {
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 12), m.darkMetal);
    ax.rotation.x = Math.PI / 2;
    root.add(ax);
    return ax;
  });
  const exhausts = [1, -1].map((s) => {
    const e = buildExhaust(THREE, m);
    e.position.z = s * -0.05;
    body.add(e);
    return e;
  });

  const ribs = [];
  body.traverse((o) => o.userData.rib && ribs.push(o));

  /**
   * state: { x,y,z, yaw,pitch,roll, handle, grow[4], livery, exhaust, fire,
   *          spin, casterSpin, steer, compress, time }
   */
  function apply(st) {
    const grow = st.grow || [0, 0, 0, 0];
    const gAvg = (grow[0] + grow[1] + grow[2] + grow[3]) / 4;
    root.position.set(st.x || 0, st.y || 0, st.z || 0);
    root.rotation.set(st.pitch || 0, st.yaw || 0, st.roll || 0, "YXZ");
    const bodyY = lerp(CASTER_Y, TRUCK_Y, ease.outCubic(clamp(gAvg))) - (st.compress || 0) * 0.05;
    body.position.y = bodyY;
    body.rotation.set(st.bodyPitch || 0, 0, st.bodyRoll || 0);
    body.scale.set(1, 1 - (st.squash || 0) * 0.06, 1);

    trolley.visible = (st.handle ?? 0) > 0.02;
    trolley.position.y = H + clamp(st.handle ?? 0) * 0.27;

    casters.forEach((c, i) => {
      const k = 1 - ease.outCubic(clamp(grow[i] * 1.6));
      c.scale.setScalar(Math.max(0.0001, k));
      c.visible = k > 0.01;
      c.userData.spin.rotation.x = st.casterSpin || 0;
    });

    wheels.forEach((p, i) => {
      const w = WHEELS[i];
      const gr = clamp(grow[i]);
      const s = gr <= 0 ? 0.0001 : Math.max(0.0001, ease.outBack(gr));
      const cx = w.x * 0.155, cy = bodyY - 0.04, cz = w.z * 0.085;
      const fx = w.x * 0.152, fy = TYRE_R, fz = w.z * 0.19;
      const e = ease.outCubic(gr);
      const bounce = (st.wheelLift && st.wheelLift[i]) || 0;
      p.position.set(lerp(cx, fx, e), lerp(cy, fy, e) + bounce, lerp(cz, fz, e));
      p.scale.setScalar(s);
      p.visible = gr > 0.001;
      p.rotation.y = w.x > 0 ? st.steer || 0 : 0;
      p.userData.spin.rotation.z = -(st.spin || 0);
    });

    springs.forEach((sp, i) => {
      const w = WHEELS[i];
      const gr = clamp(grow[i]);
      sp.visible = gr > 0.6;
      const top = bodyY + 0.01;
      const bot = wheels[i].position.y;
      sp.position.set(wheels[i].position.x - w.x * 0.03, bot, w.z * 0.115);
      sp.scale.set(1, Math.max(0.01, top - bot), 1);
    });
    axles.forEach((ax, j) => {
      const i = j === 0 ? 0 : 1;
      const gr = Math.min(clamp(grow[i]), clamp(grow[i + 2]));
      ax.visible = gr > 0.5;
      ax.position.set(wheels[i].position.x, wheels[i].position.y, 0);
      ax.scale.set(1, 0.38, 1);
    });

    const ex = ease.outBack(clamp(st.exhaust || 0));
    exhausts.forEach((e, j) => {
      e.visible = (st.exhaust || 0) > 0.001;
      const sz = Math.max(0.0001, ex) * 1.3;
      e.scale.set(sz, sz, j ? -sz : sz);
      e.userData.flames.forEach((fl, k) => {
        const n = 0.75 + 0.25 * noise1((st.time || 0) * 9 + k * 5 + j * 11, 3);
        const pw = clamp(st.fire || 0) * n;
        fl.userData.mat.uniforms.uPower.value = pw;
        fl.userData.mat.uniforms.uTime.value = st.time || 0;
        fl.visible = pw > 0.01;
        fl.scale.setScalar(0.6 + 0.6 * pw);
      });
    });

    const liv = clamp(st.livery || 0);
    ribs.forEach((r) => (r.visible = liv < 0.5));
    root.userData.bodyY = bodyY;
  }

  apply({});
  return { root, apply };
}

/** Shared-material setter: livery fade + shell colour blend (call once per frame). */
export function applyVehicleMaterials(m, st) {
  m.livery.opacity = clamp(st.livery || 0);
  m.livery.visible = m.livery.opacity > 0.002;
  m.shell.userData.uMorph.value = clamp(st.livery || 0);
}
