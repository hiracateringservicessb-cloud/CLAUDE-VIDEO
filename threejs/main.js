import * as THREE from "three";
import { createHexTunnel, FPS, LOOP_FRAMES } from "../shared/hexTunnel.js";

const params = new URLSearchParams(location.search);
const size = Number(params.get("size")) || Math.min(innerWidth, innerHeight);
const fixedFrame = params.has("frame") ? Number(params.get("frame")) : null;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(fixedFrame === null ? devicePixelRatio : 1);
renderer.setSize(size, size);
document.getElementById("stage").appendChild(renderer.domElement);

const tunnel = createHexTunnel(THREE);

function draw(t) {
  tunnel.update(t);
  renderer.render(tunnel.scene, tunnel.camera);
}

// Deterministic hook used by the capture script: window.renderFrame(n)
window.renderFrame = (n) => draw(n / FPS);

if (fixedFrame !== null) {
  draw(fixedFrame / FPS);
  window.__ready = true;
} else {
  const label = document.getElementById("frame");
  const start = performance.now();
  const loop = () => {
    const t = (performance.now() - start) / 1000;
    // snap to the 25 fps grid like the source GIF
    const f = Math.floor(t * FPS);
    draw(f / FPS);
    if (label) label.textContent = `frame ${f % LOOP_FRAMES} / ${LOOP_FRAMES}`;
    requestAnimationFrame(loop);
  };
  loop();
}
