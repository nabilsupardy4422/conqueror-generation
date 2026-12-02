# G1 Final Cleanup Report

Tanggal: 17 November 2026
Branch: feature/glass-edition
Checkpoint sebelum perubahan: 1e0f9f8 (seluruh hasil revisi sebelumnya tersimpan).
Status: cleanup G1 untuk evaluasi visual; G2 dan deployment tidak dilakukan.

## Perubahan

- Bingkai luar ganda dilepas, radius luar dan jarak tepi dikurangi. Komposisi
  navy/gold, headline serif, foto asli, dan transparansi tetap dipertahankan.
- Foto naik mendekati headline; ruang bingkai foto dan offset panel statistik
  diringkas. Panel statistik desktop sejajar dengan inset foto.
- Pada mobile panel statistik terpisah 12px dari bingkai foto. Tidak ada kontrol
  yang tertutup panel. Tablet 768px memakai komposisi satu kolom yang lapang.
- Caption, label, CTA, dan nama pesantren diperbesar. Angka statistik rata atas
  meskipun label membungkus. Area logo minimum 44px seperti kontrol lainnya.
- Label cohort yang berulang di bawah dihapus. Identitas sekolah menggunakan
  Pondok Pesantren Ar-Raudlatul Hasanah 2 Lumut, sesuai permintaan.
- Tidak ada istilah prototype/lab/Glass Edition/stage di teks pengunjung maupun
  judul browser. Nama file internal glass-lab.html tetap untuk menjaga rute.
- Material panel mempertahankan transparansi, reflection, blur dan shadow.
  Focus-within mendapat respons border setara hover. Bingkai foto mendapat
  fallback opak bila backdrop-filter tidak didukung.
- Motion entrance, crossfade, indikator, tap, dan parallax ringan tetap memakai
  implementasi yang ada; tidak ditambahkan efek dekoratif baru.

## File berubah

- src/preview/main.tsx
- src/preview/Preview.module.css
- src/design-system/Glass.module.css
- tests/glass.cjs
- G1_FINAL_CLEANUP_REPORT.md

## Pengujian

- npm run build, termasuk TypeScript strict typecheck: lulus.
- npm test: lulus integritas nama/data/konten/aset serta HTML/CSS website utama.
- npm run test:glass: Chrome production 320, 390, 768, 1024, 1440px.
- Ukuran 320/390 memakai mobile viewport dan touch emulation, bukan mockup.
  Tombol berikutnya juga diuji dengan touchStart/touchEnd.
- Keyboard ArrowRight, focus-visible, tab foto, tombol sebelumnya/berikutnya,
  state statistik, foto termuat utuh, serta tidak ada horizontal overflow diuji.
- Semua tombol/tautan diperiksa minimum tinggi 44px. Semua tujuan CTA/tautan
  merespons HTTP 200; fragmen about/gallery/names ada dalam HTML tujuan.
- Teks pengunjung diperiksa bebas label eksperimen.
- Reduced motion/transparency dan fallback FAQ utama saat chunk React diblokir
  diuji. Console error sebelum simulasi kegagalan dan exception JavaScript
  diperiksa.
- Perbaikan dari pengujian: target logo mobile semula 40px dinaikkan menjadi
  44px; angka statistik disamakan alignment ketika label membungkus.

## Screenshot

- test-results/g1-final-full-1440.png
- test-results/g1-final-full-390.png
- Ukuran 320/768/1024 serta capture viewport tersedia dengan pola nama yang sama.
- Screenshot lokal diabaikan Git. Desktop/mobile ditinjau secara visual.

## Batas verifikasi

Emulasi Chrome bukan pengujian perangkat fisik atau Safari. Belum dilakukan
audit pembaca layar manual, pengukuran Core Web Vitals lapangan, atau benchmark
GPU smartphone kelas rendah. Fallback tanpa backdrop-filter diperiksa di source;
jalur reduced transparency diuji di browser. Penilaian akhir art direction
memerlukan evaluasi pemilik, bukan sekadar hasil build.

Tidak ada perubahan pada website utama, foto sumber, logo, nama alumni, fakta
angkatan, atau alamat email. File laporan lama dipertahankan.
