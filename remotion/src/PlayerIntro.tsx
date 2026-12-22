import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

// World-Cup style staff intro. Style notes: analysis/CHADI-RIAD-ANALYSIS.md
export const INTRO_FPS = 30;
export const INTRO_FRAMES = 182; // 13 beats of 14 frames (~129 BPM)
const TYPE_AT = 8;
const POP_AT = 28;
const DROP_AT = 84;

export type PlayerIntroProps = { name: string; role: string };

const dir = (f: string) => staticFile(`player-intro/${f}`);
const pad = (n: number) => String(n).padStart(3, "0");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fontHandle = delayRender("League Spartan");
const face = new FontFace("LeagueSpartan", `url(${dir("league-spartan-latin-900-normal.woff2")})`, { weight: "900" });
face.load().then(() => {
  document.fonts.add(face);
  continueRender(fontHandle);
});

const GOLD = "#F0A010, #FFD600, #FFF6C4, #FFD600, #F08A10, #FFD600, #F0A010";
const LIME = "#35D22B, #B7F52A, #FFFBD0, #FFE100, #8BEA1E, #35D22B";

const Line: React.FC<{ text: string; colors: string; glow: string; size: number; typeFrom?: number }> = ({
  text,
  colors,
  glow,
  size,
  typeFrom,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        whiteSpace: "pre",
        fontFamily: "LeagueSpartan",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1,
        filter: `drop-shadow(${size * 0.03}px ${size * 0.045}px 0 rgba(28,14,0,0.95)) drop-shadow(0 0 ${size * 0.28}px ${glow})`,
      }}
    >
      {[...text].map((c, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: typeFrom === undefined ? 1 : interpolate(frame, [typeFrom + i - 1, typeFrom + i + 2], [0, 1], clamp),
            // each letter shows its own slice of one wide, moving gradient
            backgroundImage: `linear-gradient(100deg, ${colors})`,
            backgroundSize: `${size * 9}px 100%`,
            backgroundPosition: `${-i * size * 0.62 + frame * size * 0.09}px 0`,
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </div>
  );
};

export const PlayerIntro: React.FC<PlayerIntroProps> = ({ name, role }) => {
  const frame = useCurrentFrame();
  const t = frame - DROP_AT; // frames since the drop
  const dropped = t >= 0;

  // zoom-blur: 1 abstract frame, vertical smear, sharp again at +10
  const blurY = dropped ? interpolate(t, [0, 1, 4, 7, 10], [170, 120, 60, 18, 0], clamp) : 0;
  const zoom = dropped ? interpolate(t, [0, 1, 3, 6, 10], [2.6, 1.6, 1.22, 1.07, 1], clamp) : 1;
  const bounceY = dropped ? interpolate(t, [0, 1, 2, 3, 5, 8, 10], [-150, -120, 90, -60, 30, -10, 0], clamp) : 0;
  const tilt = t === 0 ? 9 : 0;

  // handheld shake, same mix of frequencies measured in the reference
  const s = t / INTRO_FPS;
  const amp = dropped ? interpolate(t, [6, 12], [0, 1], clamp) : 0;
  const w = 2 * Math.PI;
  const shakeX = amp * (8 * Math.sin(w * 2 * s) + 5 * Math.sin(w * 5.5 * s + 1));
  const shakeY = amp * (7 * Math.sin(w * 3.4 * s + 0.6) + 4 * Math.sin(w * 5.5 * s + 2));
  const shakeR = amp * 0.35 * Math.sin(w * 1.4 * s);

  // slow push-in before the drop, a second one after it
  const push = dropped ? interpolate(t, [0, 98], [1.08, 1.14]) : interpolate(frame, [0, DROP_AT], [1.06, 1.12]);
  const beat = dropped ? Math.exp(-(t % 14) / 4) : 0;

  const popScale = interpolate(frame - POP_AT, [0, 1, 2, 3, 4, 5, 6], [0.47, 0.73, 0.99, 1.09, 1.06, 1.01, 1], clamp);
  const flash = Math.max(
    frame >= POP_AT ? interpolate(frame - POP_AT, [0, 12], [0.5, 0], clamp) : 0,
    dropped ? interpolate(t, [0, 1, 7], [0.75, 0.4, 0], clamp) : 0,
  );
  const roleText = `*${role.toUpperCase()}*`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070a" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="smear" x="-5%" y="-25%" width="110%" height="150%">
          <feGaussianBlur stdDeviation={`${blurY * 0.1} ${blurY}`} />
        </filter>
      </svg>

      <AbsoluteFill
        style={{
          transform: `translate(${shakeX}px, ${shakeY + bounceY}px) rotate(${shakeR + tilt}deg) scale(${zoom * (amp ? 1.025 : 1)})`,
          filter: blurY > 0 ? "url(#smear)" : undefined,
        }}
      >
        <AbsoluteFill style={{ filter: dropped ? "contrast(1.1) saturate(1.12)" : undefined }}>
          <Img
            src={dir(`bg/${pad(frame)}.jpg`)}
            style={{
              width: "100%",
              height: "100%",
              filter: `brightness(${dropped ? 1.5 + 0.35 * beat : 1.15})`,
              scale: dropped ? "1.12" : "1.03",
            }}
          />

          {/* name behind the subject's head */}
          {dropped ? (
            <AbsoluteFill
              style={{
                alignItems: "center",
                top: 322,
                scale: String(interpolate(t, [0, 10, 98], [1.3, 1, 1.03], { ...clamp, easing: Easing.out(Easing.cubic) })),
                transformOrigin: "50% 120px",
              }}
            >
              <Line text={name.toUpperCase()} colors={GOLD} glow="rgba(255,170,0,0.55)" size={178} />
            </AbsoluteFill>
          ) : null}

          <Img
            src={dir(`fg/${pad(frame)}.png`)}
            style={{ position: "absolute", width: "100%", height: "100%", transformOrigin: "50% 100%", scale: String(push) }}
          />
          <AbsoluteFill
            style={{ background: "linear-gradient(to bottom, rgba(4,7,10,0) 62%, rgba(4,7,10,0.38) 80%, rgba(4,7,10,0.95) 100%)" }}
          />
          {/* foreground embers, kept off the face */}
          <AbsoluteFill
            style={{
              mixBlendMode: "screen",
              maskImage: "radial-gradient(ellipse 250px 300px at 47% 41%, transparent 70%, #000 100%)",
            }}
          >
            <Img src={dir(`embers/${pad(frame)}.jpg`)} style={{ width: "100%", height: "100%", scale: "1.7", opacity: 0.95 }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash }} />
        </AbsoluteFill>

        <AbsoluteFill style={{ alignItems: "center", top: 1396 }}>
          <Line
            text={roleText}
            colors={dropped ? LIME : GOLD}
            glow={dropped ? "rgba(120,240,30,0.6)" : "rgba(255,170,0,0.6)"}
            size={74}
            typeFrom={TYPE_AT}
          />
        </AbsoluteFill>
        {frame >= POP_AT ? (
          <Img
            src={dir(dropped ? "1F929.svg" : "1F440.svg")}
            style={{
              position: "absolute",
              left: 540 - 80,
              top: 1212,
              width: 160,
              scale: String(dropped ? 1 + 0.12 * beat : popScale),
              filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.55))",
            }}
          />
        ) : null}
      </AbsoluteFill>

      {/* watermark: never shakes or blurs */}
      <Img src={staticFile("hira-logo.png")} style={{ position: "absolute", left: 540 - 105, top: 1500, width: 210 }} />
      <Audio src={dir("sfx.wav")} />
    </AbsoluteFill>
  );
};
