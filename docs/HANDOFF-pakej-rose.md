# Serah tugas: video Pakej Rose (Hira Catering)

Ringkasan untuk menyambung kerja dalam chat baru. Branch: `claude/funny-hawking-to41zw`.

## Permintaan asal
- Video menegak mewah 1080×1920, 30fps, 15 s, untuk Pakej Rose.
- Tiga variasi (300 / 500 / 1000 pax) dari satu komponen (`paxVariant`).
- Palet ivory, emas champagne, rose. 4 babak: Hook, Menu, Pakej, Percuma + CTA.
- Storyboard disediakan sebelum video dibuat.

## Keputusan pengguna
- Ilustrasi vektor; menu disusun ikut risalah Hira.
- Muzik latar dijana sendiri (diluluskan).
- Harga 500 pax disahkan (Rumah lebih mahal dari Dewan; memang begitu dalam senarai rasmi).

| Pax | Rumah | Khemah | Dewan |
|---|---|---|---|
| 300 | RM12,300 | RM13,800 | RM14,600 |
| 500 | RM16,500 | RM15,500 | RM14,500 |
| 1000 | RM19,700 | RM20,500 | RM21,200 |

Telefon: 019-643 9355 | 010-228 4430.

## Video yang dihasilkan (semua diluluskan)

| # | Versi | Fail (`remotion/out/`) | Durasi |
|---|---|---|---|
| 1 | Visual premium + muzik, ikut pakej | `rose-premium-300pax.mp4`, `rose-premium-500pax.mp4`, `rose-premium-1000pax.mp4` | 15 s |
| 2 | Pengacara vektor + suara, ikut pakej | `rose-host-300pax.mp4`, `rose-host-500pax.mp4`, `rose-host-1000pax.mp4` | ±38 s |
| 3 | Semua pakej, visual premium | `rose-premium-semua-pakej.mp4` | 22 s |
| 4 | Semua pakej, pengacara + suara | `rose-host-semua-pakej.mp4` | 37.7 s |
| 5 | Gempak bersuara, semua pakej (versi laju, digantikan oleh #6) | `rose-gempak-semua-pakej.mp4` | 23.8 s |
| 6 | ⭐ Gempak PREMIUM bersuara, semua pakej (menunggu kelulusan) | `rose-gempak-premium-semua-pakej.mp4` | 32.7 s |

- **Pengacara (2, 4):** suara ElevenLabs "Aisyah – Calm Luxury Advertiser" (`G39hcPYhS9Z35hGmF90i`), 1.15×; lip-sync dari audio, sari kata karaoke. Versi semua pakej sebut "harga bermula RM12,300"; jadual 9 harga di skrin.
- **Gempak (5):** suara "Aisyah – Social Media Influencer" (`tpzx5OBX8kbIrw1S4Pce`, `eleven_v4`, `[excited]`), 1.15×. Harga RM12,300 dari frame pertama, 120 BPM, tulisan hentak, harga kira naik, konfeti, sound effect. Setiap visual jatuh pada perkataan yang disebut (`gempak/voice-words.json` → `scripts/gempak-timeline.py` → `gempak/timeline.json`).
- **Gempak premium (6):** pengguna kata #5 terlalu laju dan mahu lebih mewah. Suara yang sama dikembalikan ke 1.0× dengan jeda antara babak (`scripts/gempak-voice-pace.py`, tiada kredit), muzik 100 BPM, tulisan kerajang emas 3D, kilauan lensa, sinar, debu emas, kelopak, bingkai art-deco, kad harga gelap, dibuka dengan hook soalan "BAJET KAHWIN KETAT?" lalu harga RM12,300 sebagai jawapan. Kod `RoseGempak` kini menghasilkan #6; #5 ada dalam sejarah git (commit 5805e47).
- Link YouTube rujukan pengguna (2RFgO_ccb9M) tidak dapat dimuat turun (YouTube menyekat).

## Fail utama
- Data harga & teks: `remotion/src/rose/data.ts`
- Storyboard: `docs/rose-premium-storyboard.md`, `docs/rose-host-storyboard.md`, `docs/rose-gempak-storyboard.md`
- Komponen: `remotion/src/rose/RosePremium.tsx`, `RosePremiumAll.tsx`, `RoseHost.tsx`, `RoseGempak.tsx`
- Render (dari `remotion/`): `npm run render:rose`, `render:rose-host`, `render:rose-semua`, `render:rose-gempak`
- Audio & masa: `scripts/compose-rose-music.py`, `scripts/compose-rose-gempak.py`, `scripts/align-voice.py`, `scripts/gempak-voice-pace.py` → `scripts/gempak-timeline.py`

## Nota
- Kredit ElevenLabs digunakan setakat ini: ±5,400.
- Tukar ayat suara = rakam semula (guna kredit), kemudian jalankan semula `gempak-voice-pace.py`, `gempak-timeline.py`, `compose-rose-gempak.py`.
- Seterusnya (jika perlu): versi gempak untuk satu pakej sahaja (300 / 500 / 1000 pax).
