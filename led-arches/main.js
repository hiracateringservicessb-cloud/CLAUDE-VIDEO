import * as THREE from "three";
import { createLedArches, createLedRenderer, LED_FPS, LED_FRAMES } from "../shared/ledArches.js";
const q = new URLSearchParams(location.search), w = +(q.get("w") || 1080), cv = document.querySelector("canvas");
const r = createLedRenderer(THREE, cv, w, Math.round(w * 16 / 9)), s = createLedArches(THREE, r);
window.renderFrame = (f) => s.render(f);
if (q.has("frame")) s.render(+q.get("frame")); else r.setAnimationLoop((t) => s.render(Math.floor(t / 1000 * LED_FPS) % LED_FRAMES));
window.ready = true;
