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

## Versi jenama Hira (logo reveal, 6 s)

Terowong yang sama dalam warna Hira (cincin panas kuning, aksen hijau/lime),
kemudian logo Hira terbang keluar dari titik lenyap pada frame 64, kilat
pada rentak (frame 76), melantun dan mendap, kilauan melintas (frame 100-120),
terapung perlahan dengan cahaya berdenyut setiap rentak. Masa dikongsi dalam
`shared/hiraReveal.js`.

- Remotion: komposisi `HiraLogoReveal` → `cd remotion && npm run render:hira`
- HyperFrames: `hyperframes-hira/` → `npx hyperframes render --fps=25 -o renders/hira-logo-reveal-hyperframes.mp4`
- **9:16 (1080×1920, Reels/TikTok/Shorts)**: Remotion `HiraLogoReveal916` → `npm run render:hira916`; HyperFrames `hyperframes-hira-916/`
- Logo: `remotion/public/hira-logo.png`, `hyperframes-hira/assets/hira-logo.png`

## Output yang dirender

- `remotion/out/hex-tunnel-remotion.mp4` — 14.4 s, 1080², 25 fps
- `remotion/out/hex-tunnel-loop.gif` — satu loop 1.44 s
- `hyperframes/renders/hex-tunnel-hyperframes.mp4` — 14.4 s, 1080², 25 fps
- `remotion/out/hira-logo-reveal.mp4`, `hyperframes-hira/renders/hira-logo-reveal-hyperframes.mp4` — versi Hira, 6 s
- `remotion/out/hira-logo-reveal-9x16.mp4`, `hyperframes-hira-916/renders/hira-logo-reveal-9x16-hyperframes.mp4` — versi Hira 9:16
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

---

# Carry-On Monster — rekreasi pin 638174209743200938

Rekreasi karusel 5 slaid daripada
[pin 638174209743200938](https://www.pinterest.com/pin/638174209743200938/):
sebuah bagasi kabin kuning berkilat melompat dan bertukar menjadi monster truck
(tayar gergasi, cat nyala hot-rod, ekzos chrome berapi), kemudian membuat donut
dan berlari di terminal lapangan terbang. Saiznya 3:4 (1080×1440) pada 30 fps,
sama seperti video asal. Semua model, set dan tekstur dijana secara prosedural
dalam kod, tanpa sebarang aset imej.

**Analisis frame-by-frame: [`analysis-carryon/ANALYSIS.md`](analysis-carryon/ANALYSIS.md)**

```
shared/carryon/        ← SATU core Three.js (frame → adegan penuh)
  vehicle.js           ← bagasi + morf monster truck
  sets.js              ← cyclorama studio, terminal, lantai pantulan, env map
  textures.js          ← tekstur kanvas (nyala, tayar, jubin, poster, papan tanda...)
  timeline.js          ← masa setiap frame / kamera / lampu (diukur dari rujukan)
carryon-threejs/       ← pemain realtime
remotion/src/CarryOn.tsx ← komposisi Remotion
hyperframes-carryon/   ← projek HyperFrames
analysis-carryon/      ← analisis, skrip, helaian rujukan & perbandingan
```

Komposisi yang tersedia: `studioReveal` (slaid 1, 181 f), `hero` (slaid 2–3,
120 f), `donuts` (slaid 4, 356 f), `airportRun` (slaid 5, 475 f), dan `full`
(semuanya disambung, 954 f, 31.8 s).

```bash
npm run build:carryon
```

```bash
npx serve carryon-threejs
```

Selepas itu buka `?comp=donuts` untuk satu slaid, atau `?comp=hero&frame=40` untuk satu frame statik.

```bash
cd remotion && npm run render:carryon
```

Komposisi Remotion: `CarryOnFull`, `CarryOnStudioReveal`, `CarryOnHero`,
`CarryOnDonuts`, `CarryOnAirportRun`, `CarryOnFull916` (9:16). Prop `brand`
menukar perkataan pada tayar dan poster.

```bash
cd hyperframes-carryon && npx hyperframes render --fps=30 --quality=delivery -o renders/carry-on-monster-hyperframes.mp4
```

Jenama asal (logo bagasi, tulisan tayar, poster dan syarikat penerbangan)
sengaja tidak disalin. Perkataan `HIRA` digunakan secara lalai dan boleh ditukar.
