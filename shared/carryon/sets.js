// Sets: studio cyclorama, airport terminal, glossy reflective floor, env maps.
import { mulberry32 } from "./util.js";
import {
  tileTexture, skyTexture, signTexture, wetFloorTexture, posterTexture, screenTexture,
  skidTexture, fuselageTexture, blobTexture,
} from "./textures.js";

/* ------------------------------------------------------------------------ */
/* Studio cyclorama wall (unlit, exact colours sampled from the reference)  */
/* ------------------------------------------------------------------------ */
export function createStudioWall(THREE) {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uCenter: { value: new THREE.Color() },
    uEdge: { value: new THREE.Color() },
    uHot: { value: new THREE.Color() },
    uHotAmt: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP;
      uniform vec3 uTop, uCenter, uEdge, uHot; uniform float uHotAmt;
      void main(){
        // vP.x in [-6,6], vP.y in [0,6]: soft spot centred low on the wall
        float spot = exp(-pow(vP.x / 0.55, 2.0) - pow((vP.y - 0.22) / 0.62, 2.0));
        vec3 c = mix(uEdge, uCenter, spot);
        c = mix(c, uTop, smoothstep(0.35, 1.45, vP.y) * (1.0 - spot * 0.45));
        float hot = exp(-pow(vP.x / 0.7, 2.0) - pow((vP.y - 0.5) / 0.8, 2.0));
        c = mix(c, uHot, hot * uHotAmt);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6, 1, 1), mat);
  wall.geometry.translate(0, 3, 0);
  return { mesh: wall, uniforms };
}

/* ------------------------------------------------------------------------ */
/* Glossy floor: planar reflection (own minimal reflector, injected THREE)  */
/* ------------------------------------------------------------------------ */
export function createReflectiveFloor(THREE, { size = 60 } = {}) {
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType });
  const textureMatrix = new THREE.Matrix4();
  const uniforms = {
    tReflect: { value: rt.texture },
    textureMatrix: { value: textureMatrix },
    uMode: { value: 0 }, // 0 studio gradient, 1 airport tiles
    uNear: { value: new THREE.Color("#323242") },
    uFar: { value: new THREE.Color("#c9cbd8") },
    uHorizonZ: { value: -1.2 },
    uReflect: { value: 0.35 },
    uBlur: { value: 2.2 },
    uTiles: { value: tileTexture(THREE) },
    uSkid: { value: skidTexture(THREE) },
    uSkidAmt: { value: 0 },
    uSkidCenter: { value: new THREE.Vector2(0, 0) },
    uTexel: { value: new THREE.Vector2(1 / 512, 1 / 512) },
    uLight: { value: 1.0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform mat4 textureMatrix;
      varying vec4 vRefl; varying vec3 vW;
      void main(){
        vRefl = textureMatrix * vec4(position, 1.0);
        vW = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tReflect, uTiles, uSkid;
      uniform vec3 uNear, uFar; uniform float uHorizonZ, uReflect, uBlur, uMode, uSkidAmt, uLight;
      uniform vec2 uTexel, uSkidCenter;
      varying vec4 vRefl; varying vec3 vW;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
      void main(){
        vec2 uv = vRefl.xy / vRefl.w;
        // soft, glossy reflection (9 taps, wider further from the camera)
        float r = uBlur * (1.5 + 3.0 * clamp((cameraPosition.z - vW.z) / 8.0, 0.0, 1.0));
        vec3 refl = vec3(0.0);
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
          refl += texture2D(tReflect, uv + vec2(float(i), float(j)) * uTexel * r).rgb;
        refl = aces(refl / 9.0);
        vec3 base;
        float k = uReflect;
        if (uMode < 0.5) {
          // tangent of the depression angle: 0 at the horizon, grows toward the lens
          float dist = max(0.01, length(vW.xz - cameraPosition.xz));
          float dep = cameraPosition.y / dist;
          float d = pow(1.0 - clamp(dep / 0.14, 0.0, 1.0), 2.6);
          d = max(d, smoothstep(uHorizonZ + 0.35, uHorizonZ, vW.z));
          base = mix(uNear, uFar, d);
          base *= 1.0 - 0.35 * smoothstep(0.82, 0.97, d) * (1.0 - smoothstep(0.985, 1.0, d));
          base *= 0.75 + 0.25 * exp(-pow(vW.x / 1.2, 2.0));
        } else {
          vec3 tile = texture2D(uTiles, vW.xz / 2.4).rgb;
          // daylight pools through the glass + mullion shadows (diagonal)
          float s = fract((vW.x + vW.z * 0.55) / 1.8);
          float mull = smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.93, s);
          float pool = 0.82 + 0.25 * mull;
          float tran = smoothstep(-2.2, -1.6, vW.z) * smoothstep(-0.6, -1.2, vW.z);
          pool *= 1.0 - 0.18 * tran;
          base = tile * pool * uLight;
          vec2 sk = (vW.xz - uSkidCenter) / 2.6 + 0.5;
          if (sk.x > 0.0 && sk.x < 1.0 && sk.y > 0.0 && sk.y < 1.0) {
            float a = texture2D(uSkid, sk).a * uSkidAmt;
            base = mix(base, vec3(0.06), a);
          }
          float fres = pow(1.0 - abs(normalize(cameraPosition - vW).y), 3.0);
          k = uReflect * (0.35 + 0.65 * fres);
        }
        vec3 c = mix(base, refl, k);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  mesh.rotation.x = -Math.PI / 2;

  const virtualCamera = new THREE.PerspectiveCamera();
  const plane = new THREE.Plane(), normal = new THREE.Vector3(), refPos = new THREE.Vector3();
  const camPos = new THREE.Vector3(), rot = new THREE.Matrix4(), look = new THREE.Vector3();
  const clipPlane = new THREE.Vector4(), view = new THREE.Vector3(), target = new THREE.Vector3();
  const q = new THREE.Vector4(), size2 = new THREE.Vector2();

  mesh.onBeforeRender = (renderer, scene, camera) => {
    refPos.setFromMatrixPosition(mesh.matrixWorld);
    camPos.setFromMatrixPosition(camera.matrixWorld);
    rot.extractRotation(mesh.matrixWorld);
    normal.set(0, 0, 1).applyMatrix4(rot);
    view.subVectors(refPos, camPos);
    if (view.dot(normal) > 0) return;
    view.reflect(normal).negate().add(refPos);
    rot.extractRotation(camera.matrixWorld);
    look.set(0, 0, -1).applyMatrix4(rot).add(camPos);
    target.subVectors(refPos, look).reflect(normal).negate().add(refPos);
    virtualCamera.position.copy(view);
    virtualCamera.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal);
    virtualCamera.lookAt(target);
    virtualCamera.far = camera.far;
    virtualCamera.updateMatrixWorld();
    virtualCamera.projectionMatrix.copy(camera.projectionMatrix);
    textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    textureMatrix.multiply(virtualCamera.projectionMatrix);
    textureMatrix.multiply(virtualCamera.matrixWorldInverse);
    textureMatrix.multiply(mesh.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(normal, refPos);
    plane.applyMatrix4(virtualCamera.matrixWorldInverse);
    clipPlane.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = virtualCamera.projectionMatrix;
    q.x = (Math.sign(clipPlane.x) + pm.elements[8]) / pm.elements[0];
    q.y = (Math.sign(clipPlane.y) + pm.elements[9]) / pm.elements[5];
    q.z = -1.0;
    q.w = (1.0 + pm.elements[10]) / pm.elements[14];
    clipPlane.multiplyScalar(2.0 / clipPlane.dot(q));
    pm.elements[2] = clipPlane.x;
    pm.elements[6] = clipPlane.y;
    pm.elements[10] = clipPlane.z + 1.0 - 0.003;
    pm.elements[14] = clipPlane.w;

    renderer.getDrawingBufferSize(size2);
    const w = Math.max(64, Math.round(size2.x * 0.5)), h = Math.max(64, Math.round(size2.y * 0.5));
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    uniforms.uTexel.value.set(1 / w, 1 / h);

    mesh.visible = false;
    const prevRT = renderer.getRenderTarget();
    const prevShadow = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt);
    renderer.state.buffers.depth.setMask(true);
    if (renderer.autoClear === false) renderer.clear();
    renderer.render(scene, virtualCamera);
    renderer.shadowMap.autoUpdate = prevShadow;
    renderer.setRenderTarget(prevRT);
    const vp = camera.viewport;
    if (vp !== undefined) renderer.state.viewport(vp);
    mesh.visible = true;
  };
  return { mesh, uniforms };
}

/* ------------------------------------------------------------------------ */
/* Contact shadow                                                           */
/* ------------------------------------------------------------------------ */
export function createContactShadow(THREE) {
  const mat = new THREE.MeshBasicMaterial({
    map: blobTexture(THREE),
    transparent: true,
    depthWrite: false,
    color: 0x000000,
    toneMapped: false,
  });
  mat.alphaMap = mat.map;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 2;
  return m;
}

/* ------------------------------------------------------------------------ */
/* Airport terminal                                                         */
/* ------------------------------------------------------------------------ */
function seatRow(THREE, mats, n) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = new THREE.Group();
    s.position.x = i * 0.62;
    const pan = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.5), mats.leather);
    pan.position.set(0, 0.45, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.6, 0.07), mats.leather);
    back.position.set(0, 0.76, -0.25);
    back.rotation.x = -0.18;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.46), mats.steel);
    arm.position.set(0.3, 0.62, -0.02);
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.03), mats.steel);
    armPost.position.set(0.3, 0.52, 0.1);
    s.add(pan, back, arm, armPost);
    g.add(s);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(n * 0.62, 0.06, 0.08), mats.steel);
  beam.position.set(((n - 1) * 0.62) / 2, 0.36, -0.05);
  g.add(beam);
  for (const lx of [0.2, (n - 1) * 0.62 - 0.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), mats.steel);
    leg.position.set(lx, 0.18, -0.05);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.55), mats.steel);
    foot.position.set(lx, 0.01, -0.05);
    g.add(leg, foot);
  }
  return g;
}

function airliner(THREE, mats) {
  const g = new THREE.Group();
  const R = 2.0, L = 34;
  const fuseTex = fuselageTexture(THREE);
  fuseTex.center.set(0.5, 0.5);
  fuseTex.rotation = Math.PI / 2;
  const fuseMat = new THREE.MeshStandardMaterial({ map: fuseTex, roughness: 0.35, metalness: 0.1 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 40, 1, true), fuseMat);
  body.rotation.z = Math.PI / 2;
  g.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mats.white);
  nose.scale.set(1, 2.1, 1);
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = L / 2;
  g.add(nose);
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 2.2), mats.glassDark);
  cockpit.position.set(L / 2 + 2.3, 0.9, 0);
  cockpit.rotation.z = -0.5;
  g.add(cockpit);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(R, 0.45, 9, 40, 1, true), mats.white);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-L / 2 - 4.5, 0.7, 0);
  tail.scale.set(1, 1, 1);
  g.add(tail);
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(6.5, 0); finShape.lineTo(2.2, 8.5); finShape.lineTo(-0.6, 8.5); finShape.closePath();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.35, bevelEnabled: false }), mats.navy);
  fin.position.set(-L / 2 - 8.5, 1.4, -0.17);
  g.add(fin);
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0); wingShape.lineTo(6, 0); wingShape.lineTo(-2.5, 17); wingShape.lineTo(-4.2, 17); wingShape.closePath();
  for (const s of [1, -1]) {
    const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.35, bevelEnabled: false }), mats.wing);
    wing.rotation.x = s * Math.PI / 2;
    wing.position.set(0, -1.1, 0);
    wing.rotation.y = 0;
    g.add(wing);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.0, 4.2, 32), mats.white);
    eng.rotation.z = Math.PI / 2;
    eng.position.set(1.5, -2.0, s * 6.5);
    g.add(eng);
    const intake = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), mats.glassDark);
    intake.rotation.y = Math.PI / 2;
    intake.position.set(3.61, -2.0, s * 6.5);
    g.add(intake);
    const stab = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.2, bevelEnabled: false }), mats.wing);
    stab.scale.set(0.45, 0.38, 1);
    stab.rotation.x = s * Math.PI / 2;
    stab.position.set(-L / 2 - 6.5, 0.9, 0);
    g.add(stab);
  }
  // landing gear
  for (const [x, z] of [[L / 2 - 1, 0], [-2, 2.5], [-2, -2.5]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.2, 8), mats.steel);
    leg.position.set(x, -R - 0.9, z);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 20), mats.tyre);
    tyre.rotation.x = Math.PI / 2;
    tyre.position.set(x, -R - 2.0, z);
    g.add(leg, tyre);
  }
  return g;
}

/**
 * Builds the terminal (everything but the floor). Called twice: once for the
 * scene and once mirrored for... no: reflections come from the floor reflector,
 * so this is built once.
 */
export function buildAirport(THREE, opts = {}) {
  const mats = {
    frame: new THREE.MeshStandardMaterial({ color: 0x59606a, roughness: 0.4, metalness: 0.6 }),
    leather: new THREE.MeshPhysicalMaterial({ color: 0x15171b, roughness: 0.45, clearcoat: 0.5 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xc8cbd0, roughness: 0.25, metalness: 1 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf1f2f4, roughness: 0.35 }),
    wing: new THREE.MeshStandardMaterial({ color: 0xd9dce1, roughness: 0.4, metalness: 0.2 }),
    navy: new THREE.MeshStandardMaterial({ color: 0x1b2a4e, roughness: 0.4 }),
    glassDark: new THREE.MeshStandardMaterial({ color: 0x1a222c, roughness: 0.1, metalness: 0.5 }),
    tyre: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xb9bdc4, roughness: 0.85 }),
    pillar: new THREE.MeshStandardMaterial({ color: 0xa9adb4, roughness: 0.7 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.9 }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    belt: new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.6, metalness: 0.3 }),
  };
  const g = new THREE.Group();
  const WZ = -5; // glass wall

  // outside: sky + tarmac + airliner
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(300, 70), new THREE.MeshBasicMaterial({ map: skyTexture(THREE), toneMapped: false }));
  sky.position.set(15, 22, -90);
  g.add(sky);
  const tarmac = new THREE.Mesh(new THREE.PlaneGeometry(300, 90), mats.concrete);
  tarmac.rotation.x = -Math.PI / 2;
  tarmac.position.set(15, -0.6, -50);
  g.add(tarmac);
  for (const [px, py] of opts.planes || [[-7, 0.1], [24, -0.2], [44, 0.25]]) {
    const plane = airliner(THREE, mats);
    plane.position.set(px, 1.6, -19);
    plane.rotation.y = py;
    g.add(plane);
  }

  // glass wall: mullions + transoms + faint glass
  for (let x = -26; x <= 56; x += 1.8) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 6, 0.14), mats.frame);
    m.position.set(x, 3, WZ);
    g.add(m);
  }
  for (const y of [0.05, 0.95, 2.9, 4.8]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(84, y < 0.1 ? 0.1 : 0.08, 0.16), mats.frame);
    t.position.set(15, y, WZ);
    g.add(t);
  }
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(84, 6),
    new THREE.MeshBasicMaterial({ color: 0xcfe0f5, transparent: true, opacity: 0.12, depthWrite: false })
  );
  glass.position.set(15, 3, WZ + 0.02);
  g.add(glass);

  // pillars
  for (let x = -27; x <= 54; x += 9) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6, 0.55), mats.pillar);
    p.position.set(x + 2.2, 3, WZ + 0.45);
    g.add(p);
  }
  // ceiling + linear lights (seen in the low close-up)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(90, 20), mats.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(15, 5.2, 5);
  g.add(ceil);
  for (let x = -24; x <= 54; x += 3) {
    for (const z of [-3.5, -0.5, 2.5]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 1.8), mats.lamp);
      l.position.set(x, 5.15, z);
      l.rotation.y = 0.35;
      g.add(l);
    }
  }

  // seating rows along the glass
  const rnd = mulberry32(5);
  for (const [x, z, n, ry] of opts.seats || [[1.2, -3.4, 6, 0], [6.5, -3.4, 6, 0], [-9, -3.4, 6, 0], [2.3, -1.2, 4, -Math.PI / 2]]) {
    const r = seatRow(THREE, mats, n);
    r.position.set(x, 0, z);
    r.rotation.y = ry;
    g.add(r);
  }
  void rnd;

  // hanging wayfinding signs
  const signMat = new THREE.MeshBasicMaterial({ map: signTexture(THREE), toneMapped: false });
  for (const [x, z, y = 2.35] of opts.signs || [[-1.2, -1.5], [7.5, -1.5]]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 0.05), [mats.frame, mats.frame, mats.frame, mats.frame, signMat, signMat]);
    s.position.set(x, y, z);
    g.add(s);
    for (const dx of [-0.9, 0.9]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.0), mats.steel);
      rod.position.set(x + dx, y + 1.3, z);
      g.add(rod);
    }
  }
  return { group: g, mats };
}

/** Yellow A-frame wet-floor sign (local origin on the floor). */
export function buildWetFloorSign(THREE) {
  const tex = wetFloorTexture(THREE);
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 0.6 });
  const edge = new THREE.MeshPhysicalMaterial({ color: 0xf6c512, roughness: 0.35, clearcoat: 0.6 });
  const g = new THREE.Group();
  for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.012), [edge, edge, edge, edge, face, face]);
    p.geometry.translate(0, 0.3, 0);
    p.position.z = s * 0.07;
    p.rotation.x = s * 0.12;
    if (s < 0) p.rotation.y = Math.PI;
    g.add(p);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.04, 0.05), edge);
  top.position.y = 0.6;
  g.add(top);
  return g;
}

/** Freestanding backlit poster (brand wordmark + beach). */
export function buildPoster(THREE, brand) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.4, 0.12), new THREE.MeshStandardMaterial({ color: 0x5a5f66, metalness: 0.6, roughness: 0.4 }));
  post.position.set(0, 1.7, -0.11);
  g.add(post);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.98, 0.08), new THREE.MeshStandardMaterial({ color: 0x41454b, metalness: 0.5, roughness: 0.4 }));
  frame.position.y = 2.0;
  g.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.86), new THREE.MeshBasicMaterial({ map: posterTexture(THREE, brand), toneMapped: false }));
  art.position.set(0, 2.0, 0.041);
  g.add(art);
  return g;
}

/** Digital ad screen. */
export function buildScreen(THREE) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.1), new THREE.MeshStandardMaterial({ color: 0x0f1012, roughness: 0.3 }));
  frame.position.y = 1.15;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.42), new THREE.MeshBasicMaterial({ map: screenTexture(THREE), toneMapped: false }));
  art.position.set(0, 1.15, 0.051);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x0f1012 }));
  foot.position.y = 0.2;
  g.add(frame, art, foot);
  return g;
}

/** Baggage carousel segment with a couple of bags. */
export function buildCarousel(THREE) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.5, metalness: 0.4 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xbfc3c9, roughness: 0.25, metalness: 1 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.35, 1.1), steel);
  base.position.y = 0.175;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(5, 0.06, 1.0), dark);
  belt.position.y = 0.38;
  g.add(base, belt);
  for (let i = 0; i < 24; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.98), steel);
    slat.position.set(-2.4 + i * 0.21, 0.415, 0);
    g.add(slat);
  }
  const bagCols = [0xe8a21b, 0x4a4f58, 0x2d4b7a];
  bagCols.forEach((c, i) => {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 0.38),
      new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, clearcoat: 0.8 })
    );
    bag.position.set(-1.6 + i * 1.5, 0.52, (i % 2 ? 0.12 : -0.1));
    bag.rotation.y = 0.3 * (i - 1);
    g.add(bag);
  });
  return g;
}

/* ------------------------------------------------------------------------ */
/* Environment maps for glossy reflections                                  */
/* ------------------------------------------------------------------------ */
function roomScene(THREE, wallColor, panels) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: wallColor, side: THREE.BackSide }));
  room.position.y = 4;
  s.add(room);
  for (const p of panels) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(p.w, p.h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color).multiplyScalar(p.i), side: THREE.DoubleSide })
    );
    m.position.set(...p.pos);
    m.lookAt(0, 1, 0);
    s.add(m);
  }
  return s;
}

export function createEnvironments(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const mk = (scene) => {
    const rt = pmrem.fromScene(scene, 0.03);
    return rt.texture;
  };
  const envs = {
    studioDark: mk(roomScene(THREE, 0x0a0a10, [
      { w: 6, h: 2, pos: [-7, 4, 2], color: 0xc9d0ff, i: 3 },
      { w: 6, h: 2, pos: [7, 4, 2], color: 0xc9d0ff, i: 3 },
      { w: 4, h: 4, pos: [0, 9, -2], color: 0xffffff, i: 1.2 },
    ])),
    studioWarm: mk(roomScene(THREE, 0x5a2a12, [
      { w: 8, h: 4, pos: [-6, 4, 6], color: 0xffe2b8, i: 4 },
      { w: 6, h: 3, pos: [7, 3, 4], color: 0xffb070, i: 0.8 },
      { w: 6, h: 6, pos: [0, 9, 0], color: 0xffffff, i: 2 },
      { w: 10, h: 3, pos: [0, 2, -9], color: 0xff7a2a, i: 1.6 },
    ])),
    studioLight: mk(roomScene(THREE, 0xcfd0d4, [
      { w: 8, h: 5, pos: [-6, 5, 6], color: 0xffffff, i: 3 },
      { w: 6, h: 4, pos: [7, 4, 3], color: 0xffffff, i: 2 },
      { w: 8, h: 8, pos: [0, 9, 0], color: 0xffffff, i: 2 },
    ])),
    airport: mk(roomScene(THREE, 0x9aa0a8, [
      { w: 18, h: 6, pos: [0, 4, -9.5], color: 0xdbe8ff, i: 3.2 },
      { w: 3, h: 0.3, pos: [-4, 7.5, 0], color: 0xffffff, i: 5 },
      { w: 3, h: 0.3, pos: [4, 7.5, 0], color: 0xffffff, i: 5 },
      { w: 10, h: 4, pos: [0, 3, 9.5], color: 0xf0f0f0, i: 1.2 },
    ])),
  };
  pmrem.dispose();
  return envs;
}
