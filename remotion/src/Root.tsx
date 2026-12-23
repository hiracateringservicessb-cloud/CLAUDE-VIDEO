import { TeamIntro } from "./TeamIntro";
import { Composition } from "remotion";
import { HexTunnel } from "./HexTunnel";
import { HiraLogoReveal } from "./HiraLogoReveal";
import { PlayerIntro, INTRO_FPS, INTRO_FRAMES } from "./PlayerIntro";
import { REVEAL_FRAMES } from "../../shared/hiraReveal.js";
import { FPS, LOOP_FRAMES } from "../../shared/hexTunnel.js";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* World-Cup style staff intro, vertical 9:16 */}
      <Composition
        id="PlayerIntro"
        component={PlayerIntro}
        durationInFrames={INTRO_FRAMES}
        fps={INTRO_FPS}
        width={1080}
        height={1920}
        defaultProps={{ people: [{ name: "Nama", clip: "fg", scale: 1.06, x: 0, face: "47% 41%" }], size: 172, lift: 0, logo: { width: 980, top: 95 } }}
      />
      <Composition
        id="TeamIntro"
        component={TeamIntro}
        durationInFrames={INTRO_FRAMES}
        fps={INTRO_FPS}
        width={1080}
        height={1920}
        defaultProps={{ people: [{ name: "Nama", clip: "fg", scale: 0.6, x: 0, y: 0, order: 0, face: "47% 50%" }], tagSize: 60, ringY: 860 }}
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
