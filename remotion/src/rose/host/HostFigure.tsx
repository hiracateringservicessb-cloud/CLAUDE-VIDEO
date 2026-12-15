/**
 * The presenter: a waist-up woman in tudung and baju kurung, drawn in the same
 * editorial vector style as the rest of Pakej Rose. Everything that moves is a
 * prop, so the composition drives lip-sync, blinks, head motion and gestures.
 */
import React from "react";
import { C } from "../theme";

export type Pose = "rest" | "open" | "point" | "count" | "chest";

/** Arm angles in degrees (SVG: 0 = right, 90 = down). */
export const POSES: Record<Pose, { upper: number; fore: number }> = {
  rest: { upper: 98, fore: 96 },
  open: { upper: 62, fore: -12 },
  point: { upper: 70, fore: -42 },
  count: { upper: 82, fore: -78 },
  chest: { upper: 112, fore: -165 },
};

const SKIN = "#E4C3A8";
const SKIN_SHADE = "#C9A388";
const LIP = "#B66E76";
const TUDUNG = "#E9D0CB";
const TUDUNG_SHADE = "#D9B7B1";
const BAJU_LINE = { stroke: C.goldDeep, strokeWidth: 1.6, strokeLinejoin: "round" as const };

const CX = 290; // face centre
const CY = 1220;
const SHOULDER_R = { x: 448, y: 1440 };
const UPPER = 175;
const FORE = 160;

const rad = (d: number) => (d * Math.PI) / 180;

const Arm: React.FC<{ upper: number; fore: number; pose: Pose; count: number }> = ({ upper, fore, pose, count }) => {
  const e = { x: SHOULDER_R.x + UPPER * Math.cos(rad(upper)), y: SHOULDER_R.y + UPPER * Math.sin(rad(upper)) };
  const h = { x: e.x + FORE * Math.cos(rad(fore)), y: e.y + FORE * Math.sin(rad(fore)) };
  const d = `M ${SHOULDER_R.x} ${SHOULDER_R.y} L ${e.x} ${e.y} L ${h.x} ${h.y}`;
  const fx = Math.cos(rad(fore));
  const fy = Math.sin(rad(fore));
  return (
    <g>
      <path d={d} stroke={C.goldDeep} strokeWidth={67} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke="url(#g-baju)" strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* cuff */}
      <circle cx={e.x + (h.x - e.x) * 0.86} cy={e.y + (h.y - e.y) * 0.86} r={27} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.8} />
      {/* hand */}
      <g transform={`translate(${h.x + fx * 16} ${h.y + fy * 16}) rotate(${fore})`}>
        <ellipse cx={8} cy={0} rx={26} ry={21} fill={SKIN} />
        {pose === "point" ? <rect x={20} y={-6} width={40} height={12} rx={6} fill={SKIN} /> : null}
        {pose === "open" ? <path d="M 14 -16 Q 40 -22 46 -6 Q 40 6 14 12" fill={SKIN} /> : null}
        {pose === "count"
          ? Array.from({ length: Math.max(1, Math.min(4, count)) }).map((_, i) => (
              <rect key={i} x={22} y={-17 + i * 9.5} width={34 - Math.abs(i - 1.5) * 4} height={8.5} rx={4.2} fill={SKIN} stroke={SKIN_SHADE} strokeWidth={0.6} />
            ))
          : null}
        <path d="M 0 -10 Q 10 -14 18 -10" stroke={SKIN_SHADE} strokeWidth={1.2} fill="none" opacity={0.6} />
      </g>
    </g>
  );
};

const Mouth: React.FC<{ open: number; smile: number }> = ({ open, smile }) => {
  const w = 21 + open * 3;
  const h = 2 + open * 17;
  const y = CY + 46;
  const s = 3 + smile * 4; // corner lift
  if (h < 4) {
    return <path d={`M ${CX - w} ${y - s * 0.4} Q ${CX} ${y + 6 + smile * 3} ${CX + w} ${y - s * 0.4}`} stroke={LIP} strokeWidth={4.4} fill="none" strokeLinecap="round" />;
  }
  const top = `M ${CX - w} ${y - s * 0.4} Q ${CX - w * 0.5} ${y - 6} ${CX} ${y - 3} Q ${CX + w * 0.5} ${y - 6} ${CX + w} ${y - s * 0.4}`;
  const bottom = `Q ${CX} ${y + h + 6} ${CX - w} ${y - s * 0.4} Z`;
  return (
    <g>
      <path d={`${top} ${bottom}`} fill="#6E3B40" stroke={LIP} strokeWidth={4} strokeLinejoin="round" />
      {open > 0.3 ? <path d={`M ${CX - w * 0.62} ${y - 1} Q ${CX} ${y + 3} ${CX + w * 0.62} ${y - 1} L ${CX + w * 0.55} ${y + 3.5} Q ${CX} ${y + 7} ${CX - w * 0.55} ${y + 3.5} Z`} fill="#FBF6EE" /> : null}
      {open > 0.45 ? <ellipse cx={CX} cy={y + h * 0.62} rx={w * 0.42} ry={h * 0.2} fill="#C9727A" opacity={0.8} /> : null}
    </g>
  );
};

const Eye: React.FC<{ x: number; blink: number; look: number }> = ({ x, blink, look }) => {
  const y = CY - 4;
  const open = 1 - blink;
  return (
    <g>
      {open > 0.15 ? (
        <g>
          <ellipse cx={x} cy={y} rx={10} ry={6.6 * open} fill="#FFFDF9" />
          <ellipse cx={x + look * 2.5} cy={y + 0.5} rx={5.2} ry={Math.min(5.2, 6.6 * open)} fill="#3A2723" />
          <circle cx={x + look * 2.5 + 1.6} cy={y - 1.6} r={1.5} fill="#FFFFFF" opacity={open} />
        </g>
      ) : null}
      {/* upper lash line — always drawn; it drops when blinking */}
      <path d={`M ${x - 12} ${y + 1} Q ${x} ${y - 8 * open - 1 + blink * 8} ${x + 12} ${y + 1}`} stroke="#3A2723" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d={`M ${x + 11} ${y} L ${x + 16} ${y - 3}`} stroke="#3A2723" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
};

export const HostFigure: React.FC<{
  mouth: number;
  blink: number;
  tilt: number;
  nod: number;
  breathe: number;
  arm: { upper: number; fore: number };
  pose: Pose;
  count?: number;
  smile?: number;
  look?: number;
}> = ({ mouth, blink, tilt, nod, breathe, arm, pose, count = 1, smile = 0.6, look = 0.4 }) => (
  <g>
    {/* left arm, relaxed */}
    <path d="M 132 1440 C 104 1560 96 1700 104 1920" stroke={C.goldDeep} strokeWidth={67} fill="none" strokeLinecap="round" />
    <path d="M 132 1440 C 104 1560 96 1700 104 1920" stroke="url(#g-baju)" strokeWidth={64} fill="none" strokeLinecap="round" />

    {/* baju kurung */}
    <g transform={`translate(0 ${-breathe})`}>
      <path d="M 66 1920 C 64 1640 86 1480 170 1418 L 410 1418 C 494 1480 516 1640 514 1920 Z" fill="url(#g-baju)" {...BAJU_LINE} />
      {/* sulaman: embroidered vine near the hem and down the front */}
      <path d="M 290 1520 C 284 1600 298 1680 290 1760 C 284 1830 296 1880 290 1920" stroke={C.gold} strokeWidth={1.6} fill="none" opacity={0.85} />
      {[1580, 1650, 1720, 1790, 1860].map((y, i) => (
        <g key={y} transform={`translate(${290 + (i % 2 ? 10 : -10)} ${y})`} opacity={0.85}>
          <path d={`M 0 0 C ${i % 2 ? 18 : -18} -10 ${i % 2 ? 30 : -30} 0 ${i % 2 ? 22 : -22} 10`} stroke={C.gold} strokeWidth={1.4} fill="none" />
          <circle cx={i % 2 ? 24 : -24} cy={4} r={3} fill={C.goldLight} />
        </g>
      ))}

      {/* tudung drape */}
      <path
        d="M 290 1066 C 382 1066 424 1140 420 1222 C 418 1300 446 1362 506 1424 C 436 1474 364 1506 290 1526 C 216 1506 144 1474 74 1424 C 134 1362 162 1300 160 1222 C 156 1140 198 1066 290 1066 Z"
        fill={TUDUNG}
        stroke={C.goldLight}
        strokeWidth={2}
      />
      <path d="M 170 1330 C 200 1410 240 1470 290 1500 M 410 1330 C 380 1410 340 1470 290 1500 M 140 1400 C 190 1440 230 1470 262 1488" stroke={TUDUNG_SHADE} strokeWidth={2} fill="none" />
      {/* lace trim */}
      <path d="M 74 1424 C 144 1474 216 1506 290 1526 C 364 1506 436 1474 506 1424" stroke={C.gold} strokeWidth={1.4} fill="none" strokeDasharray="2 7" strokeLinecap="round" />
      {/* kerongsang */}
      <circle cx={290} cy={1470} r={13} fill="url(#g-gold)" />
      <circle cx={290} cy={1470} r={6} fill="#FFFBF3" />
      <circle cx={290} cy={1492} r={4.5} fill="#FFFBF3" stroke={C.goldLight} strokeWidth={1} />
    </g>

    {/* head group: tilt around the neck, nod down a touch */}
    <g transform={`translate(0 ${nod - breathe * 0.6}) rotate(${tilt} ${CX} ${CY + 100})`}>
      {/* inner cap behind face */}
      <ellipse cx={CX} cy={CY - 4} rx={84} ry={104} fill={TUDUNG_SHADE} />
      <ellipse cx={CX} cy={CY + 6} rx={70} ry={88} fill={SKIN} />
      {/* forehead band of the inner cap */}
      <path d={`M ${CX - 78} ${CY - 30} C ${CX - 70} ${CY - 96} ${CX + 70} ${CY - 96} ${CX + 78} ${CY - 30} C ${CX + 50} ${CY - 66} ${CX - 50} ${CY - 66} ${CX - 78} ${CY - 30} Z`} fill={TUDUNG} />
      <path d={`M ${CX - 78} ${CY - 30} C ${CX - 50} ${CY - 66} ${CX + 50} ${CY - 66} ${CX + 78} ${CY - 30}`} stroke={C.goldLight} strokeWidth={1.6} fill="none" />
      {/* brows */}
      <path d={`M ${CX - 42} ${CY - 30} Q ${CX - 28} ${CY - 38 - mouth * 2} ${CX - 14} ${CY - 31}`} stroke="#5A4036" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={`M ${CX + 14} ${CY - 31} Q ${CX + 28} ${CY - 38 - mouth * 2} ${CX + 42} ${CY - 30}`} stroke="#5A4036" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.85} />
      <Eye x={CX - 28} blink={blink} look={look} />
      <Eye x={CX + 28} blink={blink} look={look} />
      {/* nose */}
      <path d={`M ${CX - 2} ${CY + 8} Q ${CX - 7} ${CY + 24} ${CX - 2} ${CY + 27} Q ${CX + 3} ${CY + 29} ${CX + 7} ${CY + 26}`} stroke={SKIN_SHADE} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* blush */}
      <circle cx={CX - 44} cy={CY + 26} r={15} fill={C.rose} opacity={0.15} />
      <circle cx={CX + 44} cy={CY + 26} r={15} fill={C.rose} opacity={0.15} />
      <Mouth open={mouth} smile={smile} />
      {/* small gold tudung pin at the temple */}
      <circle cx={CX + 72} cy={CY - 40} r={5} fill="url(#g-gold)" />
    </g>

    {/* gesturing arm, in front of everything */}
    <g transform={`translate(0 ${-breathe})`}>
      <Arm upper={arm.upper} fore={arm.fore} pose={pose} count={count} />
    </g>
  </g>
);
