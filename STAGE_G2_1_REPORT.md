# Stage G2.1 — Premium Scroll & Arabic Typography

Tanggal: 18 November 2026. Branch: feature/glass-edition.
Checkpoint sebelum perubahan: 9b5d5d7, juga tersimpan sebagai
checkpoint/g2-before-scroll-refinement. Pekerjaan G2 diteruskan tanpa reset.
Status: implementasi selesai untuk evaluasi visual; G3 dan deployment tidak dilakukan.

## Hamasah Angkatan

Hamasah menjadi root React keempat pada adapter opening. Ayat diambil langsung
sebagai textContent dari HTML sumber, tanpa normalisasi, pengetikan ulang,
pemecahan huruf atau perubahan harakat. Terjemahan serta referensi juga diambil
dari sumber existing. Pengujian membandingkan karakter ayat secara persis.

Font Amiri lokal mendukung shaping Arab dan harakat. WOFF2 subset resmi berukuran
108.560 byte menggantikan pemuatan TTF 431.116 byte, sekitar 75% lebih kecil.
TTF tetap disimpan sebagai sumber referensi, tetapi tidak dimuat oleh CSS produksi.
Lisensi OFL dan provenance tersedia di assets/fonts/amiri/.

Teks tetap satu paragraf lang=ar, dir=rtl, dapat diseleksi, tanpa duplikat teks
untuk screen reader. Warna gold memakai gradient terkendali dengan lapisan shadow
pendek untuk depth. Tidak ada perspective, rotate, skew, atau distorsi glyph.
Entrance bergerak 8px/6px secara bertahap setelah section masuk viewport; konten
selalu terlihat bahkan bila observer gagal. Cahaya latar mengikuti scroll hanya
12px ke masing-masing arah, tanpa animasi dekoratif kontinu.

## Navbar berbasis kecepatan scroll

useScrollNavigation memakai useScroll, useVelocity dan useMotionValueEvent.
Kecepatan menentukan pergantian state, bukan posisi navbar pada setiap piksel:

- Terlihat pada scrollY <= 100px.
- Baru dapat tersembunyi setelah scrollY > 240px.
- Dead zone kecepatan 85px/detik dan perpindahan per sampel 0,5px.
- Akumulasi searah: turun 56px untuk sembunyi; naik 24px untuk muncul.
- Perubahan arah mereset akumulasi. Diam atau reverse sangat pelan tidak
  mengubah state, sehingga tidak jitter.
- Transform navbar menggunakan spring stiffness 270, damping 34; tanpa mengubah
  tinggi layout ketika bersembunyi.
- Menu terbuka, fokus navbar, dan reduced motion mempertahankan navbar terlihat.
- Fokus yang masuk memunculkan navbar langsung. Guard activeElement tambahan
  memastikan keputusan scroll tidak menyembunyikan kontrol yang sedang digunakan.
- Klik anchor mempertahankan navbar selama 1.400ms agar perpindahan section
  dan posisi fokus jelas. Active section indicator existing dipertahankan.

Listener fokus/scroll dibersihkan saat cleanup; tidak mengaktifkan kembali
controller navbar vanilla pada root yang telah dimiliki React.

## Overlap dan About

Hero menyediakan ruang bawah sebelum Hamasah memasuki background sebesar 36px.
About bertumpuk 28px pada ruang bawah Hamasah. Z-index terkontrol pada masing-
masing section; navbar tetap di luar wrapper hero dan tidak terpotong.

Gerak scroll kecil hanya diterapkan pada cahaya Hamasah dan lapisan tepi About.
Teks, foto, CTA, dan navigasi tidak dipindahkan ke jalur overlap. Tes memeriksa
batas CTA/statistik terhadap Hamasah serta seluruh paragraf Hamasah terhadap About.
Reduced motion menghapus margin overlap dan gerak tersebut, mempertahankan alur
normal. Tidak ada scroll hijacking, snapping wajib, atau penguncian section.

About mendapat grid konten terpusat, padding lebih ringkas, permukaan cerita
lebih transparan, reflection/bayangan halus, dan teks kecil mobile 15px.
Makna/Visi/Misi tidak berubah. Anchor heading berada di bawah navbar; judul/lambang
mobile mempertahankan komposisi G2. Hover hanya memperkuat border permukaan/bab.

## Diagnosis lebar sebelum dan sesudah

| Viewport | Lebar efektif | Sebelum | Sesudah |
| --- | --- | --- | --- |
| 390px mobile | 390px | Root dan hero sudah penuh | Tetap 390px, tanpa overflow |
| 1440px desktop | 1430px awal / 1425px akhir | Sisa 10px adalah scrollbar, bukan margin | Latar 1425px; scrollbar native 15px dipertahankan |
| 1920px desktop | 1910px awal / 1905px akhir | Scene dibatasi 1600px, inset 155px tiap sisi | Scene 1905px, grid konten tetap terpusat |

Background scene dipisahkan dari inner content: scene full-bleed, grid hero max
1440px. About memakai padding berdasarkan lebar konten 1320px. Tidak memakai
100vw sebagai pengganti lebar dokumen. Scrollbar tetap terlihat. Warna standar scrollbar-color membuat Chrome memakai
scrollbar native 15px (sebelumnya custom WebKit 10px); track navy menyatu dengan
latar, tanpa menyamarkan atau menghilangkan kontrol scrolling. Lebar konten
selalu mengikuti clientWidth aktual, bukan mengasumsikan ukuran scrollbar tetap.

Pada root yang berhasil dimigrasi, overflow-x html/body diubah menjadi visible,
bukan menyembunyikan error dengan overflow hidden. Pengujian membuktikan
scrollWidth <= clientWidth pada seluruh target. Clipping lokal scene hanya untuk
latar atmosfer; navbar dan sticky About tidak berada di dalamnya.

Data pengukuran lokal: test-results/g21-width-before.json,
g21-width-after.json, dan g21-width-diagnostic-current.json.

## Pengujian

- npm run build (termasuk strict TypeScript typecheck): lulus.
- npm test: lulus data alumni, cerita, kontak, HTML fallback, CSS legacy,
  dan delapan aset asli. index.html tetap tidak berubah.
- npm run test:g21: lulus pada 320/390/768/1024/1440px dengan emulasi mobile
  dan touch untuk 320/390. Pemeriksaan meliputi:
  - Scroll cepat turun/naik, diam, gerakan lambat, dead zone, transform navbar.
  - Fokus memunculkan navbar tersembunyi tanpa scroll; fokus/menu mem-pin navbar.
  - Scroll mouse wheel, PageDown keyboard, dan swipe touch mobile.
  - Anchor About, jarak heading dari navbar, overflow dan batas aman overlap.
  - Ayat karakter demi karakter, terjemahan/referensi, font lokal termuat,
    atribut bahasa/RTL, seleksi teks, dan batas glyph di viewport.
  - Reduced motion: navbar tetap terlihat, overlap statis tanpa margin negatif,
    dan transform teks dinonaktifkan.
  - Tidak ada console error atau exception tak terduga.
- npm run test:g2: lulus lima viewport, carousel, keyboard, touch, CTA, teks
  About, reduced transparency/motion, dan fallback opening/FAQ chunk diblokir.
- npm run test:browser -- --production: lulus lima viewport untuk fitur lama,
  pencarian alumni, timeline, lightbox, FAQ, navigasi, no-JS, missing observer,
  startup failure, dan reduced motion. Suite ini dijalankan sebelum optimasi
  font/penyempurnaan listener fokus terakhir; keduanya diuji kembali oleh suite
  G2 dan G2.1 setelah perubahan.
- Penyesuaian terakhir hanya warna scrollbar. Build, invariants dan diagnosis
  width/screenshot dijalankan ulang setelahnya.

Chrome headless memakai focus emulation agar event keyboard focus berperilaku
sebagai jendela aktif. Tes tidak hanya memeriksa document.activeElement.

## Screenshot

Capture viewport langsung, bukan mockup smartphone:

- test-results/g21-hamasah-1440.png dan g21-hamasah-390.png
- test-results/g21-hero-1440.png dan g21-hero-390.png
- test-results/g21-about-1440.png dan g21-about-390.png
- Ukuran 320/768/1024 juga tersedia. Screenshot disimpan lokal, diabaikan Git.

## File perubahan

- src/app/opening.tsx, src/app/opening-hosts.css
- src/components/opening/Navigation.tsx, useScrollNavigation.ts
- src/components/opening/Hamasah.tsx, Hamasah.module.css
- src/components/opening/About.tsx, Opening.module.css
- src/preview/Preview.module.css
- assets/fonts/amiri/ (font, lisensi, provenance)
- tests/g21.cjs, tests/g21-checks.cjs, tests/g21-diagnose.cjs
- package.json, README.md, GLASS_EDITION_ARCHITECTURE.md, STAGE_G2_1_REPORT.md

Tidak ada dependency framework tambahan, perubahan foto/wajah/logo sumber,
data alumni, alamat email, atau redesign section di luar cakupan.

## Batas verifikasi

Belum diuji pada perangkat fisik, Safari/Firefox, screen reader manual, atau
trackpad fisik. Wheel dan touch menggunakan input Chrome DevTools. Belum ada
pengukuran Core Web Vitals lapangan/benchmark GPU HP kelas rendah. Teks Arab
sudah dicek secara visual dan karakter sumber; ini bukan audit tipografi Arab
oleh ahli kaligrafi. Scrollbar pada platform dengan overlay scrollbar dapat
berbeda dari Chrome Windows. Penilaian akhir kualitas visual menunggu pemilik.
