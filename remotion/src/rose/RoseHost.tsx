import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { ALL_VARIANT, FIXED, HostVariant, ROSE_VARIANTS } from "./data";
import { C, EASE_IN_OUT, EASE_OUT, SANS } from "./theme";
import { loadRoseFonts } from "./ui/fonts";
import { Petals, SafeZoneGuide } from "./ui/motion";
import { Defs, Room } from "./ui/illus";
import { HostFigure, POSES, Pose } from "./host/HostFigure";
import { Captions } from "./host/Captions";
import { HostBokeh, SectionVisual } from "./host/HostCards";
import { HostTiming, TIMINGS, cueFrames, gestureKeys, hostDurationFrames, sectionRanges } from "./host/timing";

loadRoseFonts();

export type RoseHostProps = { paxVariant: HostVariant; showSafeZone?: boolean; withMusic?: boolean };

export const calculateRoseHostMetadata: CalculateMetadataFunction<RoseHostProps> = ({ props }) => ({
  durationInFrames: hostDurationFrames(TIMINGS[props.paxVariant] ?? TIMINGS["300"], 30),
});

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const XF = 0.4; // section cross-fade, seconds

/** Mouth openness 0..1 from the actual voice audio. */
const useVoiceMouth = (src: string) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const data = useAudioData(src);
  if (!data) return 0;
  const level = (f: number) => {
    if (f < 0) return 0;
    const v = visualizeAudio({ fps, frame: f, audioData: data, numberOfSamples: 32, optimizeFor: "speed" });
    const speech = v.slice(1, 10).reduce((a, b) => a + b, 0) / 9;
    return Math.min(1, Math.max(0, (speech - 0.012) * 13));
  };
  return 0.65 * level(frame) + 0.35 * level(frame - 1);
};

/** Fallback before a voice file exists: animate the mouth from word timing. */
const estimatedMouth = (t: HostTiming, sec: number) => {
  for (const p of t.phrases)
    for (const w of p.words) if (sec >= w.start && sec < w.end) return 0.25 + 0.55 * Math.abs(Math.sin(((sec - w.start) / (w.end - w.start)) * Math.PI * 2));
  return 0;
};

const blinkAt = (frame: number) => {
  // deterministic blinks every ~2.6–4.2 s, 5-frame closures
  let start = 40;
  let k = 0;
  while (start <= frame) {
    const d = frame - start;
    if (d < 5) return [0.5, 1, 1, 0.6, 0.2][d];
    start += 78 + Math.floor(random(`blink-${k++}`) * 48);
  }
  return 0;
};

const armAt = (t: HostTiming, sec: number) => {
  const keys = gestureKeys(t);
  let cur = keys[0];
  let prev = keys[0];
  for (const k of keys) if (k.at <= sec) [prev, cur] = [cur, k];
  const p = interpolate(sec, [cur.at, cur.at + 0.45], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const a = POSES[prev.pose];
  const b = POSES[cur.pose];
  return {
    pose: (p > 0.5 ? cur.pose : prev.pose) as Pose,
    count: p > 0.5 ? cur.count ?? 1 : prev.count ?? 1,
    upper: a.upper + (b.upper - a.upper) * p,
    fore: a.fore + (b.fore - a.fore) * p,
  };
};

const Presenter: React.FC<{ t: HostTiming; mouth: number }> = ({ t, mouth }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const enter = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: EASE_OUT });
  const arm = armAt(t, sec);
  const nod = Object.values(t.sections).reduce((acc, s) => acc + 5 * Math.exp(-(((sec - s - 0.15) / 0.18) ** 2)), 0);
  return (
    <AbsoluteFill style={{ opacity: enter, transform: `translateY(${(1 - enter) * 60}px)` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <ellipse cx={290} cy={1900} rx={300} ry={40} fill={C.espresso} opacity={0.06} />
        <HostFigure
          mouth={mouth}
          blink={blinkAt(frame)}
          tilt={Math.sin(frame / 47) * 2.2 + (arm.pose === "point" ? 1.6 : 0)}
          nod={nod}
          breathe={Math.sin(frame / 38) * 2}
          arm={arm}
          pose={arm.pose}
          count={arm.count}
          smile={0.55 + 0.35 * (1 - mouth)}
          look={arm.pose === "point" ? 0.9 : 0.35}
        />
      </svg>
    </AbsoluteFill>
  );
};

const VoicePresenter: React.FC<{ t: HostTiming; src: string }> = ({ t, src }) => <Presenter t={t} mouth={useVoiceMouth(src)} />;

const EstimatedPresenter: React.FC<{ t: HostTiming }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Presenter t={t} mouth={estimatedMouth(t, frame / fps)} />;
};

const Monogram: React.FC = () => (
  <AbsoluteFill style={{ top: 262, height: 40, alignItems: "center", opacity: 0.75 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 36, height: 1, background: C.gold }} />
      <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: "0.42em", paddingLeft: "0.42em", color: C.goldDeep }}>{FIXED.brand}</div>
      <div style={{ width: 36, height: 1, background: C.gold }} />
    </div>
  </AbsoluteFill>
);

export const RoseHost: React.FC<RoseHostProps> = ({ paxVariant, showSafeZone = false, withMusic = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const sec = frame / fps;
  const all = paxVariant === "all";
  const v = all ? ALL_VARIANT : ROSE_VARIANTS[paxVariant] ?? ROSE_VARIANTS["300"];
  const t = TIMINGS[paxVariant] ?? TIMINGS["300"];
  const cues = all ? cueFrames(t, fps) : undefined;
  const ranges = sectionRanges(t, durationInFrames / fps);
  const voice = t.audio ? staticFile(t.audio) : null;
  const music = staticFile(`rose/audio/rose-theme-host-${paxVariant}.mp3`);
  const capIn = interpolate(frame, [10, 26], [0, 1], { ...clamp, easing: EASE_OUT });

  return (
    <AbsoluteFill style={{ background: C.ivory, fontVariantNumeric: "lining-nums", fontFeatureSettings: '"lnum" 1' }}>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs />
          <Room floorY={1560} />
        </svg>
      </AbsoluteFill>
      <HostBokeh />

      {ranges.map((r, i) => {
        if (sec < r.start - XF || sec > r.end + XF) return null;
        const fadeIn = i === 0 ? 1 : interpolate(sec, [r.start - XF / 2, r.start + XF / 2], [0, 1], { ...clamp, easing: EASE_IN_OUT });
        const fadeOut = i === ranges.length - 1 ? 1 : interpolate(sec, [r.end - XF / 2, r.end + XF / 2], [1, 0], { ...clamp, easing: EASE_IN_OUT });
        const lf = Math.round((sec - r.start) * fps);
        return (
          <AbsoluteFill key={r.id} style={{ opacity: fadeIn * fadeOut, transform: `translateY(${(1 - fadeIn) * 30}px)` }}>
            <SectionVisual id={r.id} lf={lf} v={v} all={all} cues={cues} />
          </AbsoluteFill>
        );
      })}

      <Petals seed="host-p" count={4} opacity={0.7} />
      {voice ? <VoicePresenter t={t} src={voice} /> : <EstimatedPresenter t={t} />}
      <Captions t={t} sec={sec} appear={capIn} />
      <Monogram />

      {voice ? <Audio src={voice} /> : null}
      {withMusic ? (
        <Audio
          src={music}
          volume={(f) => interpolate(f, [0, 8, durationInFrames - 40, durationInFrames - 1], [0, 0.28, 0.28, 0], clamp)}
        />
      ) : null}
      {showSafeZone ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};
