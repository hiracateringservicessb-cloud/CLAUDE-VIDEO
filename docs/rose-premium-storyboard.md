# Storyboard — Pakej Rose Premium (Hira Catering Services Sdn Bhd)

**Status: DILULUSKAN — dibina dengan ilustrasi vektor + muzik latar bebas lesen.**

| Spesifikasi | Nilai |
|---|---|
| Format | 1080 × 1920 (9:16), 30 fps |
| Durasi | 15 s = 450 frame setiap variasi |
| Variasi | `paxVariant`: `300` · `500` · `1000` (satu komponen, data berbeza) |
| Alat | Remotion (projek `remotion/` sedia ada), komposisi `RosePremium` |
| Output | `rose-premium-300pax.mp4` · `rose-premium-500pax.mp4` · `rose-premium-1000pax.mp4` |

---

## 1. Arah seni (art direction)

**Mood:** majalah perkahwinan mewah — tenang, lapang, banyak ruang kosong. Satu idea setiap babak; teks sedikit tetapi besar dan kemas.

### Palet

| Token | Hex | Guna |
|---|---|---|
| Warm Ivory | `#F7F1E6` | latar utama, kad |
| Ivory Deep | `#EDE3D1` | lapisan kedua, bayang lembut |
| Champagne Gold | `#C9A96E` | garis halus, nombor harga, monogram |
| Gold Light | `#E6D3A8` | kilauan, bokeh |
| Muted Rose | `#C98F8F` | aksen (bunga, label "PERCUMA") |
| Rose Dust | `#E8CFCB` | gradien lembut |
| Espresso | `#3B2F2A` | teks badan (bukan hitam tulen) |

### Tipografi

- **Tajuk / display:** *Cormorant Garamond* (serif tinggi kontras), 300–500, italik untuk perkataan emosi.
- **Label / badan:** *Jost* (sans geometri bersih), huruf besar, `letter-spacing` 0.18–0.3em untuk label kecil.
- Maksimum **2 saiz teks utama** setiap babak. Tiada stroke, tiada drop-shadow tebal, tiada emoji.

### Bahasa gerakan

| Gerakan | Nilai |
|---|---|
| Easing | `bezier(0.22, 1, 0.36, 1)` (ease-out halus) untuk masuk; `bezier(0.65, 0, 0.35, 1)` untuk transisi |
| Slow zoom (Ken Burns) | skala 1.00 → 1.08 sepanjang babak |
| Parallax | 3 lapisan: latar ±12 px, subjek ±24 px, latar depan (kelopak/bokeh) ±48 px |
| Teks masuk | fade + naik 24 px + sedikit `blur(6px → 0)`, 18 frame, stagger 6 frame |
| Transisi babak | cross-fade 15 frame + slide menegak 40 px (tiada wipe/glitch) |
| Elemen hiasan | garis emas 1 px yang "dilukis" (stroke-dashoffset), kelopak ros jatuh perlahan (≤ 8 kelopak) |

### Safe zone TikTok + Instagram Reels

```
 0 ┌──────────────────────────┐
   │  ZON ATAS (UI akaun)     │  0–250 px: tiada teks
250├──────────────────────────┤
   │                          │
   │   KAWASAN KANDUNGAN      │  x: 90 → 930 px
   │   (semua teks & kad)     │  (kanan 150 px dikosongkan
   │                          │   untuk butang like/share)
   │                          │
1480├─────────────────────────┤
   │  ZON BAWAH (kapsyen,     │  1480–1920 px: hanya
   │  muzik, CTA platform)    │  imej latar, tiada teks
1920└──────────────────────────┘
```

Semua teks dan kad berada dalam kotak **x 90–930, y 250–1480**. Panduan safe zone boleh dihidupkan dalam Studio (`showSafeZone`) untuk semakan, dan dimatikan semasa render.

---

## 2. Garis masa (semua variasi)

```
frame  0        90 98      210 218     330 338     450
       |─ BABAK 1 ─|─── BABAK 2 ───|─── BABAK 3 ───|─── BABAK 4 ───|
       Hook         Menu            Pakej           Percuma + CTA
       0:00–0:03    0:03–0:07       0:07–0:11       0:11–0:15
            ↑ cross-fade 15 frame pada setiap sempadan (≈ f83–98, f203–218, f323–338)
```

Logo/monogram kecil "HIRA CATERING" (Jost, 22 px, emas, letter-spacing 0.3em) tetap di atas (y ≈ 270) sepanjang video, opacity 70%.

---

## 3. Babak demi babak

### BABAK 1 — HOOK · 0:00–0:03 (f0–f90)

**Visual:** pasangan pengantin berbusana mewah di hadapan pelamin bunga (ros putih, pink lembut, dedaun), lampu hangat bokeh keemasan di belakang.

| Masa | Aksi |
|---|---|
| f0–f90 | Slow zoom 1.00 → 1.06 pada imej; parallax: lapisan bokeh hanyut 30 px ke atas, pengantin 10 px |
| f0–f20 | Fade-in dari ivory (bukan hitam), vignet lembut ivory di tepi |
| f12–f40 | Garis emas nipis 1 px melukis dari tengah ke luar (lebar 320 px) di y ≈ 1080 |
| f18–f42 | **Baris 1** muncul: `PAKEJ ROSE` — Jost 34 px, huruf besar, letter-spacing 0.35em, emas |
| f24–f48 | **Baris 2**: `{300 / 500 / 1000} PAX` — Cormorant 150 px, Espresso/ivory ikut kontras |
| f36–f60 | **Baris 3** (tagline variasi): Cormorant italik 52 px |
| f60–f90 | Teks kekal; 3–4 kelopak ros jatuh perlahan di latar depan |

Susun atur: blok teks berpusat, y 1020–1380 (atas zon bawah), atas panel gradien ivory → telus supaya teks mudah dibaca atas foto.

**Teks hook ikut variasi:**

| Variasi | Baris 2 | Baris 3 (tagline) |
|---|---|---|
| 300 | 300 PAX | *Intim, teratur & serba lengkap.* |
| 500 | 500 PAX | *Meriah, elegan & tanpa serabut.* |
| 1000 | 1000 PAX | *Kenduri gah, urusan lancar.* |

(Teks penuh yang diberi: "PAKEJ ROSE 300 PAX — Intim, teratur & serba lengkap." dipecah kepada 3 baris di atas supaya hierarki jelas; kandungan perkataan tidak diubah.)

---

### BABAK 2 — MENU · 0:03–0:07 (f90–f210)

**Visual:** jamuan bufet eksklusif — barisan chafing dish berkilat, cahaya lilin hangat, pramusaji berpakaian kemas di belakang meja, linen putih & kain champagne.

| Masa | Aksi |
|---|---|
| f83–f98 | Cross-fade dari Babak 1 + imej baharu meluncur naik 40 px |
| f90–f210 | Gerakan kamera: pan mendatar perlahan kiri → kanan 60 px + zoom 1.02 → 1.07 (rasa "menyusuri bufet") |
| f100–f124 | Label kecil: `MENU KENDURI LENGKAP` — Jost 28 px, letter-spacing 0.32em, emas, dengan garis emas di kiri & kanan |
| f108–f140 | **Menu majlis** (ikut risalah Hira), Cormorant 35 px, 2 lajur, stagger 4 frame: Nasi Putih · Ayam Goreng Berempah · Daging Gulai Kawah · Sayur Campur · Sambal Belacan · Ulaman · Ikan Masin · Buah Oren & Tembikai · Air Sirap Sejuk & Air Kosong (item terakhir merentas 2 lajur) |
| f140–f146 | Ornamen pemisah emas |
| f146–f168 | Label rose: `TAMBAHAN MENU SAMPINGAN` — Jost 22 px; kemudian `Sambal Jawa (100 pax) · Bihun Sup (100 pax)` — Cormorant 44 px + italik 28 px |
| f150–f210 | Kilauan lilin: bokeh emas berdenyut perlahan; kad kekal ~1.5 s untuk dibaca |

Susun atur: ilustrasi bufet dinaikkan 120 px; kad ivory separa telus (opacity 90%, sudut 28 px) pada y 878–1462.

**Teks (dikemas kini ikut risalah rasmi):** "Menu Kenduri Lengkap" + 9 item menu majlis + "Tambahan Menu Sampingan: Sambal Jawa (100 pax) • Bihun Sup (100 pax)"

---

### BABAK 3 — PAKEJ · 0:07–0:11 (f210–f330)

**Visual:** pengantin anggun di ruang majlis berhias kain draping (ivory & rose), dengan motif grafik halus: ikon kamera/bingkai fotografi, gelombang audio (bar emas nipis bergerak), dan pelamin.

| Masa | Aksi |
|---|---|
| f203–f218 | Cross-fade + slide lembut |
| f210–f330 | Slow zoom 1.08 → 1.00 (zoom keluar — mendedahkan ruang majlis); parallax kain draping depan bergerak 40 px |
| f218–f240 | Label: `SEMUANYA TERMASUK` — Jost 28 px emas |
| f226–f300 | **6 item** muncul satu demi satu (stagger 10 frame), grid 2 lajur × 3 baris, setiap item = ikon garis emas halus + nama (Jost 32 px) |
| f240–f330 | Gelombang audio: 24 bar emas tipis di bawah grid, beralun perlahan (amplitud kecil, bukan "EQ disko") |
| f250–f262 | Bingkai sudut "viewfinder" kamera (4 sudut L emas) melukis di sekeliling pengantin, kemudian pudar — motif fotografi |

Grid item (dalam kad ivory, y 1000–1450):

| Lajur kiri | Lajur kanan |
|---|---|
| ❖ Pelamin | ❖ Fotografi |
| ❖ Baju L&P | ❖ PA Sistem & DJ |
| ❖ Andaman | ❖ Khemah / Dewan |

(❖ = ikon garis halus dilukis dalam SVG: pelamin melengkung, gantungan baju, sikat/bunga, kamera, mikrofon/gelombang, khemah.)

**Teks tetap:** "Pelamin, Baju L&P, Andaman, Fotografi, PA Sistem & DJ, Khemah/Dewan"

---

### BABAK 4 — PERCUMA + HARGA + CTA · 0:11–0:15 (f330–f450)

**Visual:** pengantin tenang di latar, dikelilingi meja food test (pinggan cantik), balang air detox berbuah, 2 set dome perak/emas, pramusaji. Imej dilembutkan (blur 4 px + tint ivory 35%) supaya kad maklumat menonjol.

| Masa | Aksi |
|---|---|
| f323–f338 | Cross-fade; imej latar terus blur sedikit |
| f330–f450 | Zoom sangat perlahan 1.00 → 1.04 |
| f338–f360 | Label rose: `PERCUMA` — Jost 30 px, letter-spacing 0.35em, warna muted rose, dengan bunga ros kecil garis halus |
| f346–f392 | 4 item percuma (stagger 8 frame), senarai 1 lajur, pemisah titik emas: |
|  | Food Test *(Max 5 Pax)* · Air Detox Free Flow · 2 Set Dome · Pramusaji |
| f378–f410 | **Kad harga** naik dari bawah 30 px + fade: 3 lajur (RUMAH · KHEMAH · DEWAN), label Jost 24 px, harga Cormorant 56 px emas, garis pemisah menegak emas 1 px |
| f400–f424 | **CTA**: label kecil `TEMPAH / WHATSAPP` + nombor `019-643 9355  |  010-228 4430` — Jost 40 px, Espresso, dalam pil outline emas |
| f424–f450 | Semua kekal stabil (≥ 0.8 s untuk dibaca/screenshot); kilauan emas tunggal melintasi kad harga sekali (f428–f446) |

Susun atur Babak 4 (paling padat — dikawal ketat):

```
y 270   HIRA CATERING (monogram)
y 560   PERCUMA
y 620–900  4 item percuma
y 960–1180 Kad harga 3 lajur
y 1240–1340 Pil nombor telefon
y 1480  ── had bawah safe zone ──
```

**Teks tetap:** "PERCUMA: Food Test (Max 5 Pax) • Air Detox Free Flow • 2 Set Dome • Pramusaji" dan "019-643 9355 | 010-228 4430"

**Kad harga ikut variasi:**

| Variasi | Rumah | Khemah | Dewan |
|---|---|---|---|
| 300 | RM12,300 | RM13,800 | RM14,600 |
| 500 ✅ | RM16,500 | RM15,500 | RM14,500 |
| 1000 | RM19,700 | RM20,500 | RM21,200 |

> ✅ **500 Pax disahkan:** susunan harga 500 pax berbeza daripada 300 & 1000 pax (Rumah paling mahal), tetapi angka ini sepadan dengan senarai rasmi Pakej Rose Hira. `priceNeedsReview: false`.

---

## 4. Struktur kod yang dirancang

```
remotion/src/rose/
  data.ts            ← ROSE_VARIANTS { 300, 500, 1000 }: hook, tagline, harga, priceNeedsReview
  theme.ts           ← palet, font, easing, safe zone
  RosePremium.tsx    ← komponen utama, prop { paxVariant: "300" | "500" | "1000" }
  scenes/Scene1Hook.tsx, Scene2Menu.tsx, Scene3Pakej.tsx, Scene4Cta.tsx
  ui/                ← GoldLine, FadeUpText, PriceCard, IconSet, Petals, AudioWave, SafeZoneGuide
remotion/public/rose/ ← imej babak (scene1.jpg … scene4.jpg)
scripts/render-rose.sh ← render ketiga-tiga variasi
```

`Root.tsx` mendaftar `RosePremium` (boleh tukar `paxVariant` dalam Studio) dan tiga komposisi tetap `RosePremium-300pax`, `RosePremium-500pax`, `RosePremium-1000pax`.

### Skrip render (dirancang)

```bash
cd remotion && npm run render:rose
```

yang menjalankan:

```bash
for p in 300 500 1000; do
  npx remotion render RosePremium out/rose-premium-${p}pax.mp4 \
    --props="{\"paxVariant\":\"${p}\"}" --codec=h264 --crf=16 --pixel-format=yuv420p
done
```

---

## 5. Perlu keputusan sebelum bina

1. **Sumber visual pengantin / bufet** — tiada foto dalam repo sekarang. Pilihan:
   - **(a) Foto sebenar Hira** (disyorkan untuk iklan — paling jujur & premium): 4 foto menegak, satu setiap babak.
   - **(b) Ilustrasi editorial vektor** (siluet pengantin line-art emas, pelamin melengkung, chafing dish, bokeh) — dibina sepenuhnya dalam kod, tiada aset luar; boleh ditukar ke foto kemudian.
   - **(c) Imej jana AI** — fotorealistik tetapi mungkin tidak menggambarkan servis sebenar dan menggunakan kredit.
2. ~~**Muzik latar**~~ — runut piano/harp + pad 15 s digubah sendiri (`scripts/compose-rose-music.py`): Dmaj7 (Hook) → Bm7 (Menu) → Gmaj7 (Pakej) → Asus4 (Percuma) → Dmaj7 (resolve), loceng halus pada setiap potongan babak & pada kad harga (f378).
3. ~~**Harga 500 pax**~~ — disahkan dengan senarai rasmi.
