// Bundled to hyperframes-hira/assets/hira-reveal.js (IIFE); needs window.THREE.
import { createHexTunnel } from "../../shared/hexTunnel.js";
import { HIRA_PALETTE, REVEAL_FRAMES, logoState, tunnelTime } from "../../shared/hiraReveal.js";

window.HiraReveal = { THREE: window.THREE, createHexTunnel, HIRA_PALETTE, REVEAL_FRAMES, logoState, tunnelTime };
