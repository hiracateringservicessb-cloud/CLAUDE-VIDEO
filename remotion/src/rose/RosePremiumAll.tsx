/**
 * Combined 22 s ad: all three Pakej Rose sizes in one video (music only, no presenter).
 * Hook 0–3 s · Menu 3–7 s · Pakej 7–11 s · Percuma 11–15 s · Harga 3 × 3 + CTA 15–22 s.
 * Menu and Pakej reuse the 15 s scenes on the same frames.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ALL_VARIANT, FIXED } from "./data";
import { C, SANS, XFADE } from "./theme";
import { loadRoseFonts } from "./ui/fonts";
import { SafeZoneGuide } from "./ui/motion";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Menu } from "./scenes/Scene2Menu";
import { Scene3Pakej } from "./scenes/Scene3Pakej";
import { SceneHargaAll, ScenePercumaAll } from "./scenes/SceneAll";
import { SceneShell } from "./scenes/common";

loadRoseFonts();

export type RosePremiumAllProps = { showSafeZone?: boolean; withMusic?: boolean };

export const ALL_DURATION = 660; // 22 s @ 30 fps
const CUTS = [0, 90, 210, 330, 450, ALL_DURATION];
const MUSIC = "rose/audio/rose-theme-all.mp3";
const HALF = Math.ceil(XFADE / 2);

const Monogram: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [6, 30], [0, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ top: 262, height: 40, alignItems: "center", opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 36, height: 1, background: C.gold }} />
        <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: "0.42em", paddingLeft: "0.42em", color: C.goldDeep }}>{FIXED.brand}</div>
        <div style={{ width: 36, height: 1, background: C.gold }} />
      </div>
    </AbsoluteFill>
  );
};

export const RosePremiumAll: React.FC<RosePremiumAllProps> = ({ showSafeZone = false, withMusic = true }) => {
  const starts = CUTS.slice(0, -1).map((c, i) => (i === 0 ? 0 : c - HALF));
  const lens = starts.map((s, i) => (i === starts.length - 1 ? CUTS[i + 1] : CUTS[i + 1] + HALF) - s);
  const scenes: [string, React.ReactNode][] = [
    ["1 · Hook", <Scene1Hook v={ALL_VARIANT} len={lens[0]} />],
    ["2 · Menu", <Scene2Menu len={lens[1]} start={starts[1]} />],
    ["3 · Pakej", <Scene3Pakej len={lens[2]} start={starts[2]} />],
    ["4 · Percuma", <ScenePercumaAll len={lens[3]} />],
    ["5 · Harga + CTA", <SceneHargaAll len={lens[4]} />],
  ];
  return (
    <AbsoluteFill style={{ background: C.ivory, fontVariantNumeric: "lining-nums", fontFeatureSettings: '"lnum" 1' }}>
      {scenes.map(([name, node], i) => (
        <Sequence key={name} from={starts[i]} durationInFrames={lens[i]} name={name}>
          <SceneShell enter={i > 0}>{node}</SceneShell>
        </Sequence>
      ))}
      {withMusic ? (
        <Audio
          src={staticFile(MUSIC)}
          volume={(f) => interpolate(f, [0, 6, ALL_DURATION - 30, ALL_DURATION - 1], [0, 0.9, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      ) : null}
      <Monogram />
      {showSafeZone ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};
