// Render frames of the Three.js recreation headlessly.
// usage: node analysis-carryon/scripts/capture.mjs <comp> <outDir> <scale> [from] [to] [step]
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { join, extname, resolve } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const [comp = "studioReveal", outArg = "frames", sc = "0.5", fromA, toA, stepA] = process.argv.slice(2);
const out = resolve(outArg);
const scale = Number(sc);
const root = resolve("carryon-threejs");
await mkdir(out, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript" };
const srv = createServer(async (req, res) => {
  try {
    const p = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
    res.writeHead(200, { "content-type": types[extname(p)] || "application/octet-stream" });
    res.end(await readFile(p.endsWith("/") ? p + "index.html" : p));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = srv.address().port;
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const W = Math.round(1080 * scale), H = Math.round(1440 * scale);
const page = await browser.newPage({ viewport: { width: W, height: H + 60 } });
page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && console.error("[page]", m.text()));
page.on("pageerror", (e) => console.error("[pageerror]", e.message));
await page.goto(`http://localhost:${port}/index.html?frame=0&scale=${scale}&comp=${comp}`);
await page.waitForFunction(() => window.__ready, null, { timeout: 120000 });
const n = await page.evaluate((c) => window.compFrames(c), comp);
const from = Number(fromA ?? 0), to = Number(toA ?? n - 1), step = Number(stepA ?? 1);
for (let f = from; f <= to; f += step) {
  await page.evaluate(([c, k]) => window.renderFrame(c, k), [comp, f]);
  await page.locator("canvas").screenshot({ path: join(out, `f${String(f).padStart(3, "0")}.png`) });
}
await browser.close();
srv.close();
console.log(`wrote ${comp} frames ${from}-${to} step ${step} to ${out}`);
