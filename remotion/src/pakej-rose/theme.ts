// Pakej Rose 300 Pax: 1080x1920, 30 fps, 15 s = 450 frames
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 450;

// Scene boundaries (frames). Each scene starts a few frames before the
// previous one ends so transitions overlap.
export const SCENES = {
  hook: { from: 0, to: 90 }, // 0:00 - 0:03
  menu: { from: 90, to: 210 }, // 0:03 - 0:07
  pakej: { from: 210, to: 330 }, // 0:07 - 0:11
  cta: { from: 330, to: 450 }, // 0:11 - 0:15
} as const;
export const TRANSITION = 16; // frames

// Safe zone for TikTok + Instagram Reels on a 1080x1920 frame.
// Top 250 px: status bar / "Following | For You" tabs.
// Bottom 420 px: caption, music ticker, Reels/TikTok action bar.
// Right 140 px: like / comment / share buttons. Left kept equal (140) so
// everything stays centred on x = 540.
export const SAFE = { top: 250, bottom: 1500, left: 140, right: 940 } as const;
export const SAFE_W = SAFE.right - SAFE.left; // 800
export const SAFE_H = SAFE.bottom - SAFE.top; // 1250

export const C = {
  cream: "#FFF7EE",
  cream2: "#FBEADB",
  ivory: "#FFFDF9",
  blush: "#F6D5D3",
  rose: "#E8A3AC",
  roseMid: "#D9828F",
  roseDeep: "#B9576C",
  plum: "#5B2B3A",
  plumSoft: "#7E4A58",
  gold: "#C9A46A",
  goldLight: "#E7CFA0",
  leaf: "#9DB59A",
  skin: "#F2CFB4",
  skinShade: "#E4B696",
  ink: "#3B2530",
} as const;

export const FONT_SERIF = "'Playfair Display', Georgia, serif";
export const FONT_SANS = "'Poppins', 'Inter', Arial, sans-serif";
