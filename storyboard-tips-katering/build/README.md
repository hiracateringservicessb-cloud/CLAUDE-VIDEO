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
