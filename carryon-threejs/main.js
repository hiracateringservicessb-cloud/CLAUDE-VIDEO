import * as THREE from "three";
import { createCarryOn, FPS, WIDTH, HEIGHT } from "../shared/carryon/index.js";

const params = new URLSearchParams(location.search);
const fixedFrame = params.has("frame") ? Number(params.get("frame")) : null;
const scale = Number(params.get("scale")) || 0;
const fitH = scale ? HEIGHT * scale : Math.min(innerHeight - 40, (innerWidth * HEIGHT) / WIDTH);
const h = Math.round(fitH), w = Math.round((fitH * WIDTH) / HEIGHT);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(fixedFrame === null ? Math.min(2, devicePixelRatio) : 1);
renderer.setSize(w, h);
document.getElementById("stage").appendChild(renderer.domElement);

const core = createCarryOn(THREE, { aspect: WIDTH / HEIGHT, brand: params.get("brand") || "HIRA" });
core.attach(renderer);

let comp = params.get("comp") || "full";
const sel = document.getElementById("comp");
sel.value = comp;

function draw(f) {
  core.update(comp, f);
  renderer.render(core.scene, core.camera);
}
// Deterministic hook for capture scripts
window.renderFrame = (c, n) => { comp = c; draw(n); };
window.compFrames = (c) => core.compositions[c].frames;

if (fixedFrame !== null) {
  document.getElementById("ui").style.display = "none";
  draw(fixedFrame);
  window.__ready = true;
} else {
  const label = document.getElementById("frame");
  let playing = true, start = performance.now(), held = 0;
  sel.onchange = () => { comp = sel.value; start = performance.now(); };
  document.getElementById("play").onclick = (e) => {
    playing = !playing;
    e.target.textContent = playing ? "⏸" : "▶";
    if (playing) start = performance.now() - (held / FPS) * 1000;
  };
  const loop = () => {
    const n = core.compositions[comp].frames;
    if (playing) held = Math.floor(((performance.now() - start) / 1000) * FPS) % n;
    draw(held);
    label.textContent = `frame ${held} / ${n}`;
    requestAnimationFrame(loop);
  };
  loop();
  window.__ready = true;
}
