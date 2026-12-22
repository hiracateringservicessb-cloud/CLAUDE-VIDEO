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
export const INTRO_FRAMES = 126; // 9 beats of 14 frames (~129 BPM)
const DROP = 42; // name reveal
const CLOSE = 70; // close-up
const FINAL = 98; // poster shot

export type PlayerIntroProps = { name: string };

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

/** Extruded gold lettering. Letters slam in one after another from frame `at`. */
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
        const s = interpolate(k, [0, 3, 5, 8], [2.1, 0.94, 1.03, 1], clamp);
        // sweep position expressed in this letter's own box
        const local = (sweep - (i / text.length) * 100) * text.length;
        return (
          <span key={i} style={{ position: "relative", scale: String(s), opacity: interpolate(k, [-1, 1], [0, 1], clamp) }}>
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

/** Hollow repeated name sliding sideways, used as texture behind the subject. */
const OutlineRow: React.FC<{ text: string; top: number; speed: number; size: number; opacity: number }> = (p) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        ...font,
        position: "absolute",
        top: p.top,
        left: -900 + p.speed * (frame - DROP),
        fontSize: p.size,
        color: "transparent",
        WebkitTextStroke: "4px #FFC928",
        opacity: p.opacity,
        filter: "drop-shadow(0 0 14px rgba(255,140,0,0.8))",
      }}
    >
      {Array(5).fill(p.text).join(" ")}
    </div>
  );
};

export const PlayerIntro: React.FC<PlayerIntroProps> = ({ name }) => {
  const frame = useCurrentFrame();
  const text = name.toUpperCase();
  const t = frame - DROP;
  const dropped = t >= 0;
  const shot = frame >= FINAL ? 3 : frame >= CLOSE ? 2 : dropped ? 1 : 0;
  const cut = [0, DROP, CLOSE, FINAL][shot];
  const u = frame - cut; // frames since the last cut
  const hard = shot === 1 ? 1 : 0.55; // the drop hits hardest

  // vertical zoom-blur on every cut
  const blurY = shot ? hard * interpolate(u, [0, 1, 3, 5, 7], [170, 110, 45, 12, 0], clamp) : 0;
  const zoom = shot ? 1 + hard * interpolate(u, [0, 1, 3, 5, 7], [1.5, 0.6, 0.18, 0.05, 0], clamp) : 1;
  const bounceY = shot ? hard * interpolate(u, [0, 1, 2, 3, 5, 7], [-150, -110, 80, -45, 14, 0], clamp) : 0;
  const tilt = shot && u === 0 ? (shot === 2 ? -8 : 8) : 0;

  const s = t / INTRO_FPS;
  const w = 2 * Math.PI;
  const amp = shot ? interpolate(u, [4, 8], [0, 1], clamp) : 0;
  const shakeX = amp * (8 * Math.sin(w * 2.4 * s) + 5 * Math.sin(w * 6 * s + 1));
  const shakeY = amp * (7 * Math.sin(w * 3.8 * s + 0.6) + 4 * Math.sin(w * 6 * s + 2));
  const shakeR = amp * 0.4 * Math.sin(w * 1.8 * s);
  const beat = dropped ? Math.exp(-(t % 14) / 3.5) : Math.exp(-(frame % 14) / 4) * 0.5;

  const cam = [
    interpolate(frame, [0, DROP], [1.02, 1.13], { ...clamp, easing: Easing.in(Easing.quad) }),
    interpolate(u, [0, 28], [1.07, 1.12]),
    interpolate(u, [0, 28], [1.42, 1.54]),
    interpolate(u, [0, 28], [1.12, 1.07]),
  ][shot];

  const flash = shot ? hard * interpolate(u, [0, 1, 6], [0.8, 0.4, 0], clamp) : interpolate(frame, [0, 5], [0.55, 0], clamp);
  const bgFrame = Math.min(181, Math.round(frame * 1.4));

  // before the drop: the name is spelled out by giant letters behind the subject
  const step = DROP / text.length;
  const li = Math.min(text.length - 1, Math.floor(frame / step));
  const lt = frame - li * step;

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
            src={dir(`bg/${pad(bgFrame)}.jpg`)}
            style={{
              width: "100%",
              height: "100%",
              filter: `brightness(${(dropped ? 1.45 : 1.15) + 0.4 * beat})`,
              scale: String(shot === 2 ? 1.5 : 1.12),
            }}
          />

          {!dropped ? (
            <AbsoluteFill style={{ alignItems: "center", top: 150 }}>
              <div
                style={{
                  ...font,
                  fontSize: 1080,
                  color: `rgba(255,190,20,${interpolate(lt, [0, 3], [0.55, 0.05], clamp)})`,
                  WebkitTextStroke: "7px #FFCB2E",
                  scale: String(interpolate(lt, [0, step], [1.12, 0.98])),
                  opacity: interpolate(lt, [0, 1, step], [0.6, 1, 0.55], clamp),
                  filter: "drop-shadow(0 0 30px rgba(255,130,0,0.85))",
                }}
              >
                {text[li]}
              </div>
            </AbsoluteFill>
          ) : null}

          {shot === 1 || shot === 3 ? (
            <>
              <OutlineRow text={text} top={120} speed={-7} size={190} opacity={shot === 3 ? 1 : 0.6} />
              {shot === 3 ? (
                <>
                  <OutlineRow text={text} top={590} speed={6} size={190} opacity={0.9} />
                  <OutlineRow text={text} top={820} speed={-7} size={190} opacity={0.7} />
                  <OutlineRow text={text} top={1050} speed={6} size={190} opacity={0.5} />
                </>
              ) : null}
              {/* light streak behind the name */}
              <div
                style={{
                  position: "absolute",
                  left: -200,
                  top: 432,
                  width: 1480,
                  height: 16,
                  background: "radial-gradient(ellipse at 50% 50%, #fff 0%, #ffd23c 25%, rgba(255,120,0,0) 70%)",
                  filter: "blur(5px)",
                  opacity: 0.35 + 0.65 * beat,
                  scale: `1 ${1 + 5 * beat}`,
                }}
              />
              <AbsoluteFill style={{ alignItems: "center", top: 328, scale: String(1 + 0.035 * beat) , transformOrigin: "50% 120px" }}>
                <GoldName text={text} size={172} at={cut + 1} />
              </AbsoluteFill>
            </>
          ) : null}

          <Img
            src={dir(`fg/${pad(frame)}.png`)}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              transformOrigin: shot === 2 ? "46% 52%" : "50% 100%",
              scale: String(cam * (1 + 0.012 * beat)),
            }}
          />
          <AbsoluteFill
            style={{ background: "linear-gradient(to bottom, rgba(4,7,10,0) 66%, rgba(4,7,10,0.3) 82%, rgba(4,7,10,0.92) 100%)" }}
          />
          {/* foreground embers, kept off the face */}
          <AbsoluteFill
            style={{
              mixBlendMode: "screen",
              maskImage: `radial-gradient(ellipse ${shot === 2 ? "360px 430px" : "250px 300px"} at 47% 41%, transparent 70%, #000 100%)`,
            }}
          >
            <Img src={dir(`embers/${pad(bgFrame)}.jpg`)} style={{ width: "100%", height: "100%", scale: "1.7" }} />
          </AbsoluteFill>

          {/* close-up: the name moves in front of the subject */}
          {shot === 2 ? (
            <AbsoluteFill
              style={{ alignItems: "center", top: 1275, rotate: "-5deg", translate: `${interpolate(u, [0, 28], [-14, 14])}px 0`, scale: String(1 + 0.035 * beat) , transformOrigin: "50% 110px" }}
            >
              <GoldName text={text} size={174} at={cut + 1} skew={-9} />
            </AbsoluteFill>
          ) : null}

          <AbsoluteFill style={{ backgroundColor: "#fff6df", opacity: flash }} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* watermark: never shakes or blurs */}
      <Img src={staticFile("hira-logo.png")} style={{ position: "absolute", left: 540 - 105, top: 1510, width: 210 }} />
      <Audio src={dir("sfx.wav")} />
    </AbsoluteFill>
  );
};
