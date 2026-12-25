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

## Gerbang LED (tiruan pin 406520303891418647, 4.96 s, 9:16)

Satu shot, 119 frame @ 24 fps, 1080×1920. Storyboard dan analisis:
`storyboard-led-arches/index.html`.

- `shared/ledArches.js` — enjin Three.js (3 pas shader: cahaya udara, pantulan, gambar akhir), fungsi tulen nombor frame
- `shared/ledArchesData.js` — geometri tiub dan warna cahaya setiap tiub bagi setiap frame, dijana oleh `led-arches/scripts/fit.py`
- `led-arches/scripts/audio.py` — sintesis dengung (52 Hz ke 77 Hz pada saat 4.0)
- `led-arches/scripts/verify.py` — banding render dengan rujukan
- Render: `cd remotion && npm run render:led` → `remotion/out/led-arches.mp4`

Asap, kabus dan riak lantai adalah prosedural: bentuk dan masanya mengikut rujukan, tetapi bukan gulungan yang sama.

### Versi dengan orang (`LedArchesPerson`)

Pentas dan audio yang sama, ditambah `remotion/public/person-cutout.webm` (WebM telus, 119 frame).
Topeng: `led-arches/scripts/matte.py` (BiRefNet lite), kemudian `led-arches/scripts/cutout.py`
(bersihkan tepi, tutup lubang, stabilkan di tengah, balutan cahaya pentas).
Fail WebM dan video akhir tidak disimpan dalam repo kerana mengandungi rakaman orang sebenar.
Render: `cd remotion && npm run render:person`.

### Versi landscape realistik (`led-arches/real`)

Pentas 3D dalam Blender Cycles (1920×1080). Setiap separuh gerbang ialah laluan cahaya sendiri, jadi satu render
pentas diwarnakan semula bagi 119 frame ikut data LED rujukan. Turutan: `colors.py` → `stage.py base` → `denoise.py`
→ `stage.py fog` → `scripts/cutout.py` dengan latar `-` → `notch.py` → `normals.py` → `smooth.py` → `comp.py` → ffmpeg.
Rakaman orang dan video akhir tidak disimpan dalam repo.
Papan nama (pilihan): `NAMA=... FON=Anton-Regular.ttf` pada `stage.py base` membina huruf LED tergantung, satu laluan
cahaya setiap huruf; `comp.py` menghidupkannya satu demi satu (`name_env`).

Klip lain: `cutgen.py <kerja> <frame> <frame tangan diangkat>` menggantikan `cutout.py`/`notch.py`. Pilihan `comp.py`:
`PUSAT` (kedudukan kepala, mesti sama dengan cutgen), `EXPO`, `LOKAL` (kontras kain), `KULIT` (kurangkan cahaya tepi pada kulit).

Pentas lebar: `LENSA=22.6 UFUK=.57 SINAR=1 stage.py base ...` (gerbang depan penuh + pancaran konsert), `DEPAN=1 stage.py fog ...` (kabus di hadapan orang).
`retime.py` menukar masa klip dengan aliran optik. Pilihan `comp.py`: `DEPAN` (folder kabus depan), `TEBAL`, `TERANG`, `BALUT` (cahaya balutan tepi), `JATUH` (lampu pudar ke bawah), `SINAR` (kekuatan pancaran), `PUKUL` (frame hentakan).
`gabung.py <dirA> <dirB> <keluar>` menyambung dua babak dengan peralihan lampu + zum kabur.
`dua_skrin.py <dirKiri> <dirKanan> <keluar> <frame>` memaparkan dua babak berasingan pada dua skrin LED berbingkai neon.
`belah.py <dirKiri> <dirKanan> <keluar> <frame>` ialah skrin belah penuh dengan garis neon menyerong.
`intro.py` membuat player intro grafik: siluet, hentakan, potongan pelekat dan plat nama (cara guna di kepala fail).
`intro_klip.py` ialah versi menegak yang menggunakan video latar sedia ada.
`intro_pentas.py` ialah intro tanpa nama di atas pentas Cycles (L atau P); `stage.py` menerima `TEGAK=1` untuk bingkai menegak.
