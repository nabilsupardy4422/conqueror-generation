# Tahap 3E — Final Visual Polish & Quality Assurance

Tanggal: **17 November 2026**. Status: implementasi dan pengujian lokal selesai untuk evaluasi. **Tidak ada deployment atau Glass Edition.**

## Kelanjutan dan integritas

Pekerjaan dilanjutkan dari working tree Tahap 3D, tanpa reset atau menimpa pekerjaan yang sudah selesai. DESIGN_DIRECTION.md dan laporan Tahap 1, 2, 3B, 3C, 3D ditinjau bersama source terbaru. Percobaan checkpoint sesi sebelumnya tidak berjalan karena layanan approval terkena limit; pada sesi lanjutan checkpoint berhasil dibuat: **1733638** (`Checkpoint verified stage 3D directory and memory gallery`).

Tes mempertahankan 42 nama, urutan dan nomor alumni, 15 wilayah, seluruh teks section/footer yang sudah ada, caption, alt dokumentasi, tujuan kontak, serta hash delapan foto/logo asli. Teks baru dibatasi pada kontrol Jeda dan catatan verifikasi email. Arsitektur tetap Vite + Vanilla TypeScript strict, tanpa dependency baru.

## Temuan dan perbaikan

| Temuan audit | Perbaikan |
| --- | --- |
| FAQ masih memakai heading sans dan layout lama yang terpusat | Judul serif di kiri, accordion berseparator di kanan; mobile satu alur. Pertanyaan berada dalam H3, tombol dan relasi ARIA dipertahankan. Fade jawaban 180 ms, tanpa animasi tinggi panjang |
| Kontak memakai peta tinggi dengan overlay glass dan teks kecil | Layout seperti halaman surat, narasi serif, kanal kontak berseparator; peta 4:3 tanpa filter warna dan caption di bawahnya |
| Footer terasa seperti kumpulan kolom generik dengan watermark | Identitas dan lambang utuh menjadi pembuka colophon; tautan asli dipertahankan, ukuran target minimum 44 px, ayat dan credit tetap ada |
| Font Latin section lama berbeda dari fondasi 3B–3D | Token lama diarahkan ke font lokal Yearbook Sans; heading naratif pendukung dan kutipan memakai Yearbook Serif. Google Fonts dipersempit ke Amiri saja |
| Gold kecil dan teks redup pada bidang gelap kurang terbaca | Token gold-text/gold-accent serta muted-on-dark diterapkan pada area yang sesuai; sampel kontras aktual diukur |
| Reveal teks seragam, grain overlay, tilt kartu dan glow lambang menambah gangguan | Teks naratif tampil langsung; grain dan glow dihilangkan. Kenangan menjadi catatan berseparator tanpa kartu miring. Komposisi utama hero, About, timeline, direktori dan album dipertahankan |
| Cursor terus menjadwalkan RAF ketika pointer diam | Frame berhenti setelah selisih posisi kurang dari 0,1 px; mousemove memulai kembali. Hide/reduced motion menghentikan loop, preferensi awal reduce juga dapat berubah saat runtime |
| Parallax watermark tetap berjalan di mobile dan tidak direset saat preferensi berubah | Dibatasi ±10 px desktop, tidak dihitung offscreen, mati dan direset pada mobile/reduced motion |
| Counter dapat terus bergerak setelah preferensi berubah | Tick berikutnya langsung menampilkan nilai akhir saat reduced motion aktif |
| Slider autoplay belum punya kontrol jeda eksplisit | Tombol Jeda/Lanjutkan dengan aria-pressed; autoplay tetap mengikuti reduced motion, fokus, hover, dan visibility |
| Dua logo PNG sekitar 5,84 MB | Diganti pada tampilan dengan turunan WebP lossless berukuran sesuai peran, lazy loading dan dimensi eksplisit; PNG asli tidak berubah |
| Atribut dimensi baru pada lambang menyebabkan kotak terlalu tinggi di mobile | Ditemukan melalui screenshot dan diperbaiki dengan height:auto; assertion rasio alami ditambahkan |
| OG image menunjuk sumber yang tidak tersedia di dist | Plugin build memakai URL foto asli hasil Vite; alt, dimensi, locale ditambahkan. Favicon PNG 96 px dibuat dari lambang asli |

Motion baru dibatasi pada respons kontrol dan pembukaan jawaban. Galeri/lightbox, progress timeline, menu mobile, smooth scroll, slider, dan semua fitur lama tetap tersedia. CSS reduced motion meniadakan transisi FAQ; tes regresi juga memeriksa sistem motion sebelumnya.

## Kontak yang belum terverifikasi

Di Kontak dan Footer, teks tetap **conquerorgeneration@gmail.com**, sedangkan tujuan tetap **mailto:conquerorgeneration@arh2lumut.id**. Tidak ditemukan bukti untuk menentukan alamat yang sah. Catatan terlihat di dekat masing-masing tautan dan terhubung melalui aria-describedby, sehingga perbedaan tersebut tidak tersembunyi dari pengguna.

Pemilik harus mengonfirmasi alamat sebelum publikasi. Tautan tidak diuji dengan mengirim email. Nomor telepon atau kanal sosial baru tidak dibuat; Instagram, Maps, alamat pesantren, dan informasi reuni tetap seperti sumber.

## Aset dan performa yang terukur

`scripts/prepare-logos.mjs` menghasilkan file terpisah:

| Turunan | Ukuran |
| --- | --- |
| `logo-crest-560.webp`, 560×871 | 701.718 byte |
| `logo-crest-full-620.webp`, 620×1102 | 1.332.394 byte |
| Favicon PNG 96 px | sekitar 33,72 kB |

Dua turunan besar berjumlah **2,03 MB**, turun sekitar **65,2%** dari dua PNG sumber (5,84 MB). Encoding WebP lossless diterapkan setelah resize, bukan klaim bahwa piksel resolusi sumber identik dengan turunan. Tidak ada crop, manipulasi wajah, recolor, atau modifikasi lambang. Logo header/footer memakai turunan kecil 96 px yang sudah tersedia. Logo besar hanya dimuat di luar pembuka dengan lazy loading.

Build akhir: **JS 17,34 kB / gzip 5,90 kB**, **CSS 71,91 kB / gzip 14,58 kB**. Dua font Latin lokal berjumlah 78,27 kB. Foto hero tetap fetchpriority=high dan tidak lazy. Foto di bawah viewport mempertahankan lazy loading, rasio, serta dimensi eksplisit. Amiri masih eksternal dengan fallback serif.

Pengukuran browser berikut berasal dari **satu navigasi per viewport, Chrome headless di localhost, DPR 1, tanpa throttling**, dengan cache dipakai bersama antarukuran. Initial CLS merupakan jumlah layout shift tanpa recent input selama jendela awal 4,2 detik, bukan CLS seluruh sesi. LCP adalah kandidat yang teramati pada jendela tersebut. Angka ini tidak mewakili perangkat nyata, jaringan seluler, persentil ke-75, atau hasil Core Web Vitals lapangan.

| Viewport | LCP teramati | Initial layout shift |
| --- | ---: | ---: |
| 320 px | 548 ms | 0,06179 |
| 390 px | 172 ms | 0 |
| 768 px | 188 ms | 0,00650 |
| 1024 px | 228 ms | 0,01180 |
| 1440 px | 184 ms | 0,00133 |

Bukti mentah: `test-results/stage3e-measurements.json`. Angka resource dari Performance API bukan total transfer halaman: tidak mencakup HTML utama/semua iframe, dan entri cache dapat bernilai nol. Layanan pihak ketiga tidak menjadi dasar klaim performa. CSS lama yang di-override masih dipertahankan untuk menghindari regresi lintas section; pembersihan menyeluruhnya belum dilakukan. Tidak ada library animasi tambahan.

## Aksesibilitas dan SEO

- Satu H1, heading FAQ H3, atribut alt seluruh gambar, anchor internal valid, aria-controls/expanded pada FAQ, serta daftar alumni semantik diperiksa.
- Keyboard menu, skip link, timeline, pencarian, lightbox, FAQ, focus trap dan fokus kembali diuji. Kontrol Jeda diuji, reduced motion dan fallback tanpa JavaScript tetap bekerja.
- Kontras dihitung dari computed colors dan latar solid pada delapan sampel teks: FAQ question **14,15:1**; FAQ answer, narasi kontak dan catatan email **5,80:1**; footer tagline/credit **8,87:1**; footer link **16,04:1**; ayat footer **9,01:1**. Ini verifikasi sampel, bukan sertifikasi WCAG seluruh halaman.
- Title, description, viewport, satu H1, favicon dan resource OG diperiksa. Foto OG tersedia dalam hasil build. **URL OG masih relatif**: URL absolut, canonical, dan preview platform sosial harus ditetapkan/diuji setelah domain hosting diketahui. Tidak mengarang domain atau identitas resmi baru.
- Tidak ada klaim peningkatan ranking SEO, skor Lighthouse, INP, atau kesiapan produksi berdasarkan hasil ini.

## Hasil pengujian

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `npm run typecheck` | Lulus TypeScript strict |
| `npm run build` | Lulus |
| `npm test` | Lulus: data, teks, kontak, dokumentasi dan aset asli |
| `npm run test:browser -- --production` | Lulus Chrome pada **320, 390, 768, 1024, 1440 px** |
| `npm run test:quality` | Lulus audit seluruh section, rasio lambang, idle cursor, metadata, sampel kontras, FAQ, Jeda, screenshot |
| `node tests/firefox.cjs` | Lulus **Firefox 160.0** pada kelima ukuran: reflow, pencarian, FAQ, modal, panah/Escape, scroll kembali |
| `git diff --check` | Lulus |

Regresi Chrome meliputi navigasi, menu mobile, skip link, timeline, search/reset/empty state, seluruh foto, lightbox/focus/sentuh teremulasi, FAQ, slider, back-to-top, no-JS, reduced motion dinamis, error gambar, navigasi foto cepat, IntersectionObserver hilang, load event ditekan, dan error startup. Tidak ada exception JavaScript tak terduga pada suite Chrome. Tidak ditemukan horizontal overflow di section yang diuji pada lima ukuran.

Tes Firefox merupakan smoke test lintas browser, tidak seluas regresi Chrome. Safari/WebKit tidak tersedia dalam lingkungan ini dan belum diuji. Perangkat fisik iOS/Android, VoiceOver/NVDA, zoom teks sistem, dan interaksi pinch nyata masih memerlukan pengujian manual. Peta yang tampak dalam screenshot bukan bukti validasi penuh layanan eksternal atau akurasi lokasi.

## File yang dimodifikasi / ditambahkan

- `index.html`: heading FAQ, catatan kontak, kontrol jeda, font/OG/favicon, turunan logo dan stylesheet.
- `src/styles/finishing.css`: polish akhir dan sistem token section lama.
- `src/features/animations.ts`: penghentian dan restart RAF cursor.
- `src/features/scroll.ts`: batas parallax, mobile dan perubahan preferensi.
- `src/features/counters.ts`: respons terhadap reduced motion saat animasi berlangsung.
- `src/features/testimonials.ts`: kontrol jeda autoplay.
- `vite.config.ts`: resolusi URL gambar OG hasil build.
- `scripts/prepare-logos.mjs`: generator turunan logo.
- `assets/optimized/logo-crest-560.webp`, `logo-crest-full-620.webp`, `favicon-96.png`, `logos-manifest.json`.
- `tests/browser.cjs`: tambahan viewport 1024 px.
- `tests/invariants.mjs`: perlindungan isi dan aset selama polish.
- `tests/quality.cjs`: pengukuran dan screenshot QA akhir.
- `tests/firefox.cjs`: pemeriksaan Firefox BiDi tanpa dependency baru.
- `package.json`: perintah `test:quality`.
- `README.md`, `STAGE3E_REPORT.md`: dokumentasi terkini.

## Screenshot dan tinjauan art direction

- Full-page desktop: `test-results/stage3e-full-1440.png`.
- Full-page mobile: `test-results/stage3e-full-390.png`.
- Detail: `stage3e-{hero,crest,memories,faq,contact,footer}-{320,390,768,1024,1440}.png`.
- Firefox: `stage3e-firefox-contact-{320,390,768,1024,1440}.png`.

Penilaian akhir: pembuka fotografis, narasi ivory, indeks navy, album asimetris, dan penutup seperti surat kini berbagi warna serta tipografi yang lebih konsisten. Foto asli dan cerita tetap menjadi pusat pengalaman. Section Kenangan lebih tenang setelah bingkai kartu dan tilt dihilangkan; FAQ dan Footer tidak lagi memakai susunan visual lama yang terasa terpisah. Mobile mempertahankan urutan baca dan foto utuh, bukan memaksa komposisi desktop.

Kompromi yang masih terlihat: halaman mobile panjang karena seluruh cerita dan 42 nama tetap tersedia; beberapa bagian pendukung seperti Filosofi dan Sebaran masih lebih padat dibanding album. Ukuran logo lossless masih signifikan jika seluruh halaman dijelajahi. Ini bukan alasan untuk menambah efek atau melakukan redesign baru tanpa evaluasi.

Tidak ditemukan kegagalan kritis dalam cakupan uji lokal, tetapi alamat email, domain/preview sosial, layanan eksternal, screen reader dan perangkat nyata belum selesai diverifikasi. **Website tidak dinyatakan siap produksi.** Perubahan Tahap 3E tersedia di working tree untuk ditinjau. Berhenti sebelum deployment dan sebelum Glass Edition.
