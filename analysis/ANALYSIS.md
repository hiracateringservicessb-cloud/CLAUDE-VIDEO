# Analisis frame-by-frame — Pinterest pin 626211523158547702

Sumber: `https://www.pinterest.com/pin/626211523158547702/` → fail asal ialah
**GIF** (`i.pinimg.com/originals/c2/1e/28/c21e28d9b43a79ad65caec92082e4054.gif`).

## 1. Spesifikasi teknikal

| Perkara | Nilai |
|---|---|
| Resolusi | 540 × 540 (1:1) |
| Bilangan frame | 36 |
| Kelajuan | 25 fps (setiap frame 40 ms) |
| Tempoh | 1.44 s, **loop sempurna** (beza 35→0 sama dengan beza antara frame biasa) |
| Latar | hitam tulen `#000000` (~85% piksel) |
| Struktur masa | 6 **beat** × 6 frame (1 beat = 0.24 s ≈ 250 BPM / 125 BPM separuh-beat) |

## 2. Elemen visual (setiap satu)

1. **Simetri kaleidoskop D6** — 6 putaran × cermin = 12 wedge. Paksi simetri pada 0°, 30°, 60°… Semua elemen wujud dalam 12 salinan.
2. **Heksagon flat-top (outline)** — bucu di kiri/kanan. Tiga saiz: besar (satu per petal), sederhana, kecil. Kerap bersarang (heks dalam heks).
3. **Tepi putus-putus** — setiap tepi heks boleh hilang, atau dipotong separuh (gap), memberi rupa "patah".
4. **Ribbon 3D tirus** — satu hujung segmen lebih tebal daripada hujung lain → setiap bucu berada pada kedalaman z berbeza (bukan garisan 2D rata).
5. **Braket-L / chevron kecil** — dua separuh-tepi bertemu di bucu; warna aksen (cyan → lavender → hilang).
6. **Bar lurus** — segmen pendek selari paksi 0°/30° ("tick"/"spoke").
7. **Lubang heksagon hitam di pusat** — jejari tetap 12 px (x 258-282, y 259-280), bucu kiri/kanan, tidak berubah saiz → overlay ruang-skrin pada titik lenyap.
8. **Pancaran pusat** — garisan-garisan jauh bertumpu jadi "starburst" putih-merah jambu (campuran merah + putih + antialias), r < ~60 px.
9. **Ketebalan perspektif** — garisan dekat ±10-14 px, garisan jauh ~1 px (tidak pernah lebih nipis daripada ~1 px).

### Palet (disampel)

| Peranan | Warna | Nota |
|---|---|---|
| Latar | `#000000` | |
| Utama | `#FFFFFF` | ~20k px/frame |
| Kelabu | `#606060` – `#C0C0C0` | ~12k px/frame, 4 tahap |
| Panas | `#FF0000` | 0 – 16.5k px/frame |
| Kilat | `#FF8A1F` (oren) | memuncak pada frame tempatan 4 |
| Aksen A | `#00FFFF` (cyan) | beat 0–1 sahaja |
| Aksen B | `#EDB8F7` (lavender) | beat 2–3 |

## 3. Animasi (diukur)

- **Gerakan**: terowong 3D bergerak ke hadapan dengan kelajuan malar. Bukan zoom 2D seragam — padanan skala seragam gagal (ralat tinggi pada semua skala); elemen dekat bergerak lebih laju (r ∝ 1/z).
- **Jarak slice**: satu "cincin" terowong melepasi kamera setiap **6 frame**. Cincin merah: r≈120-190 px (f17) → tepi skrin (f21-23) → nisbah ~2.2 dalam 5 frame → cincin menyala pada jarak ≈1.33 slice.
- **Tiada putaran** (anjakan sudut log-polar ≈ 0.00° / frame).
- **Kilat oren** pada frame tempatan 4 setiap beat (f4, f10, f16, f22, f28, f34) — cincin slice ke-2 di hadapan bertukar oren lalu merah.
- **Merah padam** pada f12–f15 (hanya putih/kelabu) — "drop" sebelum cincin merah besar menyala di f16.
- **Aksen**: cyan (beat 0-1) → lavender (beat 2-3) → tiada (beat 4-5).
- **Pulse kelabu** pada permulaan beat 4 dan 5 (f24, f30): elemen putih bermula kelabu, kembali putih dalam ~2-3 frame.
- **Loop**: f35 → f00 lancar (keadaan sama selepas terowong bergerak 6 slice).

## 4. Jadual frame-by-frame (piksel setiap warna, 540×540)

| Frame | Masa (s) | Beat | Tmpt | Merah | Oren | Cyan | Lavender | Putih | Kelabu | Peristiwa |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 00 | 0.00 | 0 | 0 | 3364 | 70 | 1570 | 51 | 19916 | 14978 | Awal loop. Aksen **cyan** muncul semula (braket-L). Cincin luar putih besar keluar dari tepi. |
| 01 | 0.04 | 0 | 1 | 3605 | 64 | 1684 | 43 | 20379 | 15343 | Zoom ke depan berterusan; cincin merah kecil (r≈90-130px). |
| 02 | 0.08 | 0 | 2 | 3821 | 44 | 1853 | 36 | 21001 | 15223 | Cyan memuncak di jejari pertengahan. |
| 03 | 0.12 | 0 | 3 | 3922 | 213 | 2085 | 40 | 21821 | 13323 | Kilat oren mula (sedikit). |
| 04 | 0.16 | 0 | 4 | 4822 | 730 | 2185 | 38 | 22455 | 11728 | **Kilat oren** — slice ke-2 di hadapan "menyala" (frame tempatan 4). |
| 05 | 0.20 | 0 | 5 | 5561 | 340 | 1917 | 67 | 24171 | 10129 | Oren pudar → merah. Merah paling banyak dalam beat 0. |
| 06 | 0.24 | 1 | 0 | 3076 | 61 | 914 | 45 | 25993 | 12234 | Beat 1 bermula. Slice baharu pada r≈120px. |
| 07 | 0.28 | 1 | 1 | 3207 | 61 | 976 | 34 | 26091 | 12186 | Heks putih besar di paksi 30°. |
| 08 | 0.32 | 1 | 2 | 3392 | 49 | 1076 | 27 | 25894 | 13065 | Kelabu (#808080) heks luar. |
| 09 | 0.36 | 1 | 3 | 3432 | 401 | 1158 | 36 | 25167 | 12492 | Oren mula. |
| 10 | 0.40 | 1 | 4 | 4022 | 1706 | 1271 | 30 | 22143 | 12159 | **Kilat oren** paling besar beat 1 (1.7k px). |
| 11 | 0.44 | 1 | 5 | 4089 | 346 | 1426 | 63 | 21978 | 10645 | Akhir aksen cyan. |
| 12 | 0.48 | 2 | 0 | 0 | 0 | 110 | 374 | 25859 | 13041 | **Merah PADAM** — hanya putih/kelabu + aksen lavender. Jejari putih bersinar di pusat. |
| 13 | 0.52 | 2 | 1 | 0 | 0 | 132 | 374 | 25195 | 12437 | Merah padam. Lavender (#e8c0f0) braket kecil. |
| 14 | 0.56 | 2 | 2 | 0 | 0 | 145 | 376 | 25071 | 13054 | Merah padam. |
| 15 | 0.60 | 2 | 3 | 48 | 395 | 153 | 387 | 22642 | 11650 | Oren mula kembali (395px) — "ignition". |
| 16 | 0.64 | 2 | 4 | 2335 | 2543 | 169 | 399 | 18184 | 12384 | **Kilat oren besar** (2.5k px): cincin heks besar menyala oren. |
| 17 | 0.68 | 2 | 5 | 7810 | 236 | 180 | 513 | 18622 | 12470 | Oren → **merah**; cincin merah besar r≈120-190px. |
| 18 | 0.72 | 3 | 0 | 8927 | 31 | 128 | 441 | 20779 | 11060 | Cincin merah membesar (perspektif). |
| 19 | 0.76 | 3 | 1 | 9875 | 30 | 127 | 263 | 23387 | 9170 | Cincin merah r≈150-230px. |
| 20 | 0.80 | 3 | 2 | 10982 | 36 | 119 | 243 | 22582 | 8892 | Cincin merah r≈160-260px. |
| 21 | 0.84 | 3 | 3 | 11736 | 412 | 112 | 267 | 20559 | 7404 | Cincin merah mencecah tepi; cincin merah baharu di dalam. |
| 22 | 0.88 | 3 | 4 | 14077 | 2286 | 110 | 286 | 15049 | 7321 | **Kilat oren** (2.3k px) pada cincin seterusnya. |
| 23 | 0.92 | 3 | 5 | 16502 | 635 | 105 | 261 | 14588 | 7297 | Merah paling banyak dalam seluruh loop (16.5k px). |
| 24 | 0.96 | 4 | 0 | 8295 | 93 | 0 | 219 | 15014 | 16935 | Beat 4: **pulse kelabu** (elemen putih bermula kelabu). Aksen hilang. |
| 25 | 1.00 | 4 | 1 | 9012 | 93 | 0 | 124 | 16394 | 15788 | Kelabu → putih. |
| 26 | 1.04 | 4 | 2 | 9837 | 119 | 0 | 121 | 18211 | 14350 | Cincin merah besar terus. |
| 27 | 1.08 | 4 | 3 | 10380 | 356 | 0 | 110 | 18603 | 11859 |  |
| 28 | 1.12 | 4 | 4 | 12299 | 1586 | 0 | 81 | 14959 | 10266 | **Kilat oren** (1.6k px). |
| 29 | 1.16 | 4 | 5 | 13682 | 578 | 0 | 81 | 14128 | 7622 | Merah tinggi (13.7k). |
| 30 | 1.20 | 5 | 0 | 5632 | 56 | 0 | 83 | 14405 | 17598 | Beat 5: **pulse kelabu** lagi (17.6k px kelabu). |
| 31 | 1.24 | 5 | 1 | 6033 | 76 | 0 | 77 | 14916 | 16152 | Kelabu → putih. |
| 32 | 1.28 | 5 | 2 | 6526 | 82 | 0 | 87 | 15754 | 15865 |  |
| 33 | 1.32 | 5 | 3 | 6711 | 250 | 0 | 79 | 16417 | 12908 |  |
| 34 | 1.36 | 5 | 4 | 7692 | 918 | 0 | 111 | 16741 | 11645 | **Kilat oren** (0.9k). |
| 35 | 1.40 | 5 | 5 | 8295 | 484 | 0 | 101 | 18984 | 10052 | Kembali lancar ke frame 0 (loop sempurna). |

## 5. Bagaimana rekreasi memetakan setiap pemerhatian

| Pemerhatian | Implementasi (`shared/hexTunnel.js`) |
|---|---|
| 36 frame, 25 fps, 6 beat | `FPS=25`, `BEAT_FRAMES=6`, `LOOP_FRAMES=36` |
| Terowong, slice setiap beat | kamera `z = -frame/6`, slice pada `z = -k`, 6 reka bentuk slice berkitar (`k mod 6`) → loop sempurna |
| Simetri D6 | setiap segmen didarab dengan 12 operasi simetri (`SYM`) |
| Heks flat-top patah | `addHex()` — tepi digugurkan (`dropP`) / dipotong (`cutP`) |
| Ribbon tirus 3D | jitter z per bucu ±0.11 |
| Cincin per slice | heks besar pada paksi 0°/30° jejari `RC≈0.7-0.78`, heks sederhana pada paksi lain |
| Braket aksen | `ROLE_ACCENT` → shader: cyan / lavender / `discard` mengikut beat |
| Merah padam f12-15 | `uRedOn = 0` bila `12 ≤ F < 15.5` |
| Kilat oren | `uFlash = exp(-((local-4.05)/0.6)²)` pada slice `beat+2` |
| Pulse kelabu beat 4-5 | `ROLE_PULSE`: `mix(0.5, 1, local/2.5)` |
| Lubang pusat 12 px | heksagon hitam anak kepada kamera, saiz ruang-skrin tetap |
| Garisan jauh ≥1 px | vertex shader melebarkan ribbon hingga `uMinHalfPx` |

Liputan warna purata (reference / rekreasi) — lihat `coverage-ref-vs-recreation.txt`:

```
frm           red        orange          cyan           lav         white          gray
SUM   6472/  9286    427/   416    547/   750    165/   194  20112/ 20156  12242/ 12794  (ref/mine avg)
```

Imej: `reference-contact-sheet.png` (36 frame asal), `recreation-contact-sheet.png`,
`comparison-ref-vs-recreation.png` (kiri = asal, kanan = rekreasi bagi setiap frame).

Nota jujur: susunan heks tepat bagi setiap slice asal tidak boleh dipulihkan
piksel-demi-piksel daripada GIF 540 px; rekreasi ialah model prosedur yang
memadankan struktur, masa, palet, simetri dan liputan warna setiap beat.
