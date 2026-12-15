import { continueRender, delayRender, staticFile } from "remotion";

const FONTS: [string, string, FontFaceDescriptors][] = [
  ["Cormorant Garamond", "rose/fonts/CormorantGaramond.woff2", { weight: "300 700", style: "normal" }],
  ["Cormorant Garamond", "rose/fonts/CormorantGaramond-Italic.woff2", { weight: "300 700", style: "italic" }],
  ["Jost", "rose/fonts/Jost.woff2", { weight: "100 900", style: "normal" }],
];

let started = false;

/** Loads the bundled OFL fonts once; the render waits for them. */
export const loadRoseFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading Pakej Rose fonts");
  Promise.all(
    FONTS.map(([family, file, desc]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, desc);
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
