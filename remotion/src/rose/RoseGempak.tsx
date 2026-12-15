/**
 * "Gempak" cut of Pakej Rose — 20 s, 120 BPM, beat-synced cuts, slam typography,
 * count-up prices, sound effects. All three packages in one video.
 * Timing: src/rose/gempak/timeline.json (shared with scripts/compose-rose-gempak.py).
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadRoseFonts } from "./ui/fonts";
import { SafeZoneGuide } from "./ui/motion";
import { Flash, Grain, TL, clamp, pulseAt, shakeAt } from "./gempak/fx";
import { HargaScene, HookScene, MenuScene, PakejScene, PercumaScene } from "./gempak/scenes";

loadRoseFonts();

export type RoseGempakProps = { showSafeZone?: boolean; withAudio?: boolean };
export const GEMPAK_FRAMES = TL.frames;

const SCENES = [HookScene, MenuScene, PakejScene, PercumaScene, HargaScene];
const WHIP = 6; // frames of whip-in / whip-out at each cut

const Whip: React.FC<{ from: number; to: number; first: boolean; last: boolean; dir: number; children: React.ReactNode }> = ({ from, to, first, last, dir, children }) => {
  const f = useCurrentFrame();
  const pin = first ? 1 : interpolate(f, [from, from + WHIP], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const pout = last ? 0 : interpolate(f, [to - 4, to], [0, 1], { ...clamp, easing: (t) => t * t });
  const y = (1 - pin) * 520 * dir - pout * 520 * dir;
  const blur = (1 - pin) * 26 + pout * 26;
  const scale = 1 + (1 - pin) * 0.12 + pout * 0.08;
  return <AbsoluteFill style={{ transform: `translateY(${y}px) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const RoseGempak: React.FC<RoseGempakProps> = ({ showSafeZone = false, withAudio = true }) => {
  const f = useCurrentFrame();
  const cuts = TL.cuts;
  const sh = shakeAt(f);
  const pulse = 1 + 0.012 * pulseAt(f);
  return (
    <AbsoluteFill style={{ background: "#1E1714", overflow: "hidden", fontVariantNumeric: "lining-nums", fontFeatureSettings: '"lnum" 1' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${pulse})` }}>
        {SCENES.map((Scene, i) => {
          const from = cuts[i];
          const to = cuts[i + 1];
          if (f < from || f >= to) return null;
          return (
            <Whip key={i} from={from} to={to} first={i === 0} last={i === SCENES.length - 1} dir={i % 2 ? -1 : 1}>
              <Scene />
            </Whip>
          );
        })}
      </AbsoluteFill>
      <Flash />
      <Grain />
      {withAudio ? (
        <>
          <Audio src={staticFile(TL.voice)} />
          {/* music + SFX bed, ducked under the voice, back up for the outro */}
          <Audio
            src={staticFile("rose/audio/rose-gempak.mp3")}
            volume={(fr) =>
              interpolate(fr, [0, TL.speechEnd, TL.speechEnd + 8, TL.frames - 12, TL.frames - 1], [0.5, 0.5, 0.95, 0.95, 0], clamp)
            }
          />
        </>
      ) : null}
      {showSafeZone ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};
