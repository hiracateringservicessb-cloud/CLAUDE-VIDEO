import { Composition } from "remotion";
import { HexTunnel } from "./HexTunnel";
import { HiraLogoReveal } from "./HiraLogoReveal";
import { TipsKatering, TipsKateringB } from "./TipsKatering";
import { CFG_A, CFG_B } from "./tipsKateringData";
import { TipsKateringC } from "./TipsKateringC";
import { TOTAL_C } from "./tipsKateringCData";
import { TipsKateringD, TOTAL_D } from "./TipsKateringD";
import { TipsKateringE, TOTAL_E } from "./TipsKateringE";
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
      {/* Tips Katering #1 (Versi A): edited footage + captions + graphics, 9:16 */}
      <Composition
        id="TipsKatering"
        component={TipsKatering}
        durationInFrames={Math.round(CFG_A.totalSec * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Tips Katering #1 (Versi B): 46 s cutdown */}
      <Composition
        id="TipsKateringB"
        component={TipsKateringB}
        durationInFrames={Math.round(CFG_B.totalSec * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Tips Katering #1 (Versi C): hook-first, B-roll graphics, music */}
      <Composition
        id="TipsKateringC"
        component={TipsKateringC}
        durationInFrames={Math.floor(TOTAL_C * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Tips Katering #1 (Versi D): clean / premium, AI B-roll, music */}
      <Composition
        id="TipsKateringD"
        component={TipsKateringD}
        durationInFrames={Math.floor(TOTAL_D * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Tips Katering #1 (Versi E): whiteboard explainer + Kak Sam's voice + real footage */}
      <Composition
        id="TipsKateringE"
        component={TipsKateringE}
        durationInFrames={Math.floor(TOTAL_E * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
