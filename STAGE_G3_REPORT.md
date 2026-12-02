# Stage G3 — Interactive Journey Timeline & Premium Alumni Directory

Tanggal laporan: 24 November 2026. Branch: feature/glass-edition.
Baseline G2.2: 733d822; checkpoint aman: checkpoint/g22-before-g3.
Status: implementasi selesai untuk evaluasi visual. G4 dan deployment tidak dilakukan.

## Cakupan dan integritas

Pekerjaan meneruskan perubahan G3 yang belum di-commit, tanpa mengulang migrasi
atau mengganti desain opening. Source Navbar, Hero, Hamasah, About, data alumni,
index.html, stylesheet legacy dan seluruh aset asli tetap dipertahankan.
Distribution, Gallery, FAQ, Maps, Contact dan Footer tidak di-redesign.

Adapter membaca lima milestone dari HTML asli: 2017, 2019, 2021, Ujian Akhir 2023,
dan Kelulusan 2023. Tanggal, judul, paragraf, alt text dan caption tidak dikarang.
Foto hanya dipasang pada milestone kelulusan, sesuai dokumentasi yang tersedia.
Kedua foto ditampilkan utuh dengan rasio asli dan object-fit: contain.
Direktori memakai ALUMNI_NAMES: tepat 42 nama unik, urutan dan ejaan sumber tetap.
Tidak ada foto profil, jabatan, lokasi pribadi atau biodata tambahan.

## Desain dan interaksi

- Timeline memakai tahun berukuran besar, komposisi bab asimetris, material glass,
  garis konektor emas dan dua foto kelulusan dengan ukuran berbeda.
- Progress terhubung langsung ke scroll melalui Motion useScroll. Milestone aktif
  mengikuti garis baca 45% viewport; indikator navigasi berpindah melalui Motion.
  State React hanya berubah ketika milestone aktif berubah.
- Navigasi milestone menggunakan anchor asli dan handler navigasi existing,
  termasuk pemindahan fokus. Desktop memiliki indeks sticky; mobile memakai
  indeks horizontal lokal dengan scrollbar, tanpa overflow dokumen atau scroll hijacking.
- Direktori berbentuk indeks tipografis dua kolom pada desktop dan satu kolom
  pada smartphone. Entri memiliki nomor sumber, garis pemisah dan respons hover/focus.
- Search real-time mengabaikan kapitalisasi dan spasi luar, menyorot kecocokan,
  serta mengumumkan jumlah hasil melalui live region. Hasil kosong memakai copy asli.
- ArrowDown dari search menuju hasil pertama; panah, Home dan End menelusuri nama.
  Reset mengembalikan seluruh nama dan fokus search; Escape pada search juga mereset.
- Motion menangani perpindahan layout hasil dan opacity singkat. Reduced motion
  menonaktifkan transform/animasi perpindahan; progress tetap memberi informasi posisi.
- Tidak ada parallax foto: framing wajah dan beban mobile diprioritaskan.

## Integrasi dan kepemilikan event

mountYearbook memvalidasi data sebelum mengganti isi dua host React. Snapshot HTML
tersedia untuk rollback kegagalan mount sinkron. Jika chunk gagal, controller
vanilla berjalan; tanpa JavaScript, HTML asli tetap terbaca lengkap.

main.ts memilih satu pemilik Timeline dan Directory: React berhasil berarti
initTimeline/initAlumni tidak dijalankan. Sinkronisasi angka alumni dipisahkan dari
controller pencarian. Handler anchor existing digunakan, tanpa handler klik global
baru. Resize/load listener dan ResizeObserver dibersihkan saat effect dilepas,
termasuk siklus React StrictMode; subscription Motion dikelola hook.

Perbaikan selama QA: referensi fokus hasil menggunakan identitas alumni, bukan
indeks filter yang dapat berubah; jarak live status dibetulkan dari konflik CSS
legacy; padding/border ID milestone 2019 legacy dinetralkan hanya di host React.

## Hasil pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| npm run typecheck (juga dijalankan oleh build) | Lulus |
| npm run build | Lulus production, kedua entry point |
| npm test | Lulus integritas nama, konten, kontak, HTML/CSS legacy dan 8 aset asli |
| npm run test:g3 | Lulus 320, 390, 768, 1024 dan 1440 px |
| npm run test:browser -- --production | Lulus lima viewport dan seluruh skenario regresi/fallback |
| npm run test:g21 pada integrasi G3 | Lulus lima viewport, velocity navbar, keyboard/menu, anchor, overlap, teks Arab dan reduced motion |
| git diff --check | Lulus; hanya pemberitahuan normalisasi LF/CRLF README |

Suite G3 memeriksa kesamaan lima milestone dengan HTML, foto lengkap, progress
monoton saat scroll, satu milestone aktif, anchor via keyboard, 42 nama unik,
search kapitalisasi/spasi, empty state, reset, roving focus, sentuhan reset mobile,
reduced motion, fallback ketika chunk yearbook diblokir, serta console/exception.
Tidak ditemukan overflow horizontal atau error console normal pada suite G3.

Suite regresi memeriksa pencarian, navigasi, gallery/lightbox keyboard dan touch,
pemulihan gambar gagal, fokus/scroll setelah dialog, FAQ, distribution, counter,
back-to-top, tanpa JavaScript, IntersectionObserver tidak tersedia, startup gagal,
dan reduced motion. Kegagalan yang sengaja disimulasikan dibedakan dari error normal.

## Screenshot

Capture browser asli tersedia di test-results (folder hasil uji diabaikan Git):

- g3-timeline-{320,390,768,1024,1440}.png
- g3-graduation-{320,390,768,1024,1440}.png
- g3-directory-{320,390,768,1024,1440}.png
- g3-search-{320,390,768,1024,1440}.png

Screenshot desktop 1440px serta mobile 320/390px sudah ditinjau. Ini adalah
viewport browser, bukan gambar dalam mockup smartphone. Bagian di luar viewport
bisa dijelajahi dengan scroll; foto tidak dipotong oleh container.

## File yang berubah

- src/main.ts — handoff React/vanilla yang saling eksklusif.
- src/features/alumni.ts — ekspor sinkronisasi jumlah tanpa memasang search handler.
- src/app/MotionProvider.tsx — fitur layout opt-in, default opening tetap.
- src/app/motion-layout-features.ts — lazy domMax dari dependency Motion existing.
- src/app/yearbook.tsx — adapter konten, validasi dan mount dua root.
- src/app/yearbook-hosts.css — isolasi host dan aturan legacy yang berbenturan.
- src/components/yearbook/Journey.tsx — timeline React dan model typed.
- src/components/yearbook/Directory.tsx — indeks nama dan search accessible.
- src/components/yearbook/Yearbook.module.css — visual responsif dua section.
- tests/g3.cjs, tests/g3-checks.cjs — harness dan pemeriksaan khusus G3.
- tests/g3-regression.cjs — regresi fitur existing dengan selector React/fallback.
- package.json — perintah test:g3 dan suite browser terbaru.
- README.md — petunjuk G3.
- STAGE_G3_REPORT.md — laporan ini.

## Performa dan batas verifikasi

Tidak menambah package, asset foto, animation loop manual atau scroll hijacking.
Geometri milestone disimpan dan diukur ulang ketika ukuran berubah. Foto lazy-load
memiliki dimensi intrinsik. Build menghasilkan chunk yearbook JS 8,68 kB (gzip
3,20 kB), CSS 11,22 kB (gzip 2,83 kB), dan fitur layout Motion 49,44 kB (gzip
15,33 kB), di samping runtime bersama. Angka ini bukan benchmark FPS/Core Web Vitals.

Browser QA memakai Chrome headless lokal dan emulasi viewport/touch. Safari,
perangkat fisik, screen reader aktual, GPU smartphone kelas rendah dan Core Web
Vitals lapangan belum diverifikasi. Layanan eksternal Google diblokir dalam QA
lokal. Tidak ada klaim verifikasi layanan tersebut. Persetujuan kualitas visual
akhir tetap menunggu evaluasi pengguna.

