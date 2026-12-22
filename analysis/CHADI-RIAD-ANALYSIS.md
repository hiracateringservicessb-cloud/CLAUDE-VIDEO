# Analisis frame-by-frame: "World Cup Intros Were Boring... Until Chadi Riad"

Sumber: https://www.youtube.com/shorts/kjpZA1PrR5o (R47LVHD), dianalisis daripada fail MP4 yang diberi pengguna.
Nombor frame bermula dari 0. Data ukuran setiap frame: [`chadi-riad-frames.csv`](chadi-riad-frames.csv).

**Diukur** = daripada piksel/audio. **Anggaran** = tafsiran mata; teknik atau preset asal tidak dapat dipastikan daripada video siap.

## 1. Spesifikasi

| Perkara | Nilai |
|---|---|
| Saiz fail | 720 × 854 (thumbnail YouTube 1080 × 1280, 27:32) |
| Kadar / jumlah | 30 fps, 613 frame, 20.43 s |
| Audio | AAC stereo 44.1 kHz, ~129 BPM (1 beat ≈ 14 frame) |
| Drop | f444, 14.80 s (72% daripada video) |

## 2. Struktur

| # | Frame | Masa (s) | Klip | Teks | Emoji | Masuk melalui |
|---:|---|---|---|---|---|---|
| 1 | 0–45 | 0.00–1.53 | Ronaldo 2010 | 2010 emas, ditaip | 🥱 f23 | mula terus |
| 2 | 46–88 | 1.53–2.97 | Messi 2010 | 2010 kekal | 🥱 | potong terus |
| 3 | 89–120 | 2.97–4.03 | Suárez 2010 | 2010 kekal | 🥱 | potong terus |
| 4 | 121–172 | 4.03–5.77 | Ronaldo 2014 | 2014 hijau, ditaip | 😴 f159 | glitch f117–125 |
| 5 | 173–218 | 5.77–7.30 | Messi 2014 | 2014 kekal | 😴 | potong terus* |
| 6 | 219–262 | 7.30–8.77 | Neymar 2014 | 2014 kekal | 😴 | potong terus |
| 7 | 263–299 | 8.77–10.00 | Ronaldo 2026 | 2026 cyan, ditaip | 👀 f289 | light leak f256–265 |
| 8 | 300–337 | 10.00–11.27 | Haaland 2026 | 2026 kekal | 👀 | potong terus |
| 9 | 338–374 | 11.27–12.50 | Vinícius Jr 2026 | 2026 kekal | 👀 | potong terus |
| 10 | 375–408 | 12.50–13.63 | Mbappé 2026 | 2026 kekal | 👀 | potong terus |
| 11 | 409–443 | 13.63–14.80 | Skrin stadium 1, Riad 18 | `*BUT THIS GUY*` jingga, ditaip | 👀 kekal | potong terus |
| 12 | 444–499 | 14.80–16.67 | Skrin stadium 1, menari | kekal | 🤩 | **DROP**, zoom-blur |
| 13 | 500–555 | 16.67–18.53 | Stadium 2, luar, jersi putih | kekal | 🤩 | zoom-blur |
| 14 | 556–612 | 18.53–20.43 | Stadium 3, bumbung kaca | kekal | 🤩 | zoom-blur |

\* Bayang pemain sebelumnya kelihatan pada f173–174; ini dissolve dalam rakaman siaran asal.

Tiada outro: video tamat terus semasa tarian.

## 3. Susun atur (kanvas 720 × 854)

| Elemen | Kedudukan |
|---|---|
| Pemain | tengah atau sedikit ke kanan |
| Emoji | pusat x 360, y ≈ 563 (66%), garis pusat ≈ 96 px |
| Teks tahun | y ≈ 660 (77%), x ≈ 78–645, satu baris |
| `*BUT THIS GUY*` | y ≈ 660, x ≈ 195–520, tengah |
| Watermark R47LVHD | pusat 360, 757 (89%), putih, **tidak pernah bergerak atau kabur** |

## 4. Teks

- Sans-serif geometrik sangat tebal, huruf besar, diapit `*`.
- Extrude/bayang gelap pendek ke kanan bawah, dan glow lebar sewarna di belakang.
- Isian ialah gradien **bergerak**: jalur terang dan gelap melintasi huruf sepanjang masa (paling jelas pada teks emas).
- Warna (disampel): 2010 emas/jingga `#F0C615`–`#FCE997`, 2014 hijau neon `#14FC0E`–`#71FC70`, 2026 cyan `#14FDF4`–`#8CFDFC`, "BUT THIS GUY" jingga `#DD6F16` → kuning `#EEC63F` (kiri ke kanan).
- **Typewriter ~1 aksara/frame.** Aksara baru separa lutsinar dan menjadi penuh dalam ~2–3 frame.
  - 2010: f1–23. 2014: f132–158 (mula 11 frame selepas potongan). 2026: f267–289. "BUT THIS GUY": f411–426.
- Teks tidak animasi keluar; ia hilang bersama transisi atau potongan.

## 5. Emoji pop + flash

Berlaku serentak sebaik teks siap ditaip: f23, f159, f289.

| Frame selepas mula | 0 | 1 | 2 | 3 | 4 | 5 | 6+ |
|---|---:|---:|---:|---:|---:|---:|---:|
| Skala (diukur, 🥱) | 47% | 73% | 99% | **109%** | 106% | 101% | 100% |

- Flash: lapisan putih ~50% muncul dalam satu frame, kemudian pudar linear dalam ~10–13 frame. Ia menutup klip; emoji dan teks kekal jelas di atasnya.
- 👀 tidak pop semula pada f409; 🤩 menggantikannya di dalam transisi drop.

## 6. Transisi

**Glitch (f117–125, 9 frame).** f117 jalur putih mendatar nipis. f118–120 blok piksel rosak, warna terbalik, teks berganda, serpihan muka di kiri. f121 klip bertukar, rambut hijau dan jalur kuning, bayang klip lama. f124–125 jalur mengecil jadi satu garis. Teks dan emoji 2010 turut rosak, watermark tidak.

**Light leak (f251–265).** f251–256 tona hangat perlahan. f257 merah-jingga, f258 jingga penuh, f259 kuning-putih dari kiri, f260–262 putih penuh, f263 klip baru dalam kuning-putih, f264 sisa merah di kanan, f265–266 bersih. Watermark turut tertutup putih di sini.

**Zoom-blur (f444, f500, f556; ~10 frame, sama setiap kali).**
- +0: satu frame hampir abstrak, sangat besar, terang dan condong.
- +1 hingga +5: kabur menegak kuat, imej melantun ke atas dan bawah.
- +6 hingga +8: jaluran menegak halus semakin pendek.
- +9: hampir jelas. +10: tajam sepenuhnya.
- Pada f444 sahaja, 🤩 kelihatan gergasi (~6×) dan pudar sambil versi biasa muncul (anggaran).

## 7. Selepas drop (f444–612)

- **Shake berterusan** pada klip, teks dan emoji sebagai satu lapisan; watermark tidak. Julat: x ≈ 17–18 px, y ≈ 14–16 px, putaran ≈ 0.75° (puncak ke puncak). Ayunan utama ~2 Hz (x) dan ~3.4 Hz (y), campur ~5.5 Hz. Corak yang sama berulang bagi setiap klip.
- **Kelipan kecerahan** kecil, ~17–22 daripada 255.
- **Gred warna berubah** antara f443 dan f454: biru dan hijau jadi pudar, tona lebih hangat, hitam lebih pekat.
- Sebelum drop, teks, emoji dan watermark tidak bergoyang langsung.

## 8. Rupa imej

Sharpen sangat kuat dengan garis gelap/halo di tepi objek, kontras tinggi, kulit licin seperti hasil upscale AI. Corak latar 2026 dan bendera adalah sebahagian klip asal, bukan grafik editor. Bentuk yang herot semasa latar bertukar (cth. f344, f349, f389) menyerupai artifak interpolasi frame.

Sisa klip asal: kotak hitam di tepi kanan bawah pada klip 2010; kursor tetikus pada Ronaldo 2026 (f263–299).

## 9. Audio

- Lagu funk Brazil (tafsiran), vokal Portugis dari awal. Lirik automatik tidak cukup yakin untuk dipetik; tajuk lagu tidak dikenal pasti.
- Sebelum drop purata ~−20 dB. Selepas drop puncak ~−5 hingga −8 dB.
- Tiga klip terakhir masing-masing 56, 56 dan 57 frame = **tepat 4 beat**.
- Sebelum drop, kebanyakan potongan **tidak** jatuh tepat pada beat (lari sehingga ~0.19 s); f121, f219, f289 dan f375 jatuh dalam ~0.03 s.
- Tiada kesan bunyi berasingan yang dapat disahkan.

## 10. Kenapa ia berkesan

1. Corak diulang tiga kali: tahun → pemain → emoji bosan. Penonton cepat faham formatnya.
2. Emoji menceritakan emosi: 🥱 → 😴 → 👀 → 🤩.
3. Segmen dipendekkan: ~1.4 s setiap pemain, kemudian ~1.2 s menjelang drop.
4. Sebelum drop grafik tenang. Shake, blur dan gred baru **disimpan** untuk drop sahaja.
5. "BUT THIS GUY" muncul 1.2 s sebelum drop untuk membina jangkaan.
