import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { createCarryOn } from "../../shared/carryon/index.js";

type Core = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  attach: (r: THREE.WebGLRenderer) => void;
  update: (comp: string, frame: number) => unknown;
};

export type CarryOnProps = {
  /** studioReveal | hero | donuts | airportRun | full */
  comp: string;
  /** word on the tyres and the airport poster */
  brand?: string;
};

/** Mounts the shared scene, hands it the R3F renderer and drives it by frame. */
const Stage: React.FC<{ core: Core; comp: string }> = ({ core, comp }) => {
  const frame = useCurrentFrame();
  const gl = useThree((s) => s.gl);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  const root = useThree((s) => s.scene);

  useMemo(() => core.attach(gl), [core, gl]);
  useMemo(() => {
    core.camera.aspect = size.width / size.height;
    core.camera.updateProjectionMatrix();
    set({ camera: core.camera });
  }, [core, set, size.width, size.height]);

  // Pure function of the frame: the whole scene is set from `frame` alone.
  core.update(comp, frame);
  // R3F renders its own root scene: mirror background + environment onto it.
  root.background = core.scene.background;
  root.environment = core.scene.environment;
  root.environmentIntensity = core.scene.environmentIntensity;
  core.camera.aspect = size.width / size.height;
  core.camera.updateProjectionMatrix();

  return <primitive object={core.scene} />;
};

export const CarryOn: React.FC<CarryOnProps> = ({ comp, brand = "HIRA" }) => {
  const { width, height } = useVideoConfig();
  const core = useMemo<Core>(() => createCarryOn(THREE, { aspect: width / height, brand }), [width, height, brand]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <Stage core={core} comp={comp} />
      </ThreeCanvas>
      {/* lens finish: soft vignette, like the reference's studio falloff */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.18) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
