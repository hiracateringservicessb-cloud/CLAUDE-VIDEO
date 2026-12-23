import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { createLedArches, createLedRenderer } from "../../shared/ledArches.js";

type Stage = { render: (frame: number) => void; dispose: () => void };

/** Pentas gerbang LED. Setiap frame dikira daripada nombor frame sahaja. */
export const LedArches: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);

  useLayoutEffect(() => {
    const renderer = createLedRenderer(THREE, canvas.current!, width, height);
    const s: Stage = createLedArches(THREE, renderer);
    stage.current = s;
    return () => {
      s.dispose();
      renderer.dispose();
      stage.current = null;
    };
  }, [width, height]);

  useLayoutEffect(() => {
    stage.current?.render(frame);
  }, [frame, width, height]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#070a11" }}>
      <canvas ref={canvas} width={width} height={height} style={{ width, height }} />
      <Html5Audio src={staticFile("led-drone.wav")} />
    </AbsoluteFill>
  );
};
