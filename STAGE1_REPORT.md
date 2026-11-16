# Tahap 1 — Bugfix dan stabilisasi

Tanggal: 16 November 2026. Tidak ada migrasi TypeScript, framework baru, atau redesign.

## Backup

Working tree awal bersih pada commit `e0509cd`.
Backup sebelum perubahan (HTML, CSS, JS, seluruh assets):
`C:\Users\MYBOOK~1\AppData\Local\Temp\Conqueror-stage1-20261116-195903.zip`.
Backup berada di folder sementara; pindahkan ke penyimpanan permanen bila diperlukan.

## Perubahan

- `index.html`: tahun statis 2023; penanda jumlah alumni; fallback 42 nama dan 15 wilayah; relasi ARIA FAQ/menu; alt lima foto dikoreksi setelah inspeksi visual; loader tersembunyi secara default.
- `script.js`: jumlah alumni dari `ALUMNI_NAMES.length`; tahun tidak memakai format ribuan; loader tidak mengunci scroll dan memiliki timeout/cleanup error; menu mendukung Escape, pengelolaan fokus, Tab, inert, dan resize desktop; FAQ menggunakan hidden; reveal dan observer memiliki fallback; slider berhenti saat fokus, hover, tab tersembunyi, atau reduced motion.
- `style.css`: reveal terlihat tanpa JS; menu tertutup tidak dapat difokuskan; jawaban FAQ terbaca tanpa JS; penyesuaian judul pada layar kecil dan pembungkusan email panjang.
- `tests/stage1.cjs`: regresi browser memakai Node dan Chrome terpasang tanpa dependensi npm. Jalankan `node tests/stage1.cjs`; gunakan `CHROME_PATH` bila lokasi Chrome berbeda.
- `.gitignore`: mengecualikan screenshot hasil uji lokal di `test-results/`.

Seluruh nama, urutan alumni, data 15 wilayah (total 42), foto, dan logo tetap identik dengan sumber awal. Fallback HTML menyimpan salinan data untuk kondisi tanpa JS; bila data diperbarui kelak, sinkronkan fallback juga. Pengujian memeriksa kesamaan nama fallback dengan sumber JS.

## Hasil pengujian

- `node --check script.js`: lulus.
- `git diff --check`: lulus.
- Perbandingan array ALUMNI_NAMES/ALUMNI_CITIES terhadap Git HEAD: identik; aset tidak berubah.
- Chrome headless: 320, 390, dan 1440 px, tinggi 900 px; tidak ada overflow horizontal; judul hero berada dalam viewport.
- Tahun 2023, total 42, render 42 nama/15 wilayah: lulus.
- FAQ buka/tutup satu panel, navigasi slider, menu mobile buka/tutup melalui tautan dan Escape serta fokus kembali: lulus.
- JavaScript nonaktif: nama/wilayah/FAQ/reveal terbaca, loader tersembunyi, scroll tidak terkunci.
- IntersectionObserver tidak tersedia dan event load disupresi: fallback loader, scroll, dan FAQ lulus.
- Reduced motion: reveal terbaca, counter benar, autoplay tidak berjalan.
- Simulasi exception saat startup: konten/FAQ tetap terlihat dan scroll tidak terkunci. Tidak ada exception JavaScript pada skenario normal; exception yang sengaja disuntikkan terdeteksi sesuai harapan.
- Screenshot: `test-results/320.png`, `390.png`, `1440.png`.

Tes lokal memblokir font Google dan iframe Google Maps; pengujian tidak membuktikan koneksi layanan eksternal, font online, hosting produksi, Core Web Vitals, screen reader, atau perangkat fisik. Koneksi CDP browser membutuhkan eksekusi di luar sandbox pada lingkungan ini.

## Belum terverifikasi

Email di bagian Kontak dan footer masih menampilkan `conquerorgeneration@gmail.com`, sedangkan href mengarah ke `mailto:conquerorgeneration@arh2lumut.id`. Source tidak memberikan bukti alamat yang benar. Keduanya sengaja belum diubah; pemilik perlu menentukan alamat yang sah.

Tahap 2 belum dimulai.
