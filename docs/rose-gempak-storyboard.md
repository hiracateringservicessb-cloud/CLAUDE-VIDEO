# Pakej Rose — versi GEMPAK PREMIUM (±31.9 s, semua pakej, bersuara)

Komposisi `RoseGempak` (`remotion/src/rose/RoseGempak.tsx`). 1080×1920, 30 fps.
Fail: `remotion/out/rose-gempak-premium-semua-pakej.mp4` (versi laju yang lama: `rose-gempak-semua-pakej.mp4`).

**Suara:** ElevenLabs `eleven_v4`, "Aisyah – Social Media Influencer" (`tpzx5OBX8kbIrw1S4Pce`), tag `[excited]`.
Versi premium memakai rakaman yang sama, dikembalikan ke kelajuan asal (1.0×, Rubber Band) dengan jeda 0.5–0.7 s
antara babak dan 0.5 s pembukaan. Tiada rakaman semula, tiada kredit digunakan.
`python3 scripts/gempak-voice-pace.py` → `public/rose/voice/rose-gempak-voice-paced.mp3` + `gempak/voice-words-paced.json`.

> Kenduri kahwin lengkap, dari dua belas ribu tiga ratus ringgit je! Menu kenduri sembilan hidangan, siap sambal
> jawa dan bihun sup! Pelamin, baju pengantin, andaman, fotografi, DJ, khemah atau dewan, semua termasuk!
> Percuma lagi: food test, air detox, dua set dome dan pramusaji! Tiga ratus, lima ratus, seribu pax. Tempah sekarang!

**Masa:** setiap hentakan visual dan bunyi jatuh pada perkataan yang disebut:
`voice-words-paced.json` → `python3 scripts/gempak-timeline.py` → `gempak/timeline.json` (dibaca oleh video dan
`compose-rose-gempak.py`). Muzik 100 BPM (dahulu 120).

**Gaya premium (semua babak):** tulisan kerajang emas 3D dengan kilauan bergerak, sinar cahaya berputar, kilauan
lensa anamorfik + gelang cahaya emas pada setiap hentakan, debu emas berkelip, kelopak mawar gugur, bingkai art-deco
emas, kilauan satin (babak rose), vignette sinematik, peralihan zoom-through dengan cahaya emas (ganti kilat putih),
konfeti kerajang emas yang berkilat, kad harga gelap mewah dengan sempadan emas.

| Masa | Babak | Apa berlaku (ikut suara) |
|---|---|---|
| 0:00.0–0:05.7 | **Hook harga** | Cahaya emas meletup, "KENDURI KAHWIN LENGKAP · dari **RM12,300**" (kerajang emas 3D) di atas pasangan pengantin, sinar berputar, kelopak gugur. "je!" → cop **SEMUA SIAP!** + gelang cahaya + konfeti |
| 0:05.7–0:10.7 | **Menu** | "MENU KENDURI" → lencana emas **9 HIDANGAN**; 9 hidangan muncul satu per satu dengan kilauan; "sambal" → cop "+ SAMBAL JAWA & BIHUN SUP" |
| 0:10.7–0:18.0 | **Termasuk** | **TERMASUK** kerajang emas atas latar rose satin; setiap kad bersempadan emas muncul bila disebut; "semua" → cop ✓ SEMUA DAH TERMASUK + konfeti |
| 0:18.0–0:23.9 | **Percuma** | **PERCUMA!** emas besar dengan sinar + kilauan lensa + konfeti; 4 tiket hadiah meluncur ikut sebutan |
| 0:23.9–0:31.9 | **Harga + CTA** | "PILIH SAIZ ANDA"; kad gelap 300/500/1000 meluncur masuk pada "tiga ratus / lima ratus / seribu", harga kira naik dan bersinar. "Tempah" → **TEMPAH SEKARANG!**, butang telefon emas berdenyut. 3.5 s akhir memaparkan semua harga dan nombor telefon |

Muzik + SFX (dijana, bebas royalti) diperlahankan di bawah suara dan naik semula selepas suara tamat.
Render: `cd remotion && npm run render:rose-gempak`.
