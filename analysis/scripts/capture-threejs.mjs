// Render the 36 loop frames of the Three.js recreation headlessly.
// usage: node analysis/scripts/capture-threejs.mjs <outDir> [size]
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { join, extname, resolve } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const out = resolve(process.argv[2] || "out-frames");
const size = Number(process.argv[3] || 540);
const root = resolve("threejs");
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
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: size, height: size } });
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
await page.goto(`http://localhost:${port}/index.html?frame=0&size=${size}`);
await page.waitForFunction(() => window.__ready);
for (let f = 0; f < 36; f++) {
  await page.evaluate((n) => window.renderFrame(n), f);
  await page.locator("canvas").screenshot({ path: join(out, `f${String(f).padStart(2, "0")}.png`) });
}
await browser.close();
srv.close();
console.log("wrote 36 frames to", out);
