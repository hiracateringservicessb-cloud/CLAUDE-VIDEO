import { continueRender, delayRender, staticFile } from "remotion";

// Load the bundled OFL fonts once, and hold rendering until they are ready
// so no frame is ever drawn with a fallback font.
const FACES: [string, string, string][] = [
  ["Playfair Display", "playfair-display-latin-600-normal.woff2", "600"],
  ["Playfair Display", "playfair-display-latin-700-normal.woff2", "700"],
  ["Playfair Display", "playfair-display-latin-800-normal.woff2", "800"],
  ["Poppins", "poppins-latin-400-normal.woff2", "400"],
  ["Poppins", "poppins-latin-500-normal.woff2", "500"],
  ["Poppins", "poppins-latin-600-normal.woff2", "600"],
  ["Poppins", "poppins-latin-700-normal.woff2", "700"],
  ["Poppins", "poppins-latin-800-normal.woff2", "800"],
];

let started = false;

export const ensureFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading Pakej Rose fonts");
  Promise.all(
    FACES.map(([family, file, weight]) => {
      const face = new FontFace(family, `url('${staticFile(`fonts/${file}`)}') format('woff2')`, { weight });
      return face.load().then((loaded) => {
        document.fonts.add(loaded);
      });
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
