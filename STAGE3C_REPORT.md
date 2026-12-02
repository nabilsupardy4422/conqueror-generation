# Tahap 3C — About & Interactive Journey Timeline

Tanggal: 17 November 2026. Fondasi tetap Vite + Vanilla TypeScript strict.

## Kondisi awal dan checkpoint

Meninjau DESIGN_DIRECTION.md, README.md, STAGE3B_REPORT.md, source About/timeline, serta perubahan Git yang tersedia. Build Tahap 3B diverifikasi sebelum checkpoint **656a905** (`Checkpoint verified stage 3B navbar and editorial hero`). Pekerjaan sebelumnya dipertahankan tanpa reset. Laporan Tahap 3B tetap menjadi catatan historis.

## Implementasi

- About memakai komposisi asimetris: judul serif dan lambang asli di kiri, narasi serta Makna/Visi/Misi bernomor di kanan. Garis tipis dan ruang kosong menggantikan kesan kartu. Pada smartphone, judul dan cerita menjadi satu alur baca; lambang kecil ditempatkan di sisi judul.
- Journey memiliki rail navigasi sticky pada desktop, lima tautan milestone, dan susunan linear pada mobile. Tahun 2017 tampil sebagai pembuka besar, 2019 dengan indentasi editorial, Ramadhan 2021 dalam bidang navy, ujian akhir 2023 lebih ringkas, dan kelulusan diakhiri dokumentasi asli.
- Dua foto wisuda yang sudah ada digunakan pada milestone kelulusan. Foto ditampilkan utuh dengan rasio asli, caption di luar gambar, dimensi eksplisit, lazy loading, dan async decoding. File sumber tidak diedit. Tidak dipasangkan foto atau peristiwa baru pada milestone lain.
- Progress garis mengikuti posisi baca (45% viewport); milestone aktif ditandai melalui titik dan `aria-current="step"`. Tautan anchor dapat diaktifkan dengan keyboard dan memindahkan fokus ke milestone. Hover/focus memakai perubahan warna, underline, dan outline.
- Perhitungan geometri disimpan sampai ukuran berubah; update memakai scheduler scroll berbasis requestAnimationFrame yang sudah tersedia. Progress memakai transform, tanpa scroll hijacking atau library tambahan.
- Reduced motion meniadakan transisi baru. Cerita tidak disembunyikan oleh reveal; tanpa JavaScript, seluruh milestone, foto, dan tautan anchor tetap tersedia. Progress aktif memerlukan JavaScript.

Navbar, hero, Alumni Directory, Gallery, FAQ, Footer, alamat email, nama alumni, tanggal, dan paragraf cerita tidak diubah. Pengujian membandingkan area yang dilindungi dan narasi dengan checkpoint, serta hash delapan aset asli dengan baseline.

## File yang diubah

| File | Perubahan |
| --- | --- |
| `index.html` | Struktur About/Journey, tautan milestone, dokumentasi wisuda, stylesheet baru |
| `src/styles/story.css` | Styling responsif khusus About dan Journey |
| `src/features/timeline.ts` | Progress, cache geometri, milestone aktif |
| `tests/browser.cjs` | Regresi timeline, keyboard, fallback, overlap mobile, screenshot |
| `tests/invariants.mjs` | Perlindungan konten dan area di luar cakupan Stage 3C |
| `README.md` | Status dan petunjuk struktur Stage 3C |
| `STAGE3C_REPORT.md` | Laporan ini |

## Validasi

- `npm run typecheck`: lulus.
- `npm run build`: lulus; CSS 56.19 kB (gzip 11.86 kB), JavaScript 12.27 kB (gzip 4.30 kB). Tidak ada dependency baru. Dibanding Stage 3B, tambahan gzip sekitar 1.39 kB CSS dan 0.22 kB JavaScript.
- `npm test`: lulus; 42 nama alumni, 15 lokasi, fallback HTML, cerita, area terlindungi, email, dan delapan aset asli terjaga.
- `npm run test:browser -- --production`: Chrome headless pada viewport 320, 390, 768, dan 1440 px. Memeriksa overflow, pemuatan foto/font, keyboard anchor dan fokus, milestone aktif, menu mobile, skip link, serta regresi FAQ/slider/galeri/loading.
- Skenario tambahan: reduced motion awal dan perubahan preferensi runtime, tanpa JavaScript, tanpa IntersectionObserver, load event ditekan, serta simulasi error startup. Konten tetap terbaca dan scroll tidak terkunci.
- Screenshot menemukan offset sticky yang terbawa ke About mobile; diperbaiki dengan reset `top`, lalu ditambahkan assertion judul tidak bertumpuk dengan narasi dan pengujian diulang.

## Screenshot

Tersimpan lokal di `test-results/` (diabaikan Git):

- `stage3c-about-{320,390,768,1440}.png`
- `stage3c-timeline-{320,390,768,1440}.png`
- `stage3c-journey-graduation-{320,390,768,1440}.png`

## Keterbatasan dan batas tahap

Pengujian merupakan emulasi viewport Chrome desktop, bukan perangkat fisik, Safari/Firefox, atau audit screen reader. Dimensi foto eksplisit mengurangi risiko layout shift, tetapi CLS/LCP/INP dan dampak performa pada jaringan mobile nyata belum diukur; tidak ada klaim kelulusan Core Web Vitals. Google Fonts lama dan layanan peta eksternal diblokir dalam tes lokal. Email yang belum diverifikasi tetap tidak diubah.

Tahap 3D belum dikerjakan. Menunggu evaluasi dan persetujuan untuk tahap berikutnya.
