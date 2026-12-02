# Stage G4 — Alumni Constellation & Immersive Memory Gallery

Tanggal: 24 November 2026. Branch: feature/glass-edition.
Baseline G3: f067ec4. Checkpoint: checkpoint/g3-before-g4.
Status: implementasi untuk evaluasi visual pengguna; G5 dan deployment tidak dilakukan.

## Ringkasan dan keputusan desain

### Sebaran: satu asal, banyak tujuan

Desktop memakai bidang koneksi berarah dari Pesantren Ar-Raudlatul Hasanah 2
Lumut di sisi kiri menuju 15 wilayah pada posisi editorial yang tidak melingkar.
Ukuran titik ditentukan oleh jumlah alumni. Semua nama wilayah tetap terbaca;
memilih satu wilayah menekankan koneksinya dengan gold, memberi underline pada
label, dan memperbarui panel detail. Wilayah lain tetap menjadi konteks.

Posisi sengaja tidak bermakna geografis. Label “Visualisasi konseptual · bukan
peta geografis berskala” selalu tampil. Tidak ada koordinat GPS, pemetaan nama
alumni ke wilayah, ataupun informasi personal yang ditambahkan.

Panel detail menggunakan permukaan transparan, refleksi tepi dan blur terbatas.
Glass dipakai sebagai tempat informasi terpilih; bukan pembungkus seragam bagi
15 wilayah. Statistik 42 alumni / 15 wilayah memberi konteks sebelum interaksi.

Pada layar <=1000px, diagram diganti dengan selector native, panel detail, titik
asal dan daftar wilayah dua/tiga kolom. Garis pendek proporsional dan ukuran titik
menjaga perbandingan jumlah. Pengguna tidak perlu membaca diagram desktop yang
diperkecil atau melakukan hover. Semua wilayah tetap tersedia.

### Galeri: arsip fotografi

Foto utama dan indeks enam dokumentasi membuka section. Enam tombol memilih
foto utama tanpa autoplay. Bingkai utama mempunyai ukuran stabil sehingga pilihan
foto berasio berbeda tidak menggeser kontrol. Object-fit contain mempertahankan
seluruh isi foto; ruang navy yang tersisa berfungsi sebagai bingkai, bukan crop.

Arsip di bawahnya memiliki ritme yang disengaja: foto wisuda lebar berpasangan
dengan wisudawati berukuran lebih kecil, Arena Gembira mendapat bidang lebar
tersendiri, kemudian dua foto rihlah berada pada komposisi berimbang namun tidak
simetris. Caption diletakkan di luar foto. Mobile memakai alur vertikal dengan
offset terbatas pada dua foto, bukan enam kotak identik.

Semua enam foto sumber tersedia melalui indeks, arsip dan lightbox. Tidak ada
foto, wajah atau logo yang diubah. Caption/tahun tetap dari dokumentasi asli.
Versi WebP existing dipakai pada viewport kecil; desktop dan lightbox mempertahankan
JPEG asli. Foto di luar viewport memakai lazy loading dan dimensi intrinsik.

## Interaksi dan motion

- Pilih wilayah lewat tombol, Enter atau selector mobile; reset mengembalikan
  ringkasan 42 alumni. Selected state menggunakan aria-pressed dan live region.
- Motion mengubah penekanan koneksi dan isi panel selama 200–250ms, tanpa loop,
  titik berdenyut, partikel, atau animasi jalur terus-menerus.
- Pemilihan foto memiliki indikator kontekstual; gambar termuat melakukan fade
  singkat. Hover/focus memperjelas kontrol tanpa memperbesar atau memotong foto.
- Lightbox menggunakan native dialog pada top layer, dengan entrance/exit Motion
  160ms, Arrow Left/Right, prev/next, Escape, Tab/Shift+Tab focus trap, dan restore
  fokus serta posisi scroll setelah ditutup.
- Swipe horizontal satu jari didukung; gerak vertikal/pinch tetap native. Kontrol
  dan caption berada di luar bidang foto, tidak menutupi wajah.
- Loading/error dinyatakan secara eksplisit. Jika gambar gagal, prev/next, close
  dan tautan foto asli tetap dapat digunakan. Komponen gambar memakai key sumber,
  sehingga hasil request lama tidak menggantikan foto yang baru dipilih.
- Reduced motion meniadakan transform/fade interaktif. Reduced transparency dan
  fallback tanpa backdrop-filter memakai permukaan lebih opak.
- Penutupan dialog mempunyai timeout cleanup sebagai fallback bila animasi tidak
  menyelesaikan callback. Tidak ada RAF manual atau interval baru.

## Arsitektur dan kepemilikan event

main.ts memanggil mountMemories sebelum controller vanilla. Adapter memvalidasi
15 wilayah/total 42 serta enam foto, membaca metadata dari HTML, lalu memindahkan
kepemilikan #sebaran dan #gallery ke dua React roots.

Ketika mount berhasil, initLocations dan initGallery tidak berjalan. Ketika
chunk/mount gagal sinkron, HTML snapshot dipulihkan dan kedua controller legacy
digunakan. Mount berulang pada host yang sudah React tidak membuat root baru.
React StrictMode tetap aktif; effect dialog mengembalikan overflow, scroll dan
fokus serta membersihkan timer. Tidak ada listener global G4 baru.

Data tetap satu sumber: src/data/alumni.ts untuk wilayah/nama, index.html untuk
metadata foto dan teks section. HTML fallback, stylesheet legacy, serta kode
Hero, Hamasah, About, Timeline dan Directory tidak diubah. Tidak ada dependency baru.

## Quality gates dan pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript strict via npm run build / typecheck | Lulus |
| Production build | Lulus dua entry point |
| npm test | Lulus integritas nama, lokasi, konten, kontak, HTML/CSS dan 8 aset asli |
| npm run test:g4 | Lulus lima viewport dan skenario error/fallback |
| npm run test:browser -- --production | Lulus regresi lima viewport, G4 aktif |
| npm run test:g3 | Lulus lima viewport dan fallback yearbook |
| npm run test:g21 | Lulus lima viewport, velocity navbar, keyboard/menu, overlap dan reduced motion |
| Screenshot review | Desktop 1024/1440, mobile 320/390 ditinjau langsung |

Viewport: 320, 390, 768, 1024 dan 1440px. Browser: Chrome headless lokal;
320/390 memakai emulasi mobile/touch.

Pemeriksaan G4 mencakup semua 15 pilihan, state aktif tunggal, koneksi terpilih,
reset, selector mobile, keyboard, caption enam foto, pemilihan featured, focus trap,
prev/next, swipe, Escape, restore scroll/focus, gambar asli/rasio contain, overflow,
console dan error image/recovery. Total wilayah dibandingkan langsung dengan
sumber data, bukan angka hardcoded tampilan. Tidak ditemukan exception/console
error normal; kegagalan jaringan yang disengaja dipisahkan dari error produk.

Regresi mencakup Hero, menu, Timeline, pencarian alumni, FAQ, counter, back-to-top,
lightbox, pemulihan gambar, JavaScript dinonaktifkan, IntersectionObserver tidak
tersedia, startup gagal dan reduced motion. Tanpa JavaScript, konten HTML asli
serta tautan ke keenam foto tetap tersedia.

Temuan QA: capture full-section Chrome membuat naturalWidth/naturalHeight gambar
picture desktop dilaporkan nol setelah capture, walaupun gambar termuat. Diagnosis
memisahkan new Image yang berhasil decode dari metrik setelah capture. Validasi
pemuatan dilakukan sebelum capture panjang; pemeriksaan rasio menggunakan dimensi
sumber yang sudah dicocokkan dengan metadata keenam file. Ini dicatat sebagai
keterbatasan harness screenshot, bukan alasan melonggarkan validasi gambar.

## Screenshot untuk evaluasi

Semua file merupakan capture browser, bukan mockup. Folder test-results diabaikan
Git; file tetap tersedia lokal dan dapat dibuat ulang dengan test:g4.

| Tampilan | Desktop | Mobile |
| --- | --- | --- |
| Constellation | [1440px](test-results/g4-constellation-1440.png) | [390px](test-results/g4-constellation-390.png) |
| Selected city | [Medan](test-results/g4-selected-city-1440.png) | [Medan mobile](test-results/g4-selected-city-390.png) |
| Gallery lengkap | [1440px](test-results/g4-gallery-1440.png) | [390px](test-results/g4-gallery-390.png) |
| Lightbox | [Desktop](test-results/g4-lightbox-1440.png) | [Mobile](test-results/g4-lightbox-390.png) |

Versi 320/768/1024px memakai pola nama file yang sama.

## File yang dibuat atau diubah

- src/main.ts — handoff React dan fallback controller yang eksklusif.
- src/app/memories.tsx — adapter metadata, validasi, mount dan rollback.
- src/app/memories-hosts.css — reset terbatas pada dua host baru.
- src/components/memories/types.ts — tipe section dan foto.
- src/components/memories/Constellation.tsx — distribusi dan state pilihan.
- src/components/memories/MemoryGallery.tsx — foto utama, indeks dan arsip.
- src/components/memories/MemoryImage.tsx — pemuatan, sumber responsif dan error.
- src/components/memories/MemoryLightbox.tsx — dialog, keyboard/touch, focus cleanup.
- src/components/memories/Memories.module.css — komposisi, material, breakpoint dan fallback.
- tests/g4.cjs, tests/g4-checks.cjs — pemeriksaan khusus dan screenshot G4.
- tests/g4-regression.cjs — regresi fitur existing dengan React/fallback selectors.
- package.json — test:g4 dan suite browser terbaru.
- README.md — petunjuk Stage G4.
- STAGE_G4_REPORT.md — laporan ini.

## Penilaian kritis dan batas verifikasi

Kekuatan komposisi ada pada pemisahan fungsi: sebaran memperlihatkan hubungan
asal–tujuan dan perbandingan jumlah, sementara galeri memberi ruang bagi foto.
Koneksi tidak memerlukan animasi kontinu untuk menjelaskan pilihan. Galeri
memakai skala foto dan susunan arsip, bukan efek zoom, sebagai pembeda ritme.

Tradeoff yang terlihat: bingkai featured/lightbox menyisakan ruang navy pada foto
yang sangat lebar; ini menjaga wajah utuh dan kontrol tetap stabil. Mobile sengaja
lebih bersifat indeks daripada diagram spatial. Posisi desktop tidak boleh dibaca
sebagai jarak geografis, dan tidak tersedia daftar individu per wilayah.

Kualitas visual akhir masih memerlukan evaluasi pengguna; build lulus tidak
membuktikan art direction sudah disetujui. Safari, perangkat fisik, screen reader
aktual, GPU mobile kelas rendah dan Core Web Vitals lapangan belum diverifikasi.
Layanan Google eksternal diblokir dalam tes lokal dan tidak dinyatakan terverifikasi.
Tidak dilakukan benchmark memory jangka panjang; tidak ditemukan leak dari review
kepemilikan root/effect/timer dan pengujian buka/tutup/navigasi berulang.

Build menambah modul memories sekitar 13 kB JS (sekitar 4,5 kB gzip) dan 17 kB CSS
(sekitar 3,9 kB gzip), memakai runtime React/Motion bersama. Tidak menambah library,
foto atau font. Ini ukuran bundle, bukan klaim FPS atau skor performa lapangan.
