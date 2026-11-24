# Stage G5 — FAQ, Contact, Google Maps & Cinematic Footer

Tanggal: 25 November 2026 (Asia/Jakarta).
Branch: `feature/glass-edition`.
Baseline: `46d9f04`; checkpoint aman: `checkpoint/g4-before-g5`.
Lingkup: G5 saja. Tidak ada deployment atau pekerjaan G6.

## Hasil desain

### FAQ

Empat pertanyaan asli berada dalam satu bidang kaca dengan pembagian garis,
penomoran, judul editorial di sisi kiri dan aksen gold untuk jawaban aktif.
Mobile memakai satu alur baca dengan kontrol selebar bidang. Tidak ada empat
kartu besar identik. Jawaban membuka/menutup melalui transisi tinggi Motion
240ms; konten asli dan ID pertanyaan/jawaban tetap digunakan.

Enter/Space mengikuti perilaku button native. Arrow Up/Down berpindah pertanyaan,
Home/End menuju awal/akhir. `aria-expanded`, `aria-controls`, region berlabel,
`aria-hidden` dan `inert` menjaga status serta konten tertutup. Outline fokus
terlihat; reduced motion meniadakan durasi transisi. CSS animasi legacy pada
jawaban dinonaktifkan hanya di host G5 agar tidak bertabrakan dengan Motion.

### Contact

Judul “Mari terhubung” dan teks asli menjadi pembuka asimetris. Satu panel kaca
menyatukan Instagram angkatan, informasi reuni asli dan status email. Refleksi
tepi dan kedalaman berasal dari primitive GlassPanel existing; transparansi
berkurang pada browser tanpa backdrop-filter atau preferensi reduced transparency.
Hover CTA bergeser hanya 3px dan dihilangkan saat reduced motion.

Instagram tetap menuju URL sumber `graduation05.rh2`, termasuk query aslinya.
Tidak ada akun, nomor telepon atau informasi reuni baru yang dibuat. Kepemilikan
akun Instagram tidak diverifikasi secara independen pada tahap ini.

**Email masih belum terverifikasi:** teks sumber adalah
`conquerorgeneration@gmail.com`, sedangkan tujuan mailto sumber adalah
`conquerorgeneration@arh2lumut.id`. G5 tidak memilih salah satunya. Contact dan
footer menampilkan “Email · menunggu verifikasi”; detail mengungkap kedua nilai
serta catatan sumber. Tidak ada mailto aktif pada UI React G5. HTML fallback
historis tetap persis seperti checkpoint, termasuk perbedaan dan catatan tersebut.

### Return to our origin

Judul “Tempat semuanya bermula” menghubungkan alamat dengan peta. Peta dibingkai
bersama informasi lokasi berbahan kaca, ditempatkan di bawah kanvas agar tidak
menutupi atribusi dan kontrol Google. Mobile memakai alur alamat → peta → kartu
lokasi. Area peta mempunyai tinggi tetap sehingga loading tidak menggeser layout.
Reveal opacity 400ms dijalankan sekali; tidak ada parallax, loop atau scroll hijack.

Embed dan tautan lokasi asli dipertahankan. CTA petunjuk arah memakai Google Maps
Directions URL dengan nama pesantren dan wilayah sumber, tanpa koordinat tebakan,
API key, API berbayar atau library peta tambahan.

Identitas lokasi dicocokkan dengan [portal resmi pendaftaran pesantren](https://daftaronline.raudhah.ac.id/),
yang mencantumkan Raudhah Lumut di Kampung Mandailing, Kelurahan Lumut,
Kecamatan Lumut, Kabupaten Tapanuli Tengah. [Riwayat resmi cabang Lumut](https://raudhah.ac.id/ar-raudlatul-hasanah-2-lumut)
menjadi rujukan tambahan. Screenshot Google Maps live pada 1440 dan 390px
memperlihatkan pin bernama **Pesantren Ar-Raudlatul Hasanah 2** di Lumut, sesuai
identitas lokasi sumber. Ini verifikasi nama/alamat pada layanan, bukan survei GPS.

Setelah handoff React, iframe baru dibuat saat “Tampilkan peta” dipilih. Loading
status, timeout 10 detik, retry dan tombol “Peta tidak tampil?” tersedia. Alamat
dan petunjuk arah selalu dapat digunakan. Karena iframe cross-origin dapat
mengirim load bahkan saat halaman error, state `frame` tidak diklaim sebagai
verifikasi sukses layanan. Styling internal Google Maps tidak diubah; warna,
pin, kontrol, atribusi dan perilaku internal tetap milik Google.

### The final chapter

Lambang asli dan identitas Conqueror menjadi signature penutup. Kalimat
“Enam tahun. Satu perisai. 42 saudara yang tak pernah benar-benar berpisah.”
diambil dari timeline existing, diikuti tagline, navigasi dan ayat footer asli.
Tidak ada cerita atau ayat yang dibuat ulang. Font Arab memakai aset lokal
Conqueror Amiri yang sudah tersedia. Footer mobile memiliki navigasi dua kolom,
status kontak, penutup Arab dan tautan kembali ke awal yang tetap mudah dibaca.

## Keamanan integrasi

- Navbar, Hero, Hamasah, About, Timeline, Directory, Constellation dan Gallery
  tidak diedit. Seluruh foto, logo, nama dan data asli dipertahankan.
- Adapter membaca konten sumber sebelum React mengambil alih. FAQ membersihkan
  controller vanilla sebelumnya; WeakMap mencegah root ganda. Contact/footer
  mempunyai guard handoff dan snapshot pemulihan pada kegagalan mount sinkron.
- `initFooter` hanya berjalan ketika closing React gagal. Tidak ada listener
  global, requestAnimationFrame manual atau interval baru. Timer peta dibersihkan.
- React StrictMode tetap aktif. Tidak ada dependency, framework atau font baru.
- Tanpa JavaScript, HTML asli tetap terbaca. Chunk closing/FAQ yang gagal memuat
  mempertahankan fallback legacy. Browser tanpa IntersectionObserver melewati
  reveal lokasi dan tetap menampilkan konten.

## Pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript strict (`npm run typecheck`, juga dalam build) | Lulus |
| Production build dua entry point | Lulus |
| `npm test` | Lulus kesamaan HTML/CSS, 42 nama, lokasi, kontak dan 8 aset asli |
| `npm run test:g5` | Lulus 320, 390, 768, 1024 dan 1440px |
| `npm run test:browser -- --production` | Lulus regresi lima viewport dan skenario kegagalan |
| `npm run test:g4` | Lulus lima viewport, lightbox, foto gagal dan fallback memories |
| `npm run test:g21` | Lulus lima viewport, velocity navbar, menu, overlap dan reduced motion |
| Peta Google live desktop/mobile | Frame tampil; pin bernama ditinjau pada kedua screenshot |
| Review visual | FAQ, Contact, Footer 320/390/1440 dan peta live ditinjau langsung |

G5 checks mencakup teks FAQ persis sumber, satu jawaban aktif, tinggi jawaban
benar-benar terbuka setelah animasi, Arrow/Home/End/Enter, status email native
`details`, tidak adanya mailto G5, tautan sosial/lokasi, semua anchor footer valid,
tahun dinamis, timeout peta 10 detik, retry, fallback manual, reduced motion,
chunk gagal dan tidak adanya horizontal overflow. Console error/exception kosong
pada alur normal G5. Browser menunggu kondisi akhir animasi, bukan mengasumsikan
semua frame headless selesai dalam satu fixed delay pendek.

Regresi meliputi navbar/menu/skip link, milestone, search/reset 42 nama, enam foto,
keyboard/swipe lightbox, restore fokus/scroll, gambar gagal, no-JS, reduced motion,
startup error dan browser tanpa IntersectionObserver. Kondisi IntersectionObserver
hilang mengungkap error reveal lokasi saat QA; guard diperbaiki dan regresi ulang
lulus. Error startup sengaja diinjeksi pada satu skenario dan dihitung terpisah.

Tidak ada requestAnimationFrame atau interval G5 baru. Build menempatkan closing
pada chunk sekitar 8.30kB (2.95kB gzip), FAQ sekitar 3.23kB (1.45kB gzip), dan CSS
G5 bersama sekitar 12.10kB (2.96kB gzip). Runtime React/Motion existing digunakan
ulang; angka ini ukuran artefak, bukan pengukuran Core Web Vitals.

## Screenshot

Artefak lokal berada di `test-results/` (diabaikan Git seperti tahap sebelumnya).

| Section | Desktop 1440px | Mobile 390px |
| --- | --- | --- |
| FAQ | [Desktop](test-results/g5-faq-1440.png) | [Mobile](test-results/g5-faq-390.png) |
| Contact dan lokasi idle | [Desktop](test-results/g5-contact-1440.png) | [Mobile](test-results/g5-contact-390.png) |
| Peta Google live | [Desktop](test-results/g5-map-live-1440.png) | [Mobile](test-results/g5-map-live-390.png) |
| Footer | [Desktop](test-results/g5-footer-1440.png) | [Mobile](test-results/g5-footer-390.png) |

Screenshot FAQ/contact/footer/fallback juga dibuat pada 320, 768 dan 1024px.
Peta live diambil dari browser sebenarnya, bukan mockup atau render buatan.

## File yang berubah

- `src/main.ts`: handoff closing dan guard controller footer.
- `src/app/mount.tsx`: layout dan host FAQ; konten tetap dari HTML.
- `src/components/faq/Faq.tsx`: accordion Motion, ARIA dan keyboard.
- `src/app/closing.tsx`: adapter konten dan roots contact/footer.
- `src/app/closing-hosts.css`: isolasi stylesheet host G5 dari CSS legacy.
- `src/components/closing/types.ts`: interface konten.
- `src/components/closing/Contact.tsx`: contact dan status email.
- `src/components/closing/LocationMap.tsx`: loading/retry/fallback dan tautan arah.
- `src/components/closing/FinalChapter.tsx`: footer berbasis konten asli.
- `src/components/closing/Closing.module.css`: komposisi responsif G5.
- `tests/g5.cjs`, `tests/g5-checks.cjs`: test interaksi/screenshot G5.
- `tests/g5-regression.cjs`: regresi existing dengan kontrak FAQ G5.
- `tests/g5-map-live.cjs`, `tests/g5-map-live-checks.cjs`: review peta online.
- `package.json`: test:g5 dan test:browser terbaru; dependency tidak berubah.
- `README.md`, `GLASS_EDITION_ARCHITECTURE.md`, `STAGE_G5_REPORT.md`: dokumentasi.

## Batas verifikasi

- Pengujian menggunakan Chrome headless lokal dan emulasi mobile/touch, bukan
  perangkat Android/iOS fisik. Safari, Firefox dan pembaca layar fisik belum diuji
  pada G5. Keyboard dan atribut aksesibilitas diperiksa secara otomatis.
- Ketersediaan Google Maps bergantung jaringan/layanan eksternal. Peta live berhasil
  saat review; bukan jaminan uptime. Tidak ada klaim modifikasi styling internal.
- Email memerlukan konfirmasi pemilik. Tidak ada pengiriman email/pesan sosial.
- Tidak ada pengukuran lapangan Core Web Vitals atau klaim skor Lighthouse. Peta
  dimuat atas permintaan, dimensi stabil dan aset/font existing digunakan ulang.
- Persetujuan visual akhir tetap menunggu evaluasi pengguna. G6 dan deployment
  tidak dijalankan.
