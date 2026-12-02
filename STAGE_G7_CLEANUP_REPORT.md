# Stage G7 — Safe Legacy Cleanup

Tanggal: 3 Desember 2026. Branch feature/glass-edition.
Baseline e862f56; checkpoint sebelum perubahan: checkpoint/g6-before-g7.
Tidak ada redesign atau deployment.

## Kandidat sebelum penghapusan

| Kandidat | Bukti dan keputusan |
| --- | --- |
| assets/optimized/gallery/fotoangkatan-480.webp | SHA-256 identik dengan assets/optimized/angkatan-480.webp. Masih aktif via index.html/srcset dan manifest; hanya boleh dihapus setelah referensi/generator dipindah ke berkas kanonis |
| assets/optimized/gallery/fotoangkatan-768.webp | SHA-256 identik dengan assets/optimized/angkatan-768.webp. Syarat penghapusan sama; kedua canonical files sudah dipakai Hero/atmosphere |
| src/preview/ dan glass-lab.html | Pertahankan: entry Vite kedua aktif; CinematicHero juga diimpor opening utama |
| src/features/, style.css, src/styles/ | Pertahankan: controller vanilla dan stylesheet masih dipakai fallback/chunk gagal, serta section HTML yang belum React |
| tests/ dan seluruh laporan | Pertahankan: bukti historis/regresi, tidak disamakan dengan source runtime tak terpakai |
| public/licenses/ | Pertahankan: distribusi lisensi font melalui publicDir Vite |
| assets/fonts/amiri/Amiri-Regular.ttf | Pertahankan: sumber font/subsetting dan provenance, bukan file sampah meski runtime memakai WOFF2 |
| qrcode_379290151_72fd5ac4c4174e1f5de6d8943ea8e2a5.png | Tidak ditemukan referensi aktif; status sumber/arsip belum jelas. Pertahankan untuk pemeriksaan manual |
| dist/, node_modules/, test-results/ | Pertahankan: output lokal/dependency/bukti QA yang gitignored; tidak perlu penghapusan massal |

Daftar ini disusun sebelum penghapusan. Konsolidasi dua turunan tidak mengubah
foto asli atau piksel tampilan. Vite sudah memberi hash aset identik sehingga
penghematan repository tidak boleh diklaim sebagai penghematan bundle produksi.

## Dependency audit dan bukti

Audit meliputi file tracked/root, kedua HTML entry points, Vite/TypeScript config,
package scripts/lockfile, imports statis/dinamis, CSS @import/url, src/srcset HTML,
manifest, generator aset, tests, dokumentasi, dan public files.

`node scripts/audit-dependencies.mjs` menjalankan resolver Vite dengan write:false,
menyimpan graph 66 modul lokal di `test-results/g7-dependencies.json`. Semua file
source runtime terjangkau; yang tidak muncul pada graph runtime diperiksa terpisah:

- `src/types/alumni.ts`: import type oleh src/data/alumni.ts.
- `src/components/closing/types.ts`: import type oleh adapter/komponen closing.
- `src/components/memories/types.ts`: import type oleh adapter/komponen memories.
- `src/styles/gallery.css`: @import di baris pertama style.css, diproses CSS bundler.

Alur aktif: index.html → src/main.ts → opening/yearbook/memories/closing/FAQ islands,
dengan fallback src/features/*; glass-lab.html → src/preview/main.tsx → CinematicHero.
Opening utama juga memakai CinematicHero dan Preview.module.css. Nama folder
preview bukan bukti bahwa isinya tidak dipakai.

Dependencies dipertahankan: React/React DOM/Motion untuk runtime; Vite/TypeScript
serta tipe untuk build; fontsource dipakai foundation.css; sharp untuk generator
aset dan tes kesamaan piksel. Tidak ada paket dihapus atau diinstal.

## Penghapusan yang dilakukan

| File dihapus | Canonical file dipertahankan | Byte | SHA-256 keduanya sebelum penghapusan |
| --- | --- | --- | --- |
| assets/optimized/gallery/fotoangkatan-480.webp | assets/optimized/angkatan-480.webp | 41.786 | 924ea094b8a8352039805b1f41ecfbd24e98140828aa4ae68f8dfa30156e36f6 |
| assets/optimized/gallery/fotoangkatan-768.webp | assets/optimized/angkatan-768.webp | 87.350 | 90760ca88e1b7baa374c492db7262d2cd6c853a7d8598e0f7e3b16e649d41088 |

Total 129.136 byte (sekitar 126,1 KiB) di working tree. Git history tetap menyimpan
versi sebelumnya; ini bukan klaim ukuran history atau bundle ikut menyusut.

Urutan aman: checkpoint → catat kandidat/hash → ubah srcset index.html dan manifest
→ arahkan prepare-gallery.mjs ke path kanonis → cari ulang referensi aktif (nol
untuk kedua path lama) → hapus tepat dua file → build dan tes. Generator tetap
memproduksi seluruh enam dokumentasi, tetapi tidak menciptakan ulang dua duplikat.
Dokumentasi historis dan tes pembanding Git boleh menyebut path lama; itu bukan
referensi loading runtime.

## File/kelompok dipertahankan

- `index.html`, `glass-lab.html`, `vite.config.ts`, `tsconfig.json`, `package.json`,
  `package-lock.json`, `.gitignore`, `.gitattributes`: dua entry aktif dan konfigurasi.
- Seluruh `src/` (app, components, preview, features, design-system, data, types,
  styles), `style.css`: kode aktif, fallback, tipe dan CSS. Tidak menghapus section.
- Enam JPEG `assets/gallery/`, dua PNG logo `assets/logo-crest*.png`: data sumber.
- Seluruh aset optimized selain dua salinan di atas: referensi HTML/import,
  favicon, crest, variasi ukuran, manifest dan provenance generator.
- Seluruh `assets/fonts/`, `public/licenses/`: font sumber, font runtime dan lisensi.
- Seluruh `tests/`, `scripts/`, `README.md`, `DESIGN_DIRECTION.md`, dokumen
  arsitektur dan semua laporan tahap: pengujian/reproduksi/dokumentasi penting.
- File QR root: status sumber belum jelas, tidak dihapus.
- Generated directories di .gitignore dipertahankan; tidak ada recursive delete.

`GlassButton` masih diekspor oleh design-system dan tercatat dalam kontrak G1,
meski tidak ditemukan consumer aplikasi saat ini. Tidak diperlakukan sebagai
file legacy yang boleh dihapus; keputusan mengurangi API design-system ditandai
untuk review manual. Selektor CSS juga tidak dihapus hanya berdasarkan pencarian
teks, karena ada CSS Modules, kelas dinamis dan fallback tanpa JavaScript.

## File dimodifikasi/ditambahkan

- index.html: hanya srcset foto angkatan galeri diarahkan ke file identik kanonis.
- assets/optimized/gallery/manifest.json: dua path diselaraskan, data ukuran tetap.
- scripts/prepare-gallery.mjs: menghasilkan path kanonis untuk fotoangkatan.
- tests/invariants.mjs: mempertahankan pembandingan HTML dengan normalisasi sempit
  dua path; menambah pembandingan SHA dengan salinan pada e862f56 dan memeriksa
  seluruh path/byte dalam manifest. Tidak mengganti baseline data/aset asli.
- scripts/audit-dependencies.mjs: graph resolver Vite yang dapat dijalankan ulang.
- tests/g7-assets.cjs dan tests/g7-assets-checks.cjs: pemeriksaan aset produksi,
  kedua entry, lazy images, setiap section, overflow dan console.
- README.md dan laporan ini: dokumentasi cleanup.

## Validasi

- `npm run build`: lulus; termasuk TypeScript strict/typecheck; kedua entry dibuat.
- `npm test`: lulus 42 nama, 15 wilayah/total42, teks/HTML, foto/logo asli, piksel
  turunan G6, kesamaan byte canonical G7 dan seluruh aset manifest.
- `node scripts/audit-dependencies.mjs`: lulus sebelum/sesudah, 66 modul lokal.
- `node tests/g7-assets.cjs --production`: lulus kedua entry, gambar termuat,
  local resources, seluruh section yang mempunyai ID dan mobile overflow.
  58 aset dist/assets dikembalikan HTTP sukses dengan byte identik file build.
- Pemeriksaan gambar menunggu complete/naturalWidth dengan batas waktu; satu run
  awal terlalu cepat memeriksa lazy images. Setelah penantian kondisi selesai,
  pemeriksaan lulus tanpa perlu perubahan produk.

## Batasan dan keputusan manual

Tidak ada pengujian Safari/perangkat fisik baru. Google Maps/Google Fonts diblokir
pada regresi lokal; uptime eksternal dan akun Instagram tidak diverifikasi ulang.
Email tetap belum terverifikasi/tidak aktif. File QR, API design-system yang
terdokumentasi, dan keputusan memasukkan glass-lab dalam hosting tetap manual.
Tidak ada redesign, deployment, penghapusan data sumber, atau penghapusan tests.

Regresi `npm run test:browser -- --production` lulus pada 320, 390, 768, 1024,
1440px: navigasi/menu/skip link, milestone, search/reset, keenam dokumentasi,
lightbox keyboard/touch dan restore fokus/scroll, gambar gagal, no-JS, startup
error, missing IntersectionObserver serta reduced motion. Tidak ada exception
JavaScript tak terduga. Tidak ditemukan broken import atau missing asset.
