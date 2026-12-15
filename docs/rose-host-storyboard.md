# Storyboard v2 — Pakej Rose bersama Pengacara (30 s)

**Status: SIAP.** Suara: ElevenLabs "Aisyah – Calm Luxury Advertiser" (eleven_v4), take asal ±41–43 s dipercepat 1.15× (nada kekal) → suara ±36–37 s, video ±38–39 s (pilihan pengguna, bukan 30 s).

| Spesifikasi | Nilai |
|---|---|
| Format | 1080 × 1920, 30 fps, **±38–39 s** (panjang ikut suara; minimum 30 s) |
| Variasi | `paxVariant` 300 · 500 · 1000 (komponen baharu `RoseHost`, data sama `data.ts`) |
| Pengacara | Watak vektor perempuan, gaya editorial sama dengan video sekarang |
| Suara | Suara AI perempuan bahasa Melayu (ElevenLabs, model multibahasa), nada mesra & tenang |
| Muzik | Runut sedia ada dipanjangkan ke 30 s, direndahkan (ducking) semasa pengacara bercakap |
| Output | `rose-host-300pax.mp4` · `rose-host-500pax.mp4` · `rose-host-1000pax.mp4` |

---

## 1. Pengacara

- **Rupa:** wanita bertudung (rose dust/ivory), baju kurung moden champagne dengan sulaman emas halus, kerongsang kecil. Gaya *faceless-editorial* seperti pengantin tetapi dengan **mata (kelip), kening dan mulut** supaya nampak bercakap.
- **Kedudukan:** separuh badan (pinggang ke atas), **kiri bawah** (x 60–520, kepala ≈ y 1120, badan hingga bawah skrin). Badan boleh masuk zon bawah kerana tiada teks di situ.
- **Animasi:**
  - Mulut buka/tutup mengikut kekuatan suara (5 bentuk mulut), jadi lip-sync sentiasa tepat dengan audio.
  - Kelip mata setiap 2.5–4 s; kepala condong ±3° dan sedikit angguk pada penekanan.
  - **Gerak tangan** pada isyarat skrip: tangan terbuka (hook), tunjuk ke kad (menu, pakej), kiraan jari (percuma), tangan di dada (CTA).
  - Pernafasan halus (bahu naik-turun 2 px).
- **Masuk:** meluncur naik + fade dalam 0.6 s pertama. Kekal di skrin sepanjang video.

## 2. Susun atur skrin

```
y 262   ── HIRA CATERING ──                 (monogram, kekal)
y 300–1000  KAD KANDUNGAN babak             (ilustrasi + teks, berpusat)
y 1060–1460                   ┌───────────────┐
             PENGACARA        │ SARI KATA      │ x 540–930
             (kiri)           │ 2 baris, ikut  │ Jost 40 px, perkataan
                              │ frasa          │ semasa = emas
                              └───────────────┘
y 1480  ── had bawah safe zone ──  (pengacara sahaja di bawah garis ini)
```

Semua teks kekal dalam x 90–930, y 250–1480.

## 3. Skrip suara + babak (contoh 300 pax)

Kira-kira 80 patah perkataan, ~2.7 perkataan/saat, ada ruang nafas. Ejaan harga dalam skrip ditulis dalam perkataan supaya suara AI menyebutnya dengan betul. Teks di skrin kekal dalam angka.

| Masa | Babak (atas) | Pengacara berkata | Isyarat |
|---|---|---|---|
| 0:00–0:05 | **Hook** — pelamin + pengantin, `PAKEJ ROSE 300 PAX`, tagline | *"Assalamualaikum! Nak kenduri tiga ratus pax yang intim, teratur dan serba lengkap? Jom kenali Pakej Rose dari Hira Catering."* | tangan terbuka |
| 0:05–0:12 | **Menu** — bufet + kad menu majlis & tambahan | *"Menu kenduri lengkap: nasi putih, ayam goreng berempah, daging gulai kawah dan banyak lagi. Siap dengan tambahan sambal jawa dan bihun sup."* | tunjuk ke kad |
| 0:12–0:19 | **Pakej** — 6 item dengan ikon | *"Pelamin, baju pengantin, andaman, fotografi, PA sistem dan DJ, serta khemah atau dewan, semuanya dah termasuk."* | tunjuk, angguk |
| 0:19–0:23 | **Percuma** — 4 item | *"Percuma lagi: food test, air detox, dua set dome dan pramusaji."* | kiraan jari 1→4 |
| 0:23–0:30 | **Harga + CTA** — kad harga, nombor telefon | *"Rumah dua belas ribu tiga ratus, khemah tiga belas ribu lapan ratus, dewan empat belas ribu enam ratus. Tempah slot anda sekarang!"* | tangan di dada, senyum |

### Ayat yang berubah ikut variasi

| Variasi | Hook | Harga (dituturkan) |
|---|---|---|
| 300 | "…kenduri **tiga ratus pax** yang **intim, teratur dan serba lengkap**?" | Rumah dua belas ribu tiga ratus, khemah tiga belas ribu lapan ratus, dewan empat belas ribu enam ratus. |
| 500 | "…kenduri **lima ratus pax** yang **meriah, elegan dan tanpa serabut**?" | Rumah enam belas ribu lima ratus, khemah lima belas ribu lima ratus, dewan empat belas ribu lima ratus. |
| 1000 | "…kenduri **seribu pax**? **Kenduri gah, urusan lancar**, dengan Pakej Rose dari Hira Catering." | Rumah sembilan belas ribu tujuh ratus, khemah dua puluh ribu lima ratus, dewan dua puluh satu ribu dua ratus. |

Masa babak diselaraskan dengan suara sebenar selepas dijana: setiap potongan babak jatuh pada permulaan ayat berkaitan.

## 4. Proses bina

1. Jana 3 klip suara (satu untuk setiap variasi) dengan suara perempuan yang sama. Sebelum itu saya pilih satu suara dari senarai ElevenLabs dan beritahu namanya. Ini menggunakan kredit ElevenLabs, lebih kurang 3 × 30 s.
2. Dapatkan masa setiap perkataan (transkripsi) untuk sari kata dan masa potongan babak.
3. Bina watak pengacara dan komponen `RoseHost`. Render still untuk semakan.
4. Render 3 video dan semak lip-sync, safe zone dan kekuatan bunyi (~-14 LUFS).

## 5. Perlu keputusan

- Skrip di atas OK, atau ada ayat yang nak ditukar (contohnya buang "Assalamualaikum", atau tambah "Santapan Raja Sehari")?
- Video 15 s yang sedia ada dikekalkan sebagai versi pendek.


---

## Versi gabungan — semua pakej (±37.7 s)

Skrip `all` (hook memperkenalkan tiga pilihan; harga ringkas):

> Assalamualaikum! Nak kenduri kahwin yang lengkap dan tanpa serabut? Pakej Rose dari Hira Catering ada tiga pilihan:
> tiga ratus, lima ratus dan seribu pax. *(menu, pakej, percuma seperti versi 300 pax)*
> Harga bermula dua belas ribu tiga ratus ringgit. Semua harga ada di skrin. Tempah slot anda sekarang!

- Hook: "300 · 500 · 1000 PAX" muncul nombor demi nombor ikut suara.
- Harga: jadual 3 × 3 (Rumah / Khemah / Dewan); sel RM12,300 dibulatkan rose ketika disebut; kilauan emas pada "Semua harga ada di skrin"; nombor telefon sebagai CTA.
- Versi tanpa pengacara (22 s, muzik sahaja): `RosePremium-semua`.
