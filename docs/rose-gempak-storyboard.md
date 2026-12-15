# Pakej Rose — versi GEMPAK (±23.8 s, semua pakej, bersuara)

Komposisi `RoseGempak` (`remotion/src/rose/RoseGempak.tsx`). 1080×1920, 30 fps.

**Suara:** ElevenLabs `eleven_v4`, "Aisyah – Social Media Influencer" (`tpzx5OBX8kbIrw1S4Pce`), tag `[excited]`,
dipercepat 1.15× → 21.7 s, -14 LUFS. Fail: `remotion/public/rose/voice/rose-gempak-voice.mp3`.

> Kenduri kahwin lengkap, dari dua belas ribu tiga ratus ringgit je! Menu kenduri sembilan hidangan, siap sambal
> jawa dan bihun sup! Pelamin, baju pengantin, andaman, fotografi, DJ, khemah atau dewan, semua termasuk!
> Percuma lagi: food test, air detox, dua set dome dan pramusaji! Tiga ratus, lima ratus, seribu pax. Tempah sekarang!

**Masa:** setiap hentakan visual dan bunyi jatuh pada perkataan yang disebut. Masa perkataan dari ElevenLabs
(`gempak/voice-words.json`) → `python3 scripts/gempak-timeline.py` → `gempak/timeline.json` (dibaca oleh video
dan `compose-rose-gempak.py`).

| Masa | Babak | Apa berlaku (ikut suara) |
|---|---|---|
| 0:00–0:04 | **Hook harga terus** | Frame pertama: "KENDURI KAHWIN LENGKAP · dari **RM12,300**" (emas, kilauan) di atas pasangan pengantin besar dalam sorotan. "je!" → cop **SEMUA SIAP!** + konfeti |
| 0:04–0:08 | **Menu** | "MENU KENDURI" → lencana **9 HIDANGAN** pada "sembilan", 9 pil hidangan meletup laju; "sambal" → pelekat "+ SAMBAL JAWA & BIHUN SUP" |
| 0:08–0:14 | **Termasuk** | Setiap kad ikon muncul tepat bila disebut (Pelamin, Baju, Andaman, Fotografi, DJ, Khemah/Dewan); "semua" → cop ✓ SEMUA DAH TERMASUK |
| 0:14–0:18 | **Percuma** | "PERCUMA!" + konfeti; 4 pelekat hadiah ikut sebutan; riser naik ke harga |
| 0:18–0:24 | **Harga + CTA** | "PILIH SAIZ ANDA"; kad 300/500/1000 meluncur masuk pada "tiga ratus / lima ratus / seribu", harga kira naik. "Tempah" → tajuk bertukar **TEMPAH SEKARANG!**, butang nombor telefon berdenyut. Frame akhir memaparkan semua harga dan nombor telefon |

Muzik + SFX (120 BPM, dijana, bebas royalti) diperlahankan di bawah suara dan naik semula selepas suara tamat.
Render: `cd remotion && npm run render:rose-gempak`.
