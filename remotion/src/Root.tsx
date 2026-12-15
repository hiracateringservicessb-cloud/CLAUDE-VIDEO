import { Composition } from "remotion";
import { HexTunnel } from "./HexTunnel";
import { HiraLogoReveal } from "./HiraLogoReveal";
import { PakejRose300 } from "./pakej-rose/PakejRose300";
import * as Rose from "./pakej-rose/theme";
import { REVEAL_FRAMES } from "../../shared/hiraReveal.js";
import { FPS, LOOP_FRAMES } from "../../shared/hexTunnel.js";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      {/* Pakej Rose 300 Pax promo, 9:16 Reels / TikTok, 15 s @ 30 fps */}
      <Composition
        id="PakejRose300"
        component={PakejRose300}
        durationInFrames={Rose.DURATION}
        fps={Rose.FPS}
        width={Rose.W}
        height={Rose.H}
        defaultProps={{ showSafeZone: false }}
      />
      {/* Same video with the TikTok / Reels safe-zone overlay, for checking */}
      <Composition
        id="PakejRose300SafeZone"
        component={PakejRose300}
        durationInFrames={Rose.DURATION}
        fps={Rose.FPS}
        width={Rose.W}
        height={Rose.H}
        defaultProps={{ showSafeZone: true }}
      />
    </>
  );
};
