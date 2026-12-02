# Stage G2 — Navbar, Cinematic Hero & Immersive About

Branch: feature/glass-edition.
Checkpoint G1 sebelum implementasi: 5c95756.
Status: implementasi untuk evaluasi visual pemilik; tanpa deployment atau G3.

## Implementasi dan keputusan visual

Navbar, Hero dan About kini React di website utama (/). G1 tetap dapat dibuka di
/glass-lab.html. Fondasi navy #091426, midnight #10213A, gold #E9B949, honey
#F2CB70, ivory #F6F1E7 dipertahankan.

Navbar memakai glass mengambang, border reflektif, logo asli, active indicator
gold dan padding yang merapat saat scroll. Desktop menampilkan navigasi section;
mobile memakai tombol Menu dan overlay yang bisa discroll. Semua tautan mobile
existing tetap ada, termasuk Filosofi, Sebaran Alumni, Kenangan dan Testimoni.

Hero menggunakan komponen cinematic bersama G1: narasi asli website, foto
Angkatan/Wisuda/Rihlah dengan caption/tahun asli, framing contain tanpa crop
wajah, CTA menuju About/Gallery, serta panel identitas interaktif. Tab foto
dipindahkan ke frame agar navigasi utama tetap berfungsi sebagai navigasi website.

About mempertahankan judul, lead, Makna, Visi dan Misi persis dari HTML existing.
Desktop memakai kolom identitas sticky, lambang asli, lead serif pada permukaan
glass dan tiga bab naratif dengan progress baca. Mobile menggabungkan judul dan
lambang berdampingan, lalu narasi dan bab dalam satu alur. Konten selalu terlihat;
progres tidak menjadi syarat untuk membaca. Hamasah tetap berada di antara Hero
dan About sesuai urutan asli. Crest dan Filosofi tidak di-redesign.

## Arsitektur dan keselamatan migrasi

- Adapter membaca sumber HTML sebelum render; tidak membuat salinan cerita baru.
- Semua input divalidasi sebelum ownership dipindah. Snapshot tersedia untuk
  rollback ketika mount gagal secara sinkron.
- React roots di-mount sebelum controller lain diinisialisasi. Navbar vanilla
  hanya aktif jika import/mount opening gagal, menghindari listener ganda.
- Effect navbar membersihkan listener, animation frame, overflow dan inert
  pada cleanup. StrictMode tetap aktif.
- initScroll melewati perubahan class navbar ketika host dimiliki React.
- CSS Modules, token scoped dan reset hanya pada host migrasi menghindari
  perubahan desain section lain.
- index.html serta seluruh CSS legacy tetap identik. Tanpa JS, konten dan
  website lama tetap dapat dibaca. Saat opening chunk gagal, nav vanilla aktif.

## Motion dan aksesibilitas

- Entrance Hero bertahap dan singkat; crossfade foto 180ms; indikator pilihan
  bergeser; tap feedback pada kontrol; parallax hanya latar desktop fine pointer.
- Navbar: active indicator Motion, respons scroll, entrance overlay singkat.
- About: garis progres mengikuti scroll; tidak ada scroll hijacking atau
  opacity reveal berulang yang menyembunyikan cerita.
- Reduced motion meniadakan transform/parallax dan durasi transisi interaktif.
  Reduced transparency memakai bidang lebih opak tanpa blur.
- Menu mendukung Escape, focus trap, pemulihan fokus dan inert background.
  Pemilihan anchor menutup menu dan memindahkan fokus ke section tujuan.
- Carousel mendukung keyboard Arrow Left/Right/Home/End dan tombol sentuh.

## Hasil pengujian

- npm run build, termasuk strict typecheck: lulus.
- npm test: lulus integritas 42 alumni, 15 wilayah, teks sumber, tujuan kontak,
  delapan aset asli, HTML fallback dan seluruh stylesheet legacy.
- npm run test:g2: production Chrome pada 320/390/768/1024/1440px.
  Mobile 320/390 memakai mobile viewport dan touch event, bukan mockup.
  Lulus: overflow, satu H1, foto utuh, tab keyboard, focus-visible, tombol foto,
  state fakta, tujuan CTA, integritas heading/bab About, console error dan
  reduced motion/transparency.
- Fallback chunk opening diblokir: HTML lama dan navbar vanilla berfungsi.
  Fallback chunk FAQ diblokir: accordion vanilla berfungsi.
- npm run test:browser -- --production: lulus lima viewport. Mencakup menu
  keyboard, skip link, active navigation, pencarian/reset 42 nama, timeline,
  lightbox keyboard/touch, pemulihan foto gagal, FAQ dan fitur existing.
- JavaScript disabled, IntersectionObserver hilang, load event ditekan, simulated
  startup error dan reduced motion dinamis: lulus; scroll tetap terbuka.
- Tidak ditemukan exception JavaScript pada jalur normal.
- Penyesuaian mobile About dan offset anchor terakhir hanya CSS; suite opening dijalankan ulang
  setelah perubahan. Regresi lengkap lulus sebelum penyesuaian tersebut.

## Screenshot yang ditinjau

- test-results/g2-hero-full-1440.png
- test-results/g2-hero-full-390.png
- test-results/g2-about-1440.png
- test-results/g2-about-390.png
- Ukuran 320/768/1024 juga tersedia.
- Capture About viewport menunjukkan posisi navbar yang nyata. Capture seluruh
  section dengan beyond-viewport memiliki artefak posisi fixed/sticky; gunakan
  capture viewport untuk mengevaluasi posisi navbar, bukan artefak capture itu.
- Screenshot lokal berada dalam test-results yang diabaikan Git.

## File berubah

- src/main.ts — handoff opening sebelum controller legacy.
- src/features/scroll.ts — tidak memutasi navbar milik React.
- src/app/opening.tsx — content adapter, root mount dan rollback.
- src/app/opening-hosts.css — isolasi host migrasi.
- src/components/opening/Navigation.tsx
- src/components/opening/About.tsx
- src/components/opening/Opening.module.css
- src/preview/CinematicHero.tsx — komponen bersama, diekstrak dari G1.
- src/preview/main.tsx — entry lab memakai komponen bersama.
- src/preview/Preview.module.css — embedded hero layout.
- tests/g2.cjs, tests/g2-regression.cjs — suite G2.
- package.json — perintah pengujian G2.
- README.md, GLASS_EDITION_ARCHITECTURE.md, STAGE_G2_REPORT.md.

Tidak ada dependency/framework tambahan. Timeline, Directory, Distribution,
Gallery, FAQ visual, Contact, Google Maps dan Footer tidak di-redesign.

## Keterbatasan

Pengujian memakai Chrome headless dan emulasi mobile, bukan perangkat fisik,
Safari atau audit pembaca layar manual. Belum ada pengukuran Core Web Vitals
lapangan atau benchmark GPU smartphone kelas rendah. Pergantian HTML fallback
ke React dapat menimbulkan perubahan layout pada koneksi lambat; belum diukur
dengan throttling. Optimasi SSR/prerender bukan bagian G2 ini.

Runtime React tetap sekitar 68kB gzip, komponen hero bersama sekitar 22kB,
Motion features sekitar 16kB dan opening sekitar 6.5kB. Ini bukan klaim
performa lebih ringan dibanding vanilla. Alamat email belum terverifikasi dan
tidak diubah. Hasil visual menunggu evaluasi pemilik sebelum tahap berikutnya.
