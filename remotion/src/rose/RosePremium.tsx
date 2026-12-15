import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { FIXED, PaxVariant, ROSE_VARIANTS } from "./data";
import { C, SANS, SCENES, XFADE } from "./theme";
import { loadRoseFonts } from "./ui/fonts";
import { SafeZoneGuide } from "./ui/motion";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Menu } from "./scenes/Scene2Menu";
import { Scene3Pakej } from "./scenes/Scene3Pakej";
import { Scene4Cta } from "./scenes/Scene4Cta";
import { SceneShell } from "./scenes/common";

loadRoseFonts();

export type RosePremiumProps = { paxVariant: PaxVariant; showSafeZone?: boolean };

const HALF = Math.ceil(XFADE / 2); // scenes start 8 frames early to cross-fade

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

export const RosePremium: React.FC<RosePremiumProps> = ({ paxVariant, showSafeZone = false }) => {
  const v = ROSE_VARIANTS[paxVariant] ?? ROSE_VARIANTS["300"];
  const starts = SCENES.map((s, i) => (i === 0 ? 0 : s.from - HALF));
  const lens = SCENES.map((s, i) => (i === SCENES.length - 1 ? s.to : s.to + HALF) - starts[i]);
  return (
    <AbsoluteFill style={{ background: C.ivory, fontVariantNumeric: "lining-nums", fontFeatureSettings: '"lnum" 1' }}>
      <Sequence from={starts[0]} durationInFrames={lens[0]} name="1 · Hook">
        <Scene1Hook v={v} len={lens[0]} />
      </Sequence>
      <Sequence from={starts[1]} durationInFrames={lens[1]} name="2 · Menu">
        <SceneEnter>
          <Scene2Menu len={lens[1]} start={starts[1]} />
        </SceneEnter>
      </Sequence>
      <Sequence from={starts[2]} durationInFrames={lens[2]} name="3 · Pakej">
        <SceneEnter>
          <Scene3Pakej len={lens[2]} start={starts[2]} />
        </SceneEnter>
      </Sequence>
      <Sequence from={starts[3]} durationInFrames={lens[3]} name="4 · Percuma + CTA">
        <SceneEnter>
          <Scene4Cta v={v} len={lens[3]} start={starts[3]} />
        </SceneEnter>
      </Sequence>
      <Monogram />
      {showSafeZone ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};

const SceneEnter: React.FC<{ children: React.ReactNode }> = ({ children }) => <SceneShell enter>{children}</SceneShell>;
