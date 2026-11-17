# Stage G2.2 — Final Visual & Interaction Polish

Tanggal: 18 November 2026. Branch: feature/glass-edition.
Baseline: 23e88f0, disimpan sebagai checkpoint/g21-before-g22.
Review memakai capture Hamasah/About desktop/mobile dari G2.1 yang tersedia.
Status: selesai untuk evaluasi visual; tidak ada G3 atau deployment.

## Perubahan visual

- Hamasah: pencahayaan gold dengan highlight ivory, bidang emas hangat dan
  bayangan pendek berlapis. Tidak ada rotate, skew, perspective, atau perubahan
  teks/harakat. Font Amiri lokal dan satu paragraf RTL yang dapat diseleksi tetap.
- Latar Hamasah memakai navy yang menyatu dengan Hero dan About. Bingkai rounded
  section dilepas. Fade 32px hanya berada di ruang background kosong atas; teks
  dan kontrol tidak dipindahkan atau disembunyikan. Garis tipis About tetap
  memberi orientasi tanpa menjadi kotak section baru.
- About: kolom narasi diperlebar, gap grid dan padding diringkas. Judul maksimal
  58px, lambang desktop maksimal 196px, jarak judul/lambang 26px. Lambang tetap
  utuh dan proporsional. Mobile mempertahankan susunan judul/lambang berdampingan.
- Panel cerita: highlight tepi, refleksi diagonal, bayangan ambien dan transparansi
  diperhalus. Padding 28px desktop / 20–22px mobile; lead mobile tetap 18px.
- Label Hamasah mobile dinaikkan menjadi 12px; letter spacing dikurangi agar
  lebih mudah dibaca. Jarak antarbab About lebih ringkas, teks bab tetap 15px.
- Fallback reduced transparency dan forced colors dipertahankan.

Hero, foto, data, seluruh isi cerita, serta section Timeline, Alumni Directory,
Distribution, Gallery, Contact dan Footer tidak diubah. Tidak ada perubahan
JavaScript produk: Motion, carousel, navbar dan semua listener tetap seperti G2.1.

## Verifikasi interaksi

Navbar tidak memerlukan perubahan algoritma: tes turun/naik, idle, reverse lambat,
fokus keyboard dan menu mobile lulus. Dead zone dan hysteresis G2.1 dipertahankan.
Reduced motion tetap membuat navbar terlihat dan menonaktifkan overlap bergerak.
Scrollbar tetap terlihat dan berfungsi; tidak ada tambahan overflow hidden pada
root. Dekorasi transisi memakai pointer-events:none sehingga tidak menangkap klik.

## Hasil pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| npm run typecheck | Lulus |
| npm run build | Lulus |
| npm test | Lulus integritas data, konten, kontak, HTML/CSS legacy, aset asli |
| npm run test:g21 | Lulus 320/390/768/1024/1440px |
| npm run test:g2 | Lulus 320/390/768/1024/1440px |
| Diagnosis width / screenshot akhir | Lulus; 390px mobile dan 1440/1920px desktop |

Suite G2.1 memeriksa velocity navbar, idle/dead zone, pin keyboard/menu, anchor
About, wheel, PageDown, touch swipe, batas overlap, overflow, integritas karakter
ayat, terjemahan/referensi, font lokal, dan reduced motion. Suite G2 memeriksa
carousel/fakta, keyboard/touch, CTA, isi About, serta fallback opening/FAQ chunk.
Tidak ditemukan console error atau exception tak terduga pada suite tersebut.

Fade background terakhir tidak mengubah layout atau interaksi. Setelah penambahan
tersebut, typecheck/build/invariants dan diagnosis screenshot dijalankan ulang.
Lebar root tetap mengikuti clientWidth: 390px mobile, 1425px pada viewport 1440px,
1905px pada viewport 1920px (scrollbar native desktop mengambil 15px).

## Performa dan batas verifikasi

Tidak menambah dependency, aset, listener, animation loop atau blur baru.
Font Arab tetap WOFF2 108.560 byte. Ukuran runtime Hero/Motion tetap sama pada
hasil build; ini bukan klaim peningkatan frame rate. Belum ada benchmark GPU HP
kelas rendah, Core Web Vitals lapangan, pengujian perangkat fisik/Safari, atau
screen reader manual. Tes Chrome menggunakan mobile/touch/focus emulation.
Suite legacy penuh tidak diulang karena perubahan produk hanya CSS opening;
regresi opening dan invariants telah dijalankan.

## File yang berubah

- src/components/opening/Hamasah.module.css
- src/components/opening/Opening.module.css
- tests/g21-diagnose.cjs — opsi --g22 untuk menyimpan screenshot terpisah
- STAGE_G2_2_REPORT.md

## Screenshot yang ditinjau

- test-results/g22-hamasah-1440.png
- test-results/g22-hamasah-390.png
- test-results/g22-about-1440.png
- test-results/g22-about-390.png
- test-results/g22-hero-1440.png dan g22-hero-390.png sebagai kontrol Hero

Capture viewport langsung, bukan mockup. Screenshot disimpan lokal di direktori
test-results yang diabaikan Git. Evaluasi art direction akhir tetap milik pemilik.
