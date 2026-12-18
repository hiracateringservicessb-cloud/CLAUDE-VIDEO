# Bina semula video Tips Katering #1 (Versi A)

1. Muat turun footage asal dari folder Google Drive ke satu folder `raw/`, dan transkrip perkataan (`words.json`) dengan Whisper.
2. `cut.py` memotong 13 segmen ikut storyboard, seragamkan ke 1080×1920 @ 30 fps, gred warna ringan, kurangkan bunyi latar, dan seimbangkan kekuatan suara. Ia menghasilkan `base.mp4` (encode semula sekali lagi sebelum guna). Laluan `R`/`E` dalam skrip perlu ditukar.
3. Salin `base.mp4` ke `remotion/public/tips/base.mp4`, kemudian `cd remotion && npm run render:tips` (kapsyen + grafik: `src/TipsKatering.tsx`, masa: `src/tipsKateringData.ts`).
4. `python3 mix.py out/tips-katering-1-raw.mp4 akhir.mp4` mencampur `pop/tick/ding.wav` dan menormalkan ke −14 LUFS.

## Versi B (46 s)

Sama seperti di atas, tetapi guna `cutB.py` (hasilnya disalin ke `remotion/public/tips/baseB.mp4`), `npm run render:tipsB`, dan `python3 mix.py out/tips-katering-1-B-raw.mp4 akhir-B.mp4 B`. Kapsyen dan masa Versi B ada dalam `CFG_B` di `src/tipsKateringData.ts`.

## Versi C (58 s, hook dulu + B-roll grafik + muzik)

1. `python3 cutC.py` memotong 12 segmen daripada folder `raw/` ke `editC/`. Kemudian encode semula `editC/base.mp4` (`-g 30`) dan salin hasilnya ke `remotion/public/tips/baseC.mp4`.
2. `python3 synthC.py 58.3` menghasilkan `music.wav` dan SFX (whoosh, boom, sparkle, type). Semuanya dijana prosedural dan bebas royalti.
3. `npm run render:tipsC` (dalam `remotion/`).
4. `python3 mixC.py ../../remotion/out/tips-katering-1-C-raw.mp4 akhir-C.mp4`: suara, muzik dengan sidechain ducking, dan SFX, dinormalkan ke −14 LUFS.

Kapsyen dan masa Versi C ada dalam `remotion/src/tipsKateringCData.ts`, dan grafik dalam `remotion/src/TipsKateringC.tsx`.

## Versi D (57 s, bersih & premium)

1. `python3 cutD.py` memotong 10 segmen dengan gred warna hangat (saturasi rendah sedikit, highlight kekuningan), ditambah 3.5 s kad akhir hitam. Encode semula `editD/base.mp4` (`-g 30`) dan salin hasilnya ke `remotion/public/tips/baseD.mp4`.
2. B-roll AI (ElevenLabs, gpt-image-2.5, 2K) ada di `remotion/public/tips/broll/`: `kosong.png` (hidangan habis), `jemputan.png` (kad jemputan) dan `keluarga.png` (keluarga 3 orang). Setiap satu dilabel "Gambar hiasan" dalam video.
3. Muzik: ElevenLabs Music v2.5, instrumental 62 s (`musicD.mp3`, tidak disimpan dalam git kerana saiznya).
4. `npm run render:tipsD`, kemudian `python3 mixD.py ../../remotion/out/tips-katering-1-D-raw.mp4 akhir-D.mp4`.

Fon: Playfair Display dan Montserrat (fail tempatan di `remotion/public/fonts/`).

## Versi E (whiteboard explainer)

Gaya video contoh: tangan dengan marker melukis di papan putih, suara Kak Sam sebagai narator, footage sebenar sebagai gambar bertampal.

1. `python3 cutE.py --render` (dalam folder kerja yang ada `raw/` dan `words*.json`): pilih perkataan paling lancar, buang gagap, potong footage 4:5 ke `editE/`. Kemudian tukar `editE/catE.mov` ke `remotion/public/tips/baseE.mp4` (`-an -g 30`) dan proses suara ke `editE/voiceE.wav`.
2. Salin `editE/planE.json` ke `build/planE.json` (masa setiap perkataan), kemudian `python3 genE.py`: tulis `remotion/src/tipsKateringEData.json` (semua tulisan, garisan, gambar, nota).
3. `npm run render:tipsE` dalam `remotion/`. Aset: `public/tips/wb/hand.png` (tangan marker, Canva), fon Caveat Brush dan Kalam (OFL).
4. `python3 musicE.py editE/musicE.wav <total dari tipsKateringEData.json>` dan `python3 mixE.py editE ../../remotion/out/tips-katering-1-E-raw.mp4 ../output/tips-katering-1-versi-E4.mp4`.
