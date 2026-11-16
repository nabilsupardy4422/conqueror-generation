# Tahap 2 — Migrasi Vite + Vanilla TypeScript

Tanggal: 16 November 2026.

## Hasil

Checkpoint Git sebelum migrasi: **7ff4068** (`Checkpoint stage 1 stabilization before TypeScript migration`). Migrasi selesai tanpa redesign, React, atau framework frontend tambahan. Hasil migrasi tersedia di working tree; checkpoint lama tetap dapat dirujuk melalui Git.

- Vite **8.3.8**, TypeScript **7.0.2**, `@types/node` **24.19.2**; versi dikunci melalui `package-lock.json`.
- `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, dan pemeriksaan fallthrough diaktifkan. Tidak memakai `any`, `@ts-ignore`, atau menonaktifkan strict untuk meloloskan migrasi.
- `AlumniName` dan interface readonly `AlumniLocation` menjaga bentuk data. Akses DOM memeriksa null dan event target; angka untuk atribut SVG dikonversi eksplisit menjadi string.
- Entry module menginisialisasi fitur setelah DOM tersedia. Callback timeline dibuat sebelum listener scroll didaftarkan.

## Berkas

- `script.js` diganti `src/main.ts`, `src/data/alumni.ts`, `src/types/alumni.ts`, dan 11 modul `src/features/` (lihat pohon struktur README).
- `index.html`: entry script menjadi module TypeScript; referensi komentar diperbarui. Konten, email, alt foto dan fallback Tahap 1 tetap sama.
- `style.css`: aturan galeri dipindahkan persis ke `src/styles/gallery.css` dan diimpor; breakpoint tetap di stylesheet utama.
- Ditambahkan `package.json`, lockfile, `tsconfig.json`, `vite.config.ts`, README, serta laporan ini.
- `tests/stage1.cjs` digantikan `tests/browser.cjs` untuk server Vite dev/preview; `tests/invariants.mjs` menambah pembandingan terhadap checkpoint.
- `.gitignore` mengecualikan `node_modules/`, `dist/`, dan hasil screenshot.

## Validasi

- `npm run dev -- --port 5173 --strictPort`: server siap di localhost.
- `npm run build`: TypeScript strict lulus; Vite berhasil menghasilkan `dist/`.
- `npm test`: 42 nama/urutan, 15 wilayah/total 42, fallback, konten HTML, email, aturan CSS, serta hash delapan foto/logo identik dengan checkpoint.
- Chrome headless pada dev dan build: lebar **320, 390, 768, 1440 px** (tinggi 900 px), tidak ada overflow horizontal dan judul hero berada dalam viewport.
- Interaksi: FAQ klik/Enter, status hidden/ARIA, menu mobile/Tab/Escape/tautan dan fokus kembali, slider next/previous, keenam foto galeri termuat, 15 label diagram, progress timeline/scroll, kembali ke atas, dan tahun footer.
- Fallback: tanpa JS; tanpa IntersectionObserver; event load disupresi; exception startup yang disuntikkan. Konten tetap tersedia dan scroll tidak terkunci.
- Reduced motion: reveal terlihat, counter benar, autoplay tidak berjalan. Tidak ada exception JavaScript tak terduga dalam tes.
- Screenshot diperiksa pada desktop/mobile, disimpan sebagai `test-results/stage2-{dev|build}-{width}.png`.

Output utama build: JavaScript **11.12 kB** (gzip **3.97 kB**), CSS **40.48 kB** (gzip **8.59 kB**). Ukuran logo asli tetap besar karena optimasi aset berada di luar migrasi ini.

Tes browser memakai font fallback dan memblokir Google Maps/font eksternal. Belum menguji browser lain, perangkat fisik, screen reader, Core Web Vitals, atau hosting produksi.

## Yang tetap terbuka

Teks email `conquerorgeneration@gmail.com` masih berbeda dari tujuan `conquerorgeneration@arh2lumut.id` di Kontak dan footer. Tidak ada perubahan atau tebakan alamat.

**Tahap 3 belum dimulai.** Arah A Living Digital Yearbook dicatat di README sebagai panduan redesign berikutnya.
