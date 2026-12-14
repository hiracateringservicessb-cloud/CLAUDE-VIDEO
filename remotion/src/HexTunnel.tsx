import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { createHexTunnel } from "../../shared/hexTunnel.js";

type Tunnel = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (t: number) => void;
};

/** Mounts the shared tunnel scene and makes its camera the R3F default. */
const TunnelScene: React.FC<{ tunnel: Tunnel; timeAt?: (frame: number) => number }> = ({
  tunnel,
  timeAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);

  useMemo(() => {
    tunnel.camera.aspect = size.width / size.height;
    tunnel.camera.updateProjectionMatrix();
    set({ camera: tunnel.camera });
  }, [tunnel, set, size.width, size.height]);

  // Pure function of time: every frame is computed from `frame` alone.
  tunnel.update(timeAt ? timeAt(frame) : frame / fps);

  return <primitive object={tunnel.scene} />;
};

export type HexTunnelProps = {
  /** colour overrides, e.g. { red: "#ffd200" } */
  palette?: Record<string, string>;
  /** frame -> tunnel time in seconds (default: frame / fps) */
  timeAt?: (frame: number) => number;
};

export const HexTunnel: React.FC<HexTunnelProps> = ({ palette, timeAt }) => {
  const { width, height } = useVideoConfig();
  const tunnel = useMemo<Tunnel>(
    () => createHexTunnel(THREE, { aspect: width / height, palette }),
    [width, height, palette]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 1)}
      >
        <TunnelScene tunnel={tunnel} timeAt={timeAt} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
