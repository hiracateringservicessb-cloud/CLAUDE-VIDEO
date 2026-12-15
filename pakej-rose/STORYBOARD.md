# Pakej Rose 300 Pax — Storyboard Video Menegak

**Hira Catering Services Sdn Bhd** · 1080×1920 (9:16) · 30 fps · 15 s / 450 frame

- Video: [`remotion/out/pakej-rose-300pax-9x16.mp4`](../remotion/out/pakej-rose-300pax-9x16.mp4)
- Kod: [`remotion/src/pakej-rose/`](../remotion/src/pakej-rose/) (komposisi `PakejRose300`)

![Satu frame daripada setiap babak](storyboard-frames.png)

## Jadual storyboard

| # | Masa | Frame | Babak | Visual & animasi | Teks atas skrin | Transisi keluar |
|---|------|-------|-------|------------------|-----------------|-----------------|
| 1 | 0:00 – 0:03 | 0 – 89 | **Hook** | Pasangan pengantin (baju kurung + tudung, baju Melayu + songkok) dengan wajah pening; pengantin lelaki garu kepala. Ikon **?**, **RM**, **!** berpusing keliling mereka, papan senarai semak bergoyang dan kotaknya ditanda satu demi satu (f46–73). Ilustrasi **zoom in perlahan** 1.00 → 1.16 (ease sinus). | **PAKEJ ROSE** (pop spring) + lencana **300 PAX** · subteks **"Bajet ngam, semua siap!"** (naik masuk f34) | Slide mendatar ke kiri, babak 2 masuk dari kanan (f82–98) |
| 2 | 0:03 – 0:07 | 90 – 209 | **Menu** | Meja bufet kenduri dengan kain skirting & garland rose. Tiga chafing dish — Lauk Kenduri, Sambal Jawa, Bihun Sup — tudungnya terbuka berperingkat (f14 / 24 / 34), wap naik berterusan. Kamera bergerak halus (pan 20 px + zoom 1.00 → 1.05). Label hidangan pop masuk. | Kicker "HIDANGAN UTAMA" · **Menu Kenduri Lengkap** · **+ Sambal Jawa & Bihun Sup** · lencana **(100 pax)** | Slide ke atas + pudar, babak 3 naik dari bawah (f202–218) |
| 3 | 0:07 – 0:11 | 210 – 329 | **Pakej** | Pelamin gerbang krim-emas berhias bunga rose (bunga berputar perlahan). Pengantin ceria (mata ^ ^, senyum, pegang bunga tangan) naik masuk dengan spring. Ikon **Foto (kamera)**, **DJ (speaker)**, **Khemah**, **Dewan** muncul berperingkat dengan **pop-up spring** (lantun, f22 / 31 / 40 / 49) dan terapung. | Kicker "TERMASUK DALAM PAKEJ" · **Pelamin, Baju L&P, Andaman, Foto, DJ & Khemah/Dewan** | Cross-fade + zoom lembut (f322–338) |
| 4 | 0:11 – 0:15 | 330 – 449 | **Free Gift & CTA** | Pengantin tenang (mata pejam, senyum lembut) di belakang kad harga. Empat ikon hadiah pop masuk lembut: food test, air detox, dome, pramusaji. Kad harga naik masuk (f34–50), baris harga berperingkat. Pil nombor telefon pop masuk (f62) dan berdenyut halus hingga akhir. | Reben emas berkilat **PERCUMA** · **Food Test, Air Detox, 2 Dome, Pramusaji** · **Mula RM12,300 (Rumah) / RM13,800 (Khemah) / RM14,600 (Dewan)** · 📞 **019-643 9355 / 010-228 4430** | — (tamat) |

Elemen tetap sepanjang video: latar gradien krim dengan cahaya soft rose bergerak perlahan, kelopak bunga gugur, dan header logo Hira + "Hira Catering Services Sdn Bhd".

## Palet warna

| Peranan | Warna |
|---------|-------|
| Latar krim | `#FFF7EE` → `#FBEADB` |
| Gading (kad, ikon) | `#FFFDF9` |
| Blush | `#F6D5D3` |
| Soft rose | `#E8A3AC` / `#D9828F` |
| Rose pekat (aksen, butang) | `#B9576C` |
| Plum (teks utama) | `#5B2B3A` |
| Emas (reben, songket) | `#C9A46A` / `#E7CFA0` |

## Tipografi

- **Playfair Display** 600–800 — tajuk (64–116 px)
- **Poppins** 400–800 — subteks, label, harga, nombor telefon (28–78 px)
- Fon dibundel dalam `remotion/public/fonts/` (lesen SIL OFL), jadi render tidak bergantung pada internet.
- Teks paling kecil 28 px (label kecil); semua mesej utama ≥ 41 px pada lebar 1080 px.

## Safe zone (TikTok + Instagram Reels)

| Kawasan | Piksel | Sebab |
|---------|--------|-------|
| Atas | 0 – 250 | Bar status, tab "Following / For You" |
| Bawah | 1500 – 1920 | Kapsyen, nama akaun, muzik, bar tindakan |
| Kanan | 940 – 1080 | Butang like / komen / kongsi |
| Kiri | 0 – 140 | Dikekalkan sama dengan kanan supaya kandungan berpusat |

Semua teks, ikon dan CTA berada dalam kotak **x 140–940, y 250–1500**. Hanya latar dan kelopak bunga melepasi kawasan ini. Untuk semak, render `PakejRose300SafeZone` — versi sama dengan kawasan merah yang menunjukkan bahagian yang ditutup UI aplikasi.

## Render semula

```bash
cd remotion && npm install
```

```bash
npm run render:rose
```

```bash
npx remotion render PakejRose300SafeZone out/pakej-rose-safezone-check.mp4
```

Teks, harga dan nombor telefon boleh diubah dalam `remotion/src/pakej-rose/PakejRose300.tsx`; warna dan masa babak dalam `theme.ts`.
