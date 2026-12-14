/**
 * Carry-On Monster — shared Three.js core.
 *
 * Recreates Pinterest pin 638174209743200938 (5-slide carousel: a glossy
 * hard-shell carry-on that leaps, sprouts monster-truck wheels, flame livery
 * and chrome exhausts, then tears around an airport terminal).
 *
 * Pure function of (composition, frame): every host (realtime player,
 * Remotion, HyperFrames) renders identical frames.
 *
 *   const core = createCarryOn(THREE, { brand: "HIRA" });
 *   core.attach(renderer);              // tone mapping, env maps
 *   core.update("studioReveal", frame); // sets the whole scene for that frame
 *   renderer.render(core.scene, core.camera);
 */
import { createVehicleMaterials, buildVehicle, applyVehicleMaterials } from "./vehicle.js";
import {
  createStudioWall, createReflectiveFloor, createContactShadow, buildAirport,
  buildWetFloorSign, buildPoster, buildScreen, buildCarousel, createEnvironments,
} from "./sets.js";
import { COMPOSITIONS, FPS, DONUT_PERIOD } from "./timeline.js";

export { COMPOSITIONS, FPS, DONUT_PERIOD };
export const WIDTH = 1080;
export const HEIGHT = 1440; // 3:4, same as the 720x960 reference

const rgb = (THREE, c) => new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear();

export function createCarryOn(THREE, opts = {}) {
  const brand = opts.brand || "HIRA";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111111);
  const camera = new THREE.PerspectiveCamera(30, opts.aspect || WIDTH / HEIGHT, 0.02, 400);

  // ---- vehicle ------------------------------------------------------------
  const vm = createVehicleMaterials(THREE, { tyreWord: opts.tyreWord || brand, yellow: opts.yellow, orange: opts.orange });
  const rig = buildVehicle(THREE, vm);
  scene.add(rig.root);
  const shadow = createContactShadow(THREE);
  scene.add(shadow);

  // ---- floor (shared by both sets) ----------------------------------------
  const floor = createReflectiveFloor(THREE, { size: 160 });
  floor.mesh.position.set(10, 0, -10);
  scene.add(floor.mesh);

  // ---- studio -------------------------------------------------------------
  const studio = new THREE.Group();
  const wall = createStudioWall(THREE);
  wall.mesh.position.set(0, 0, -1.25);
  studio.add(wall.mesh);
  scene.add(studio);

  // ---- airport -------------------------------------------------------------
  const airport = buildAirport(THREE, {
    seats: [
      [-4.2, -2.2, 5, 0], [1.4, -3.6, 6, 0], [-8.5, -3.4, 6, 0], [1.75, -0.9, 4, -Math.PI / 2],
      [37.2, -2.2, 6, 0], [41.6, -1.6, 5, 0], [44.5, -3.2, 6, 0], [27, -3.4, 6, 0],
    ],
    signs: [[0.3, -4.6, 2.75], [6.5, -1.6], [40.6, -3.2, 2.8], [45, -1.6]],
    planes: [[15, 0.0], [52, 0.15], [-4, Math.PI - 0.1]],
  }).group;
  const wet = buildWetFloorSign(THREE);
  airport.add(wet);
  const poster = buildPoster(THREE, brand);
  poster.position.set(20, 0, -0.6);
  poster.scale.setScalar(1.75);
  airport.add(poster);
  const screen = buildScreen(THREE);
  screen.position.set(3.4, 0, -1.3);
  screen.rotation.y = -0.15;
  airport.add(screen);
  const carousel = buildCarousel(THREE);
  carousel.position.set(30.8, 0, -1.1);
  carousel.rotation.y = 0.15;
  airport.add(carousel);
  const carousel2 = buildCarousel(THREE);
  carousel2.position.set(9.5, 0, -1.6);
  airport.add(carousel2);
  scene.add(airport);

  // ---- lights -------------------------------------------------------------
  const key = new THREE.SpotLight(0xffffff, 0, 0, 0.55, 0.9, 2);
  key.castShadow = false;
  scene.add(key, key.target);
  const rimL = new THREE.SpotLight(0xffffff, 0, 0, 0.5, 0.8, 2);
  const rimR = new THREE.SpotLight(0xffffff, 0, 0, 0.5, 0.8, 2);
  rimL.position.set(-1.7, 1.3, -0.9);
  rimR.position.set(1.7, 1.3, -0.9);
  scene.add(rimL, rimR, rimL.target, rimR.target);
  const fill = new THREE.PointLight(0xff9a50, 0, 0, 2);
  fill.position.set(2.4, 0.8, 2.2);
  scene.add(fill);
  const sun = new THREE.DirectionalLight(0xfff6ea, 0);
  sun.position.set(-3, 6, -8);
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x8a8f96, 0);
  scene.add(hemi);

  let envs = null;
  let rendererRef = null;
  function attach(renderer) {
    rendererRef = renderer;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    envs = createEnvironments(THREE, renderer);
  }

  const tmp = new THREE.Vector3();
  function update(compId, frame) {
    const comp = COMPOSITIONS[compId] || COMPOSITIONS.full;
    const f = Math.max(0, Math.min(comp.frames - 1, Math.round(frame)));
    const s = comp.fn(f);
    if (!envs && rendererRef) attach(rendererRef);

    // camera
    camera.fov = s.camera.fov || 30;
    camera.position.set(...s.camera.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmp.set(...s.camera.target));
    if (s.camera.roll) camera.rotateZ(s.camera.roll);
    camera.updateProjectionMatrix();

    // sets
    const isStudio = s.set === "studio";
    studio.visible = isStudio;
    airport.visible = !isStudio;
    wet.visible = !!s.wetSign;
    if (s.wetSign) {
      wet.position.set(...s.wetSign.pos);
      wet.rotation.y = s.wetSign.yaw || 0;
    }
    const fu = floor.uniforms;
    fu.uMode.value = isStudio ? 0 : 1;
    fu.uReflect.value = s.floorReflect ?? (isStudio ? 0.3 : 0.5);
    fu.uSkidAmt.value = s.skid || 0;
    fu.uLight.value = isStudio ? 1 : 0.74;
    if (s.skidCenter) fu.uSkidCenter.value.set(s.skidCenter[0], s.skidCenter[1]);
    if (isStudio) {
      const b = s.backdrop;
      wall.uniforms.uTop.value.copy(rgb(THREE, b.top));
      wall.uniforms.uCenter.value.copy(rgb(THREE, b.center));
      wall.uniforms.uEdge.value.copy(rgb(THREE, b.edge));
      wall.uniforms.uHot.value.copy(rgb(THREE, b.hot));
      wall.uniforms.uHotAmt.value = b.hotAmt;
      fu.uNear.value.copy(rgb(THREE, b.near));
      fu.uFar.value.copy(rgb(THREE, b.far));
      wall.mesh.position.z = s.wallZ ?? -1.25;
      fu.uHorizonZ.value = wall.mesh.position.z;
      scene.background.copy(rgb(THREE, b.top));
    } else {
      scene.background.set(0xdfe7f2);
    }

    // environment + lights
    if (envs) scene.environment = envs[s.env] || null;
    scene.environmentIntensity = s.envIntensity ?? 1;
    const L = s.lights || {};
    key.intensity = L.key || 0;
    key.color.set(L.keyColor || "#ffffff");
    key.position.set(...(L.keyPos || [-2, 2, 3]));
    rimL.intensity = rimR.intensity = L.rim || 0;
    rimL.color.set(L.rimColor || "#ffffff");
    rimR.color.set(L.rimColor || "#ffffff");
    fill.intensity = L.fill || 0;
    sun.intensity = (L.sun || 0) * 2.2;
    hemi.intensity = (L.sun || 0) * 0.9;

    // vehicle
    const v = s.vehicle;
    rig.root.visible = v.visible !== false;
    applyVehicleMaterials(vm, v);
    rig.apply(v);
    key.target.position.set(v.x, 0.4 + (v.y || 0), v.z);
    rimL.target.position.copy(key.target.position);
    rimR.target.position.copy(key.target.position);
    rimL.position.set(v.x - 1.7, 1.3, v.z - 0.9);
    rimR.position.set(v.x + 1.7, 1.3, v.z - 0.9);
    sun.target.position.set(v.x, 0, v.z);
    sun.position.set(v.x - 3, 6, v.z - 8);

    // contact shadow follows the rig on the floor, fades with height
    const h = Math.max(0, v.y || 0);
    const truck = Math.min(1, (v.grow || [0])[0]);
    shadow.visible = rig.root.visible;
    shadow.position.set(v.x, 0.002, v.z);
    shadow.rotation.z = v.yaw || 0;
    const sz = (truck > 0.5 ? 0.85 : 0.6) * (1 + h * 0.8);
    shadow.scale.set(sz, sz * (truck > 0.5 ? 0.85 : 0.55), 1);
    shadow.material.opacity = (isStudio ? 0.8 : 0.65) * Math.max(0, 1 - h * 1.4);
    return s;
  }

  return { scene, camera, attach, update, compositions: COMPOSITIONS };
}
