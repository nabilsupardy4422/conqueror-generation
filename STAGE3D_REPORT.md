# Tahap 3D — Alumni Directory & Immersive Memory Gallery

Diselesaikan: **17 November 2026**. Implementasi lokal, Vite + Vanilla TypeScript strict. Tahap 3E belum dimulai.

## Baseline dan cakupan

DESIGN_DIRECTION.md, STAGE3C_REPORT.md, struktur source, serta perubahan Git ditinjau sebelum implementasi. Build dan tes integritas Tahap 3C dijalankan ulang dan lulus. Seluruh pekerjaan tersebut disimpan pada checkpoint **35010b4** (`Checkpoint verified stage 3C about and journey`).

Cakupan mengikuti permintaan terbaru: hanya direktori alumni dan galeri dokumentasi. Navbar, hero, About, Timeline, Sebaran, Kenangan, Statistik, Testimoni, FAQ, Footer, serta section lainnya dipertahankan. Tidak ada perubahan email yang belum diverifikasi, data alumni, cerita, wajah, logo, atau file foto asli. Dokumen arahan lama tetap menjadi catatan rancangan; persetujuan pengguna pada percakapan menjadi dasar implementasi.

## Direktori alumni

- Bidang navy solid, judul serif besar, narasi asli di sisi kanan, dan daftar bernomor seperti indeks buku tahunan. Tidak menggunakan avatar, biodata rekaan, kartu individual, watermark yang mengganggu teks, atau glassmorphism.
- Semua **42 nama** dan nomor mempertahankan urutan data asli. Tiga kolom pada desktop, dua pada tablet, satu kolom pada smartphone; pembacaan mengikuti urutan tiap kolom dari atas ke bawah.
- Pencarian langsung berdasarkan potongan nama, tidak peka huruf besar/kecil dan mengabaikan spasi tepi. Hasil tetap memakai nomor asli. Status hasil diumumkan melalui live region; tersedia empty state dan tombol Reset yang mengembalikan fokus ke input.
- Nama adalah teks dalam list semantik, bukan tautan palsu atau puluhan tab stop. Keyboard dapat mengakses pencarian dan Reset; daftar dapat dibaca dengan navigasi dokumen/teknologi bantu.
- Hover mengganti warna nama dan garis separator. Tidak ada animasi masuk berulang untuk 42 nama.
- Tanpa JavaScript, seluruh nama tetap tersedia dan kontrol pencarian yang belum aktif tidak ditampilkan.

## Album dan lightbox

Urutan album: foto angkatan sebagai bentangan pembuka, pasangan wisuda, Arena Gembira sebagai bentangan besar, lalu pasangan rihlah dengan posisi bertingkat. Urutan DOM sesuai urutan visual. Pada mobile, seluruh foto menjadi satu kolom dengan caption di luar gambar.

Semua **enam foto**, alt text, caption, dan tahun dari dokumentasi asli dipertahankan. Gambar memakai rasio sumber, dimensi eksplisit, `object-fit: contain`, lazy loading, dan async decoding. Tidak ada crop, recolor, pengubahan wajah, atau rekonstruksi foto. Hover hanya memberi umpan balik pada tanda buka foto; gambar tidak diperbesar hingga memotong subjek.

Lightbox memakai native modal dialog, dengan interface `GalleryItem` yang membaca metadata dari HTML:

- Enter atau klik membuka foto; fokus awal berada di tombol Tutup.
- Tombol sebelumnya/berikutnya dan panah kiri/kanan berpindah melalui enam foto, dengan urutan melingkar dan posisi “1 dari 6”.
- Tab/Shift+Tab tetap berada pada kontrol dialog; latar tidak interaktif melalui perilaku native modal.
- Escape, tombol Tutup, atau klik ruang kosong panggung menutup dialog. Fokus kembali ke pemicu dan posisi scroll dipulihkan.
- Swipe horizontal satu jari menjadi alternatif tombol. Pan vertikal dan pinch zoom browser tidak diblokir oleh `preventDefault`.
- Gagal memuat gambar menampilkan pesan dan tautan sumber asli; navigasi serta penutupan tetap bekerja. Request lama diabaikan saat pengguna berpindah cepat.
- Tautan “Buka foto asli” membuka sumber di tab baru. Tanpa JavaScript atau dukungan dialog, thumbnail tetap merupakan tautan foto asli.

Motion: fade modal 200 ms, fade foto 220 ms, hover 160 ms, serta garis caption yang memanjang sekali ketika foto memasuki viewport. Foto dan teks selalu terlihat tanpa menunggu observer. Reduced motion meniadakan animasi/transisi baru, termasuk jika preferensi berubah saat halaman terbuka. Tidak ada autoplay galeri, scroll hijacking, parallax wajah, atau dependency animasi.

## Aset dan build

`scripts/prepare-gallery.mjs` membuat turunan WebP 480/768 px dengan Sharp yang sudah terpasang. File disimpan terpisah di `assets/optimized/gallery/`; manifest mencatat asal, dimensi, dan byte tiap turunan. Enam varian 480 px berjumlah sekitar **242 kB**. Foto asli digunakan pada desktop dan lightbox; sumber responsif dipakai pada viewport sampai 1023 px. Pemilihan sumber aktual tetap bergantung viewport dan DPR browser.

Vite tidak otomatis menulis ulang `href` anchor foto biasa. Plugin kecil `gallery-original-links` pada `vite.config.ts` menyamakan href dengan URL `img.src` yang sudah diproses Vite. Ini memperbaiki tautan dalam hasil production, termasuk saat JavaScript tidak tersedia, tanpa menyalin ulang aset asli ke public.

Hasil build: JavaScript **16.83 kB / 5.74 kB gzip**, CSS **65.16 kB / 13.40 kB gzip**. Tambahan dibanding Tahap 3C sekitar 1.44 kB JS gzip dan 1.54 kB CSS gzip. Tidak ada package atau framework baru.

## File yang berubah

| File | Fungsi |
| --- | --- |
| `index.html` | Struktur indeks, kontrol pencarian, komposisi album, tautan gambar, picture dan dimensi |
| `src/features/alumni.ts` | Filter nama, status hasil, reset, semantik list |
| `src/features/gallery.ts` | Modul dialog type-safe, keyboard/sentuh, error dan pemulihan fokus/scroll |
| `src/main.ts` | Inisialisasi galeri |
| `src/styles/yearbook.css` | Styling terbatas pada direktori, album, dan dialog |
| `vite.config.ts` | Penyesuaian URL anchor foto pada build |
| `scripts/prepare-gallery.mjs` | Generator turunan tanpa crop |
| `assets/optimized/gallery/*.webp` | Dua belas turunan foto |
| `assets/optimized/gallery/manifest.json` | Catatan sumber dan ukuran turunan |
| `tests/browser.cjs` | Pencarian, modal, swipe, failure, no-JS, screenshot, regresi |
| `tests/invariants.mjs` | Perlindungan section lain, caption, foto, narasi, dan kode Tahap 3B/3C |
| `README.md` | Struktur dan petunjuk terkini |
| `STAGE3D_REPORT.md` | Laporan ini |

## Hasil pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run typecheck` | Lulus TypeScript strict |
| `npm run build` | Lulus production build |
| `npm test` | Lulus: 42 nama, 15 wilayah, fallback HTML, caption/tahun, alt text, narasi, area terlindungi dan hash delapan aset asli |
| `npm run test:browser -- --production` | Lulus Chrome headless pada **320, 390, 768, 1440 px** |
| Direktori | Pencarian mixed case/spasi, hasil kosong, Reset melalui keyboard, urutan nama asli |
| Album | Enam foto termuat, rasio utuh, tidak ada horizontal overflow yang terdeteksi |
| Lightbox | Enter, Tab/Shift+Tab, panah, tombol, Escape, fokus dan scroll kembali, siklus enam foto |
| Sentuh | Swipe teremulasi pada 390 px lulus |
| Kegagalan | Gambar diblokir, pemulihan lewat foto berikutnya, navigasi cepat tanpa gambar lama menimpa foto aktif |
| Reduced motion | Transisi modal/foto mati; regresi timeline, reveal, counter, autoplay dan perubahan preferensi runtime lulus |
| Tanpa JavaScript | 42 nama dan enam tautan tetap tersedia; setiap URL asli menghasilkan respons gambar yang berhasil |
| Regresi | Menu, skip link, navbar aktif, FAQ, slider, timeline, loading, tanpa IntersectionObserver, serta error startup tetap lulus |
| Error runtime | Tidak ada exception JavaScript tak terduga |
| `git diff --check` | Lulus |

Bug yang ditemukan selama QA dan diperbaiki: anchor aset production masih menunjuk path sumber, penutupan Escape perlu ditangani eksplisit, dan posisi scroll berubah pada ukuran tablet setelah modal ditutup.

## Bukti visual

Screenshot lokal di `test-results/` (diabaikan Git):

- `stage3d-alumni-{320,390,768,1440}.png`
- `stage3d-gallery-{320,390,768,1440}.png`
- `stage3d-lightbox-{320,390,768,1440}.png`
- `stage3d-album-1440.png`: bentangan album lengkap desktop.

Screenshot viewport menjadi acuan mobile. Capture section panjang dapat terpengaruh perubahan viewport virtual Chrome; tidak dipakai sebagai bukti reflow mobile. Screenshot desktop, mobile, dan varian foto yang terpakai ditinjau secara visual.

## Belum diverifikasi

Safari/Firefox, perangkat fisik iOS/Android, pinch zoom pada perangkat nyata, screen reader manual, pembesaran teks sistem, serta metrik lapangan CLS/LCP/INP belum diuji. Emulasi sentuh tidak menggantikan pengujian perangkat. Dimensi gambar dan ukuran bundle sudah diperiksa, tetapi tidak ada klaim kelulusan Core Web Vitals. Layanan peta dan font eksternal section lama diblokir pada tes lokal.

Implementasi tetap lokal dan belum dipublikasikan. Berhenti pada Tahap 3D untuk evaluasi pengguna sebelum Tahap 3E.
