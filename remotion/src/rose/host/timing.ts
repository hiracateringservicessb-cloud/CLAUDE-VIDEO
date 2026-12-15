import t300 from "../voice/rose-host-300.json";
import t500 from "../voice/rose-host-500.json";
import t1000 from "../voice/rose-host-1000.json";
import { PaxVariant } from "../data";
import { Pose } from "./HostFigure";

export type Word = { w: string; start: number; end: number };
export type Phrase = { section: string; say: string; show: string; start: number; end: number; words: Word[] };
export type HostTiming = {
  pax: string;
  audio: string | null;
  estimated: boolean;
  duration: number;
  speechEnd: number;
  sections: Record<string, number>;
  phrases: Phrase[];
};

export const TIMINGS: Record<PaxVariant, HostTiming> = {
  "300": t300 as HostTiming,
  "500": t500 as HostTiming,
  "1000": t1000 as HostTiming,
};

export const SECTION_ORDER = ["hook", "menu", "pakej", "percuma", "harga"] as const;
export type SectionId = (typeof SECTION_ORDER)[number];

/** 30 s target; grows only if the voice runs longer (keeps a calm 1.8 s outro). */
export const hostDurationFrames = (t: HostTiming, fps: number) => Math.max(900, Math.ceil((t.speechEnd + 1.8) * fps));

export const sectionRanges = (t: HostTiming, totalSec: number) =>
  SECTION_ORDER.map((id, i) => {
    const start = i === 0 ? 0 : t.sections[id] - 0.2;
    const next = SECTION_ORDER[i + 1];
    const end = next ? t.sections[next] - 0.2 : totalSec;
    return { id, start, end };
  });

/** Gesture keyframes derived from the voice timing. */
export const gestureKeys = (t: HostTiming): { at: number; pose: Pose; count?: number }[] => {
  const s = t.sections;
  const keys: { at: number; pose: Pose; count?: number }[] = [
    { at: 0, pose: "rest" },
    { at: s.hook + 0.2, pose: "open" },
    { at: s.menu - 0.6, pose: "rest" },
    { at: s.menu, pose: "point" },
    { at: s.pakej - 0.4, pose: "rest" },
    { at: s.pakej + 0.1, pose: "point" },
    { at: s.pakej + 2.4, pose: "rest" },
  ];
  // count on the fingers as each free item is said
  const words = t.phrases.filter((p) => p.section === "percuma").flatMap((p) => p.words);
  const find = (w: string) => words.find((x) => x.w.toLowerCase().startsWith(w));
  keys.push({ at: s.percuma - 0.1, pose: "count", count: 1 });
  const items = [find("food"), find("air"), find("dua"), find("pramusaji")];
  items.forEach((wd, i) => {
    if (wd) keys.push({ at: wd.start - 0.1, pose: "count", count: i + 1 });
  });
  const harga = t.phrases.filter((p) => p.section === "harga");
  keys.push({ at: s.harga - 0.3, pose: "point" });
  const cta = harga[harga.length - 1];
  if (cta) keys.push({ at: cta.start - 0.2, pose: "chest" });
  return keys.sort((a, b) => a.at - b.at);
};
