// Bundled to hyperframes-carryon/assets/carry-on.js (IIFE). Three.js comes from
// assets/three.min.js (window.THREE) so nothing is fetched at render time.
import { createCarryOn, COMPOSITIONS, FPS, WIDTH, HEIGHT } from "../../shared/carryon/index.js";

window.CarryOn = { THREE: window.THREE, createCarryOn, COMPOSITIONS, FPS, WIDTH, HEIGHT };
