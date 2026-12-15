import { useMemo, useState, useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { CONFETTI_T, FPS, H, W, captionSvg, sceneSvg } from "../../shared/pakejRose.js";
import { CONFETTI_LIFE, createConfetti } from "../../shared/confetti.js";

const LOGO = staticFile("hira-logo-catering.png");
const FONTS: [string, string, string][] = [
  ["Patrick Hand", "patrick-hand-latin-400-normal.woff2", "400"],
  ["Inter", "inter-latin-900-normal.woff2", "900"],
  ["Poppins", "poppins-latin-700-normal.woff2", "700"],
  ["Poppins", "poppins-latin-800-normal.woff2", "800"],
];

type Confetti = { scene: THREE.Scene; camera: THREE.OrthographicCamera; update: (tau: number) => number };

const ConfettiScene: React.FC<{ confetti: Confetti; tau: number }> = ({ confetti, tau }) => {
  const set = useThree((s) => s.set);
  useMemo(() => set({ camera: confetti.camera }), [confetti, set]);
  confetti.update(tau); // pure function of time
  return <primitive object={confetti.scene} />;
};

export type PakejRoseProps = { withAudio?: boolean };

/** Hira — Pakej Rose, 9:16 doodle explainer (same frames as hyperframes-pakej-rose/). */
export const PakejRose: React.FC<PakejRoseProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    Promise.all(
      FONTS.map(([family, file, weight]) =>
        new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, { weight })
          .load()
          .then((f) => document.fonts.add(f))
      )
    ).then(() => continueRender(handle));
  }, [handle]);

  const confetti = useMemo<Confetti>(() => createConfetti(THREE, { width: W, height: H }), []);
  const tau = t - CONFETTI_T;
  const showConfetti = tau >= 0 && tau <= CONFETTI_LIFE + 0.1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fff" }}>
      <AbsoluteFill dangerouslySetInnerHTML={{ __html: sceneSvg(t, { logoHref: LOGO }) }} />
      {showConfetti ? (
        <ThreeCanvas
          width={W}
          height={H}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          style={{ position: "absolute", inset: 0 }}
        >
          <ConfettiScene confetti={confetti} tau={tau} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill dangerouslySetInnerHTML={{ __html: captionSvg(t) }} />
      {withAudio ? <Audio src={staticFile("pakej-rose-mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
