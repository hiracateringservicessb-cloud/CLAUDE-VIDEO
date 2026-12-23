import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { LedArches } from "./LedArches";

/** Pentas dan audio asal + orang tanpa latar (WebM telus, 119 frame @ 24 fps). */
export const LedArchesPerson: React.FC = () => {
  return (
    <AbsoluteFill>
      <LedArches />
      <AbsoluteFill>
        <OffthreadVideo src={staticFile("person-cutout.webm")} transparent muted />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
