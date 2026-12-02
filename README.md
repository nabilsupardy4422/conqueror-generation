# Conqueror Generation

Website alumni dengan Vite + TypeScript strict; branch Glass Edition memulai migrasi React secara bertahap pada G1. Tahap 3B memperbarui navbar/hero, Tahap 3C About/timeline, dan Tahap 3D direktori alumni serta galeri dokumentasi. Tidak menggunakan React atau framework UI.

## Menjalankan

Gunakan Node.js 22.18+ (direkomendasikan Node 24; pengujian memakai 24.18.0).

```sh
npm ci
npm run dev
```

Buka alamat localhost yang dicetak Vite. Gunakan server dev, bukan membuka `index.html` langsung melalui `file://`. Pada PowerShell yang membatasi skrip npm, gunakan `npm.cmd` sebagai pengganti `npm`.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

`build` menjalankan pemeriksaan TypeScript strict terlebih dahulu, lalu menghasilkan `dist/`. Untuk hosting statis, unggah isi `dist/`. Konfigurasi `base: './'` menghasilkan rujukan aset relatif. Foto dan logo disalin oleh Vite dengan nama berhash, tanpa mengubah isi file asli.

## Struktur

```text
index.html                 Konten, struktur, metadata, fallback tanpa JS
style.css                  Desain utama dan breakpoint yang sudah ada
assets/                    Foto dan logo asli (lokasi tidak berubah)
src/
  main.ts                  Entry point dan urutan inisialisasi
  data/alumni.ts           42 nama dan 15 wilayah
  types/alumni.ts          AlumniName dan AlumniLocation readonly
  features/
    navigation.ts          Menu mobile, fokus, anchor, nav aktif
    animations.ts          Custom cursor dan reveal
    alumni.ts              Jumlah, daftar asli, pencarian langsung
    gallery.ts             Dialog foto, keyboard, swipe dan error fallback
    locations.ts           Diagram SVG serta legenda wilayah
    timeline.ts            Progress timeline
    scroll.ts              Scroll progress, parallax, navbar, back-to-top
    loader.ts              Loader dengan timeout/error fallback
    counters.ts            Counter numerik dan penanganan tahun
    faq.ts                 Accordion dan status aksesibilitas
    testimonials.ts        Slider dan kontrol autoplay
    footer.ts              Tahun footer
  styles/gallery.css       Styling galeri lama (baseline)
  styles/yearbook.css      Direktori dan album Tahap 3D
tests/
  invariants.mjs           Membandingkan konten/data/aset dengan checkpoint
  browser.cjs              Regresi Chrome pada dev atau build
vite.config.ts
tsconfig.json
package.json
package-lock.json
```

Galeri memakai HTML sebagai fallback tautan foto asli, lazy loading native, dan dialog TypeScript. Plugin kecil di vite.config.ts menyelaraskan href foto dengan URL gambar hasil build, sehingga tautan tanpa JavaScript juga berfungsi. Ketika mengubah data alumni kelak, perbarui fallback HTML; `npm test` mendeteksi perbedaannya.

## Pengujian browser

Memerlukan Chrome terpasang. Lokasi default mengikuti Chrome Windows. Bila berbeda, isi environment variable `CHROME_PATH` dengan path executable Chrome.

```sh
npm run test:browser
npm run build
npm run test:browser -- --production
```

Tes menyalakan dan menutup server lokal beserta Chrome headless, lalu menyimpan screenshot ke `test-results/` yang diabaikan Git. Simulasi startup error sengaja mencetak pesan error dari Vite; skenario tersebut dinyatakan lulus bila konten tetap terbaca dan scroll tidak terkunci.

Font Google dan Google Maps diblokir pada tes agar hasil tidak bergantung jaringan eksternal. Hasil bukan audit hosting, screen reader, perangkat fisik, atau performa produksi.

## Checkpoint dan tahap berikutnya

- Checkpoint sebelum migrasi: `7ff4068` (Tahap 1 lengkap).
- `STAGE1_REPORT.md` adalah catatan historis; perintah pengujian terkini ada di README ini.
- Ketidaksesuaian email Gmail vs `mailto:` domain pesantren belum diubah dan tetap menunggu verifikasi pemilik.
- Tahap 3B tersimpan pada checkpoint `656a905`. Tahap 3C tersimpan pada checkpoint `35010b4`. Tahap 3D selesai; lihat `STAGE3D_REPORT.md`. Tahap 3E selesai; lihat `STAGE3E_REPORT.md`. Belum ada deployment atau Glass Edition. Arah **A Living Digital Yearbook** tercatat di `DESIGN_DIRECTION.md`.

## Fondasi visual Tahap 3B

`src/styles/foundation.css` menyediakan token dan font lokal; `src/styles/opening.css` mengatur navbar/hero. Token baru diterapkan pada area pembuka agar section lain belum ikut dirombak. Font lama untuk section lain tetap tersedia seperti sebelumnya; lisensi font lokal disertakan di `public/licenses/`.

Foto hero memakai turunan di `assets/optimized/`, bukan menimpa foto asli. Untuk membuat ulang turunan dengan versi Sharp yang dikunci di lockfile:

```sh
node scripts/prepare-hero.mjs
```

Screenshot terbaru berada di `test-results/stage3b-build-{320,390,768,1440}.png` dan `test-results/stage3b-menu-build-390.png`. Tes lokal memuat font navbar/hero dari file lokal; font Google untuk section lama serta layanan peta tidak menjadi dasar validasi visual.

Referensi konfigurasi: [Vite](https://vite.dev/guide/) dan [TypeScript strict](https://www.typescriptlang.org/tsconfig/strict.html).

## About dan Journey Tahap 3C

`src/styles/story.css` mengatur komposisi About dan timeline saja. `src/features/timeline.ts` memperbarui progress dan milestone aktif melalui scroll scheduler yang sudah ada. Narasi dan tautan milestone tetap tersedia tanpa JavaScript. Screenshot: `test-results/stage3c-{about,timeline,journey-graduation}-{320,390,768,1440}.png`.

## Direktori dan album Tahap 3D

Pencarian menyaring 42 nama dalam urutan sumber, tanpa mengubah nomor atau data. Kontrol hanya muncul ketika enhancement siap. Galeri menampilkan enam foto utuh dengan caption asli; lightbox mendukung tombol sebelumnya/berikutnya, panah keyboard, Escape, fokus kembali, dan swipe satu jari. Tanpa JavaScript, tautan membuka foto asli.

Turunan 480/768 px dibuat terpisah (tanpa crop) dengan `node scripts/prepare-gallery.mjs`; asal, dimensi, dan ukuran tercatat di `assets/optimized/gallery/manifest.json`. Desktop dan lightbox memakai foto asli. Tidak ada dependency baru.

Screenshot: `test-results/stage3d-{alumni,gallery,lightbox}-{320,390,768,1440}.png`. Tes meliputi pencarian, empty state/reset, seluruh foto, keyboard, sentuh teremulasi, error gambar, reduced motion, dan fallback tanpa JavaScript.

## Final polish & QA Tahap 3E

Checkpoint sebelum tahap ini: `1733638`. `src/styles/finishing.css` menyelaraskan token, tipografi section lama, FAQ, Kontak, dan Footer. Alamat email yang ditampilkan tetap berbeda dari mailto; keduanya dipertahankan dan diberi catatan verifikasi untuk pemilik.

Cursor berhenti menjadwalkan frame ketika sudah mencapai pointer. Parallax dibatasi 10 px dan mati pada mobile/reduced motion; testimonial memiliki tombol Jeda. Logo besar menggunakan turunan lossless WebP, dengan sumber PNG tetap tersimpan. Regenerasi: `node scripts/prepare-logos.mjs`.

```sh
npm run typecheck
npm test
npm run build
npm run test:browser -- --production
npm run test:quality
node tests/firefox.cjs
```

Chrome regression dan QA mencakup 320/390/768/1024/1440 px. Firefox memakai executable Windows yang terpasang dan protokol BiDi tanpa dependency baru. `test-results/stage3e-measurements.json` mencatat sampel kontras, initial layout shift, dan LCP localhost; hasil tersebut bukan Core Web Vitals lapangan. Screenshot full-page: `test-results/stage3e-full-{390,1440}.png`.

Font Latin menggunakan keluarga lokal; Amiri masih berasal dari Google Fonts dengan fallback serif. Open Graph memakai foto asli dengan URL aset build relatif; URL absolut dan canonical perlu ditetapkan setelah domain hosting dikonfirmasi. Jangan menyimpulkan kesiapan deployment dari build saja.

## Glass Edition ? Stage G1

Branch: `feature/glass-edition`. Checkpoint website Tahap 3E: `7ca4e64`.

Jalankan `npm run dev`, lalu buka:

- `/`: website existing, FAQ kini mengambil alih state melalui React dengan fallback vanilla jika chunk gagal.
- `/glass-lab.html`: pratinjau fondasi visual G1, palette, glass panel, dan interaksi Motion. Ini bukan redesign hero G2.

React/React DOM 19.3.1, Motion 14.14.0, dan tipe React dikunci di lockfile. TSX memakai strict mode. Struktur dan aturan handoff ada di `GLASS_EDITION_ARCHITECTURE.md`; hasil pengujian dan batas migrasi ada di `STAGE_G1_REPORT.md`.

```sh
npm run typecheck
npm run build
npm test
npm run test:glass
node tests/glass.cjs
npm run test:browser -- --production
npm run test:quality
node tests/firefox.cjs
```

`test:glass` memeriksa hasil production; `node tests/glass.cjs` memeriksa server dev. Screenshot G1: `test-results/g1-glass-full-{320,390,768,1024,1440}.png` serta `g1-existing-{width}.png`. Website HTML dan stylesheet existing dibandingkan persis dengan checkpoint, selain tes integritas data/foto dan interaksi yang sudah tersedia.

G1 memakai satu React island, bukan klaim migrasi penuh seluruh section. React runtime menambah JavaScript; Motion features hanya diperlukan oleh specimen saat ini. G2 belum dimulai dan belum ada deployment.


### Revisi visual G1 ? Cinematic Editorial Glass
Buka /glass-lab.html untuk komposisi editorial dengan foto asli, navbar glass,
pemilih tiga dokumentasi, dan panel identitas interaktif. Website original tetap
terpisah. Laporan terbaru: G1_VISUAL_REVISION_REPORT.md.
Screenshot revisi: test-results/g1-revision-full-{390,1440}.png.

## Stage G2

Buka / untuk Navbar, Hero dan About React dengan identitas visual G1.
HTML existing tetap menjadi fallback tanpa JavaScript atau saat opening chunk
gagal. Section lain mempertahankan controller dan tampilan existing.

Validasi: npm run typecheck, npm run build, npm test, npm run test:g2,
npm run test:browser -- --production.
Laporan: STAGE_G2_REPORT.md. Screenshot: test-results/g2-hero-full-{390,1440}.png
dan test-results/g2-about-{390,1440}.png. G2 tidak melakukan deployment.

## Stage G2.1

Hamasah kini React dengan font Arab lokal, gold depth tanpa distorsi glyph, dan
konten dari HTML asli. Navbar memakai velocity/dead zone serta pin untuk fokus
keyboard/menu/reduced motion. Latar opening full-bleed; overlap hanya pada ruang
background. Root yang berhasil dimigrasi tidak lagi memakai overflow-x hidden.

Validasi: npm run test:g21, npm run test:g2, npm run test:browser -- --production.
Laporan: STAGE_G2_1_REPORT.md. Screenshot terbaru: test-results/g21-*.png.
Stage G3 belum dimulai; tidak ada deployment.

## Stage G3

Timeline dan Directory kini memakai React + TypeScript + Motion. Lima milestone
bersumber dari HTML asli; 42 nama tetap dari src/data/alumni.ts. Controller vanilla
untuk dua section tersebut hanya berjalan ketika adapter React gagal. HTML asli
masih menyediakan seluruh konten ketika JavaScript dinonaktifkan.

Jalankan npm run test:g3 untuk scroll progress, milestone, search, keyboard,
sentuhan, reduced motion dan fallback. npm run test:browser -- --production
memeriksa regresi fitur existing. Laporan: STAGE_G3_REPORT.md.
Screenshot: test-results/g3-{timeline,graduation,directory,search}-{width}.png.
G3 menunggu evaluasi visual; G4 dan deployment belum dilakukan.

## Stage G4

Sebaran alumni dan galeri sekarang memakai React islands terpisah, dengan data
wilayah dari ALUMNI_CITIES dan metadata foto dari HTML asli. Distribusi ditampilkan
sebagai visualisasi konseptual tanpa koordinat GPS. Galeri memiliki pemilih foto
utama, arsip editorial dan dialog foto dengan keyboard/touch serta fallback error.

Validasi: npm run typecheck, npm run build, npm test, npm run test:g4,
npm run test:browser -- --production, npm run test:g3, npm run test:g21.
Laporan: STAGE_G4_REPORT.md. Screenshot: test-results/g4-*.png.
Tidak ada dependency tambahan, G5 atau deployment.

## Stage G5

FAQ, Contact, lokasi pesantren dan footer kini mengikuti komposisi editorial navy–gold.
Konten tetap berasal dari HTML asli; email yang belum terverifikasi ditampilkan
sebagai status, bukan tautan kirim. Google Maps dimuat saat diminta dan mempunyai
loading, timeout, retry serta fallback yang tetap menyediakan petunjuk arah.

Validasi: `npm run typecheck`, `npm run build`, `npm test`, `npm run test:g5`,
`npm run test:browser -- --production`. Pemeriksaan peta online opsional:
`node tests/g5-map-live.cjs --production` (screenshot harus ditinjau langsung).
Laporan: `STAGE_G5_REPORT.md`. Screenshot: `test-results/g5-*.png`.
G6 dan deployment belum dilakukan.

## Stage G6 — final audit

Desain G1–G5 dipertahankan. Polish terbatas pada back-to-top yang tidak menutupi
konten mobile/tablet, pemulihan fokus, safe area, frame luar peta, penonaktifan
mailto fallback yang belum diverifikasi, dan recompress logo dengan piksel identik.

Validasi: `npm run build`, `npm test`, `npm run test:g6`, `npm run test:g6:a11y`,
`npm run test:g6:screenshots`, `npm run test:browser -- --production`,
`npm run test:g5`. `test:quality` sekarang memakai audit G6.
Laporan: `STAGE_G6_FINAL_REPORT.md`. Full-page: `test-results/g6-full-{390,1440}.png`.
Angka performa merupakan pengukuran lokal, bukan CWV lapangan. Belum deployment.

## Stage G7 — safe cleanup

Dua duplikat foto angkatan WebP dikonsolidasikan ke path Hero dengan byte identik.
Seluruh source/fallback, foto asli, logo, data, tests, laporan dan public licenses
dipertahankan. Rincian dan kandidat manual: `STAGE_G7_CLEANUP_REPORT.md`.

Audit ulang: `node scripts/audit-dependencies.mjs`.
Verifikasi: `npm run build`, `npm test`, `npm run test:browser -- --production`,
`node tests/g7-assets.cjs --production`. Tidak ada deployment.
