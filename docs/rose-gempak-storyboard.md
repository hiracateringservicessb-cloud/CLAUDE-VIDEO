# Pakej Rose — versi GEMPAK (20 s, semua pakej)

Komposisi `RoseGempak` (`remotion/src/rose/RoseGempak.tsx`). 1080×1920, 30 fps, 600 frame.
Rentak 120 BPM (1 beat = 15 frame). Setiap potongan, hentakan tulisan dan bunyi diambil
dari satu fail: `remotion/src/rose/gempak/timeline.json`, jadi visual dan audio sentiasa selari.

Palet kekal ivory, emas champagne, rose, tetapi kontras lebih tinggi: latar espresso gelap
berselang dengan rose dan ivory. Fon tebal Jost 800 untuk hentakan, Cormorant italic untuk aksen.

| Masa | Babak | Latar | Apa berlaku | Bunyi |
|---|---|---|---|---|
| 0:00–0:02 | **Hook** | Espresso + pelamin samar | "KENDURI" (hentak) → "LENGKAP" emas (hentak) → "dari RM" kira naik 0 → **12,300**, garis emas, konfeti, "300 · 500 · 1000 PAX" | impact ×3, tick kiraan, ding |
| 0:02–0:06 | **Menu** | Ivory + perkataan "MENU" bergaris besar, ticker rose | 9 hidangan masuk satu-satu (pil bernombor, dari kiri/kanan) setiap ½ beat; pelekat "+ SAMBAL JAWA & BIHUN SUP" | whoosh, pop ×9, impact |
| 0:06–0:10 | **Termasuk** | Gradien rose | 6 kad ikon (Pelamin … Khemah/Dewan) setiap beat, kaunter 1/6 → 6/6; cop "✓ SEMUA DAH TERMASUK" | pop ×6, impact + ding |
| 0:10–0:13 | **Percuma** | Espresso, ticker emas | "PERCUMA!" emas bergoyang + letupan konfeti; 4 pelekat hadiah | impact + kilauan, pop ×4, riser naik ke harga |
| 0:13–0:17.5 | **Harga** | Ivory + cahaya hangat | "PILIH SAIZ ANDA"; 3 kad (300/500/1000) meluncur dari tepi berselang, "dari RM" kira naik, kemudian harga Rumah/Khemah/Dewan | drop, whoosh + tick + ding setiap kad |
| 0:17.5–0:20 | **CTA** | Espresso + sorotan pada pasangan | "TEMPAH SEKARANG", butang nombor telefon emas berdenyut ikut beat, konfeti | hit akhir + kilauan |

Kesan global: whip-pan kabur pada setiap potongan, kilat putih pada potongan & hentakan,
gegaran kamera pada hentakan, denyut zum kecil setiap beat, light leak bergerak, butiran filem.

Audio: `python3 scripts/compose-rose-gempak.py` (muzik 120 BPM D–Bm–G–A + semua SFX dijana, bebas royalti),
kemudian MP3 -14 LUFS. Render: `cd remotion && npm run render:rose-gempak`.
