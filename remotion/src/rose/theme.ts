import { Easing } from "remotion";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 450; // 15 s

export const C = {
  ivory: "#F7F1E6",
  ivoryDeep: "#EDE3D1",
  gold: "#C9A96E",
  goldDeep: "#A8874E",
  goldLight: "#E6D3A8",
  rose: "#C98F8F",
  roseDeep: "#A86F72",
  roseDust: "#E8CFCB",
  espresso: "#3B2F2A",
  skin: "#D7B396",
};

export const SERIF = "'Cormorant Garamond', Georgia, serif";
export const SANS = "'Jost', 'Helvetica Neue', Arial, sans-serif";

/** Soft ease-out for entrances, gentle in-out for moves/transitions. */
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** TikTok + Reels safe area: every piece of text stays inside it. */
export const SAFE = { left: 90, right: 930, top: 250, bottom: 1480 };

/** Scene boundaries (frames). Neighbouring scenes overlap by XFADE. */
export const XFADE = 15;
export const SCENES = [
  { from: 0, to: 90 }, // Hook
  { from: 90, to: 210 }, // Menu
  { from: 210, to: 330 }, // Pakej
  { from: 330, to: 450 }, // Percuma + CTA
];
