# Hex Kaleido Tunnel — rekreasi Three.js + Remotion + HyperFrames

Rekreasi animasi daripada Pinterest pin
[626211523158547702](https://www.pinterest.com/pin/626211523158547702/):
terowong kaleidoskop simetri-6 (12 wedge bercermin) yang dibina daripada
heksagon flat-top patah, terbang ke arah kamera — 540×540, 25 fps,
36 frame, loop sempurna 1.44 s.

**Analisis frame-by-frame penuh: [`analysis/ANALYSIS.md`](analysis/ANALYSIS.md)**

```
shared/hexTunnel.js   ← SATU core Three.js (fungsi tulen masa → frame)
threejs/              ← player realtime (browser)
remotion/             ← projek Remotion (@remotion/three, ThreeCanvas)
hyperframes/          ← projek HyperFrames (HTML + hf-seek)
analysis/             ← analisis, skrip, contact sheet, perbandingan
```

Ketiga-tiga output menggunakan core yang sama, jadi frame N adalah sama di
semua tempat (diuji: HyperFrames f19 vs Three.js f19 ≈ 2.8/255 beza purata,
hanya kompresi/antialias).

## Cara guna

Pasang dahulu (root):

```bash
npm install
```

```bash
npm run build
```

### Three.js (realtime)

```bash
npx serve threejs
```

Buka `http://localhost:3000`. `?frame=19&size=540` memaparkan satu frame statik.

### Remotion

```bash
cd remotion && npm install
```

```bash
npm run studio
```

```bash
npm run render
```

Komposisi: `HexTunnelLoop` (36 frame, satu loop) dan `HexTunnel` (360 frame,
10 loop, 14.4 s), 1080×1080 @ 25 fps. Render memakai `--gl=swangle`
(perisian, berfungsi di mana-mana); tukar ke `angle` jika ada GPU.

### HyperFrames

```bash
cd hyperframes
```

```bash
npx hyperframes preview
```

```bash
npx hyperframes render --fps=25 --quality=delivery -o renders/hex-tunnel-hyperframes.mp4
```

Warna boleh diubah melalui pemboleh ubah komposisi (`hotColor`, `flashColor`,
`accentA`, `accentB`).

## Output yang dirender

- `remotion/out/hex-tunnel-remotion.mp4` — 14.4 s, 1080², 25 fps
- `remotion/out/hex-tunnel-loop.gif` — satu loop 1.44 s
- `hyperframes/renders/hex-tunnel-hyperframes.mp4` — 14.4 s, 1080², 25 fps
- `analysis/side-by-side.mp4` — asal vs rekreasi, sisi ke sisi

## Ulang analisis

```bash
python3 -m yt_dlp -o ref.gif 'https://www.pinterest.com/pin/626211523158547702/'
```

```bash
mkdir -p ref && ffmpeg -i ref.gif -vsync 0 ref/f%02d.png
```

```bash
node analysis/scripts/capture-threejs.mjs mine 540 && python3 analysis/scripts/compare.py ref mine
```
