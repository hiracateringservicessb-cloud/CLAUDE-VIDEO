// Bundled to hyperframes/assets/hex-tunnel.js (IIFE). Three.js comes from
// assets/three.min.js (window.THREE) so nothing is fetched at render time.
import { createHexTunnel, FPS, LOOP_FRAMES, LOOP_SECONDS } from "../../shared/hexTunnel.js";

window.HexTunnel = { THREE: window.THREE, createHexTunnel, FPS, LOOP_FRAMES, LOOP_SECONDS };
