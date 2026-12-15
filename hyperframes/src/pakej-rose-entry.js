// Bundled to hyperframes-pakej-rose/assets/pakej-rose.js (IIFE); needs window.THREE.
import * as PR from "../../shared/pakejRose.js";
import { createConfetti, CONFETTI_LIFE } from "../../shared/confetti.js";

window.PakejRose = { ...PR, THREE: window.THREE, createConfetti, CONFETTI_LIFE };
