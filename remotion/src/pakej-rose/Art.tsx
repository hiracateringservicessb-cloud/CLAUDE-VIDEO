import React from "react";
import { C } from "./theme";

/* ------------------------------------------------------------------ */
/* Couple (bride in baju kurung + tudung, groom in baju Melayu)        */
/* viewBox 0 0 600 640                                                 */
/* ------------------------------------------------------------------ */

export type Mood = "confused" | "happy" | "calm";

const Face: React.FC<{ cx: number; cy: number; mood: Mood; blink: number; female?: boolean }> = ({
  cx,
  cy,
  mood,
  blink,
  female,
}) => {
  const eyeY = cy - 2;
  const dx = 24;
  const browY = cy - 28;
  const eyeOpen = Math.max(0.08, 1 - blink);
  return (
    <g>
      {/* cheeks */}
      <ellipse cx={cx - 34} cy={cy + 22} rx={14} ry={9} fill={C.rose} opacity={mood === "confused" ? 0.25 : 0.55} />
      <ellipse cx={cx + 34} cy={cy + 22} rx={14} ry={9} fill={C.rose} opacity={mood === "confused" ? 0.25 : 0.55} />

      {mood === "confused" ? (
        <>
          {/* worried brows: inner ends raised */}
          <path d={`M${cx - dx - 14} ${browY + 4} L${cx - dx + 12} ${browY - 6}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <path d={`M${cx + dx + 14} ${browY + 4} L${cx + dx - 12} ${browY - 6}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={cx - dx} cy={eyeY} rx={6} ry={7 * eyeOpen} fill={C.ink} />
          <ellipse cx={cx + dx} cy={eyeY} rx={6} ry={7 * eyeOpen} fill={C.ink} />
          {/* wavy mouth */}
          <path
            d={`M${cx - 18} ${cy + 32} q 6 -7 12 0 t 12 0 t 12 0`}
            stroke={C.ink}
            strokeWidth={4.5}
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : mood === "happy" ? (
        <>
          <path d={`M${cx - dx - 12} ${browY - 2} q 12 -9 24 0`} stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <path d={`M${cx + dx - 12} ${browY - 2} q 12 -9 24 0`} stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          {/* ^ ^ eyes */}
          <path d={`M${cx - dx - 10} ${eyeY + 4} q 10 -14 20 0`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M${cx + dx - 10} ${eyeY + 4} q 10 -14 20 0`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* open smile */}
          <path d={`M${cx - 20} ${cy + 22} Q ${cx} ${cy + 50} ${cx + 20} ${cy + 22} Z`} fill={C.roseDeep} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d={`M${cx - dx - 12} ${browY} q 12 -6 24 0`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M${cx + dx - 12} ${browY} q 12 -6 24 0`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* closed, relaxed eyes */}
          <path d={`M${cx - dx - 10} ${eyeY} q 10 9 20 0`} stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <path d={`M${cx + dx - 10} ${eyeY} q 10 9 20 0`} stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <path d={`M${cx - 14} ${cy + 26} q 14 12 28 0`} stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </>
      )}
      {female ? null : null}
    </g>
  );
};

export const Couple: React.FC<{ mood: Mood; t: number; style?: React.CSSProperties }> = ({ mood, t, style }) => {
  // t = local frame, used for idle motion
  const sway = Math.sin(t / 9) * (mood === "confused" ? 3 : 2);
  const blink = (() => {
    const p = t % 70;
    return p < 4 ? Math.sin((p / 4) * Math.PI) : 0;
  })();
  const bobB = Math.sin(t / 11) * 3;
  const bobG = Math.sin(t / 11 + 1.3) * 3;
  const headTilt = mood === "confused" ? Math.sin(t / 7) * 5 : mood === "happy" ? Math.sin(t / 10) * 3 : 0;

  return (
    <svg viewBox="0 0 600 640" style={style}>
      {/* ground shadow */}
      <ellipse cx={300} cy={626} rx={250} ry={16} fill={C.plum} opacity={0.08} />

      {/* ---------------- Groom (right) ---------------- */}
      <g transform={`translate(0 ${bobG})`}>
        {/* body: baju Melayu */}
        <path d="M318 640 L330 368 Q 400 330 470 368 L 482 640 Z" fill={C.roseMid} />
        {/* samping songket */}
        <path d="M322 520 L478 520 L 482 640 L 318 640 Z" fill={C.gold} />
        <path d="M322 540 L478 540 M 320 600 L 480 600" stroke={C.goldLight} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${336 + i * 26} 570 l 8 -10 l 8 10 l -8 10 z`} fill={C.goldLight} />
        ))}
        {/* collar + buttons */}
        <path d="M384 346 L400 392 L416 346" stroke={C.ivory} strokeWidth={6} fill="none" strokeLinejoin="round" />
        <circle cx={400} cy={410} r={4.5} fill={C.goldLight} />
        <circle cx={400} cy={432} r={4.5} fill={C.goldLight} />
        {/* arms */}
        {mood === "confused" ? (
          // scratching head
          <path d="M466 372 Q 520 330 476 238" stroke={C.roseMid} strokeWidth={34} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M464 380 Q 486 450 470 512" stroke={C.roseMid} strokeWidth={32} fill="none" strokeLinecap="round" />
        )}
        <path d="M336 380 Q 314 450 318 500" stroke={C.roseMid} strokeWidth={32} fill="none" strokeLinecap="round" />
        {/* head */}
        <g transform={`rotate(${headTilt + sway * 0.4} 400 290)`}>
          <rect x={384} y={292} width={32} height={34} fill={C.skinShade} />
          <circle cx={336} cy={252} r={12} fill={C.skin} />
          <circle cx={464} cy={252} r={12} fill={C.skin} />
          <circle cx={400} cy={246} r={66} fill={C.skin} />
          {/* songkok */}
          <path d="M338 214 Q 340 158 400 156 Q 460 158 462 214 Z" fill={C.ink} />
          <rect x={336} y={204} width={128} height={12} rx={4} fill={C.gold} />
          <Face cx={400} cy={250} mood={mood} blink={blink} />
        </g>
        {mood === "confused" ? <circle cx={476} cy={232} r={18} fill={C.skin} /> : null}
      </g>

      {/* ---------------- Bride (left) ---------------- */}
      <g transform={`translate(0 ${bobB})`}>
        {/* baju kurung, long skirt */}
        <path d="M110 640 L132 372 Q 200 336 268 372 L 290 640 Z" fill={C.rose} />
        <path d="M116 560 L284 560" stroke={C.goldLight} strokeWidth={6} />
        <path d="M112 600 L288 600" stroke={C.goldLight} strokeWidth={4} opacity={0.7} />
        {/* arms */}
        {mood === "confused" ? (
          <>
            <path d="M140 384 Q 118 450 176 476" stroke={C.rose} strokeWidth={30} fill="none" strokeLinecap="round" />
            <path d="M262 384 Q 286 450 228 476" stroke={C.rose} strokeWidth={30} fill="none" strokeLinecap="round" />
            <circle cx={200} cy={480} r={18} fill={C.skin} />
          </>
        ) : (
          <>
            <path d="M140 384 Q 124 450 186 486" stroke={C.rose} strokeWidth={30} fill="none" strokeLinecap="round" />
            <path d="M262 384 Q 280 450 220 486" stroke={C.rose} strokeWidth={30} fill="none" strokeLinecap="round" />
            {/* bouquet */}
            <path d="M190 500 L 204 560 L 214 500 Z" fill={C.leaf} />
            {[
              [184, 486, C.roseDeep],
              [204, 476, C.roseMid],
              [222, 488, C.roseDeep],
              [196, 500, C.blush],
              [214, 502, C.roseMid],
            ].map(([x, y, f], i) => (
              <circle key={i} cx={x as number} cy={y as number} r={15} fill={f as string} stroke={C.ivory} strokeWidth={2} />
            ))}
          </>
        )}
        {/* head + tudung */}
        <g transform={`rotate(${-headTilt - sway * 0.4} 200 300)`}>
          {/* tudung drape */}
          <path d="M112 262 Q 110 170 200 162 Q 290 170 288 262 L 300 392 Q 200 420 100 392 Z" fill={C.ivory} />
          <path d="M100 392 Q 200 420 300 392" stroke={C.goldLight} strokeWidth={6} fill="none" />
          {/* face */}
          <ellipse cx={200} cy={262} rx={60} ry={66} fill={C.skin} />
          {/* tudung front edge */}
          <path d="M138 250 Q 140 190 200 186 Q 260 190 262 250" stroke={C.ivory} strokeWidth={16} fill="none" />
          {/* veil crown */}
          <path d="M146 196 Q 200 168 254 196" stroke={C.gold} strokeWidth={6} fill="none" strokeLinecap="round" />
          {[160, 180, 200, 220, 240].map((x, i) => (
            <circle key={x} cx={x} cy={i === 2 ? 176 : i % 2 ? 182 : 190} r={i === 2 ? 8 : 5} fill={i === 2 ? C.roseDeep : C.goldLight} />
          ))}
          <Face cx={200} cy={268} mood={mood} blink={blink} female />
        </g>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Pelamin backdrop (viewBox 0 0 800 760)                              */
/* ------------------------------------------------------------------ */

const Flower: React.FC<{ x: number; y: number; r: number; color: string; rot?: number }> = ({ x, y, r, color, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx={0} cy={-r * 0.55} rx={r * 0.48} ry={r * 0.62} fill={color} transform={`rotate(${a})`} />
    ))}
    <circle r={r * 0.36} fill={C.ivory} opacity={0.85} />
    <circle r={r * 0.18} fill={C.gold} />
  </g>
);

const FlowerCluster: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t / 20) * 2})`}>
    <ellipse cx={-30} cy={10} rx={34} ry={14} fill={C.leaf} transform="rotate(-30)" />
    <ellipse cx={30} cy={14} rx={34} ry={14} fill={C.leaf} transform="rotate(25)" />
    <Flower x={0} y={0} r={34} color={C.roseMid} rot={t * 0.3} />
    <Flower x={-38} y={18} r={24} color={C.rose} rot={-t * 0.3} />
    <Flower x={38} y={20} r={24} color={C.blush} rot={t * 0.25} />
    <Flower x={6} y={-34} r={18} color={C.roseDeep} />
  </g>
);

export const Pelamin: React.FC<{ t: number; style?: React.CSSProperties }> = ({ t, style }) => (
  <svg viewBox="0 0 800 760" style={style}>
    <defs>
      <linearGradient id="pel-panel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.ivory} />
        <stop offset="1" stopColor={C.blush} />
      </linearGradient>
    </defs>
    {/* side drapes */}
    <path d="M40 760 L 60 210 Q 120 300 120 760 Z" fill={C.blush} />
    <path d="M760 760 L 740 210 Q 680 300 680 760 Z" fill={C.blush} />
    {/* arch panel */}
    <path d="M110 760 L 110 300 Q 110 90 400 80 Q 690 90 690 300 L 690 760 Z" fill="url(#pel-panel)" stroke={C.gold} strokeWidth={10} />
    <path d="M150 760 L 150 310 Q 150 130 400 122 Q 650 130 650 310 L 650 760" fill="none" stroke={C.goldLight} strokeWidth={4} />
    {/* lattice motif */}
    {[0, 1, 2, 3, 4].map((i) => (
      <path
        key={i}
        d={`M${260 + i * 70} 200 l 22 30 l -22 30 l -22 -30 z`}
        fill="none"
        stroke={C.goldLight}
        strokeWidth={3}
        opacity={0.8}
      />
    ))}
    {/* flowers on the arch */}
    <FlowerCluster x={400} y={92} s={1.25} t={t} />
    <FlowerCluster x={150} y={300} s={1} t={t + 20} />
    <FlowerCluster x={650} y={300} s={1} t={t + 40} />
    <FlowerCluster x={120} y={720} s={1.1} t={t + 10} />
    <FlowerCluster x={680} y={720} s={1.1} t={t + 30} />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Buffet table (viewBox 0 0 900 620)                                  */
/* ------------------------------------------------------------------ */

const Steam: React.FC<{ x: number; y: number; t: number; phase: number }> = ({ x, y, t, phase }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const p = ((t + phase + i * 14) % 42) / 42; // 0..1 rising
      return (
        <path
          key={i}
          d={`M${x + (i - 1) * 18} ${y - p * 70} q 10 -14 0 -28 q -10 -14 0 -28`}
          stroke={C.ivory}
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={Math.sin(p * Math.PI) * 0.85}
        />
      );
    })}
  </g>
);

export const ChafingDish: React.FC<{
  x: number;
  y: number;
  t: number;
  phase: number;
  food: React.ReactNode;
  lid: number; // 0 closed .. 1 open
}> = ({ x, y, t, phase, food, lid }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* stand */}
    <rect x={-92} y={40} width={184} height={16} rx={8} fill={C.gold} />
    <path d="M-80 56 L -90 92 M 80 56 L 90 92" stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
    {/* pan */}
    <path d="M-100 0 L 100 0 L 88 44 L -88 44 Z" fill="#E9E1DA" stroke="#CFC3B8" strokeWidth={3} />
    {/* food */}
    <g>{food}</g>
    {/* lid, hinged at back, swings open */}
    <g transform={`translate(-100 0) rotate(${-lid * 48}) translate(100 0)`}>
      <path d="M-104 0 Q -100 -70 0 -76 Q 100 -70 104 0 Z" fill="#F3EDE7" stroke="#CFC3B8" strokeWidth={3} />
      <path d="M-70 -36 Q -40 -62 0 -64" stroke={C.ivory} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9} />
      <rect x={-18} y={-92} width={36} height={16} rx={8} fill={C.gold} />
    </g>
    {lid > 0.3 ? <Steam x={0} y={-10} t={t} phase={phase} /> : null}
  </g>
);

// Food fills (drawn inside a pan whose rim is at y=0, width 200)
export const LaukKenduri: React.FC = () => (
  <g>
    <ellipse cx={0} cy={4} rx={94} ry={14} fill="#B8562E" />
    {[-60, -26, 10, 44, 74].map((x, i) => (
      <ellipse key={x} cx={x} cy={i % 2 ? -2 : 2} rx={18} ry={12} fill="#8C3B1F" />
    ))}
    {[-44, 26, 60].map((x) => (
      <circle key={x} cx={x} cy={-6} r={5} fill="#E2A23B" />
    ))}
  </g>
);

export const SambalJawa: React.FC = () => (
  <g>
    <ellipse cx={0} cy={4} rx={94} ry={14} fill="#C4361F" />
    {[-64, -30, 4, 38, 70].map((x, i) => (
      <rect key={x} x={x - 14} y={-8 + (i % 2) * 4} width={28} height={14} rx={5} fill="#7A2414" />
    ))}
    {[-50, -10, 26, 58].map((x) => (
      <ellipse key={x} cx={x} cy={-4} rx={7} ry={4} fill="#F3C76B" />
    ))}
  </g>
);

export const BihunSup: React.FC = () => (
  <g>
    <ellipse cx={0} cy={4} rx={94} ry={14} fill="#E7B66B" />
    {[-70, -40, -10, 20, 50].map((x) => (
      <path key={x} d={`M${x} 2 q 10 -12 20 0 t 20 0`} stroke="#FFF3D6" strokeWidth={4} fill="none" />
    ))}
    {[-56, 8, 62].map((x) => (
      <circle key={x} cx={x} cy={-6} r={6} fill="#6FA35A" />
    ))}
    {[-24, 36].map((x) => (
      <circle key={x} cx={x} cy={-4} r={7} fill="#C78A55" />
    ))}
  </g>
);

export const BuffetTable: React.FC<{ t: number; style?: React.CSSProperties; lids: number[] }> = ({ t, style, lids }) => (
  <svg viewBox="0 0 900 620" style={style}>
    {/* back garland */}
    <path d="M20 120 Q 225 200 450 120 Q 675 200 880 120" stroke={C.rose} strokeWidth={8} fill="none" />
    {[80, 220, 370, 530, 680, 820].map((x, i) => (
      <g key={x} transform={`translate(${x} ${i % 2 ? 160 : 150})`}>
        <circle r={14} fill={i % 2 ? C.roseMid : C.roseDeep} />
        <circle r={5} fill={C.goldLight} />
      </g>
    ))}
    {/* table */}
    <rect x={30} y={360} width={840} height={30} rx={8} fill={C.ivory} />
    <path d="M30 390 L 870 390 L 880 600 L 20 600 Z" fill={C.ivory} />
    {/* skirting pleats */}
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M${50 + i * 60} 392 Q ${80 + i * 60} 500 ${50 + i * 60} 600`} stroke={C.blush} strokeWidth={4} fill="none" />
    ))}
    <path d="M30 392 Q 135 450 240 392 Q 345 450 450 392 Q 555 450 660 392 Q 765 450 870 392" fill={C.rose} opacity={0.85} />
    <path d="M30 392 Q 135 430 240 392 Q 345 430 450 392 Q 555 430 660 392 Q 765 430 870 392" fill={C.blush} />
    <ellipse cx={450} cy={612} rx={430} ry={10} fill={C.plum} opacity={0.08} />

    <ChafingDish x={170} y={270} t={t} phase={0} lid={lids[0]} food={<LaukKenduri />} />
    <ChafingDish x={450} y={270} t={t} phase={13} lid={lids[1]} food={<SambalJawa />} />
    <ChafingDish x={730} y={270} t={t} phase={27} lid={lids[2]} food={<BihunSup />} />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Line icons (viewBox 0 0 120 120, drawn in plum on a cream badge)    */
/* ------------------------------------------------------------------ */

const S = { stroke: C.plum, strokeWidth: 6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconCamera = () => (
  <g>
    <rect x={18} y={38} width={84} height={58} rx={12} {...S} />
    <path d="M42 38 L 50 26 L 70 26 L 78 38" {...S} />
    <circle cx={60} cy={67} r={18} {...S} />
    <circle cx={60} cy={67} r={7} fill={C.roseMid} />
    <circle cx={89} cy={50} r={4} fill={C.plum} />
  </g>
);

export const IconSpeaker = () => (
  <g>
    <rect x={30} y={16} width={60} height={88} rx={10} {...S} />
    <circle cx={60} cy={40} r={9} {...S} />
    <circle cx={60} cy={76} r={17} {...S} />
    <circle cx={60} cy={76} r={6} fill={C.roseMid} />
  </g>
);

export const IconTent = () => (
  <g>
    <path d="M12 96 L 60 24 L 108 96 Z" {...S} />
    <path d="M60 24 L 60 96" {...S} />
    <path d="M60 46 L 44 96 M 60 46 L 76 96" {...S} />
    <path d="M30 70 Q 60 80 90 70" {...S} />
    <path d="M60 24 L 60 12 L 74 17 L 60 22" fill={C.roseMid} stroke={C.plum} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

export const IconHall = () => (
  <g>
    <path d="M14 46 L 60 18 L 106 46 Z" {...S} />
    <path d="M22 100 L 98 100" {...S} />
    {[32, 52, 68, 88].map((x) => (
      <path key={x} d={`M${x} 54 L ${x} 92`} {...S} />
    ))}
  </g>
);

export const IconFoodTest = () => (
  <g>
    <ellipse cx={58} cy={76} rx={42} ry={18} {...S} />
    <ellipse cx={58} cy={72} rx={22} ry={8} fill={C.roseMid} />
    <path d="M100 22 L 100 100" {...S} />
    <path d="M92 22 L 92 44 Q 100 54 108 44 L 108 22" {...S} />
    <path d="M22 46 Q 30 30 44 36" {...S} />
    <path d="M56 40 Q 62 24 76 30" {...S} />
  </g>
);

export const IconDetox = () => (
  <g>
    <path d="M38 22 L 82 22 L 78 100 Q 60 106 42 100 Z" {...S} />
    <path d="M42 46 L 78 46" {...S} />
    <circle cx={60} cy={70} r={13} fill={C.goldLight} stroke={C.plum} strokeWidth={4} />
    <path d="M60 57 L 60 83 M 47 70 L 73 70" stroke={C.plum} strokeWidth={2.5} />
    <path d="M52 92 Q 58 84 66 90" stroke={C.leaf} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M70 22 L 78 8" {...S} />
  </g>
);

export const IconDome = () => (
  <g>
    <path d="M16 84 L 104 84" {...S} />
    <path d="M24 84 Q 24 34 60 32 Q 96 34 96 84" {...S} />
    <circle cx={60} cy={26} r={6} {...S} />
    <path d="M40 66 Q 42 50 56 44" {...S} stroke={C.roseMid} />
    <path d="M30 96 L 90 96" {...S} />
  </g>
);

export const IconWaiter = () => (
  <g>
    <circle cx={46} cy={30} r={14} {...S} />
    <path d="M20 104 L 22 70 Q 24 52 46 52 Q 68 52 70 70 L 72 104" {...S} />
    <path d="M38 60 L 46 66 L 54 60 L 46 56 Z" fill={C.roseMid} stroke={C.plum} strokeWidth={3} />
    <path d="M70 70 L 92 56" {...S} />
    <path d="M78 54 L 110 54" {...S} />
    <path d="M82 54 Q 94 34 106 54" {...S} />
  </g>
);

export const IconChecklist: React.FC<{ checked: number[] }> = ({ checked }) => (
  <g>
    <rect x={20} y={14} width={80} height={96} rx={10} fill={C.ivory} {...{ stroke: C.plum, strokeWidth: 6 }} />
    <rect x={42} y={6} width={36} height={16} rx={6} fill={C.gold} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={32} y={34 + i * 18} width={12} height={12} rx={2} fill="none" stroke={C.plum} strokeWidth={3} />
        {checked[i] ? (
          <path d={`M30 ${40 + i * 18} l 5 6 l 11 -12`} stroke={C.roseDeep} strokeWidth={4} fill="none" strokeLinecap="round" opacity={checked[i]} />
        ) : (
          <path d={`M33 ${35 + i * 18} l 10 10 m 0 -10 l -10 10`} stroke={C.roseDeep} strokeWidth={2.5} opacity={0.0} />
        )}
        <path d={`M52 ${40 + i * 18} L ${86 - (i % 2) * 12} ${40 + i * 18}`} stroke={C.plumSoft} strokeWidth={4} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

export const IconBadge: React.FC<{ size: number; children: React.ReactNode; ring?: string; bg?: string }> = ({
  size,
  children,
  ring = C.rose,
  bg = C.ivory,
}) => (
  <svg viewBox="0 0 140 140" width={size} height={size} style={{ overflow: "visible" }}>
    <circle cx={70} cy={74} r={64} fill={C.plum} opacity={0.08} />
    <circle cx={70} cy={70} r={64} fill={bg} stroke={ring} strokeWidth={6} />
    <g transform="translate(10 10)">{children}</g>
  </svg>
);
