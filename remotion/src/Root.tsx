import { Composition } from "remotion";
import { HexTunnel } from "./HexTunnel";
import { HiraLogoReveal } from "./HiraLogoReveal";
import { LedArches } from "./LedArches";
import { LedArchesPerson } from "./LedArchesPerson";
import { LED_FPS, LED_FRAMES } from "../../shared/ledArches.js";
import { REVEAL_FRAMES } from "../../shared/hiraReveal.js";
import { FPS, LOOP_FRAMES } from "../../shared/hexTunnel.js";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Pentas gerbang LED: tiruan pin 406520303891418647, 119 frame @ 24 fps */}
      <Composition
        id="LedArches"
        component={LedArches}
        durationInFrames={LED_FRAMES}
        fps={LED_FPS}
        width={1080}
        height={1920}
      />
      {/* Pentas yang sama + orang di hadapan, latar pejabat dibuang */}
      <Composition
        id="LedArchesPerson"
        component={LedArchesPerson}
        durationInFrames={LED_FRAMES}
        fps={LED_FPS}
        width={1080}
        height={1920}
      />
      {/* One seamless loop: 36 frames @ 25 fps = 1.44 s (same as the GIF) */}
      <Composition
        id="HexTunnelLoop"
        component={HexTunnel}
        durationInFrames={LOOP_FRAMES}
        fps={FPS}
        width={1080}
        height={1080}
      />
      {/* 10 loops back to back: 360 frames = 14.4 s */}
      <Composition
        id="HexTunnel"
        component={HexTunnel}
        durationInFrames={LOOP_FRAMES * 10}
        fps={FPS}
        width={1080}
        height={1080}
      />
      {/* Hira, vertical 9:16 for Reels / TikTok / Shorts */}
      <Composition
        id="HiraLogoReveal916"
        component={HiraLogoReveal}
        durationInFrames={REVEAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Hira brand version: tunnel in Hira colours + logo reveal, 6 s */}
      <Composition
        id="HiraLogoReveal"
        component={HiraLogoReveal}
        durationInFrames={REVEAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1080}
      />
    </>
  );
};
