import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { dir, font, pad } from "./PlayerIntro";

// Solo or group intro in brand colours: silhouettes in front of a neon ring, lights on at the drop.
const DROP = 42;
const YELLOW = "#FFD400";
const INK = "#04150c";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type TeamIntroProps = {
  /** back to front; `order` is the position of the name tag from left to right */
  people: { name: string; clip: string; scale: number; x: number; y: number; order: number; face: string }[];
  tagSize: number;
  ringY: number; // centre of the neon ring; the logo follows it
};

const Streaks: React.FC<{ level: number }> = ({ level }) => {
  const frame = useCurrentFrame();
  const bars = [
    [-140, 150, 9, "0,150,70"],
    [70, 34, 15, "255,212,0"],
    [250, 90, 6, "0,190,90"],
    [690, 120, -7, "0,150,70"],
    [900, 26, -14, "255,212,0"],
    [1010, 170, -5, "0,120,60"],
  ] as const;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: level }}>
      {bars.map(([x, w, v, c], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + (v * frame) / 6,
            top: -300,
            width: w,
            height: 2600,
            rotate: "18deg",
            background: `linear-gradient(to bottom, rgba(${c},0) 5%, rgba(${c},0.55) 45%, rgba(${c},0) 90%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const NeonRing: React.FC<{ y: number; draw: number; power: number }> = ({ y, draw, power }) => {
  const frame = useCurrentFrame();
  const [x, r] = [540, 500];
  const dash = { pathLength: 1, strokeDasharray: `${draw / 2} 1`, strokeLinecap: "round" as const };
  // two halves grow from the bottom and meet at the top
  const arcs = [`M ${x} ${y + r} A ${r} ${r} 0 0 1 ${x} ${y - r}`, `M ${x} ${y + r} A ${r} ${r} 0 0 0 ${x} ${y - r}`];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible", mixBlendMode: "screen" }}>
      {arcs.map((d) => (
        <g key={d} fill="none">
          <path d={d} {...dash} strokeDasharray={`${draw} 1`} stroke="#ffb400" strokeWidth={60} opacity={0.35 + 0.4 * power} style={{ filter: "blur(34px)" }} />
          <path d={d} {...dash} strokeDasharray={`${draw} 1`} stroke={YELLOW} strokeWidth={20} opacity={0.9} style={{ filter: "blur(7px)" }} />
          <path d={d} {...dash} strokeDasharray={`${draw} 1`} stroke="#fffbe0" strokeWidth={8} />
        </g>
      ))}
      <circle
        cx={x}
        cy={y}
        r={r + 46}
        fill="none"
        stroke="#2bd676"
        strokeWidth={3}
        strokeDasharray="210 60 24 60"
        opacity={0.75 * draw}
        transform={`rotate(${frame * 0.8} ${x} ${y})`}
      />
    </svg>
  );
};

export const TeamIntro: React.FC<TeamIntroProps> = ({ people, tagSize, ringY }) => {
  const frame = useCurrentFrame();
  const t = frame - DROP;
  const on = t >= 0;
  const beat = on ? Math.exp(-(t % 14) / 4) : 0;
  const hit = on ? Math.exp(-t / 7) : 0;
  const flash = on ? interpolate(t, [0, 1, 7], [0.9, 0.5, 0], clamp) : 0;
  const blurY = on ? interpolate(t, [0, 1, 3, 5], [70, 40, 12, 0], clamp) : 0;
  const draw = interpolate(frame, [4, DROP - 4], [0, 1], clamp);
  const bgFrame = Math.min(181, Math.round(frame * 1.4));
  const logo = staticFile("hira-logo.png");
  const logoBox = { left: 185, top: ringY - 478, width: 710, height: 476 } as const;
  const sweep = interpolate((t - 8) % 42, [0, 18], [-30, 130], clamp);
  const tags = [...people].sort((a, b) => a.order - b.order);

  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="team-smear" x="-5%" y="-25%" width="110%" height="150%">
          <feGaussianBlur stdDeviation={`0 ${blurY}`} />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          transform: `translate(${hit * 16 * Math.sin(t * 2.3)}px, ${hit * 20 * Math.cos(t * 2.9)}px) scale(1.03)`,
          filter: blurY > 0 ? "url(#team-smear)" : undefined,
        }}
      >
        {/* backdrop: smoke tinted to the brand green */}
        <AbsoluteFill style={{ isolation: "isolate" }}>
          <Img
            src={dir(`bg/${pad(bgFrame)}.jpg`)}
            style={{ width: "100%", height: "100%", scale: "1.15", filter: `grayscale(1) contrast(0.9) brightness(${on ? 1.75 : 1.35})` }}
          />
          <AbsoluteFill style={{ mixBlendMode: "multiply", background: "radial-gradient(circle at 50% 47%, #23c46b 0%, #0a7a40 45%, #03301b 100%)" }} />
        </AbsoluteFill>
        <Streaks level={on ? 0.75 + 0.25 * beat : 0.45 * draw} />
        {/* warm back light */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            opacity: on ? 0.75 + 0.25 * beat : 0.25 + 0.5 * draw,
            background: "radial-gradient(ellipse 620px 640px at 50% 56%, rgba(255,214,60,0.85), rgba(255,170,0,0.28) 45%, rgba(0,0,0,0) 100%)",
          }}
        />

        {/* see-through logo */}
        <div style={{ position: "absolute", ...logoBox, opacity: on ? 0.5 + 0.12 * beat + 0.4 * hit : 0.3 * draw }}>
          <Img src={logo} style={{ width: "100%", height: "100%" }} />
          {on ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                maskImage: `url(${logo})`,
                maskSize: "100% 100%",
                background: `linear-gradient(110deg, transparent ${sweep - 14}%, rgba(255,255,255,0.95) ${sweep}%, transparent ${sweep + 14}%)`,
              }}
            />
          ) : null}
        </div>
        <NeonRing y={ringY} draw={draw} power={Math.max(beat, hit)} />

        {/* the team: silhouettes first, fully lit at the drop */}
        <AbsoluteFill style={{ top: -330, maskImage: "linear-gradient(to bottom, #000 91%, transparent 99.5%)" }}>
          {people.map((p) => (
            <Img
              key={p.clip}
              src={dir(`${p.clip}/${pad(frame)}.png`)}
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                transformOrigin: "50% 100%",
                translate: `${p.x}px ${p.y}px`,
                scale: String(p.scale),
                filter: on
                  ? "contrast(1.06) saturate(1.05) drop-shadow(0 4px 26px rgba(0,20,10,0.6))"
                  : `brightness(${interpolate(frame, [0, DROP], [0.05, 0.13])}) saturate(0.6)`,
              }}
            />
          ))}
        </AbsoluteFill>
        <AbsoluteFill style={{ background: `linear-gradient(to bottom, rgba(4,21,12,0) 71%, rgba(4,21,12,0.75) 84%, ${INK} 97%)` }} />

        {/* embers, kept off the faces */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            opacity: on ? 1 : 0.6,
            filter: "sepia(1) saturate(4) hue-rotate(-4deg)",
            maskImage: people.map((p) => `radial-gradient(ellipse ${310 * p.scale}px ${385 * p.scale}px at ${p.face}, transparent 70%, #000 100%)`).join(","),
            maskComposite: "intersect",
          }}
        >
          <Img src={dir(`embers/${pad(bgFrame)}.jpg`)} style={{ width: "100%", height: "100%", scale: "1.3" }} />
        </AbsoluteFill>

        {/* name tags: one slanted strip, sliding in one after another */}
        {on ? (
          <div style={{ position: "absolute", left: 0, top: 1613 - tagSize * 0.78, width: 1080, display: "flex", justifyContent: "center", gap: 14 }}>
            {tags.map((p, i) => {
              const k = t - 2 - i * 3;
              const slide = interpolate(k, [0, 5, 8, 11], [i === 1 ? 260 : 900, -16, 5, 0], clamp) * (i === 0 ? -1 : 1);
              const shine = interpolate((t - 16 - i * 4) % 42, [0, 12], [-40, 140], clamp);
              return (
                <div
                  key={p.clip}
                  style={{
                    translate: i === 1 ? `0 ${slide}px` : `${slide}px 0`,
                    opacity: k < 0 ? 0 : 1,
                    transform: "skewX(-14deg)",
                    padding: `${tagSize * 0.36}px ${tagSize * 0.44}px ${tagSize * 0.2}px`,
                    background: `linear-gradient(100deg, transparent ${shine - 18}%, rgba(255,255,255,0.9) ${shine}%, transparent ${shine + 18}%), linear-gradient(180deg, #ffe34d, ${YELLOW} 55%, #f2b600)`,
                    borderBottom: "9px solid #0fa958",
                    boxShadow: `0 14px 40px rgba(0,0,0,0.55), 0 0 ${20 + 40 * beat}px rgba(255,212,0,0.45)`,
                  }}
                >
                  <div style={{ ...font, fontSize: tagSize, color: "#06351d", transform: "skewX(4deg)" }}>{p.name.toUpperCase()}</div>
                </div>
              );
            })}
          </div>
        ) : null}
        <AbsoluteFill style={{ backgroundColor: "#fffbe0", opacity: flash }} />
      </AbsoluteFill>
      <Audio src={dir("sfx.wav")} />
    </AbsoluteFill>
  );
};
