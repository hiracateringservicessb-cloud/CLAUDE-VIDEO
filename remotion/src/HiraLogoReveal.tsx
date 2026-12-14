import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { HexTunnel } from "./HexTunnel";
import { HIRA_PALETTE, logoState, tunnelTime } from "../../shared/hiraReveal.js";

const LOGO = staticFile("hira-logo.png");
const LOGO_W = 820; // px on the 1080 frame (source 1648 x 1104)

export const HiraLogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const s = logoState(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <HexTunnel palette={HIRA_PALETTE} timeAt={tunnelTime} />

      {/* darken the tunnel behind the logo */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0) 80%)",
          opacity: s.dim / 0.55,
        }}
      />

      {/* logo */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1400 }}>
        <div
          style={{
            position: "relative",
            width: LOGO_W,
            opacity: s.opacity,
            transform: `scale(${s.scale}) rotateY(${s.rotY}deg) rotateZ(${s.rotZ}deg)`,
            filter: `drop-shadow(0 0 ${18 + 30 * s.glow}px rgba(255,214,0,${0.25 + 0.45 * s.glow}))`,
          }}
        >
          <Img src={LOGO} style={{ width: "100%", display: "block" }} />
          {s.shine >= 0 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                WebkitMaskImage: `url(${LOGO})`,
                WebkitMaskSize: "100% 100%",
                maskImage: `url(${LOGO})`,
                maskSize: "100% 100%",
                background: `linear-gradient(115deg, rgba(255,255,255,0) ${s.shine * 140 - 30}%, rgba(255,255,255,0.75) ${
                  s.shine * 140 - 15
                }%, rgba(255,255,255,0) ${s.shine * 140}%)`,
              }}
            />
          ) : null}
        </div>
      </AbsoluteFill>

      {/* beat flash */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, #fffbe0 0%, rgba(255,214,0,0.6) 30%, rgba(255,214,0,0) 70%)",
          mixBlendMode: "screen",
          opacity: s.flash,
        }}
      />
    </AbsoluteFill>
  );
};
