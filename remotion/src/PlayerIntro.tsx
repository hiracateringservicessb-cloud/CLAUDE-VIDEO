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
 * `x`/`y`: shift in px, `label`: centre of the name (default: all names in one row), `face`: where the embers stay away.
 */
export type PlayerIntroProps = {
  people: { name: string; clip: string; scale: number; x: number; y?: number; face: string; label?: { x: number; y: number } }[];
  size: number; // lettering size
  lift: number; // raise the people by this many px; their lower edge then dissolves into fog
  logo: { width: number; top: number };
  desk?: { top: number; height: number }; // lit desk hiding the lower edge of the people, plus spotlights
  stage?: number; // y of a glowing stage ring around the people; also widens the background
};

export const dir = (f: string) => staticFile(`player-intro/${f}`);
export const pad = (n: number) => String(n).padStart(3, "0");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fontHandle = delayRender("League Spartan");
const face = new FontFace("LeagueSpartan", `url(${dir("league-spartan-latin-900-normal.woff2")})`, { weight: "900" });
face.load().then(() => {
  document.fonts.add(face);
  continueRender(fontHandle);
});

export const font = { fontFamily: "LeagueSpartan", fontWeight: 900, lineHeight: 1, whiteSpace: "pre" } as const;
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

/** Swaying spotlights from above. */
const Spots: React.FC<{ level: number }> = ({ level }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: level }}>
      {[
        [60, -27, "255,190,90"],
        [330, -9, "255,225,170"],
        [750, 9, "255,225,170"],
        [1020, 27, "120,215,235"],
      ].map(([x, a, c], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: Number(x) - 260,
            top: -120,
            width: 520,
            height: 1750,
            transformOrigin: "50% 0",
            rotate: `${Number(a) + 5 * Math.sin(frame / 15 + i * 1.7)}deg`,
            clipPath: "polygon(47% 0, 53% 0, 100% 100%, 0 100%)",
            background: `linear-gradient(to bottom, rgba(${c},0.75), rgba(${c},0.16) 60%, rgba(${c},0))`,
            filter: "blur(16px)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Half of a glowing golden ring lying on the floor; draws itself on from the middle. */
const StageRing: React.FC<{ y: number; front: boolean; open: number; glow: number }> = ({ y, front, open, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible", mixBlendMode: "screen", opacity: 0.55 + 0.45 * glow }}>
    {[
      { rx: 505, ry: 112, w: 7, c: "#ffe9a8" },
      { rx: 560, ry: 134, w: 2.5, c: "#ffb52e" },
      { rx: 440, ry: 90, w: 2, c: "#ff9a1f" },
    ].map(({ rx, ry, w, c }) => {
      const d = `M ${540 - rx * open} ${y} A ${rx * open} ${ry * open} 0 0 ${front ? 0 : 1} ${540 + rx * open} ${y}`;
      return (
        <g key={rx} fill="none">
          <path d={d} stroke="#ff8c1a" strokeWidth={w * 5} opacity={0.5} style={{ filter: "blur(14px)" }} />
          <path d={d} stroke={c} strokeWidth={w} style={{ filter: "blur(0.8px)" }} />
        </g>
      );
    })}
  </svg>
);

export const PlayerIntro: React.FC<PlayerIntroProps> = ({ people, size, lift, logo: mark, stage, desk }) => {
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
  const ringOpen = 1 - Math.pow(1 - interpolate(t, [0, 10], [0, 1], clamp), 3);
  const logoY = mark.top + mark.width * 0.36;
  const ring = 1250 * (1 - Math.pow(1 - Math.min(1, Math.max(0, t / 24)), 2.2)) + 40;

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
          style={{ width: "100%", height: "100%", filter: `brightness(${(dropped ? 1.35 : 1.1) + 0.25 * beat})`, scale: stage ? "1.0" : "1.12" }}
        />

        {/* slow golden light rays fanning out from behind the logo */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            opacity: dropped ? 0.4 + 0.2 * beat + 0.4 * hit : interpolate(frame, [0, DROP], [0, 0.2], clamp),
            maskImage: `radial-gradient(circle 1150px at 540px ${logoY}px, #000 15%, transparent 100%)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 540 - 1700,
              top: logoY - 1700,
              width: 3400,
              height: 3400,
              rotate: `${frame * 0.22}deg`,
              filter: "blur(7px)",
              background:
                "repeating-conic-gradient(rgba(255,176,40,0.5) 0deg, rgba(255,150,20,0) 5deg, rgba(255,150,20,0) 13deg, rgba(255,190,70,0.32) 17deg, rgba(255,150,20,0) 21deg, rgba(255,176,40,0.5) 30deg)",
            }}
          />
        </AbsoluteFill>
        {/* light wave released by the hit */}
        {dropped && t < 24 ? (
          <div
            style={{
              position: "absolute",
              left: 540 - ring,
              top: logoY - ring,
              width: ring * 2,
              height: ring * 2,
              borderRadius: "50%",
              border: `${interpolate(t, [0, 24], [34, 3])}px solid #ffd873`,
              boxShadow: "0 0 70px #ff9a1f, inset 0 0 70px #ff9a1f",
              filter: "blur(3px)",
              opacity: interpolate(t, [0, 24], [0.85, 0], clamp),
            }}
          />
        ) : null}

        {desk ? <Spots level={dropped ? 0.42 + 0.2 * beat + 0.35 * hit : interpolate(frame, [0, DROP], [0.05, 0.22], clamp)} /> : null}

        {/* see-through brand logo on the back wall */}
        <div
          style={{
            position: "absolute",
            left: 540 - mark.width / 2,
            top: mark.top,
            width: mark.width,
            height: mark.width * 0.67,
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

        {stage && dropped ? (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: stage - 420,
                width: 1080,
                height: 620,
                mixBlendMode: "screen",
                opacity: ringOpen * (0.45 + 0.35 * beat),
                background: "radial-gradient(ellipse 540px 300px at 50% 68%, rgba(255,150,30,0.75), rgba(255,110,0,0) 100%)",
              }}
            />
            <StageRing y={stage} front={false} open={ringOpen} glow={Math.max(beat, hit)} />
          </>
        ) : null}
        <AbsoluteFill
          style={{ top: -lift, maskImage: lift && !desk ? `linear-gradient(to bottom, #000 ${stage ? 88 : 83}%, transparent 99%)` : undefined }}
        >
        {people.map((p, i) => (
          <Img
            key={p.clip}
            src={dir(`${p.clip}/${pad(frame)}.png`)}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              transformOrigin: "50% 100%",
              translate: `${p.x}px ${p.y ?? 0}px`,
              scale: String(p.scale),
              filter: i ? "drop-shadow(0 6px 24px rgba(0,0,0,0.55))" : undefined,
            }}
          />
        ))}
        </AbsoluteFill>
        <AbsoluteFill
          style={{ background: "linear-gradient(to bottom, rgba(4,7,10,0) 62%, rgba(4,7,10,0.35) 78%, rgba(4,7,10,0.94) 100%)" }}
        />
        {desk ? (
          <div
            style={{
              position: "absolute",
              left: 30,
              top: desk.top,
              width: 1020,
              height: desk.height,
              filter: `drop-shadow(0 0 ${14 + 26 * beat}px rgba(255,160,30,${dropped ? 0.85 : 0.3}))`,
            }}
          >
            <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 100% 0, 95.5% 100%, 4.5% 100%)", background: "linear-gradient(180deg, #ffe9a0, #d98a00 55%, #7a4300)", opacity: dropped ? 1 : 0.45 }} />
            <div
              style={{
                position: "absolute",
                inset: "9px 7px 4px",
                clipPath: "polygon(0 0, 100% 0, 95.5% 100%, 4.5% 100%)",
                background: `radial-gradient(ellipse 60% 110% at 50% 0%, rgba(255,170,50,${dropped ? 0.3 + 0.2 * beat : 0.08}), transparent), repeating-linear-gradient(115deg, rgba(255,255,255,0.035) 0 14px, transparent 14px 40px), linear-gradient(180deg, #1a1614, #07090c)`,
              }}
            />
          </div>
        ) : null}
        {/* low fog in front of the people */}
        <Img
          src={dir(`bg/${pad(bgFrame)}.jpg`)}
          style={{
            position: "absolute",
            top: 0,
            width: "100%",
            height: "100%",
            mixBlendMode: "screen",
            opacity: lift ? 0.75 : 0,
            filter: "brightness(1.5)",
            scale: "-1.6 1.6",
            maskImage: `linear-gradient(to bottom, transparent ${desk ? 81 : 64}%, #000 ${desk ? 92 : 76}%)`,
          }}
        />
        {stage && dropped ? <StageRing y={stage} front open={ringOpen} glow={Math.max(beat, hit)} /> : null}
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
          <Img src={dir(`embers/${pad(bgFrame)}.jpg`)} style={{ width: "100%", height: "100%", scale: stage ? "1.15" : "1.7" }} />
        </AbsoluteFill>

        {dropped ? (
          <AbsoluteFill style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: size * 0.45, top: 1416 - size / 2 }}>
            {people.map((p, i) => {
              const el = <GoldName key={p.clip} text={p.name.toUpperCase()} size={size} at={DROP + 1 + i * 4} />;
              return p.label ? (
                <div key={p.clip} style={{ position: "absolute", left: p.label.x, top: p.label.y - 1416, translate: "-50% 0" }}>
                  {el}
                </div>
              ) : (
                el
              );
            })}
          </AbsoluteFill>
        ) : null}
        <AbsoluteFill style={{ backgroundColor: "#fff6df", opacity: flash }} />
      </AbsoluteFill>
      <Audio src={dir("sfx.wav")} />
    </AbsoluteFill>
  );
};
