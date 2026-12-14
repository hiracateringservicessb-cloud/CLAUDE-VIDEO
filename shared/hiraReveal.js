/**
 * Hira logo reveal — shared timing (pure functions of frame @ 25 fps).
 * Used by Remotion (HiraLogoReveal) and HyperFrames (hyperframes-hira) so
 * both produce identical frames.
 *
 *  0.00-2.56 s  tunnel in Hira colours, full speed
 *  2.56-3.20 s  logo flies out of the vanishing point (perspective growth)
 *  3.04 s       beat flash (beat-local frame 4, same as the tunnel's flash)
 *  3.20-4.20 s  logo overshoots and settles; tunnel slows to 35 %
 *  4.00-4.80 s  shine sweeps across the logo
 *  to 6.00 s    gentle float, glow pulses on every beat
 */
export const REVEAL_FRAMES = 150; // 6 s @ 25 fps

// Brand palette for the tunnel (sampled from the logo)
export const HIRA_PALETTE = {
  white: "#ffffff",
  red: "#ffd200", // hot rings -> Hira yellow
  orange: "#fff59a", // ignition flash -> pale yellow
  cyan: "#22b24c", // accent A -> leaf green
  lavender: "#b8f28a", // accent B -> lime
};

const IN = 64; // logo starts growing
const LAND = 80; // logo reaches peak size
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/** Tunnel time in seconds: full speed, then eases to 35 % once the logo lands. */
export function tunnelTime(frame) {
  if (frame <= LAND) return frame / 25;
  const x = frame - LAND;
  return (LAND + 0.35 * x + 6.5 * (1 - Math.exp(-x / 10))) / 25;
}

export function logoState(frame) {
  let scale = 0;
  let rotY = 0;
  let rotZ = 0;
  if (frame >= IN && frame < LAND) {
    const p = (frame - IN) / (LAND - IN);
    scale = (1.15 * (Math.exp(3 * p) - 1)) / (Math.exp(3) - 1);
    rotY = -28 * (1 - p);
    rotZ = -10 * (1 - p);
  } else if (frame >= LAND) {
    const u = (frame - LAND) / 25;
    scale = 1 + 0.15 * Math.exp(-4 * u) * Math.cos(10 * u);
    rotY = 6 * Math.exp(-4 * u) * Math.sin(10 * u);
    // gentle float after it settles
    const f = clamp01((frame - 95) / 20);
    scale += f * 0.015 * Math.sin(((frame - 95) / 25) * Math.PI * 1.2);
    rotZ = f * 1.2 * Math.sin(((frame - 95) / 25) * Math.PI * 0.8);
  }
  const opacity = clamp01((frame - IN) / 3);
  // white flash on the beat when the logo lands (frame 76 = beat-local 4)
  const flash = frame >= 76 ? 0.65 * Math.exp(-(frame - 76) / 2.2) : 0;
  // darken the tunnel behind the logo
  const dim = 0.55 * clamp01((frame - 70) / 14);
  // shine sweep position 0..1 (frames 100-120)
  const shine = frame >= 100 && frame <= 120 ? (frame - 100) / 20 : -1;
  // glow pulses on every beat (6 frames) once landed
  const local = frame % 6;
  const glow = frame >= LAND ? 0.35 + 0.5 * Math.exp(-local / 1.6) : 0;
  return { scale, rotY, rotZ, opacity, flash, dim, shine, glow };
}
