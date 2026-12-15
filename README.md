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

## Pakej Rose Premium (iklan 9:16, 15 s, 3 variasi)

Storyboard: [`docs/rose-premium-storyboard.md`](docs/rose-premium-storyboard.md). Satu komponen
`RosePremium` (`remotion/src/rose/`) dengan prop `paxVariant` (`300` · `500` · `1000`);
data teks & harga dalam `remotion/src/rose/data.ts`. Ilustrasi vektor editorial (SVG dalam kod),
fon Cormorant Garamond + Jost (OFL) dibundel dalam `remotion/public/rose/fonts/`.

```bash
cd remotion && npm run render:rose
```

Hasil: `remotion/out/rose-premium-300pax.mp4`, `rose-premium-500pax.mp4`, `rose-premium-1000pax.mp4`
(1080×1920, 30 fps, 450 frame). Satu variasi sahaja: `npm run render:rose500`.
Panduan safe zone TikTok/Reels dalam Studio: prop `showSafeZone: true`.

Muzik: `remotion/public/rose/audio/rose-theme.mp3` — piano/harp + pad lembut (D major, 72 BPM),
digubah secara prosedural oleh `scripts/compose-rose-music.py` (bebas lesen), tukar kord pada setiap
babak, ~-14 LUFS. Untuk guna lagu lain, ganti fail itu (15 s) dan render semula; `withMusic: false` untuk versi senyap.

> Harga 500 pax (Rumah RM16,500 · Khemah RM15,500 · Dewan RM14,500) disahkan dengan senarai rasmi Pakej Rose.

## Pakej Rose — versi pengacara (±38 s, 3 variasi)

Storyboard & skrip: [`docs/rose-host-storyboard.md`](docs/rose-host-storyboard.md). Komposisi `RoseHost-{300,500,1000}pax`
(`remotion/src/rose/RoseHost.tsx`): pengacara vektor bertudung dengan lip-sync dari audio, kelip mata, gerak tangan
ikut skrip, sari kata karaoke, dan kad babak yang ditukar tepat pada masa suara.

- Skrip (satu sumber untuk suara & sari kata): `remotion/src/rose/hostScript.json`
- Suara: `remotion/public/rose/voice/rose-host-<pax>.mp3` (ElevenLabs, dipercepat 1.15×, ~-14.5 LUFS)
- Masa: `python3 scripts/align-voice.py` → `remotion/src/rose/voice/rose-host-<pax>.json` (jajaran skrip↔jeda audio, tanpa transkripsi)
- Muzik: `python3 scripts/compose-rose-music.py host <pax>` (kord tukar ikut babak)

```bash
cd remotion && npm run render:rose-host
```

Hasil: `remotion/out/rose-host-300pax.mp4`, `rose-host-500pax.mp4`, `rose-host-1000pax.mp4`.

## Pakej Rose — semua pakej dalam 1 video

Dua versi gabungan (300 · 500 · 1000 pax):

| Versi | Komposisi | Durasi | Fail |
|---|---|---|---|
| Visual premium + muzik | `RosePremium-semua` (`remotion/src/rose/RosePremiumAll.tsx`) | 22 s | `remotion/out/rose-premium-semua-pakej.mp4` |
| Pengacara + suara | `RoseHost-semua` (`RoseHost`, `paxVariant: "all"`) | ±37.7 s | `remotion/out/rose-host-semua-pakej.mp4` |

- Babak (visual): Hook 0–3 s · Menu 3–7 s · Pakej 7–11 s · Percuma 11–15 s · Jadual harga 3 × 3 + CTA 15–22 s.
- Pengacara menyebut "harga bermula RM12,300"; jadual penuh 9 harga dipaparkan di skrin (`remotion/src/rose/ui/PriceTable.tsx`).
- Skrip suara: varian `all` dalam `hostScript.json`; muzik: `compose-rose-music.py all` (22 s) dan `host all`.

```bash
cd remotion && npm run render:rose-semua
```

## Pakej Rose — versi GEMPAK (±24 s, semua pakej, bersuara)

Storyboard: [`docs/rose-gempak-storyboard.md`](docs/rose-gempak-storyboard.md). Komposisi `RoseGempak`
(`remotion/src/rose/RoseGempak.tsx`): rentak 120 BPM, potongan whip ikut beat, tulisan hentak, harga
"kira naik", konfeti, gegaran kamera, sound effect. Masa semua babak & bunyi: `remotion/src/rose/gempak/timeline.json`.

```bash
python3 scripts/gempak-timeline.py       # masa perkataan suara -> gempak/timeline.json
python3 scripts/compose-rose-gempak.py   # muzik + SFX -> remotion/public/rose/audio/rose-gempak.wav (tukar ke MP3 -14 LUFS)
cd remotion && npm run render:rose-gempak
```

Suara: `remotion/public/rose/voice/rose-gempak-voice.mp3` (ElevenLabs, Aisyah – Social Media Influencer, 1.15×).

Hasil: `remotion/out/rose-gempak-semua-pakej.mp4`.
