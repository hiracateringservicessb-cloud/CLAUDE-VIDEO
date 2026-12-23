// node capture.mjs <folder output> <lebar> <frame,frame,...>   (frame bermula 1)
import { createRequire } from "node:module"; import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const { chromium } = createRequire("/")("playwright");
const [out, w, list] = process.argv.slice(2), root = path.resolve(import.meta.dirname, ".."); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, s) => { const f = path.join(root, new URL(q.url, "http://x").pathname); if (!fs.existsSync(f)) { s.writeHead(404).end(); return; } s.setHeader("content-type", f.endsWith("js") ? "text/javascript" : "text/html"); s.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage();
p.on("console", (m) => console.log(m.text().slice(0, 900))); p.on("pageerror", (e) => console.log("ERR", e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?frame=0&w=${w}`); await p.waitForFunction("window.ready");
for (const f of list.split(",")) { const t = Date.now(); const d = await p.evaluate((f) => { renderFrame(f - 1); return document.querySelector("canvas").toDataURL("image/png"); }, +f); fs.writeFileSync(`${out}/${f.padStart(3, "0")}.png`, Buffer.from(d.split(",")[1], "base64")); console.log("frame", f, Date.now() - t, "ms"); }
await b.close(); srv.close();
