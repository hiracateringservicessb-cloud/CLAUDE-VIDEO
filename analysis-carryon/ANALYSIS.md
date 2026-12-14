# Analisis frame-by-frame — Pinterest pin 638174209743200938

Pin ini **bukan satu video** tetapi karusel Instagram 5 slaid (diambil dari
HTML pin; `yt-dlp` gagal kerana ia pin karusel):

| Slaid | Jenis | Saiz | Tempoh | Frame |
|---|---|---|---|---|
| 1 | video | 720×960 (3:4) | 6.03 s @ 30 fps | 181 |
| 2 | imej  | 1080×1440 | — | — |
| 3 | imej  | 1080×1440 | — | — |
| 4 | video | 720×960 | 11.87 s @ 30 fps | 356 |
| 5 | video | 720×960 | 15.83 s @ 30 fps | 475 |

Tiada audio pada mana-mana video. Kesemua 1012 frame video dieksport ke PNG
(`scripts/download.sh`) dan dibandingkan dengan pengukuran perbezaan purata
per frame (`scripts/cuts.py`) untuk mencari potongan, kemudian setiap
potongan/aksi diperiksa secara visual pada lembaran bernombor.

Subjek: bagasi kabin cangkerang keras kuning berkilat (gaya polikarbonat,
2 rusuk menegak, jahitan hitam di tengah, engsel, kunci TSA, pemegang
teleskopik) yang melompat dan bertukar menjadi **monster truck** — 4 tayar
gergasi bertapak chevron, rim chrome dalam, spring oren, ekzos chrome
bergelung dengan hujung titanium biru-ungu dan api, cat nyala hot-rod
kuning di atas oren.

> Jenama asal (logo bagasi, tulisan tayar, poster, syarikat penerbangan)
> **tidak** disalin. Rekreasi menggunakan perkataan boleh tukar (`HIRA`
> secara lalai) pada tayar dan poster, dan kapal terbang tanpa logo.

---

## Slaid 1 — studio reveal (181 frame)

Pengukuran warna (sRGB, dari frame sebenar):

| Kawasan | f1 (studio gelap) | f91 (kilat) | f110 (oren) |
|---|---|---|---|
| dinding atas | 98,100,127 | 252,211,177 | 190,101,24 |
| dinding tengah | 205,208,219 | — | 246,143,67 |
| tepi kiri | 110,112,141 | — | 201,83,35 |
| lantai bawah | 50,50,66 | — | 186,100,70 |

| Frame | Masa | Elemen & animasi |
|---|---|---|
| 0–11 | 0.00–0.37 | Cyclorama lavender kosong, cahaya atas, vignet kiri/kanan gelap, lantai gelap berkilat. Garisan dinding/lantai pada 69 % tinggi frame. Kamera rendah (~13 cm), condong ke atas ~3.7°. |
| 12–18 | 0.40–0.60 | Bagasi masuk dari kiri, laju (kabur gerakan), roda kastor merah berpusing, sisi kanan (pemegang + kunci) kelihatan, pemegang teleskopik terangkat. |
| 18–32 | 0.60–1.07 | Perlahan dengan *ease-out* hingga berhenti di tengah; berpusing (yaw) dari ¾ ke hadapan. Lampu kunci hangat dari kiri-depan menerangi kuning-oren tepu. |
| 32–56 | 1.07–1.87 | Lampu kunci malap → siluet. Badan menjadi coklat gelap (55,15,0), tepi bercahaya oren dari lampu rim belakang. Kamera tolak masuk perlahan. |
| 56–89 | 1.87–2.97 | Siluet statik, hampir tiada perubahan (beza < 1/255). Pantulan lembut di lantai. |
| **90** | **3.00** | **POTONG** (beza 107). Kilat putih-pic hangat, bagasi berdiri di tengah, pemegang turun. |
| 91–100 | 3.03–3.33 | Latar memudar dari kilat ke oren (purata RGB 251→204 dalam 10 frame). Bagasi melompat, condong ~35° (atas ke kiri), kabur gerakan pada frame 91. |
| 100–108 | 3.33–3.60 | Tergantung di udara, kastor berpusing, sedikit berputar ke arah sisi. |
| 109–112 | 3.63–3.73 | Roda gergasi pertama "pop" keluar dari kastor depan-kanan (*overshoot*). |
| 112–121 | 3.73–4.03 | Roda kedua, cat nyala tersapu masuk, paip ekzos chrome tumbuh, semua 4 roda lengkap. |
| 122–136 | 4.07–4.53 | Jatuh (*ease-in*), mendatar, mendarat f136 dengan suspensi termampat. |
| 136–150 | 4.53–5.00 | Lantunan kecil (f142–150), mendap. |
| 150–158 | 5.00–5.27 | Diam, goyang halus. |
| 158–172 | 5.27–5.73 | Memecut ke kanan, hidung terangkat sedikit, kabur gerakan, keluar frame. |
| 172–180 | 5.73–6.00 | Latar oren kosong. |

Tiada api ekzos di slaid 1.

## Slaid 2 & 3 — potret hero (imej statik)

Latar kelabu cerah lembut, kamera rendah ¾. Slaid 2: sisi belakang kuning
dengan engsel dan jahitan, ekzos chrome bergelung kedua-dua sisi menyembur
api kuning-putih ke atas-belakang. Slaid 3: sisi depan oren dengan pemegang
sisi + kunci kombinasi; sisi besar kuning dengan nyala oren. Butiran: tapak
chevron, tulisan putih di dinding tayar, rim chrome dengan cincin bead,
spring oren, gandar gelap. → Dihidupkan sebagai *turntable* 4 s (`hero`).

## Slaid 4 — donut keliling papan "lantai basah" (356 frame)

Shot statik tunggal (beza per frame 1–3.5, tiada potongan) di terminal
lapangan terbang: dinding kaca bergrid, jet di luar, kerusi menunggu di
kanan, papan tanda kuning tergantung, lantai terrazzo berjubin berkilat
dengan pantulan, kesan tayar hitam membulat di lantai.

Tempoh orbit diukur dengan korelasi frame: **89 frame (2.97 s)** — klip =
4 pusingan tepat (f89, f178, f267 hampir sama dengan f0, beza 1.3). Urutan
di skrin: kanan papan → belakang papan → kiri → depan → kanan. Trak
*drift* (hidung condong ke dalam), roda depan berstereng, badan condong ke
luar, letupan api ekzos beberapa kali setiap pusingan.

## Slaid 5 — larian lapangan terbang (475 frame, 6 shot)

| Frame | Masa | Shot |
|---|---|---|
| 0–91 | 0.00–3.03 | A: dolly rendah melepasi kerusi ke kanan sambil tolak masuk; bagasi kuning menunggu, pemegang terangkat (beza 13–17/frame dari gerakan kamera). |
| 92–205 | 3.07–6.83 | B: melompat, bertukar di udara (roda, nyala, ekzos), mendarat ~f134, memecut ke kanan; kamera *pan* mengikut; jet & skrin iklan digital di latar; api ekzos. |
| 206–230 | 6.87–7.67 | C: **POTONG** (beza 76) — close-up sangat rendah dari belakang-sisi, lampu siling, kabur gerakan kuat. |
| 231–320 | 7.70–10.67 | D: **POTONG** (beza 75) — shot statik poster pelancongan pantai besar; trak melompat perlahan (slow-mo) merentas di hadapan poster. |
| 321–350 | 10.70–11.67 | E: **POTONG** (beza 61) — mendarat keras dari karusel bagasi, kamera bergegar (beza 30–50). |
| 351–475 | 11.70–15.83 | F: memandu ke arah kamera, *wheelie*/condong, membelok, melompat keluar frame kanan (~f445); berakhir pada kerusi & papan tanda kosong. |

---

## Peta elemen → kod

| Elemen | Fail |
|---|---|
| Bagasi (2 cangkerang ekstrud bevel, rusuk, jahitan, engsel, kunci, pemegang atas & teleskopik, 4 kastor merah berkembar) | `shared/carryon/vehicle.js` |
| Morf ke trak: roda tumbuh dari kastor (*outBack*), badan naik, spring + gandar, ekzos chrome + gegelung + hujung titanium, api shader, cat nyala (decal) + warna cangkerang (shader `onBeforeCompile`) | `shared/carryon/vehicle.js` |
| Tayar: lathe + 88 lug chevron/bahu (instanced), tulisan dinding tayar, rim, bead, 28 stud | `shared/carryon/vehicle.js` |
| Cyclorama studio (warna diukur), lantai berkilat dengan pantulan planar sebenar + kabur | `shared/carryon/sets.js` |
| Terminal: kaca & mullion, tiang, siling + lampu linear, kerusi, papan tanda, jet, langit, papan lantai basah, poster, skrin digital, karusel bagasi, kesan tayar | `shared/carryon/sets.js`, `textures.js` |
| Semua masa/kamera/lampu setiap frame | `shared/carryon/timeline.js` |

Perbandingan rujukan vs rekreasi: `comparison-*.png` dan `side-by-side.mp4` dalam folder ini.
