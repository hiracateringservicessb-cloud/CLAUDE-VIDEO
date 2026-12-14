import { Composition } from "remotion";
import { HexTunnel } from "./HexTunnel";
import { HiraLogoReveal } from "./HiraLogoReveal";
import { REVEAL_FRAMES } from "../../shared/hiraReveal.js";
import { FPS, LOOP_FRAMES } from "../../shared/hexTunnel.js";
import { CarryOn } from "./CarryOn";
import { COMPOSITIONS as CARRY_ALL, FPS as CARRY_FPS } from "../../shared/carryon/timeline.js";

const CARRY = CARRY_ALL as unknown as Record<string, { frames: number }>;

export const RemotionRoot: React.FC = () => {
  // Carry-On Monster (Pinterest pin 638174209743200938), 3:4 like the source
  const carry = [
    ["CarryOnFull", "full"],
    ["CarryOnStudioReveal", "studioReveal"],
    ["CarryOnHero", "hero"],
    ["CarryOnDonuts", "donuts"],
    ["CarryOnAirportRun", "airportRun"],
  ] as const;
  return (
    <>
      {carry.map(([id, comp]) => (
        <Composition
          key={id}
          id={id}
          component={CarryOn}
          durationInFrames={CARRY[comp].frames}
          fps={CARRY_FPS}
          width={1080}
          height={1440}
          defaultProps={{ comp, brand: "HIRA" }}
        />
      ))}
      {/* 9:16 cut of the full carousel for Reels / TikTok / Shorts */}
      <Composition
        id="CarryOnFull916"
        component={CarryOn}
        durationInFrames={CARRY.full.frames}
        fps={CARRY_FPS}
        width={1080}
        height={1920}
        defaultProps={{ comp: "full", brand: "HIRA" }}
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
