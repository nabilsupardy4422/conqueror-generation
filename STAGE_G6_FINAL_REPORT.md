# Stage G6 — Final Creative Review & Production Readiness

Tanggal: 25 November 2026, Asia/Jakarta. Branch: `feature/glass-edition`.
Baseline G5: `e1ef6da`. Tidak ada deployment atau redesign ulang G1–G5.

## Keputusan akhir

Implementasi siap untuk persetujuan akhir dan persiapan hosting, dengan batas
verifikasi di bawah. Ini bukan klaim sudah diuji pada jaringan produksi, Safari,
perangkat fisik, atau telah memenuhi seluruh WCAG/Core Web Vitals lapangan.
Desain yang disetujui tetap dipertahankan; perubahan hanya mengatasi temuan konkret.

## Temuan berdasarkan tingkat keparahan

| Tingkat | Temuan | Tindakan/status |
| --- | --- | --- |
| Tinggi | HTML tanpa JavaScript/chunk gagal masih memiliki dua mailto yang belum terverifikasi, walaupun UI React sudah menonaktifkannya | Href diganti atribut data nonaktif; kedua nilai dan catatan asli tetap disimpan. Adapter membaca nilai tersebut. Teruji React dan no-JS |
| Sedang | Back-to-top mengambang dapat menutupi nama, FAQ, caption atau navigasi footer mobile | Pada <=1200px kontrol berada dalam alur setelah footer; tidak menutupi konten dan tetap dapat dipakai. Desktop memakai gutter kanan |
| Sedang | Aktivasi back-to-top hanya memindahkan scroll, meninggalkan fokus keyboard di bawah halaman | Fokus dipindahkan ke Hero tanpa lompatan scroll tambahan; smooth scroll tetap native dan reduced motion memakai auto |
| Rendah | Navbar/menu dan tombol bawah belum memperhitungkan safe-area secara eksplisit | Menambahkan env(safe-area-inset-*) pada posisi navbar/menu mobile dan kontrol kembali ke atas; bukan klaim uji notch fisik |
| Rendah | Bingkai peta tampak lebih kaku daripada panel informasi di sekitarnya | Radius, highlight tepi dan ambient shadow luar diperhalus. Tidak mengubah atau menutupi UI/atribusi Google |
| Optimasi | Turunan logo dekoratif 620px sebesar 1.332.394 byte | Recompress menjadi 1.271.642 byte, hemat 60.752 byte (4,56%). Hash piksel RGBA hasil decode identik dengan G5. PNG asli tidak diubah |
| Terbuka | Dua alamat email berbeda | Tetap berstatus belum terverifikasi, tanpa mailto aktif. Memerlukan konfirmasi pemilik |
| Batas QA | Screenshot Chrome satu capture >20.000px menunjukkan pengulangan konten pada bagian bawah | Full-page final menggunakan potongan capture Chrome maksimal 4.000px yang disatukan; tidak merekayasa isi halaman |

Percobaan recompress turunan logo 560px tidak menghasilkan piksel decode identik,
sehingga hasil itu tidak dipakai. Foto dokumentasi, wajah, lambang asli, data dan
cerita tidak diubah. Tes integritas tetap membandingkan delapan aset asli.

## Review creative direction seluruh halaman

- **Navbar/Hero:** hierarki headline–fotografi–identitas tetap jelas; panel kaca
  memiliki fungsi untuk navigasi dan pemilihan dokumentasi. Mobile memakai susunan
  khusus, bukan desktop yang diperkecil. Tidak ditambahkan efek baru.
- **Hamasah/About:** tipografi Arab, kedalaman gold, narasi dan lambang dipertahankan.
  Tidak ada distorsi ayat/glyph atau perubahan komposisi yang disetujui.
- **Lambang/filosofi:** bidang navy dan ivory memberi jeda editorial. Tujuh nilai
  tetap dikelompokkan sebagai satu komposisi terstruktur; tidak diperbanyak menjadi
  kartu kaca atau grid baru demi efek visual.
- **Journey:** lima milestone dan navigasi tahun memberi ritme; tahun aktif menjadi
  penekanan, label/narasi tetap tersedia. Jarak antarmilestone merupakan ruang baca,
  bukan alasan untuk menambah sticky/scroll hijacking.
- **Directory:** 42 nama membentuk daftar editorial dengan garis pembagi, bukan
  profil palsu. Search dan state kosong tetap fungsional.
- **Constellation:** relasi asal–wilayah tetap konseptual, bukan koordinat geografis.
  Mobile mempertahankan selector/list yang terbaca; glass hanya untuk ringkasan.
- **Gallery/lightbox:** foto asli tetap utuh dengan contain; ruang navy pada rasio
  foto berbeda disengaja untuk menghindari crop wajah. Caption, enam dokumentasi
  dan kontrol tetap berada pada posisi yang dapat dipahami.
- **Kenangan/testimoni/farewell:** bidang ivory dan panel penutup navy memberi jeda
  dari arsip fotografi. Tidak dipaksakan menjadi glass seragam. Konten asli utuh.
- **FAQ:** satu bidang bernomor dan transisi tinggi menjaga ritme, bukan accordion
  kartu besar berulang. Jawaban terbuka tidak terpotong pada viewport yang diuji.
- **Contact/Maps/Footer:** hierarki editorial, panel informasi dan signature lambang
  tetap konsisten. Peta menggunakan frame luar yang lebih selaras; footer dua kolom
  mobile tetap terbaca. Back-to-top tidak lagi menimpa penutup.

Tidak ditemukan alasan spesifik untuk mengganti desain utama. Tidak ditambahkan
glow, partikel, glass pada semua elemen, atau entrance animation seragam. Review
ini penilaian desain terhadap hasil browser; persetujuan akhir tetap pada pengguna.

## Data dan kontak

- 42 nama asli, 15 wilayah dengan total 42, lima milestone (2017, 2019, 2021,
  dua peristiwa 2023), enam dokumentasi galeri dan delapan aset asli tetap utuh.
- Invariants mempertahankan perbandingan HTML lengkap dengan pengecualian sempit:
  hanya dua atribut `href="mailto:..."` yang dinonaktifkan. Jumlahnya diperiksa
  tepat dua dan HTML diwajibkan tidak memiliki mailto aktif. Seluruh teks tetap sama.
- Instagram dan tujuan peta tetap dari sumber; tidak ada akun/koordinat baru.
- Email tampil `conquerorgeneration@gmail.com`; target lama
  `conquerorgeneration@arh2lumut.id`. Keduanya tidak dipilih sebagai alamat benar.
- Semua tautan hash yang diperiksa mempunyai target. Logo/foto tidak diganti.

## Motion, aksesibilitas dan responsivitas

Viewport: **320, 390, 768, 1024, 1440px**. Browser: Chrome headless lokal; ukuran
320/390 memakai emulasi mobile, bukan perangkat fisik.

Audit memeriksa seluruh section, overflow, alt gambar, satu H1, anchor, FAQ terbuka,
back-to-top dan fokus kembali ke Hero. Regresi menguji navbar/menu/skip link,
scroll milestone, search/reset, dialog gallery, keyboard/swipe, restore fokus dan
scroll, foto gagal, no-JS, chunk gagal, reduced motion serta startup error.

Kontrol mempunyai nama aksesibel, semua aria-controls mengarah ke ID yang ada,
dan tidak ada ID ganda. Enam sampel kontras teks berdasarkan warna computed dan
komposisi alpha ancestor: FAQ question 14,91:1; FAQ answer 11,70:1; CTA arah 11,89:1;
footer nav 11,47:1; judul testimonial 14,15:1; tombol pause 14,15:1. Ini sampel warna
solid, bukan audit seluruh piksel gradient/foto, iframe Google, atau sertifikasi WCAG.

Tidak ada exception/console error tak terduga pada audit G6 dan alur normal G5.
Regresi startup error sengaja menyuntik satu error untuk memeriksa pemulihan.
Tidak ditambahkan listener global baru, loop RAF, interval atau library motion.
Pemindahan fokus memakai handler back-to-top existing.

## Hasil pengujian

| Perintah | Hasil |
| --- | --- |
| `npm run typecheck` (juga dijalankan oleh build) | Lulus |
| `npm run build` | Lulus dua entry point |
| `npm test` | Lulus integritas sumber dan kesamaan piksel logo |
| `npm run test:g6` | Lulus lima viewport, seluruh section, metadata/alt/anchor, FAQ, back-to-top, no-JS email, console |
| `npm run test:g6:a11y` | Lulus nama kontrol, target ARIA, ID unik dan enam sampel kontras |
| `npm run test:browser -- --production` | Lulus regresi seluruh fitur, lima viewport dan fallback error |
| `npm run test:g5` | Lulus lima viewport, FAQ, kontak, map timeout/retry, reduced motion dan chunk fallback |
| `npm run test:g21` | Lulus lima viewport, velocity navbar, menu, overlap dan reduced motion |
| `node tests/g5-map-live.cjs --production` | Peta live G6 tampil pada 390/1440px; pin dan atribusi ditinjau visual |
| `npm run test:g6:screenshots` | Screenshot full-page desktop/mobile dibuat dan ditinjau |

`test:quality` kini menjalankan audit G6; skrip quality lama tetap disimpan sebagai
riwayat Stage 3E dengan selector lama. Suite regresi yang aktif tetap mencakup
fitur G1–G5. Tidak mengklaim semua skrip historis dijalankan ulang.

## Pengukuran performa nyata di laboratorium lokal

PerformanceObserver Chrome, production Vite di localhost, DPR 1, cache browser
dinonaktifkan, tanpa throttling CPU/network, satu navigasi per viewport, tanpa
proses browser test lain saat pengukuran. Google Maps/Google Fonts diblokir dalam
pengujian deterministik. Cache OS, kondisi mesin dan waktu startup tetap dapat
mempengaruhi angka. LCP/CLS berikut hanya initial load setelah 4,5 detik, bukan
hasil kunjungan pengguna nyata atau keseluruhan sesi interaksi.

| Lebar | LCP | Initial CLS | Byte resource lokal awal |
| --- | --- | --- | --- |
| 320 | 1.700 ms | 0 | 1.398.037 |
| 390 | 756 ms | 0 | 1.364.317 |
| 768 | 680 ms | 0,000070 | 1.322.531 |
| 1024 | 412 ms | 0,000046 | 1.322.531 |
| 1440 | 1.000 ms | 0,000023 | 1.459.929 |

Durasi event interaksi FAQ yang teramati berada pada 16–48ms. **Ini bukan INP**:
sampel scripted singkat tidak mewakili sesi pengguna atau percentile lapangan.
Tidak ada klaim Core Web Vitals lulus. Lighthouse tidak tersedia sebagai executable
atau dependency lokal; tidak dipasang dan tidak ada skor Lighthouse yang dikarang.

Optimasi terukur pada tahap ini hanya recompress lossless turunan logo. Foto
responsive/lazy loading, font lokal React, pemisahan chunk dan peta on-demand yang
sudah ada dipertahankan. Stylesheet Google Fonts legacy masih ada pada HTML;
kinerjanya di jaringan produksi belum masuk hasil lokal karena URL diblokir.

## Screenshot dan artefak

- [Full-page desktop 1440px](test-results/g6-full-1440.png)
- [Full-page mobile 390px](test-results/g6-full-390.png)
- Detail per section: `test-results/g6-{hero,hamasah,about,crest,philosophy,timeline,names,sebaran,gallery,memories,voices,farewell,faq,contact}-{390,1440}.png`
- [Peta live desktop](test-results/g6-map-live-1440.png) dan [mobile](test-results/g6-map-live-390.png)
- [Pengukuran mentah](test-results/g6-measurements.json)
- [Sampel aksesibilitas/kontras](test-results/g6-accessibility.json)

Full-page diambil setelah menelusuri halaman agar lazy images dan reveal telah
aktif; testimonial dijeda melalui kontrol existing. Potongan capture disatukan
pada koordinat dokumen, tanpa menambah/menghapus isi website. Artefak berada di
folder test-results yang diabaikan Git seperti tahap sebelumnya.

## File yang diubah

- `index.html`: menonaktifkan dua mailto fallback, mempertahankan nilai/teks asli.
- `src/app/closing.tsx`: membaca target email nonaktif dari atribut data.
- `src/features/scroll.ts`: pengembalian fokus back-to-top.
- `src/main.ts`, `src/styles/final-polish.css`: polish terisolasi back-to-top,
  safe area dan bingkai luar peta.
- `assets/optimized/logo-crest-full-620.webp`, `assets/optimized/logos-manifest.json`:
  recompress turunan identik secara piksel dan ukuran manifest terbaru.
- `tests/invariants.mjs`: pengecualian HTML sempit dan pemeriksaan piksel logo.
- `tests/g6.cjs`, `tests/g6-checks.cjs`: audit semua section dan pengukuran lokal.
- `tests/g6-a11y.cjs`, `tests/g6-a11y-checks.cjs`: pemeriksaan aksesibilitas terarah.
- `tests/g6-screenshots.cjs`, `tests/g6-screenshots-checks.cjs`: capture full-page.
- `package.json`, `README.md`, `STAGE_G6_FINAL_REPORT.md`: perintah dan dokumentasi.

## Checklist production readiness dan rekomendasi hosting

- [x] Build production dan TypeScript strict lulus.
- [x] Data, foto, ayat dan identitas sumber dipertahankan.
- [x] Lima viewport, keyboard, reduced motion dan fallback teruji.
- [x] Tidak ada horizontal overflow pada section yang ditelusuri.
- [x] Mailto belum terverifikasi tidak aktif, termasuk tanpa JavaScript.
- [x] Screenshot dan laporan tersedia untuk persetujuan visual akhir.
- [ ] Konfirmasi alamat email oleh pemilik; jangan aktifkan sebelum dikonfirmasi.
- [ ] Uji Safari/iOS dan Android fisik, termasuk safe area, touch, keyboard virtual
  dan performa backdrop-filter pada GPU smartphone kelas rendah.
- [ ] Uji screen reader manual dan audit aksesibilitas menyeluruh.
- [ ] Tentukan domain hosting; validasi URL absolut Open Graph/canonical, preview
  berbagi sosial dan akses aset dari base path tujuan. Jangan mengarang domain.
- [ ] Konfigurasikan HTTPS, kompresi, cache immutable aset ber-hash dan cache HTML
  yang sesuai; uji header keamanan tanpa memblokir iframe Maps/font yang diperlukan.
- [ ] Jalankan Lighthouse dan pengukuran mobile dengan jaringan realistis pada
  calon hosting, lalu observasi CWV lapangan setelah ada trafik.
- [ ] Uji ulang Google Maps/Instagram pada jaringan target. Kepemilikan Instagram
  tidak diverifikasi independen; layanan eksternal bukan jaminan uptime.
- [ ] Tentukan apakah entry review `glass-lab.html` tetap dihosting; saat ini
  masih bagian build dan berstatus noindex. Tidak dihapus tanpa keputusan pemilik.
- [ ] Persetujuan pengguna sebelum deployment.

Berhenti setelah G6. Tidak ada deployment, perubahan DNS, atau pengiriman pesan.

## Verifikasi ulang — 2 Desember 2026

Brief G6 diterima kembali setelah implementasi selesai. Pemeriksaan awal menemukan
branch `feature/glass-edition` tetap pada `49a499f` dan working tree bersih.
Tidak ada perubahan aplikasi sejak audit 25 November, sehingga desain dan kode
G1–G6 dipertahankan tanpa mengulang implementasi.

Pada pemeriksaan ulang ini, production build (termasuk typecheck), invariants dan
`test:g6:a11y` kembali lulus. Screenshot full-page 390/1440px diperbarui dan ditinjau
hingga footer; tidak ditemukan masalah visual baru yang memerlukan perubahan.
Nama kontrol, target ARIA, ID unik dan enam sampel kontras kembali lulus dengan
rasio yang sama. Lighthouse tetap tidak tersedia sebagai CLI/dependency lokal.

Angka LCP/CLS pada tabel di atas berasal dari pengukuran 25 November 2026,
bukan pengukuran baru 2 Desember. Maps live tidak diuji ulang pada pemeriksaan
ini; screenshot Maps dan verifikasi pin yang dicatat di atas tetap bukti audit
sebelumnya. Email, Safari/perangkat fisik, screen reader dan validasi hosting
masih memiliki batas/status yang sama.

Perubahan tracked pada pemeriksaan ulang hanya catatan ini. Screenshot berada
di test-results (gitignored). Tidak ada deployment.

Regresi `npm run test:browser -- --production` juga lulus pada 320, 390, 768,
1024 dan 1440px: directory, timeline, gallery/lightbox keyboard/touch, navigasi,
fallback gambar, no-JS, startup error, reduced motion dan tanpa exception tak
terduga. Tidak diperlukan perbaikan aplikasi tambahan pada verifikasi ulang ini.
