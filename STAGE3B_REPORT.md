# Tahap 3B — Visual Foundation, Navigation & Cinematic Hero

Diselesaikan: **17 November 2026**. Tahap 3C belum dimulai.

## Kelanjutan pekerjaan

Pekerjaan diteruskan dari perubahan yang belum di-commit, tanpa reset atau pembuatan ulang proyek. Checkpoint sebelum implementasi: `9b843a8` (arah desain); checkpoint Tahap 2: `53325db`.

Pada awal sesi lanjutan, komposisi hero, font lokal, token, WebP dan sebagian navigasi sudah tersedia. Yang belum selesai adalah validasi perubahan terakhir pada cursor, konsistensi indikator aktif, penyempurnaan keterbacaan mobile, serta laporan akhir. Semuanya dipertahankan dan diselesaikan; hasil implementasi masih tersedia di working tree untuk ditinjau.

## Desain dan interaksi

- Navbar ivory solid dengan lambang asli proporsional, garis pembatas tipis, kontrol kontak sederhana, dan perubahan padding halus saat scroll. Tidak memakai backdrop blur atau glow.
- Indikator aktif berupa underline dan `aria-current`; diperbaiki agar tidak tertinggal ketika kembali ke hero. Label 42 Alumni tetap terbaca sebagai satu kesatuan.
- Menu mobile navy dengan daftar editorial bernomor. Tombol 44×44 px, fokus terkurung di menu, Escape menutup, fokus kembali ke pemicu; background inert selama terbuka. Pemilihan tautan memindahkan fokus ke tujuan. Tersedia skip link.
- Hero desktop menggunakan komposisi 5/7 kolom: judul/narasi/CTA kiri dan foto kelompok utuh kanan. Mobile menggunakan urutan judul, foto, narasi, CTA, metadata. Tinggi mengikuti konten, bukan memaksa satu layar.
- Navy–ivory–gold memakai token rancangan. Plus Jakarta Sans dan Source Serif 4 dimuat lokal untuk pembuka. Section lain tetap memakai styling/font yang sudah ada.
- Foto tidak ditimpa teks, tidak di-crop, dan tetap memiliki rasio asli. Caption berada di luar foto. Kalimat penutup mengambil penggalan narasi yang sudah ada, bukan menambah fakta baru.
- Motion foto hanya transisi masuk 420 ms dengan perpindahan 8 px. Hover berupa perubahan warna/underline dan arah panah. Tidak ada parallax tambahan pada foto atau scroll hijacking.
- Loader menjadi indikator kecil nonblocking dan hilang ketika load selesai; timeout/error fallback tetap ada. Cursor dekoratif hanya mulai mengikuti input, berhenti saat pointer keluar, tab tersembunyi, atau reduced motion berubah.

## Aset dan batas performa

Turunan dibuat menggunakan Sharp, tanpa crop, penggantian wajah, generative edit, atau perubahan file sumber:

| Aset | Ukuran |
|---|---:|
| Hero WebP 480 px | 41,78 kB |
| Hero WebP 768 px | 87,35 kB |
| Hero WebP 1080 px | 137,39 kB |
| Lambang WebP 96 px | 28,16 kB |
| Font lokal sans + serif | 78,27 kB |

Ukuran 480 px sekitar 68% lebih kecil daripada JPEG asli 130,41 kB. Turunan 1080 px sengaja mempertahankan kualitas tinggi dan sedikit lebih besar daripada JPEG sumber; tidak semua WebP lebih kecil. Browser memilih sumber melalui srcset/sizes. Foto hero memakai fetchpriority high, decoding async, dan dimensi eksplisit.

Build aplikasi: JS sekitar **11,55 kB / gzip 4,08 kB**, CSS **48,60 kB / gzip 10,47 kB**. Logo besar dan efek section lama masih ada; belum mengklaim target transfer seluruh halaman atau Core Web Vitals sudah tercapai. Optimasi total section lain berada di luar tahap ini.

## Berkas yang berubah/ditambahkan

- `index.html`: header, skip link, hero fotografis, referensi stylesheet/aset.
- `src/styles/foundation.css`: token dan dua font lokal.
- `src/styles/opening.css`: desain responsif navbar/menu/hero dan tampilan loader nonblocking.
- `src/features/navigation.ts`: fokus, background inert, active state, smooth anchor.
- `src/features/animations.ts`: lifecycle cursor dan penghentian saat reduced motion berubah.
- `src/features/loader.ts`: tidak ada jeda artifisial setelah load.
- `scripts/prepare-hero.mjs`, `assets/optimized/`: pipeline dan turunan gambar.
- `package.json`, `package-lock.json`: Sharp serta paket font lokal sebagai development dependencies; tidak ada framework frontend tambahan.
- `public/licenses/`: lisensi kedua keluarga font yang didistribusikan.
- `tests/browser.cjs`, `tests/invariants.mjs`: regresi pembuka serta perlindungan konten/aset.
- `README.md`, laporan ini: panduan dan status tahap.

`style.css`, styling galeri, data alumni dan file aset asli tidak diubah. Tes membandingkan seluruh HTML mulai Hamasah hingga akhir terhadap baseline, selain memeriksa narasi hero dan data; semua lolos. Email yang belum terverifikasi tetap tidak diubah.

## Pengujian

- `npm run typecheck`: lulus.
- `npm run build`: lulus, Vite + TypeScript strict tetap digunakan.
- `npm test`: lulus; 42 nama, urutan, 15 wilayah (total 42), fallback, konten setelah hero, narasi hero, CSS lama, serta hash 8 aset asli tetap sama.
- `npm run test:browser -- --production`: Chrome headless pada **320, 390, 768, 1440 px**, tinggi 900 px. Tidak ada overflow horizontal halaman; teks H1 di dalam viewport; foto termuat dengan object-fit contain.
- Navigasi keyboard: skip link, Enter pada FAQ, Tab/Shift+Tab pada menu, Escape, background inert, pemulihan scroll dan fokus tujuan.
- Active indicator benar ketika masuk galeri dan dibersihkan ketika kembali ke hero; tombol kembali ke atas serta progress timeline/scroll tetap berfungsi.
- Font lokal termuat, slider next/previous, enam gambar galeri dan 15 label diagram tetap berfungsi.
- Reduced motion saat halaman terbuka menghentikan entrance/cursor; reduced motion saat initial load mempertahankan konten dan mematikan autoplay.
- JavaScript nonaktif, IntersectionObserver tidak tersedia, event load disupresi, dan exception startup yang sengaja disuntikkan: konten tersedia dan scroll tidak terkunci.
- Screenshot mobile, menu dan desktop diperiksa secara visual. Tidak ada exception JavaScript tak terduga pada rangkaian tes.

Browser yang diuji adalah Chrome desktop dengan viewport emulasi. Font Google/Maps bukan dasar verifikasi; belum dilakukan audit perangkat fisik, browser lain, screen reader, atau CWV lapangan. Tidak ada klaim skor Lighthouse.

## Hasil visual

- [Desktop 1440 px](test-results/stage3b-build-1440.png)
- [Mobile 390 px](test-results/stage3b-build-390.png)
- [Mobile 320 px](test-results/stage3b-build-320.png)
- [Tablet 768 px](test-results/stage3b-build-768.png)
- [Menu mobile](test-results/stage3b-menu-build-390.png)

Screenshot disimpan lokal dan diabaikan Git. Rerun tes browser untuk membuatnya ulang.

**Berhenti pada Tahap 3B.** Menunggu evaluasi navbar dan hero sebelum mengerjakan section lain pada Tahap 3C.
