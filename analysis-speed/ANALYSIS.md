# Analisis frame-by-frame — "It's Unsexy, But It Will Make You Rich"

Sumber: `https://www.youtube.com/watch?v=rRI0iH-cpjg` (fail MP4 yang dimuat naik).
Dokumen ini **analisis sahaja**: belum ada rekreasi dibina. Bahagian akhir
(§12) memetakan setiap elemen kepada Three.js / Remotion / HyperFrames untuk
fasa seterusnya.

Cara analisis: setiap satu daripada **22,693 frame** dibaca dan diukur (warna,
beza frame, potongan, zoom/gerakan, kedudukan dan saiz muka, liputan dakwat
doodle). Pada kadar 1 frame/s, setiap saat (946 lembar kecil) telah dilihat.
Setiap jenis elemen pula diperiksa frame demi frame pada 24 fps penuh. Skrip
ada dalam `scripts/` dan data mentah dalam `data/`.

> Nota hak cipta: video rujukan, frame dan lembaran gambar **tidak** dimasukkan
> ke dalam repo. Rekreasi kelak akan menggunakan sistem grafik yang sama dengan
> kandungan, jenama dan wajah kita sendiri, bukan salinan orang atau
> logo dalam video ini.

---

## 1. Spesifikasi teknikal

| Perkara | Nilai |
|---|---|
| Resolusi fail | 1280 × 720 (16:9). Asal YouTube sehingga 2160p (4K) |
| Kadar frame | **23.976 fps** (24000/1001) |
| Tempoh | 946.58 s = **15:46.6** |
| Bilangan frame | 22,693 |
| Audio | AAC stereo 44.1 kHz, ~128 kb/s |
| Kenyaringan | **−16.6 LUFS** bersepadu, LRA 5.3 LU (suara dimampatkan ketat) |
| Pertuturan | 3,380 perkataan ≈ **214 perkataan/minit**, hanya 8 jeda > 1.2 s |
| Potongan | 139 potongan keras dikesan → **140 syot**, purata 6.8 s, median 6.0 s, ≈ **8.8 potongan/minit** (minimum; beberapa punch-in di atas latar putih tidak dikesan oleh beza piksel) |
| Grafik | Dakwat doodle kelihatan dalam ≈ **58%** masa tayangan; hijau ≈ 31%, merah ≈ 9% |

---

## 2. Rupa keseluruhan (look)

- **Latar putih "infiniti"**: dinding putih tanpa tepi (`#F3F1F2`–`#FDFDFD`) dan
  meja putih panjang di bahagian bawah frame (≈ 18–25% bawah). Tiada
  perabot lain, kecuali sebatang **pen marker biru** di atas meja (kanan bawah).
  Pen ini prop: ia menandakan "dia yang melukis" doodle.
- Pakaian gelap (flanel kotak kelabu-hitam, topi terbalik) sangat kontras
  dengan latar putih. Hasilnya siluet bersih, mudah di-matte, dan dakwat hitam
  doodle tidak berlaga dengan baju.
- **Vignet putih**: tepi kiri/kanan atas sedikit dicerahkan ke putih tulen supaya
  doodle duduk di atas "kertas" putih rata (nampak jelas pada sisi kanan dalam
  frame 110–157).
- Gred warna neutral dan terang (luma median 200/255), ketepuan rendah
  (median 13/255). Semua warna datang daripada grafik.

---

## 3. Struktur video (garis masa bab)

Video dibina sebagai **senarai 10 sebab** ("WHY SPEED IS KING"). Senarai ini
muncul semula sebelum setiap bab, dengan item baharu ditulis.

| # | Masa | Bahagian | Isi |
|---:|---|---|---|
| — | 0:00.0–0:01.25 | Cangkuk | "There's one thing… sounds boring" + teks kinetik **THAT SOUNDS BORING** |
| — | 0:01.3–0:10.5 | Cangkuk 2 | doodle "DANGEROUS!" + gelanggang tinju |
| — | 0:10.5–0:15.8 | Bukti | B-roll jet peribadi → pentas acara → dron bangunan + kaunter **$250,000,000** |
| — | 0:16.5–0:21.5 | Petikan | Kad tweet "Money loves speed…" |
| — | 0:22.0–0:28.9 | Pengenalan | Lower-third nama + gelaran; ikon kedai/kilang/bangunan → SPEED |
| 0 | **0:28.95**–0:40.3 | Senarai penuh (kabur) | 10 item ditunjuk **kabur** sebagai "teaser"; tajuk ditulis + garis hijau |
| — | 0:40.3 | Muzik tamat | Selepas ini suara kering sahaja |
| 1 | 1:34.8 | The core value | Item 1 |
| 2 | 1:36–1:40 | Speed gets you the best talent | Item 2 ditulis serta-merta selepas item 1 |
| 3 | **2:16.9** | Speed forces truth | |
| 4 | **2:49** | Speed demands work ethic | |
| 5 | **3:31.1** | Speed forces focus | |
| 6 | **4:43.1** | Speed creates ownership | |
| CTA | **5:49–6:26.5** | Iklan sendiri | Poster "Scaling Roadmap", bar LINK IN DESCRIPTION + QR, rakaman skrin |
| 7 | **6:32.8** | Speed drives innovation | |
| 8 | **7:12.9** | Speed forces quality | |
| 9 | **11:06.6** | Speed removes your limits | |
| 10 | **14:53.4** | Focus only on speed | |
| — | 15:41–15:46.6 | Penutup | Kad tweet terakhir, video **tamat mendadak** (tiada skrin akhir, tiada muzik) |

Bab 1–2 berjalan rapat (item 1 dan 2 dalam syot yang sama). Bab paling
panjang ialah bab 8 (7:13–11:06, ≈ 3.9 minit).

---

## 4. Kamera dan suntingan

### 4.1 Sudut kamera (A-roll)

Satu sesi rakaman, satu set, **berbilang kamera**:

| Kod | Sudut | Ciri | Contoh |
|---|---|---|---|
| A | Hadapan, medium | Kamera utama, mata sedikit di atas paras meja; orang di tengah atau ke kiri/kanan untuk memberi ruang grafik | 0:16, 1:12 |
| A-wide | Hadapan, lebih lebar | Untuk senarai bab: ruang kosong di kiri dan kanan kepala | 0:29, 2:17 |
| B | 3/4 dari kanan, rendah | Tepi meja menyerong dari kiri bawah; terasa lebih dinamik | 2:42, 3:47, 4:16 |
| C | Hadapan, rendah dan lebar | Nampak kaki bersilang di bawah meja (selepas ~13:20) | 13:24, 14:30 |
| D | Close-up, pegang tangan | Satu sisipan rapat (muka penuh frame, kepala terpotong) | 13:11–13:12 |
| CTA | Rendah, sisi kanan | Memegang poster ke kamera | 5:49–6:26 |

### 4.2 Jenis potongan

- **Jump cut** dalam sudut yang sama untuk membuang jeda dan kesilapan. Inilah
  majoriti potongan. Rentak suara hampir tanpa nafas.
- **Punch-in / punch-out digital**: potongan ke versi lebih rapat atau lebih
  lebar daripada kamera yang sama (crop). Contoh: frame 5→6 (zoom keluar
  ~20%), frame 81→82 (zoom masuk ≈ 1.6× pada "DANGEROUS!"). Kadang-kadang
  zoom dikenakan pada komposit (doodle ikut membesar), kadang-kadang pada
  rakaman sahaja (lihat §4.3).
- **Potongan ke sudut lain** (A ↔ B ↔ C) kira-kira setiap 20–60 s untuk
  menukar tenaga.
- **Potongan ke insert**: B-roll, plat papan putih penuh, logo, CTA.
- Hampir semua peralihan ialah **potongan keras**. Pengecualian:
  - **Smear mendatar 1 frame** (frame 2272): seluruh frame menjadi jalur kabur
    mendatar, termasuk garis hijau, lalu mendarat pada syot senarai bab.
  - Teks kinetik intro dan logo masuk dengan smear yang sama (§5.1, §5.9).
- **Zoom perlahan dalam syot**: banyak syot ada dolly/zoom digital perlahan
  (lihat §4.3).

### 4.3 Pembingkaian dan zoom (diukur dengan penjejakan muka)

Kotak muka dijejak pada setiap frame (dikesan dalam 85% frame; selebihnya
ialah insert, plat atau muka terlindung tangan). Ringkasan setiap syot ada
dalam `data/face_track_summary.csv`.

| Ukuran | Nilai |
|---|---|
| Tinggi muka (median syot) | 21% tinggi frame (p5–p95: 17–28%) |
| Tahap pembingkaian | **wide** 48 syot (muka < 20%), **medium** 62 (20–26%), **close** 11 (> 26%), insert/plat 19 |
| Kedudukan muka X (median) | 50% (p5 37%, p95 61%). Orang dianjak ±10–13% ke kiri/kanan apabila grafik perlu ruang |
| Zoom perlahan dalam syot | 41% syot > 4 s ada zoom ketara (> 0.8%/s): **30% tolak masuk**, 11% tarik keluar |
| Kadar biasa | +1 hingga +2.3%/s (cth. 10:15–10:24: ≈ 1.2× dalam 8.8 s) |

**Dua mod zoom** (penting untuk rekreasi):

1. **Zoom komposit**: rakaman dan doodle dizum bersama. Contoh: punch-in
   f81→f82 pada "DANGEROUS!" (≈ 1.6×; doodle ikut membesar), dan syot senarai
   bab f2273 (tajuk terpotong di tepi).
2. **Zoom rakaman sahaja**: orang membesar tetapi grafik kekal pada kedudukan
   skrin. Contoh: 0:29 → 0:40 (tajuk "WHY SPEED IS KING" sama saiz dan
   kedudukan, orang jauh lebih besar), dan tolakan perlahan 10:15–10:24
   (ikon kalendar/jam tidak bergerak). Ada juga **punch-in tersembunyi**
   (jump cut + zoom) di atas latar putih yang tidak dikesan sebagai potongan
   oleh beza piksel, cth. ≈ 0:31 apabila senarai kabur diganti ikon.

Penggunaan biasa: punch-in (1.15–1.3×) pada perkataan penekanan, dan tolakan
masuk perlahan sepanjang penerangan panjang supaya syot statik terasa hidup.

### 4.4 Peraturan komposisi

- Apabila grafik muncul di **kanan**, orang dibingkai di **kiri-tengah**, dan
  sebaliknya. Kad tweet hampir selalu di sisi yang bertentangan dengan muka.
- Senarai bab: orang tepat di tengah, senarai dua lajur di kiri dan kanan,
  tajuk di atas kepala.
- Doodle tidak pernah menutup muka. Ia duduk di kawasan dinding kosong:
  penjuru atas kiri/kanan dan sisi tengah.
- Lower-third, kad definisi dan bar CTA berada di **sepertiga bawah**, di atas
  meja.

---

## 5. Katalog elemen grafik (dengan spesifikasi animasi)

Semua masa dalam frame @ 23.976 fps (1 frame = 41.7 ms).

### 5.1 Teks kinetik besar ("THAT SOUNDS BORING") — sekali sahaja, 0:00.8–0:01.25

- Fon: grotesk sangat tebal (setara **Inter Black / Helvetica Neue Heavy**),
  HURUF BESAR, putih `#FFFFFF`, dengan bayang hitam lembut yang besar
  (glow kelabu ~30–40 px kabur, ~35% legap). Bayang ini yang memisahkan teks
  putih daripada latar putih.
- Susun atur: baris 1 "THAT SOUNDS" setinggi ≈ 130 px (lebar penuh, atas);
  baris 2 "BORING" setinggi ≈ 230 px (lebar penuh, bawah).
- **Lapisan**: "THAT SOUNDS" berada **di belakang kepala** (topi menutup huruf
  O–U), manakala "BORING" berada di hadapan badan. Ini memerlukan matte orang.
- Animasi, perkataan demi perkataan ikut suara:
  - f20: jalur kabur mendatar penuh lebar di kawasan baris 1 (1 frame smear)
  - f21: "THAT" mendarat (keras, tiada lantunan)
  - f23: smear dari kanan → f24 "SOUNDS" mendarat
  - f29: smear besar di kawasan bawah. Imej rakaman di dalam jalur itu juga
    ditarik mendatar (displacement), bukan teks sahaja.
  - f30: "BORING" mendarat → kekal sehingga potongan pada f30/31
- Bunyi: transien "whoosh/hit" pada setiap hentaman (≈ 0.8, 1.0, 1.2 s).

### 5.2 Doodle papan putih (elemen utama, ≈ 58% masa)

Gaya: lukisan tangan marker hitam tulen `#000000`, garisan ~4–6 px (pada
720p), hujung bulat, sedikit goyang. Figura lidi kepala bulat dengan mimik muka.
Ikon ringkas (kedai, kilang, bangunan, jam randik, kalendar, wang, cerobong,
mangkuk, raksasa, gorila, gajah).

**Aksen warna** (hanya 2 warna tambahan):

| Warna | Hex (disampel) | Kegunaan |
|---|---|---|
| Hijau marker | `#27732E` – `#2B713F` | garis bawah tajuk, bulatan "jawapan betul", tanda ✓ |
| Merah tua | `#740603` (≈ `#7A0A0A`) | pangkah ✗, "SLOWER", "DANGEROUS!", bulatan "???", "YOU", perisai LONG-TERM, tanda hentaman |
| Hitam | `#000000` | semua garisan dan teks lain |

**Tipografi doodle**: tulisan tangan HURUF BESAR jenis "small caps", iaitu
huruf pertama setiap perkataan lebih tinggi (cth. "WHY SPEED IS KING"),
tebal, condong sedikit. Setara terbuka: *Patrick Hand SC*, *Gochi Hand*
atau *Kalam Bold* dalam huruf besar.

**Cara doodle muncul (write-on)**, diukur frame demi frame:

| Jenis | Kelajuan | Bukti |
|---|---|---|
| Teks tulisan tangan | **≈ 1 huruf setiap frame** (24 huruf/s). Huruf keluar kiri→kanan, setiap huruf mungkin separa siap pada frame pertamanya | "DANGEROUS!" f66–f75 (10 huruf + ! dalam ~10 frame); "WHY SPEED IS KING" f694–f707 |
| Garisan lurus / anak panah | 1 sapuan dalam 1–3 frame | gelanggang tinju f111–f118 (≈ 1 tali/frame) |
| Garis bawah hijau | kiri→kanan dalam ≈ 6 frame | f710–f716 |
| Bulatan/elips hijau | 1 sapuan penuh (bermula di kanan, lawan jam) dalam ≈ 7 frame | f9885–f9891 |
| Pangkah merah ✗ | 2 sapuan × ≈ 5 frame: "\\" dahulu (bermula dengan titik), kemudian "/" | f11820–f11830 |
| Figura/ikon | Sapuan demi sapuan (kepala, badan, tangan) dalam 3–8 frame, ATAU fade-in kelabu → hitam dalam 3 frame | figura berlari f55–f58 (fade kelabu ke hitam) |

**Doodle beranimasi (boil / frame-by-frame)**: figura tidak statik.
- Figura berlari: kitaran lari 2–3 pose bertukar **setiap 1–2 frame**, garis
  laju (speed lines) dan tanah putus-putus ditambah satu demi satu.
- Petinju: pengawal → tumbukan (lengan lurus) dengan **3 tanda hentaman merah**
  pada tali gelanggang (f136–f137, f141–f142, f152–f153); kitaran ≈ 5–6 frame.
- Figura takut menggeletar: garisan gegar di sisi, pose bertukar setiap ~2 frame.
- Garisan "boil" ringan: bentuk sedikit berubah antara frame, seperti
  animasi tangan sebenar.

**Pembinaan berperingkat**: doodle disusun mengikut ayat. Setiap frasa baharu
menambah satu bahagian (cth. 1:12–1:15: "→ MARKET", "→ LEADS",
"→ SHIPPING", "→ DECISIONS" muncul tepat pada perkataan itu).

**Cara doodle hilang**: **potongan keras** sahaja. Tiada animasi keluar.
Grafik dibersihkan pada potongan seterusnya.

**Lapisan**: semua doodle berada **di belakang orang** (matte). Tangan dan
bahu melintas di hadapan tulisan (bulatan "INDUSTRY CHANGING" f9900–f9907;
nombor 9 senarai bab terlindung bahu pada 0:30.5).

### 5.3 Senarai bab "WHY SPEED IS KING"

- Tajuk tulisan tangan di tengah atas, garis bawah hijau `#2B713F` tebal
  (~6 px) yang dilukis kiri→kanan.
- Dua lajur: item 1–5 kiri, 6–10 kanan. Nombor dalam **bulatan dilukis tangan**
  (bulatan dilukis selepas angka: f2295 angka "2", f2296–2297 bulatan).
- Teks item 2 baris, saiz kecil.
- Kali pertama (0:28.95): **semua 10 item dipapar tetapi dikaburkan**
  (Gaussian blur ~8 px), hanya nombor yang jelas, sebagai teaser. Tajuk
  ditulis huruf demi huruf (f694–f707), kemudian garis hijau (f710–f716).
- Kemunculan seterusnya: potongan keras ke syot lebar A-wide. Item yang sudah
  dibincang **sudah ada**, dan item baharu ditulis (≈ 1 huruf/frame).
- Orang di hadapan senarai (matte). Zoom/punch pada syot ini turut membesarkan
  senarai (frame 2273: tajuk terpotong di tepi).

### 5.4 Kad tweet (petikan)

- Kad hitam `#000000`, sudut membulat ≈ 18 px, bayang lembut di bawah. Saiz
  ≈ 485 × 290 px (pada 720p), di **penjuru atas** bertentangan dengan muka.
- Kepala: avatar bulat 70 px (foto hitam putih) + nama tebal putih (Inter
  SemiBold/Bold ~22 px) + **lencana disahkan biru `#1BA2F6`** + handle
  kelabu `@…` (~16 px).
- Teks: Inter Regular ~24 px, putih, jarak baris 1.45.
- **Masuk**: dua variasi:
  1. Muncul keras pada potongan (f395).
  2. Fade-in ≈ 10 frame (f3797–f3807). Kad naik sedikit (~4 px) dari kelabu
     telus → hitam penuh.
- **Teks ditaip perkataan demi perkataan, segerak dengan suara**: setiap
  perkataan fade-in dari kelabu 0% → putih dalam ≈ 4–6 frame, sambil naik ~3 px
  (f397–f403 "Money", f407–f411 "loves", f416–f421 "speed.").
- **Keluar**: fade-out ≈ 4 frame (f18964–f18967), atau potongan keras.
- 11 kad tweet dalam video (lihat §7).

### 5.5 Lower-third nama — sekali, 0:22.96–0:28.9

- Kotak hitam `#000000` legap, segi empat tepat (tiada lengkung), penjuru
  kiri bawah, ≈ 310 × 70 px.
- Baris 1: NAMA HURUF BESAR putih, grotesk tebal (Inter ExtraBold ~26 px).
- Baris 2: gelaran kecil kelabu ("$250M/year Founder, …") ~11 px.
- Tera air logo kelabu gelap telus di belakang teks.
- **Masuk**: wipe dari kiri. Teks dan kotak didedah oleh mask yang bergerak
  ke kanan dalam ≈ 4 frame (f551–f555), serentak dengan potongan.
- Keluar: potongan keras pada 0:28.95.

### 5.6 Kad definisi (glosari) — 14 kali

- Kad putih `#F5F5F5` lebar (≈ 950 × 68 px), bayang lembut, penjuru kiri bawah
  di atas meja.
- Di atasnya: **segi empat biru tulen `#0009FD`** (14 px) + label
  "DEFINITION" (Inter Medium ~11 px, huruf jarang +15%) + **ISTILAH** (Inter
  Regular ~22 px huruf besar, kelabu gelap).
- Garis menegak nipis kelabu dari segi empat biru ke kad (penyambung).
- Teks definisi: Inter SemiBold ~20 px hitam.
- **Masuk** (f10800–f10809, ≈ 9 frame):
  1. Kad putih kosong muncul dan **memanjang ke kanan** (scaleX 0.15 → 1) dalam
     ≈ 3 frame
  2. Segi empat biru muncul
  3. Label, istilah dan teks definisi slide-up + fade dalam ≈ 3 frame
- Kekal 4–6 s; keluar dengan potongan keras.

### 5.7 B-roll

| Masa | Kandungan | Nota |
|---|---|---|
| 0:10.47–0:11.39 | Keluar dari jet peribadi | gerak perlahan, langit biru |
| 0:11.39–0:12.55 | Pentas seminar, penonton ramai | lampu ungu/kuning |
| 0:12.55–0:15.85 | Dron atas bangunan pejabat | dolly/orbit perlahan |
| 13:11–13:12 | Close-up rapat (kamera D) | sisipan tenaga |

Semua diletak keras tepat pada perkataan berkaitan ("sell my last company…",
"$250 million"). B-roll yang lebih tepu menjadi satu-satunya warna penuh dalam
40 s pertama.

### 5.8 Kaunter wang di atas B-roll ("$250,000,000")

- Teks putih Inter Bold ~62 px dengan bayang hitam pekat bawah (drop shadow
  ~6 px, 70%), di tengah-kiri atas bangunan.
- f323–f325: "$250" masuk dengan **smear menegak** (kabur gerakan dari bawah).
- f330–f350: digit seterusnya muncul **satu demi satu** ("," dan "0") kira-kira
  setiap 2–3 frame. Setiap aksara muncul sebagai garis luar condong nipis yang
  kemudian menjadi pepejal (kesan "ditulis").
- f350: angka lengkap, kekal; sub-bass "boom" muzik berlaku di sini
  (14.5–15.5 s).

### 5.9 Sisipan logo pihak ketiga — 6:57.9–7:03

- Logo hitam besar di penjuru kiri atas (≈ 270 × 240 px) di atas latar putih.
- **Masuk** f10008–f10013: smear mendatar + kabur dari kiri, mendarat dalam
  ≈ 5 frame. Keluar: potongan.
- Dalam rekreasi: guna logo kita sendiri atau ikon generik.

### 5.10 Plat papan putih penuh (tanpa orang)

| Masa | Isi |
|---|---|
| 0:48.6–0:50.5 | (pendek) tajuk bab |
| 2:25.3–2:32.4 | LIES + BAD DATA ↓ WRONG DIRECTION, figura lari ke arah salah vs bendera GOAL |
| 3:01.6–3:14.8 | VOLUME NEGATES LUCK / VIOLENT EFFORT → SOLUTIONS FASTER / SPEED = MORE DONE PER UNIT OF TIME / LONGER HOURS → HIGHER THROUGHPUT → MORE SURFACE AREA OF THINKING |

Potongan keras dari orang → putih penuh → tulisan ditulis dari kosong (f3483
kosong, f3484 huruf pertama). Kembali ke orang dengan potongan keras.

### 5.11 Bahagian CTA (5:49–6:26.5)

- **Bar bawah** navy `#141831` penuh lebar, tinggi ≈ 140 px (19.5% bawah).
  Kiri: "LINK IN DESCRIPTION" (geometric sans Bold ≈ 40 px, setara **Poppins
  Bold**), bawahnya URL (Poppins Regular ≈ 32 px). Kanan: **kod QR** putih
  ≈ 125 px.
- Bar muncul serta-merta pada potongan (f8376) dan **kekal merentasi semua syot
  CTA** (lapisan atas yang tidak terjejas potongan).
- Isi: sudut kamera baharu (rendah, kanan) memegang poster; sisipan **rakaman
  skrin** PDF pelan (6:09.5–6:12.5, zoom-out perlahan mendedah grid peringkat,
  ≈ 1.5 s, ease-out), halaman borang dengan teks ditaip (≈ 1 aksara / 2 frame)
  dan kursor, peti mel (6:24.5–6:26.5).
- Tiada muzik semasa CTA.

---

## 6. Audio

| Elemen | Masa | Ciri |
|---|---|---|
| Muzik latar | **0:00–0:40.3** sahaja | Hanya bass rendah (< 100 Hz) yang kelihatan, sangat perlahan di bawah suara. Tamat tepat pada potongan masuk ke bab 1 |
| Sub-boom / impak | 0:14.5–0:15.5 | Sapuan sub-bass menurun ketika "$250,000,000" lengkap |
| SFX whoosh/hit | 0:00.8–0:01.25, ~0:02.9 | Transien jalur lebar pada teks kinetik |
| Suara | sepanjang video | Kering (tiada reverb), dimampat, de-ess; jump cut membuang jeda |
| Badan video | 0:40–15:46 | **Tiada muzik, tiada SFX doodle.** Hanya suara |
| Penutup | 15:46.6 | Tamat mendadak di hujung ayat |

---

## 7. Inventori grafik penuh (setiap saat dilihat)

Format: masa → elemen. **D** = doodle, **T** = tweet, **Def** = kad definisi,
**L** = senarai bab, **Plat** = papan putih penuh. Kedudukan: K = kiri,
Kn = kanan.

| Masa | Elemen |
|---|---|
| 0:00.8–0:01.25 | Teks kinetik THAT SOUNDS / BORING |
| 0:02.3–0:04.6 | D Kn: figura berlari + garis laju + "DANGEROUS!" merah; punch-in pada f82 |
| 0:04.6–0:09.5 | D K: gelanggang tinju dilukis, petinju bertumbuk (hentaman merah); D Kn: 2 figura takut menggeletar + belon kata "THEY'RE IN HERE!" |
| 0:10.5–0:15.8 | B-roll ×3 + kaunter $250,000,000 |
| 0:16.5–0:21.5 | T Kn: "Money loves speed. / Wealth loves time. / Poverty loves indecision." |
| 0:22.96–0:28.9 | Lower-third nama; D K: kedai → kilang → bangunan (bertindan); D Kn: jam randik kilat + garis laju → "SPEED" dalam bulatan hijau |
| 0:28.95–0:40.3 | L penuh kabur 1–10; D K: papan klip "30"; D Kn: "SPEED" bercabang ke 4 ikon (hati, bintang, bulatan, sasaran) + jam |
| 0:48.6–0:50.5 | Plat/tajuk "WHY SPEED IS KING / ① THE CORE VALUE" |
| 0:51–0:59.9 | D: kedai "$$$?" + orang → anak panah melengkung → kedai "SPEED" + orang |
| 1:00–1:07.9 | T Kn: "Does this person help us go faster? / Does this product… / Does this decision…" |
| 1:09–1:15.9 | D K: raksasa bergigi kilat "FASTEST"; D Kn: → MARKET → LEADS → SHIPPING → DECISIONS |
| 1:17–1:23.9 | T Kn: "Every value you've ever heard or included in your own business could be better summarized with the one word: speed." |
| 1:25–1:27 | D Kn: "EXTREME + ALSO TR…" |
| 1:29–1:34.5 | D K: "SPEED" ↓ timbunan wang → MORE MONEY; D Kn: carta naik → BETTER BUSINESS |
| 1:34.8–1:39.9 | L: ① ② (ditulis); smear 1 frame masuk |
| 1:40–1:58 | D K: WEAK TEAM (3 figura dipangkah); D Kn: SMART PEOPLE (figura mentol) ✓ FEWER PROCESSES ✓ LESS OVERSIGHT |
| 1:59–2:07.9 | D Kn: "100% OF TOP PERFORMERS" ↓ figura berlari "FAST⚡" |
| 2:16.9–2:24.9 | L: ③ ditulis |
| 2:25.3–2:32.4 | Plat: LIES + BAD DATA ↓ WRONG DIRECTION, SPRINT THE WRONG WAY |
| 2:37.9–2:41.9 | T Kn: "Fast feedback moves everyone towards the goal much faster." |
| 2:45–2:48.9 | D Kn: WINNING = ~~IF~~ WHEN (pangkah merah) |
| 2:49–2:53.9 | L: ④ |
| 3:01.6–3:14.8 | Plat: VOLUME NEGATES LUCK (dadu dipangkah) … (4 baris, rajah aliran 3 kotak) |
| 3:15–3:20.9 | Def: THROUGHPUT |
| 3:31.1–3:34.9 | L: ⑤ |
| 3:36–3:43.9 | D Kn: "50 OR 1" (tanda kira) → figura memilih; D K: FOCUS ☀ (sinar) MAX SPEED |
| 4:34–4:42.9 | D K: FOCUS + SPEED, corong (bulatan kecil) → FEWER THINGS → FOCUS |
| 4:43.1–4:49.9 | L: ⑥ |
| 4:52–5:02.9 | D K: bos di meja + timbunan kertas, 3 pekerja menghantar ke atas; siput "SLOWER" merah; D Kn: jabat tangan (sinar hijau) + figura bertanda ✓ hijau |
| 5:03–5:16.9 | D K: SMART PEOPLE > PROCESSES (dipangkah); Def: SOPS |
| 5:22–5:31.9 | D Kn: MARKETING → figura, SALES →, DELIVERY →; Def: DECENTRALIZED DECISIONS |
| 5:31–5:34.9 | Def: HOLDCO |
| 5:32–5:44.9 | D Kn: "telefon rosak", 4 figura: THE PLAN → THE PLAN? → A PLAN? → ??? (bulatan merah) |
| 5:49–6:26.5 | CTA (bar + QR + poster + rakaman skrin) |
| 6:32.8–6:38.9 | L: ⑦ |
| 6:40–6:56.9 | D K: INNOVATION = IMPROVEMENT / TIME; D Kn: 100 YEARS → IRRELEVANT, 1 HOUR → INDUSTRY CHANGING (bulatan hijau) |
| 6:57.9–7:03 | Logo pihak ketiga (smear masuk) |
| 7:04–7:12.9 | D Kn: senarai 5 frasa bergaris bawah, ditulis satu demi satu |
| 7:12.9–7:20.9 | L: ⑧ |
| 7:21–7:28.9 | D Kn: bilik berbingkai + gajah + figura + pintu ("gajah dalam bilik") |
| 7:30–7:35.9 | Def: MACRO SPEED |
| 7:36–7:42.9 | D Kn: SHORT-TERM SPEED ✗ LONG-TERM SPEED; SHIP GARBAGE ↓ SLOWED DOWN (elips merah) |
| 7:43–7:56.9 | D Kn: BAD WORK ↓ SLOWS YOUR BRAND, ($) REWORK = TAX; Def: REWORK |
| 7:57–8:02.9 | T Kn: "Speed measured to the finished outcome instead of the first draft forces quality on its own." |
| 8:05–8:16.9 | D Kn: GOOD + FAST / OR / LONG-TERM SPEED → pangkah ✗ merah |
| 8:29–8:35.9 | D Kn: ~~MODELS~~ ~~MEMOS~~ ~~MEETINGS~~ (dicoret); Def: MODELS, MEMOS AND MEETINGS |
| 8:45–8:52.9 | D K: perisai merah LONG-TERM, 3 anak panah ↑ DECIDE FAST |
| 9:00–9:15.9 | D K: FAIL ↓ FIX FAST > ~~DELIBERATE~~ |
| 9:20–9:26.9 | D Kn: 1 WEEK (bar panjang) ?; 24 HRS (bar pendek ✓) LEARN |
| 9:29–9:44.9 | D Kn: 48 HRS NO CASE ✓ / 24 HRS YES CASE ✓; D K: figura keliru "1 WEEK?" (garis bawah merah) |
| 9:59–10:14.9 | D K: END OF WEEK ↓ END OF HOUR, 7X SPEED |
| 10:18–10:23.9 | D Kn: kalendar WEEKLY CHECK-IN → SLOW; jam HOURLY CHECK-IN → DONE FASTER |
| 10:24–10:44.9 | T **K**: "If you check in with somebody every hour, they will get the thing done significantly faster than if you check in once a week." |
| 11:02–11:06.5 | Def: "ONLY THE PARANOID SURVIVE" |
| 11:06.6–11:12.9 | L: ⑨ |
| 11:13–11:19.9 | D Kn: THE LIMIT ↓ figura, YOU (bulatan merah) |
| 11:20–11:34.9 | D Kn: raksasa "DEMAND" mengejar figura dengan mangkuk |
| 11:36–11:48.9 | D Kn: REPLY IN SECONDS ↓ 4–5X SALES (bulatan hijau) / NOT 40 HOURS (SMB AVERAGE); D K: PAID MARKETING, 1 AD PER $1,000 AD SPEND PER MONTH; Def: SMB |
| 11:52–11:55.9 | Def: AD FATIGUE |
| 11:55–12:10.9 | T **K**: "Someone copied your idea? You should have copied your idea and done it so many times that you beat the idea to death." |
| 12:11–12:38.9 | D K: …OF WHAT WORKED / EXHAUST THE MARKET / FIRST-MOVER ADVANTAGE; D Kn: 1 kotak "WHAT WORKED" → grid 20 kotak "x20"; Def: FIRST-MOVER ADVANTAGE |
| 12:39–12:46.9 | T Kn: "If you can find talent faster, it becomes a structural advantage because you can jump on opportunities faster than other people can." |
| 12:47–12:53.9 | D K: SCALE UP DEPARTMENTS, 1 → 2 → kumpulan figura (bulatan hijau) |
| 12:54–13:07.9 | D K: SLOWEST DECISION-MAKER, paip dengan leher botol (figura di tengah, merah) |
| 13:08–13:10.9 | T Kn: "Ultimately, the business will move at the speed of the slowest decision-maker." (fade-out) |
| 13:11–13:12 | Close-up kamera D |
| 13:13–13:17.9 | Def: BOTTLENECK |
| 13:25–13:42.9 | D K: alat kawalan permainan; FIRST RUN (laluan berliku → bendera), SECOND RUN (lurus, elips hijau); D Kn: KNOW WHAT TO DO ↓ FASTER THAN THE FIRST TIME |
| 13:51–13:59.9 | T K: "The vast majority of decisions people deliberate over actually have no real big consequence." |
| 14:00–14:21.9 | D Kn: berlian IRREVERSIBLE? NO → DECIDE FAST (bulatan hijau), YES → SLOW DOWN; D K: LOSSES (timbunan kecil) / GAIN (timbunan tinggi, elips hijau) |
| 14:23–14:29.9 | D K: THE OTHER GUY, 2 tiang/podium, anak panah hijau, WAY AHEAD |
| 14:34–14:39.9 | Def: SWITCHING COST |
| 14:37–14:44.9 | D K: gorila "UBER" + figura kecil "LYFT"; Def: 800-POUND GORILLA |
| 14:53.4–14:59.9 | L: ⑩ (senarai lengkap) |
| 15:06–15:18.9 | D Kn: WHO YOU HIRE / WHO YOU PROMOTE / WHICH OPTIONS… } SPEED (kurungan kerinting, garis bawah hijau) |
| 15:41–15:46.6 | T K: "If I can decentralize decisions and have them happen faster and have 90% of them be right, we're probably going to win." — tamat |

Jumlah: **11 kad tweet**, **14 kad definisi**, **10 kemunculan senarai bab**,
**3 plat papan putih**, 1 lower-third, 1 teks kinetik, 1 kaunter, 4 sisipan
B-roll/close-up, 1 logo, 1 blok CTA, ≈ **60 kumpulan doodle**.

---

## 8. Rentak (pacing)

- Grafik baharu muncul setiap **≈ 5–8 s**. Jarang ada lebih 15 s tanpa sebarang
  grafik. Selang paling panjang tanpa grafik: **3:44–4:34** (≈ 50 s, cerita
  peribadi, hanya jump cut dan tukar sudut), diikuti 15:19–15:41.
- Setiap elemen dibina **perkataan demi perkataan**: tulisan bermula pada suku
  kata pertama perkataan itu dan selesai sebelum perkataan seterusnya.
- 40 s pertama paling padat: 11 syot, B-roll, teks kinetik, 4 jenis grafik dan
  muzik. Ia menetapkan "janji" video sebelum muzik dihentikan.

---

## 9. Palet lengkap

| Peranan | Hex |
|---|---|
| Latar / kertas | `#FDFDFD` (tepi), `#F3F1F2` (tengah) |
| Dakwat | `#000000` |
| Aksen positif | `#2B713F` (hijau marker) |
| Aksen negatif | `#740603` (merah tua) |
| Kad tweet | `#000000`, teks `#FFFFFF`, handle `#8B8B8B`, lencana `#1BA2F6` |
| Kad definisi | `#F5F5F5`, segi empat `#0009FD`, teks `#111111` |
| Lower-third | `#000000`, teks `#FFFFFF`, gelaran `#BBBBBB` |
| Bar CTA | `#141831`, teks `#FFFFFF` |
| Teks kinetik | `#FFFFFF` + bayang `rgba(0,0,0,.35)` blur 30–40 px |

## 10. Tipografi (setara sumber terbuka)

| Elemen | Setara |
|---|---|
| Doodle / senarai bab | Patrick Hand SC / Gochi Hand (huruf besar, tebal) |
| Teks kinetik | Inter Black (900) |
| Tweet, definisi, lower-third | Inter (400 / 600 / 800) |
| CTA | Poppins (700 / 400) |

---

## 11. Susunan lapisan (dari bawah ke atas)

1. Rakaman A-roll (latar putih)
2. Vignet putih (tepi)
3. **Doodle, senarai bab, teks kinetik baris atas, logo** ← di belakang orang
4. **Matte orang** (rakaman yang sama, dipotong mengikut siluet)
5. Teks kinetik baris bawah ("BORING"), kad tweet, kad definisi,
   lower-third ← di hadapan orang
6. Zoom/punch-in digital: sama ada pada lapisan 1–5 sekali gus (zoom komposit), atau pada lapisan 1 + 4 sahaja (zoom rakaman; grafik kekal)
7. Bar CTA (tidak terjejas zoom atau potongan)

---

## 12. Pemetaan ke alat (untuk fasa rekreasi, belum dibina)

| Elemen | Three.js | Remotion | HyperFrames |
|---|---|---|---|
| Doodle write-on | — | SVG `stroke-dashoffset` didorong `useCurrentFrame()`; teks huruf demi huruf | GSAP `drawSVG`-gaya dashoffset pada timeline yang di-seek |
| Boil / kitaran figura | — | tukar laluan SVG setiap 2 frame (`Math.floor(frame/2)%n`) | sama, melalui `hf-seek` |
| Matte orang | — | Rakaman `<OffthreadVideo>` dua kali: penuh + matte alfa (ProRes 4444 / WebM alfa daripada segmentasi) | `<video>` alfa di atas grafik |
| Smear mendatar | shader kabur arah (ShaderMaterial, 1 frame) | `@remotion/three` atau penapis SVG `feGaussianBlur stdDeviation="40 0"` | penapis CSS/SVG yang sama |
| Kad tweet / definisi / lower-third / CTA | — | komponen React + `interpolate`/`spring` | HTML/CSS + GSAP |
| Punch-in / tolakan perlahan | — | `scale` pada `<AbsoluteFill>` induk (komposit) atau pada rakaman + matte sahaja | transform pada bekas akar atau bekas video |
| Kaunter digit | — | aksara demi aksara ikut frame | sama |
| Partikel / latar 3D (jika mahu) | ThreeCanvas | `@remotion/three` | bundle Three.js seperti projek hex-tunnel |

Keperluan input untuk rekreasi: rakaman A-roll kita sendiri dengan latar putih,
matte orang (segmentasi AI), transkrip berwaktu perkataan (untuk segerakkan
tulisan dengan suara), dan set ikon doodle sendiri.

---

## 13. Data dan skrip

- `data/shots.csv`: 140 syot (frame mula/akhir, tempoh, luma, ketepuan). Lajur
  `entry` dan `zoom_total` (padanan ORB) kurang tepat di atas latar putih
  kosong; guna `face_track_summary.csv` untuk pembingkaian
- `data/face_track_summary.csv`: tahap pembingkaian setiap syot
- `data/ink_timeline.csv`: liputan dakwat doodle setiap 0.25 s
- `scripts/framestats.py`: statistik setiap frame (luma, ketepuan, beza,
  histogram)
- `scripts/zoomtrack.py`: transformasi frame ke frame (ORB)
- `scripts/facetrack.py`: kotak muka setiap frame
- `scripts/shots.py`: senarai syot dan klasifikasi potongan
- `scripts/inkmap.py`: liputan dakwat doodle / merah / hijau
- `scripts/tile.sh`: jubin frame berlabel untuk pemeriksaan frame demi frame
