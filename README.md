# Conqueror Generation

Website alumni dengan Vite + Vanilla TypeScript. Tahap 3B memperbarui fondasi visual, navbar dan hero; section lain mempertahankan desain serta kontennya. Tidak menggunakan React atau framework UI.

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
    alumni.ts              Jumlah dan dinding nama
    locations.ts           Diagram SVG serta legenda wilayah
    timeline.ts            Progress timeline
    scroll.ts              Scroll progress, parallax, navbar, back-to-top
    loader.ts              Loader dengan timeout/error fallback
    counters.ts            Counter numerik dan penanganan tahun
    faq.ts                 Accordion dan status aksesibilitas
    testimonials.ts        Slider dan kontrol autoplay
    footer.ts              Tahun footer
  styles/gallery.css       Styling galeri yang dipisahkan tanpa perubahan
tests/
  invariants.mjs           Membandingkan konten/data/aset dengan checkpoint
  browser.cjs              Regresi Chrome pada dev atau build
vite.config.ts
tsconfig.json
package.json
package-lock.json
```

Galeri tetap memakai HTML, lazy-loading gambar native, hover CSS, dan reveal bersama. Tidak ditambahkan modul TypeScript kosong atau lightbox baru. Ketika mengubah data alumni kelak, perbarui fallback HTML; `npm test` mendeteksi perbedaannya.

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
- Tahap 3B tersimpan pada checkpoint `656a905`. Tahap 3C selesai; lihat `STAGE3C_REPORT.md`. Tahap 3D menunggu persetujuan. Arah **A Living Digital Yearbook** tercatat di `DESIGN_DIRECTION.md`.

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
