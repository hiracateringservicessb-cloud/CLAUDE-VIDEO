import { Composition, Folder } from "remotion";
import { RosePremium, RosePremiumProps } from "./rose/RosePremium";
import { ALL_DURATION, RosePremiumAll, RosePremiumAllProps } from "./rose/RosePremiumAll";
import { GEMPAK_FRAMES, RoseGempak, RoseGempakProps } from "./rose/RoseGempak";
import { RoseHost, RoseHostProps, calculateRoseHostMetadata } from "./rose/RoseHost";
import { DURATION as ROSE_DURATION, FPS as ROSE_FPS } from "./rose/theme";
import { HexTunnel } from "./HexTunnel";
import { HiraLogoReveal } from "./HiraLogoReveal";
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
      {/* Pakej Rose premium ad — one component, three data variants */}
      <Folder name="Pakej-Rose">
        <Composition
          id="RosePremium"
          component={RosePremium}
          durationInFrames={ROSE_DURATION}
          fps={ROSE_FPS}
          width={1080}
          height={1920}
          defaultProps={{ paxVariant: "300", showSafeZone: false, withMusic: true } as RosePremiumProps}
        />
        {(["300", "500", "1000"] as const).map((p) => (
          <Composition
            key={p}
            id={`RosePremium-${p}pax`}
            component={RosePremium}
            durationInFrames={ROSE_DURATION}
            fps={ROSE_FPS}
            width={1080}
            height={1920}
            defaultProps={{ paxVariant: p, showSafeZone: false, withMusic: true } as RosePremiumProps}
          />
        ))}
        {/* 30 s presenter version: vector host + Malay voice-over + captions */}
        {(["300", "500", "1000"] as const).map((p) => (
          <Composition
            key={`host-${p}`}
            id={`RoseHost-${p}pax`}
            component={RoseHost}
            durationInFrames={900}
            calculateMetadata={calculateRoseHostMetadata}
            fps={ROSE_FPS}
            width={1080}
            height={1920}
            defaultProps={{ paxVariant: p, showSafeZone: false, withMusic: true } as RoseHostProps}
          />
        ))}
        {/* All three packages in one video */}
        <Composition
          id="RoseHost-semua"
          component={RoseHost}
          durationInFrames={900}
          calculateMetadata={calculateRoseHostMetadata}
          fps={ROSE_FPS}
          width={1080}
          height={1920}
          defaultProps={{ paxVariant: "all", showSafeZone: false, withMusic: true } as RoseHostProps}
        />
        {/* High-energy 20 s cut: beat-synced, slam type, count-up prices, SFX */}
        <Composition
          id="RoseGempak"
          component={RoseGempak}
          durationInFrames={GEMPAK_FRAMES}
          fps={ROSE_FPS}
          width={1080}
          height={1920}
          defaultProps={{ showSafeZone: false, withAudio: true } as RoseGempakProps}
        />
        <Composition
          id="RosePremium-semua"
          component={RosePremiumAll}
          durationInFrames={ALL_DURATION}
          fps={ROSE_FPS}
          width={1080}
          height={1920}
          defaultProps={{ showSafeZone: false, withMusic: true } as RosePremiumAllProps}
        />
      </Folder>
    </>
  );
};
