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
- Logo penuh "Hira Catering Services" (dipakai dalam Pakej Rose): `remotion/public/hira-logo-catering.png`

## Pakej Rose — Hira Catering (9:16, 46.5 s, dengan suara)

Video doodle tanpa hos untuk **Pakej Rose (Pakej Perkahwinan Lengkap)**,
mengikut `storyboard/pakej-rose/STORYBOARD.md` dan gaya yang diukur dalam
`analysis-speed/ANALYSIS.md` (dakwat hitam atas putih, tulis huruf demi huruf,
garis "boil", bulatan/pangkah merah, kad, bar CTA).

- Teras dikongsi: `shared/pakejRose.js` (SVG setiap bingkai, fungsi masa
  sahaja), `shared/confetti.js` (Three.js), `shared/pakejRoseData.js` (QR +
  masa perkataan VO)
- Remotion: komposisi `PakejRose916` → `cd remotion && npm run render:pakej-rose`
- HyperFrames: `hyperframes-pakej-rose/` → `npx hyperframes render --fps=24 -o renders/pakej-rose-silent.mp4`, kemudian
  gabung audio: `ffmpeg -i renders/pakej-rose-silent.mp4 -i assets/pakej-rose-mix.wav -c:v copy -c:a aac -b:a 192k -shortest renders/pakej-rose-9x16-hyperframes.mp4`
- Audio: `npm run audio:pakej-rose` → muzik + SFX prosedural (`audio/pakej-rose/make_audio.py`),
  VO ElevenLabs (`audio/pakej-rose/vo.wav`), ducking, −14 LUFS
- Bina semula bundle HyperFrames selepas ubah teras: `npm run build:hyperframes-pakej-rose`

## Output yang dirender

- `remotion/out/hex-tunnel-remotion.mp4` — 14.4 s, 1080², 25 fps
- `remotion/out/hex-tunnel-loop.gif` — satu loop 1.44 s
- `hyperframes/renders/hex-tunnel-hyperframes.mp4` — 14.4 s, 1080², 25 fps
- `remotion/out/hira-logo-reveal.mp4`, `hyperframes-hira/renders/hira-logo-reveal-hyperframes.mp4` — versi Hira, 6 s
- `remotion/out/hira-logo-reveal-9x16.mp4`, `hyperframes-hira-916/renders/hira-logo-reveal-9x16-hyperframes.mp4` — versi Hira 9:16
- `analysis/side-by-side.mp4` — asal vs rekreasi, sisi ke sisi
- `remotion/out/pakej-rose-9x16.mp4`, `hyperframes-pakej-rose/renders/pakej-rose-9x16-hyperframes.mp4` — Pakej Rose 9:16, 46.5 s, dengan suara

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
