# Bina semula video Tips Katering #1 (Versi A)

1. Muat turun footage asal dari folder Google Drive ke satu folder `raw/`, dan transkrip perkataan (`words.json`) dengan Whisper.
2. `cut.py` memotong 13 segmen ikut storyboard, seragamkan ke 1080×1920 @ 30 fps, gred warna ringan, kurangkan bunyi latar, dan seimbangkan kekuatan suara. Ia menghasilkan `base.mp4` (encode semula sekali lagi sebelum guna). Laluan `R`/`E` dalam skrip perlu ditukar.
3. Salin `base.mp4` ke `remotion/public/tips/base.mp4`, kemudian `cd remotion && npm run render:tips` (kapsyen + grafik: `src/TipsKatering.tsx`, masa: `src/tipsKateringData.ts`).
4. `python3 mix.py out/tips-katering-1-raw.mp4 akhir.mp4` mencampur `pop/tick/ding.wav` dan menormalkan ke −14 LUFS.
