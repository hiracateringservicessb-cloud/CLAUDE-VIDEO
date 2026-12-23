import {
  AbsoluteFill,
  Audio,
  Img,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

// World-Cup style staff intro. Style notes: analysis/CHADI-RIAD-ANALYSIS.md
export const INTRO_FPS = 30;
export const INTRO_FRAMES = 126; // 9 beats of 14 frames (~129 BPM)
const DROP = 42; // the one big hit: logo lights up, name lands

/**
 * One person or a group in the same shot, listed back to front (and left to right for the names).
 * `clip`: folder in public/player-intro with the cut-out frames, `scale`: size from the bottom edge,
 * `x`: sideways shift in px, `face`: where the embers stay away.
 */
export type PlayerIntroProps = {
  people: { name: string; clip: string; scale: number; x: number; face: string }[];
  size: number; // lettering size
};

const dir = (f: string) => staticFile(`player-intro/${f}`);
const pad = (n: number) => String(n).padStart(3, "0");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fontHandle = delayRender("League Spartan");
const face = new FontFace("LeagueSpartan", `url(${dir("league-spartan-latin-900-normal.woff2")})`, { weight: "900" });
face.load().then(() => {
  document.fonts.add(face);
  continueRender(fontHandle);
});

const font = { fontFamily: "LeagueSpartan", fontWeight: 900, lineHeight: 1, whiteSpace: "pre" } as const;
const METAL =
  "linear-gradient(180deg, #FFFDE8 14%, #FFE75A 30%, #FFC400 45%, #B96A00 50%, #F7A800 56%, #FFE13A 70%, #FFF7C0 84%)";

/** Extruded gold lettering. Letters snap in from above and below, one after another, from frame `at`. */
const GoldName: React.FC<{ text: string; size: number; at: number; skew?: number }> = ({ text, size, at, skew = 0 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const depth = Math.round(size * 0.075);
  const extrude = Array.from({ length: depth }, (_, k) => {
    const m = k / depth;
    return `${(k + 1) * 0.55}px ${k + 1}px 0 rgb(${Math.round(150 - 105 * m)},${Math.round(78 - 60 * m)},0)`;
  }).join(",");
  const sweep = interpolate((t - 9) % 28, [0, 12], [-30, 130], clamp);
  return (
    <div style={{ ...font, fontSize: size, display: "flex", transform: `skewX(${skew}deg)` }}>
      {[...text].map((c, i) => {
        const k = t - i * 0.7;
        const y = interpolate(k, [0, 3, 5, 8], [0.9, -0.07, 0.03, 0], clamp) * (i % 2 ? -size : size);
        // sweep position expressed in this letter's own box
        const local = (sweep - (i / text.length) * 100) * text.length;
        return (
          <span key={i} style={{ position: "relative", translate: `0 ${y}px`, opacity: interpolate(k, [-1, 1], [0, 1], clamp) }}>
            <span
              style={{
                color: "#8a4a00",
                textShadow: `${extrude}, 0 ${depth * 1.6}px ${size * 0.16}px rgba(0,0,0,0.75), 0 0 ${size * 0.35}px rgba(255,150,0,0.55)`,
              }}
            >
              {c}
            </span>
            <span
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `linear-gradient(105deg, transparent ${local - 45}%, rgba(255,255,255,0.95) ${local}%, transparent ${local + 45}%), ${METAL}`,
                WebkitBackgroundClip: "text",
                color: "transparent",
                WebkitTextStroke: `${size * 0.009}px rgba(255,246,190,0.9)`,
              }}
            >
              {c}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const PlayerIntro: React.FC<PlayerIntroProps> = ({ people, size }) => {
  const frame = useCurrentFrame();
  const t = frame - DROP;
  const dropped = t >= 0;

  // one shot, no camera zoom: a flash, a short smear and a shake that dies out
  const blurY = dropped ? interpolate(t, [0, 1, 3, 5, 7], [120, 80, 34, 9, 0], clamp) : 0;
  const flash = dropped ? interpolate(t, [0, 1, 7], [0.8, 0.45, 0], clamp) : 0;
  const hit = dropped ? Math.exp(-t / 7) : 0;
  const shakeX = hit * 20 * Math.sin(t * 2.3);
  const shakeY = hit * 24 * Math.cos(t * 2.9);
  const beat = dropped ? Math.exp(-(t % 14) / 4) : 0;
  const bgFrame = Math.min(181, Math.round(frame * 1.4));

  const logoOpacity = dropped ? 0.27 + 0.1 * beat + 0.45 * hit : interpolate(frame, [0, 16, DROP], [0, 0.16, 0.26], clamp);
  const logoSweep = interpolate(dropped ? (t - 14) % 42 : frame - 14, [0, 20], [-30, 130], clamp);
  const logo = staticFile("hira-logo.png");

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070a" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="smear" x="-5%" y="-25%" width="110%" height="150%">
          <feGaussianBlur stdDeviation={`${blurY * 0.1} ${blurY}`} />
        </filter>
      </svg>

      <AbsoluteFill
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(1.04)`,
          filter: `${blurY > 0 ? "url(#smear) " : ""}${dropped ? "contrast(1.08) saturate(1.1)" : ""}` || undefined,
        }}
      >
        <Img
          src={dir(`bg/${pad(bgFrame)}.jpg`)}
          style={{ width: "100%", height: "100%", filter: `brightness(${(dropped ? 1.35 : 1.1) + 0.25 * beat})`, scale: "1.12" }}
        />

        {/* see-through brand logo on the back wall */}
        <div
          style={{
            position: "absolute",
            left: 50,
            top: 95,
            width: 980,
            height: 656,
            opacity: logoOpacity,
            filter: `drop-shadow(0 0 ${26 + 40 * beat}px rgba(255,205,0,${dropped ? 0.5 : 0.3}))`,
          }}
        >
          <Img src={logo} style={{ width: "100%", height: "100%" }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              maskImage: `url(${logo})`,
              maskSize: "100% 100%",
              background: `linear-gradient(110deg, transparent ${logoSweep - 14}%, rgba(255,255,255,0.9) ${logoSweep}%, transparent ${logoSweep + 14}%)`,
            }}
          />
        </div>
        {/* smoke drifting in front of the logo */}
        <Img
          src={dir(`bg/${pad(181 - Math.round(frame * 1.2))}.jpg`)}
          style={{ position: "absolute", width: "100%", height: "100%", mixBlendMode: "screen", opacity: 0.55, scale: "-1.35 1.35" }}
        />

        {people.map((p, i) => (
          <Img
            key={p.clip}
            src={dir(`${p.clip}/${pad(frame)}.png`)}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              transformOrigin: "50% 100%",
              translate: `${p.x}px 0`,
              scale: String(p.scale),
              filter: i ? "drop-shadow(-14px 6px 22px rgba(0,0,0,0.55))" : undefined,
            }}
          />
        ))}
        <AbsoluteFill
          style={{ background: "linear-gradient(to bottom, rgba(4,7,10,0) 62%, rgba(4,7,10,0.35) 78%, rgba(4,7,10,0.94) 100%)" }}
        />
        {/* foreground embers, kept off the face */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            maskImage: people
              .map((p) => `radial-gradient(ellipse 250px 300px at ${p.face}, transparent 70%, #000 100%)`)
              .join(","),
            maskComposite: "intersect",
          }}
        >
          <Img src={dir(`embers/${pad(bgFrame)}.jpg`)} style={{ width: "100%", height: "100%", scale: "1.7" }} />
        </AbsoluteFill>

        {dropped ? (
          <AbsoluteFill style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: size * 0.45, top: 1416 - size / 2 }}>
            {people.map((p, i) => (
              <GoldName key={p.clip} text={p.name.toUpperCase()} size={size} at={DROP + 1 + i * 4} />
            ))}
          </AbsoluteFill>
        ) : null}
        <AbsoluteFill style={{ backgroundColor: "#fff6df", opacity: flash }} />
      </AbsoluteFill>
      <Audio src={dir("sfx.wav")} />
    </AbsoluteFill>
  );
};
