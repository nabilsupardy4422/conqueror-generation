# Stage G1 — React Foundation & Glass Design System

Tanggal: **17 November 2026**. Branch: **feature/glass-edition**. Status: G1 selesai untuk evaluasi; **G2 belum dimulai, tidak ada deployment**.

## Audit awal dan perlindungan pekerjaan

Source, struktur folder, fitur, aset, data, README, DESIGN_DIRECTION.md dan laporan Tahap 1–3E ditinjau. Kondisi awal adalah Vite + Vanilla TypeScript strict, 15 section, 42 alumni/15 wilayah, enam dokumentasi foto, menu mobile, timeline, search, lightbox, FAQ, peta embed, slider, counter, cursor dan error/no-JS fallback.

Perubahan Tahap 3E yang belum di-commit diverifikasi ulang melalui build dan tes integritas, lalu disimpan sebagai **7ca4e64 — Checkpoint verified stage 3E before Glass Edition**. Branch `feature/glass-edition` dibuat dari checkpoint tersebut. Tidak ada reset, penghapusan pekerjaan, perubahan aset asli, atau publikasi.

Risiko awal: listener ganda saat React mengambil alih DOM, hilangnya fallback HTML, duplikasi cerita antara JSX/HTML, pemulihan fokus, perubahan URL aset build, serta biaya runtime React/Motion. Strategi dan aturan handoff dijabarkan pada `GLASS_EDITION_ARCHITECTURE.md`.

## Implementasi G1

### Modernisasi bertahap, bukan migrasi penuh semua section

- React dan React DOM **19.3.1**, Motion **14.14.0**, `@types/react`/`@types/react-dom` **19.3.0** dipasang dengan versi exact di package.json dan lockfile.
- Vite **8.3.8** dipertahankan. TypeScript tetap strict, dengan JSX automatic runtime (`react-jsx`). Tidak ditambahkan router, backend, UI framework, map API, atau animation library lain.
- FAQ menjadi komponen React pertama. Perubahan ini memindahkan state dan ownership interaksi, **bukan** mengerjakan redesign FAQ G5. Pertanyaan, jawaban, tampilan, single-open behavior, ID, ARIA dan keyboard tetap sama.
- Controller vanilla aktif segera, kemudian melepas listener ketika React siap. Item yang sedang terbuka dibaca saat handoff. Jika chunk React gagal dimuat, accordion vanilla tetap berfungsi. Error boundary menjaga isi tetap terbaca jika render gagal.
- Root registry mencegah mount ganda; StrictMode aktif. Initializer legacy tidak ditempatkan di React effect sehingga tidak terulang akibat StrictMode.
- `index.html` dan seluruh stylesheet existing tetap identik dengan checkpoint. Konten no-JS masih berasal dari sumber HTML yang sama, bukan versi cerita baru di JSX.

Bagian lain masih menggunakan controller TypeScript existing. Ini adalah jembatan migrasi G1; konversi reusable component berikutnya mengikuti G2–G5. Tidak mengklaim seluruh website sudah menjadi React.

### Motion dan design system

- `MotionProvider` memusatkan easing cubic-bezier(.2,.7,.2,1), durasi 200 ms dan kebijakan reducedMotion=user.
- LazyMotion memuat domAnimation secara terpisah. Motion dipakai pada specimen G1; FAQ existing mempertahankan transisi CSS yang sudah diuji sehingga halaman utama belum perlu memuat Motion features.
- `GlassPanel` dan `GlassButton` memakai CSS Modules. Token terpusat dan scoped ke `.glass-edition`, sehingga tidak mengubah approved website secara tidak sengaja.
- Keenam warna permintaan diterapkan persis: #0B1528, #101F36, #E8B84B, #D5A33F, #F6F1E7, #F8F8F4. Emas muncul pada tipografi, CTA dan penanda surface.
- Glass surface memakai border/refleksi halus, shadow terukur, blur 12 px desktop / 8 px mobile; tidak ada partikel atau animasi kontinu.
- Tersedia hover, focus-visible, pressed, disabled style dan tap feedback. Target kontrol minimum 48 px. Reduced motion meniadakan tap scale; reduced transparency memakai bidang solid; browser tanpa backdrop-filter mendapat surface lebih opak.
- Foto asli utuh dan tidak diberi tint, crop, generative edit atau perubahan wajah. Logo asli tetap dipakai.

## Pratinjau untuk evaluasi

Setelah `npm run dev`, buka **`/glass-lab.html`** pada alamat localhost yang dicetak Vite. Website existing berada di `/` atau `/index.html`.

Specimen G1 sengaja terpisah, berlabel fondasi visual, dan memiliki meta noindex/nofollow. Ini bukan implementasi Navbar/Hero/About G2. Teks kontrol pada specimen adalah demonstrasi state, bukan cerita alumni baru.

Screenshot tersedia di `test-results/` (diabaikan Git):

- Desktop: `g1-glass-full-1440.png`.
- Mobile: `g1-glass-full-390.png` dan `g1-glass-full-320.png`.
- Tablet: `g1-glass-full-768.png`, `g1-glass-full-1024.png`.
- Website existing: `g1-existing-{320,390,768,1024,1440}.png`.

Capture G1 terakhir berasal dari suite dev; suite production juga mengambil dan memeriksa komposisi yang sama. Screenshot desktop/mobile ditinjau: foto tetap utuh, judul dan kontrol tidak terpotong, palet terbaca, dan preview mobile memakai satu alur.

## Hasil validasi

| Perintah / skenario | Hasil |
| --- | --- |
| `npm run typecheck` | Lulus strict TS/TSX |
| `npm run build` | Lulus, dua entry HTML |
| `npm test` | Lulus data, cerita, kontak, foto/logo, seluruh HTML dan stylesheet existing |
| `npm run test:glass` | Lulus preview production dan React FAQ pada 320/390/768/1024/1440 px |
| `node tests/glass.cjs` | Lulus server Vite dev pada kelima ukuran |
| `npm run test:browser -- --production` | Lulus seluruh regresi Chrome existing pada kelima ukuran |
| `npm run test:quality` | Lulus semua section, cursor idle, metadata, rasio, FAQ, kontras sampel legacy |
| `node tests/firefox.cjs` | Lulus Firefox 160.0: reflow, directory, FAQ React, lightbox, scroll restore pada kelima ukuran |
| `git diff --check` | Lulus |

Tes G1 memastikan React sudah mengambil ownership FAQ, toggle tidak berganda, foto asli berhasil dimuat dengan rasio utuh, satu H1 pada specimen, noindex, focus outline, Enter, pressed/reset state, reduced motion/transparency, serta fallback saat request chunk React diblokir. Tidak ada exception JavaScript tak terduga.

Regresi existing mencakup menu, skip link, timeline, 42 nama, search, foto/lightbox, keyboard/sentuh, FAQ, slider, no-JS, loading dan error handling. Tidak ditemukan overflow horizontal pada ukuran yang diuji.

Build awal memperingatkan directive `use client` dari Framer Motion. Konfigurasi hanya mengabaikan diagnostic MODULE_LEVEL_DIRECTIVE tersebut untuk modul Framer Motion karena output ini sepenuhnya client-side; diagnostic lain tetap ditampilkan. Tidak ada React Server Components atau SSR dalam G1. Warning reduced motion pada dev Motion saat tes emulasi adalah informasi yang diharapkan, bukan error aplikasi.

## Bundle dan batas performa

Ukuran hasil build (gzip adalah estimasi kompresi build, bukan pengukuran transfer hosting):

| Chunk | Raw | Gzip |
| --- | ---: | ---: |
| Bootstrap main | 17,13 kB | 5,86 kB |
| Preload helper | 2,30 kB | 1,09 kB |
| React/shared JSX runtime | 219,23 kB | 68,50 kB |
| FAQ mount | 1,84 kB | 0,88 kB |
| Glass specimen + Motion setup | 42,97 kB | 15,70 kB |
| Lazy Motion features | 49,21 kB | 18,92 kB |

React FAQ menambah runtime yang nyata: total chunk JS halaman existing setelah enhancement sekitar **76,33 kB gzip**, dibanding **5,90 kB gzip** pada vanilla Stage 3E. Specimen dengan Motion sekitar **104,21 kB gzip**. Biaya ini bukan klaim optimasi performa; React akan menjadi runtime bersama untuk komponen berikutnya. Motion features tidak diperlukan oleh halaman existing di G1.

CSS baru specimen 7,00 kB / gzip 2,03 kB, selain foundation bersama. Tidak ada download foto/logo baru atau perubahan sumber; semua memakai aset project. Tidak dilakukan klaim skor Lighthouse, INP, CWV lapangan, atau performa jaringan seluler berdasarkan build lokal.

## File yang berubah / ditambahkan

- `package.json`, `package-lock.json`: dependencies exact dan test:glass.
- `tsconfig.json`: strict TSX.
- `vite.config.ts`: dua entry dan penanganan diagnostic directive client khusus Motion.
- `src/main.ts`, `src/features/faq.ts`: ownership handoff dan cleanup controller lama.
- `src/app/mount.tsx`: root registry, adapter konten, boundary, StrictMode.
- `src/app/MotionProvider.tsx`, `src/app/motion-features.ts`: fondasi Motion.
- `src/components/faq/Faq.tsx`: accordion React bertipe.
- `src/design-system/tokens.css`, `Glass.module.css`, `Glass.tsx`: token/primitives.
- `glass-lab.html`, `src/preview/main.tsx`, `Preview.module.css`: specimen responsif.
- `tests/glass.cjs`, `tests/invariants.mjs`: tes G1 dan perlindungan baseline.
- `README.md`, `GLASS_EDITION_ARCHITECTURE.md`, `STAGE_G1_REPORT.md`: dokumentasi.

## Batas dan tahap berikutnya

Safari, perangkat fisik, screen reader manual, pinch nyata, dan kontras seluruh kombinasi glass/background belum diverifikasi. Penambahan blur di section riil perlu diukur ulang pada smartphone. CSS legacy belum dihapus; Fast Refresh belum dipakai untuk menghindari benturan ownership selama fase transisi.

Ketidaksesuaian email Stage 3E tetap ditandai dan tidak ditebak. Domain OG/canonical belum ditentukan. Peta existing tetap embed, tanpa koordinat rekaan, API key atau layanan berbayar baru.

Evaluasi G1 sebaiknya memutuskan kualitas palet, tipografi, surface, focus/pressed feedback dan strategi migrasi sebelum G2. **G2–G6 belum dikerjakan.** Perubahan berada pada branch terpisah untuk review; versi vanilla stabil tetap tersedia di main pada 7ca4e64.

Referensi implementasi: [React incremental roots](https://react.dev/reference/react-dom/client/createRoot), [LazyMotion](https://motion.dev/docs/react-lazy-motion), [MotionConfig](https://motion.dev/docs/react-motion-config).
