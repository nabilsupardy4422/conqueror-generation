# G1 Visual Revision Report — Cinematic Editorial Glass

Tanggal: 17 November 2026. Branch: feature/glass-edition.
Baseline: 2278699; checkpoint/g1-before-cinematic-revision mempertahankan G1 sebelumnya.
Status: prototype revisi siap dievaluasi visual oleh pemilik; bukan persetujuan G2 atau deployment.

## Arah dan hasil visual

Specimen sebelumnya diganti dengan satu komposisi editorial: headline serif besar
di kiri, foto dokumentasi asli di kanan, serta panel identitas yang mengambang di
bawah bingkai foto. Navbar menggunakan permukaan transparan dengan refleksi tepi.
Background navy memakai turunan foto yang diburamkan sebagai atmosfer dan
pencahayaan gold; foto utama tetap utuh, tanpa tint atau crop wajah.

Glass memakai alpha 42%, backdrop blur, highlight tepi dan bayangan berlapis.
Fallback tanpa backdrop-filter lebih opak; reduced transparency memakai bidang
solid. Mobile mengurutkan headline, foto, panel identitas, lalu cerita dan CTA.
Screenshot 390px dan 1440px telah ditinjau langsung: teks terbaca, foto utuh,
panel tidak menutupi wajah, dan lapisan background terlihat melalui glass.

## Interaksi

- Tab Angkatan/Wisuda/Rihlah mengganti tiga foto dokumentasi asli berikut caption
  dan tahun dari konten existing. Arrow Left/Right, Home dan End mendukung keyboard.
- Tombol foto sebelumnya/berikutnya dengan target 44px.
- Fakta 42 alumni / 6 tahun / 2023 membuka kutipan existing, tanpa biodata rekaan.
- Motion for React: entrance singkat, crossfade foto, indikator tab/fakta berpindah,
  dan tap feedback. Parallax atmosfer maksimum 6px horizontal/4px vertikal hanya
  pada pointer mouse desktop. Foto utama tidak bergerak.
- prefers-reduced-motion meniadakan transform entrance/parallax/tap dan durasi
  transisi foto/indikator. Reduced transparency meniadakan blur panel.
- Preload foto mempertahankan foto terakhir ketika pemuatan belum selesai atau
  gagal; kegagalan memiliki pesan status. Tidak ada scroll lock.
- Tautan CTA dan logo menuju website existing; bukan fitur dummy.

## Validasi

- npm run typecheck: lulus strict TypeScript/TSX.
- npm run build: lulus, dua entry HTML; tanpa dependency baru.
- npm test: lulus integritas 42 nama, 15 daerah, teks, email, delapan aset asli,
  serta kesamaan HTML dan stylesheet website existing.
- npm run test:glass: Chrome production pada 320, 390, 768, 1024, 1440px.
  Pemeriksaan mencakup overflow horizontal, foto termuat, rasio foto awal,
  object-fit contain, fokus keyboard, tab, tombol sebelumnya/berikutnya,
  state fakta, dan foto tidak tertutup panel identitas.
- Reduced motion/transparency dan fallback FAQ existing saat chunk React
  diblokir: lulus. Tidak ditemukan exception JavaScript tak terduga.
- Regresi FAQ existing diperiksa pada kelima ukuran.

## File yang berubah

- src/preview/main.tsx — komposisi, state dokumentasi/fakta, Motion dan keyboard.
- src/preview/Preview.module.css — art direction desktop/mobile dan fallback.
- src/design-system/tokens.css — palette, transparansi, blur, depth.
- src/design-system/Glass.module.css — material glass dan feedback kontrol.
- src/design-system/Glass.tsx — GlassLink semantik dengan Motion.
- glass-lab.html — judul prototype.
- tests/glass.cjs — pengujian interaksi dan screenshot revisi.
- GLASS_EDITION_ARCHITECTURE.md, README.md — catatan arsitektur/prototype terbaru.
- G1_VISUAL_REVISION_REPORT.md — laporan ini.

## Screenshot

- test-results/g1-revision-full-1440.png
- test-results/g1-revision-full-390.png
- Tersedia juga ukuran 320, 768, 1024 dan capture viewport.
- Screenshot disimpan lokal di test-results yang diabaikan Git.

## Batas verifikasi

Pengujian browser menggunakan Chrome headless lokal, bukan perangkat iOS/Android
fisik atau Safari. Reduced transparency diuji melalui emulasi media Chrome.
Belum ada pengukuran Core Web Vitals lapangan, audit pembaca layar manual, atau
benchmark GPU pada smartphone kelas rendah. Jalur kegagalan pemuatan foto telah
ditangani di source tetapi belum diuji dengan simulasi jaringan gagal.
Prototype memerlukan JavaScript; noscript memberi tautan ke website original.
React/Motion menambah runtime: chunk shared runtime sekitar 68.5kB gzip,
preview sekitar 21.8kB gzip dan Motion features 17.3kB gzip. Hasil build bukan
jaminan performa perangkat nyata.

Website original, foto sumber, logo, data alumni, serta alamat email tidak
diubah dalam revisi ini. Laporan G1 awal dipertahankan sebagai riwayat.
Stage G2 dan deployment belum dilakukan. Evaluasi visual pemilik adalah langkah
berikutnya.

## Cleanup identitas setelah evaluasi pemilik

Label The Living / Glass Yearbook dan footer G1 / Visual prototype beserta tautan
Kembali ke website existing dihapus. Identitas bawah menjadi Alumni Ke-V /
Graduate 2023. Judul browser dan pesan noscript memakai bahasa final.
CTA dokumentasi menjadi Jelajahi Kenangan. Panel statistik mendapat refleksi
lebih lembut, border/indikator lebih tipis, alignment lebih dekat ke foto, dan
spacing lebih ringkas. Arah desain, foto, logo, serta website original tetap sama.

File cleanup: src/preview/main.tsx, src/preview/Preview.module.css,
glass-lab.html, dan laporan ini. Typecheck/build serta npm test lulus.
Chrome production lulus pada 320/390/768/1024/1440px, termasuk keyboard,
pergantian foto, fakta, reduced motion/transparency, dan fallback FAQ.
Screenshot desktop/mobile telah ditinjau:
test-results/g1-cleanup-desktop-1440.png dan g1-cleanup-mobile-390.png.
G2 belum dikerjakan.
