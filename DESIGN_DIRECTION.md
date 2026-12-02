# Conqueror Generation — A Living Digital Yearbook

**Tahap 3A: Creative Direction & Design Architecture**  
Tanggal: 16 November 2026  
Status: **Usulan untuk ditinjau; belum disetujui untuk implementasi.**  
Checkpoint Tahap 2: **`53325db`**, dibuat setelah `npm run build` lulus (termasuk TypeScript strict).

Dokumen ini adalah rencana. Tidak ada perubahan pada source desain, data alumni, foto, konten dokumentasi, maupun fitur yang berjalan. Seluruh perubahan visual dan interaksi di bawah baru dikerjakan setelah persetujuan pengguna.

## 1. Inti arahan

Website terasa seperti membuka buku tahunan angkatan: sampul yang tegas, foto yang memberi ruang bagi setiap wajah, halaman cerita yang tenang, lalu indeks orang dan kenangan yang bisa dijelajahi. Karakter premium datang dari keputusan komposisi, kualitas keterbacaan, dan ketelitian interaksi.

**Tiga pegangan:**

1. **Manusia lebih dulu.** Foto angkatan menjadi bukti kebersamaan di bagian awal; lambang menjadi penanda identitas yang jelas.
2. **Setiap bab punya irama.** Sampul fotografis → halaman editorial → kronologi → daftar angkatan → album dokumentasi → penutup personal.
3. **Gerak membantu memahami.** Tahun aktif, pembukaan foto, dan navigasi memberi orientasi; animasi dekoratif tidak bersaing dengan cerita.

### Moodboard verbal

- Sampul buku navy tua dengan judul tegas, lambang asli, garis emas tipis, dan ruang kosong yang disengaja.
- Halaman kertas ivory hangat; paragraf dengan panjang baris nyaman; judul serif seperti esai kenangan; nomor halaman kecil seperti penanda arsip.
- Bentangan foto kelompok dengan semua wajah tetap terlihat. Caption berada pada bidang terpisah, seperti catatan album yang ditulis dengan rapi.
- Pergantian bab terang–gelap secukupnya: ruang navy menandai identitas dan kebersamaan, bukan membungkus semua section dalam kotak.
- Nostalgia melalui foto, nama, ayat, dan kalimat asli. Tidak membuat tekstur usang palsu, tanggal baru, stempel arsip fiktif, atau kutipan tambahan.

**Bukan bagian dari arah ini:** template SaaS, kartu statistik sebagai pusat halaman, dashboard, emoji dekoratif, glow berulang, gradient ungu–biru, kaca transparan dominan, efek film pada wajah, atau reveal yang sama untuk seluruh halaman.

## 2. Audit tampilan dan implementasi saat ini

### Metode dan batas

- Membaca HTML, token/layout CSS, styling galeri, navigation, animations, testimonials, serta laporan Tahap 2.
- Build ulang berhasil. Audit browser atas build pada **390×900** dan **1440×900**, termasuk screenshot About, Timeline, Alumni, Gallery, Contact; meninjau hero dari screenshot Tahap 2. Bukti tersimpan lokal di `test-results/audit-*.png` dan `test-results/stage2-build-*.png` (diabaikan Git).
- Regresi otomatis dalam sesi audit lulus pada kedua ukuran: interaksi, fallback, reduced motion, dan tidak ada exception tak terduga. Ukuran 320/768 sudah diuji Tahap 2, bukan audit visual lengkap baru di sesi ini.
- Font eksternal diblokir oleh konfigurasi tes; penilaian bentuk huruf font web asli berasal dari deklarasi source, sedangkan screenshot memakai fallback. Peta terlihat pada sebagian capture; tampilan itu bukan verifikasi layanan eksternal. Belum ada pengukuran CWV lapangan, audit screen reader, atau tes perangkat fisik.

| Area | Temuan konkret | Dampak | Keputusan desain usulan |
|---|---|---|---|
| Hero | H1 besar terpusat, lambang transparan di belakang teks, glow, dua CTA dan statistik; tidak ada foto dokumentasi | Identitas terbaca, tetapi suasana angkatan belum terasa pada pembukaan | Sampul dua bidang: identitas dan foto angkatan utuh; tanpa teks menimpa wajah |
| Hirarki cerita | Ada 15 section; foto baru hadir setelah About, Lambang, Filosofi, Timeline, Alumni, Sebaran | Pengunjung harus melewati banyak materi sebelum melihat manusia dan kenangan | Foto angkatan diperkenalkan di hero; seluruh section dan anchor tetap dipertahankan |
| Tipografi | Plus Jakarta Sans, Inter, Space Grotesk, Amiri; banyak judul bold sans dengan frasa emas | Pembeda antara identitas, narasi, dan informasi kurang kuat | Sans untuk identitas/UI, serif untuk judul cerita, Amiri untuk Arab |
| Spacing | Banyak section memakai padding umum 80–160 px; di mobile 70 px; About menyisakan jeda besar antarkolom yang ditumpuk | Ruang terasa konsisten tetapi ritme bab kurang bervariasi | Tiga tingkat jarak: bab besar, narasi biasa, utilitas rapat |
| Tentang | Asimetri dua kolom sudah baik; paragraf pembuka besar dan panjang | Fondasi editorial sudah ada; mobile terasa padat | Pertahankan teks, perbaiki ukuran/measure dan jarak; jangan pecah semua menjadi kartu |
| Timeline | Garis tengah zigzag desktop, satu kolom mobile; seluruh milestone berbasis teks | Kronologi jelas, tetapi kurang terasa sebagai perjalanan yang dibaca | Rail tahun sticky desktop + narasi mengalir; mobile linear; tidak memalsukan foto periode awal |
| Alumni | Tiga kolom desktop, satu kolom mobile; semua 42 nama terbaca; panel dark berbatas dan watermark | Berfungsi, tetapi panjang dan tampak seperti daftar administratif | Tipografi indeks buku tahunan, garis seperlunya; tetap semua nama, urutan asli, tanpa avatar rekaan |
| Galeri | Kotak 200/180 px, object-fit cover, caption di dalam foto, zoom hover 1.08 | Wajah tepi terpotong; caption menutupi foto, khususnya mobile; belum ada pembesaran | Rasio asli, caption di luar foto, lightbox utuh dengan keyboard |
| Kontras | Emas #B8912E pada #FAFAF7 ≈ **2,82:1**; dipakai pada label kecil. Sebagian teks dark memakai opacity rendah | Kombinasi emas tersebut tidak memenuhi AA teks biasa; teks redup perlu pemeriksaan pasangan aktual | Pisahkan gold-text pada ivory dan gold-accent pada navy; hilangkan opacity untuk teks penting |
| Navigasi | Menu sudah mendukung inert, Tab, Escape dan fokus kembali; status aktif hanya warna; hamburger 34×24 px | Fondasi keyboard baik; target sentuh dan penanda aktif dapat diperjelas | Hit area 44×44, underline + aria-current, skip link, header solid |
| Motion | Reveal 1 detik dengan blur/translate dipakai luas; crest/glow/pulse/sweep berulang; cursor RAF berulang | Banyak gerak tidak menjelaskan konten; biaya paint/CPU perlu diukur | Motion berbeda per tujuan; observer aktif hanya saat relevan; parallax sangat terbatas |
| Reduced motion | CSS tersedia dan autoplay mengikuti perubahan preferensi; cursor/reveal membaca preferensi saat init | Pergantian preferensi saat halaman terbuka belum menghentikan loop cursor yang sudah dimulai | Semua subsistem motion membaca perubahan preferensi dan menghentikan RAF/timer |
| Loader | Aman terhadap scroll, tetapi masih menunggu 1,4 detik setelah load atau timeout 3,2 detik | Pengguna menunggu konten yang mungkin sudah siap | Pertahankan identitas loading sebagai indikator nonblocking; tidak menutup hero setelah siap |
| Kontak | Konten dan peta tersedia; peta/overlay dominan, terutama desktop | Aksi kontak kurang menjadi fokus | Layout penutup seperti halaman surat, kanal kontak lebih jelas; peta tetap tersedia |
| Performa | Dua logo PNG total sekitar 5,57 MiB; foto 80–169 kB; JS build 11,12 kB, CSS 40,48 kB | Aset logo menjadi sasaran optimasi lebih besar daripada mengganti stack | Turunan aset terukur, font lokal, ukuran gambar eksplisit; pertahankan vanilla TS |

Kontras 4,5:1 untuk teks biasa dan 3:1 untuk teks besar mengacu pada [WCAG Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Angka rasio warna di dokumen ini dihitung dari sRGB solid, bukan pengukuran semua elemen di layar.

## 3. Sistem warna dan design tokens

Palette mempertahankan navy–gold, dengan ivory sebagai ruang membaca. Gunakan warna solid; gradient hanya bila benar-benar diperlukan untuk pemisahan visual, tidak sebagai identitas utama.

| Token usulan | Nilai | Fungsi |
|---|---|---|
| `color-navy` | `#17233B` | Identitas utama, teks pada ivory, bidang alumni |
| `color-navy-deep` | `#101827` | Lightbox dan bidang penutup gelap |
| `color-paper` | `#F7F3EA` | Latar utama |
| `color-paper-alt` | `#EEE7DA` | Pembeda bab ringan |
| `color-muted` | `#526071` | Teks sekunder pada paper |
| `color-gold-text` | `#80601F` | Label/link emas pada paper |
| `color-gold-accent` | `#D5B56B` | Aksen, garis penting, teks pada navy |
| `color-muted-on-dark` | `#AEB8C8` | Caption/teks sekunder pada navy |
| `color-line` | `#D7CDBB` | Garis dekoratif pada paper; bukan batas kontrol esensial |
| `color-focus-light` | `#17233B` | Outline pada bidang terang |
| `color-focus-dark` | `#D5B56B` | Outline pada bidang gelap |

Pasangan solid terhitung: navy/paper **14,15:1**; muted/paper **5,80:1**; gold-text/paper **5,25:1**; gold-accent/navy **7,95:1**; muted-on-dark/navy **7,83:1**. Jangan menerapkan opacity pada pasangan teks tersebut. Pasangan lain, hover, disabled, border kontrol dan focus harus diuji saat implementasi.

CTA utama navy dengan teks paper; pada bidang navy gunakan paper atau gold-accent dengan teks navy. CTA kedua berupa link bergaris bawah yang tetap terlihat, bukan outline samar. Radius foto 2–4 px; kontrol 6–8 px; bentuk bulat dibatasi pada kontrol ikon. Hindari bayangan besar di semua panel.

### Tipografi

**Pilihan utama:** Plus Jakarta Sans untuk nama brand, UI, heading informasional dan body; **Source Serif 4** untuk heading naratif dan penggalan kenangan; Amiri tetap khusus teks Arab. Inter dan Space Grotesk dapat digantikan dalam implementasi yang disetujui untuk mengurangi jumlah keluarga font, tanpa mengubah teks. Source Serif 4 adalah pilihan visual yang diusulkan; uji specimen berisi judul asli sebelum mengunci aset font. [Referensi keluarga font](https://fonts.google.com/specimen/Source+Serif+4).

| Peran | Desktop | Mobile | Aturan |
|---|---|---|---|
| H1 brand | 72–104 px, sans 800 | 32–46 px, sans 800 | Dua baris; muat 320 px tanpa clipping, line-height 1,0–1,05 |
| H2 cerita | 42–64 px, serif 500/600 | 30–38 px | Line-height 1,12–1,2; tidak semua judul all caps |
| H3/informasi | 22–28 px, sans 600 | 20–24 px | Konsisten pada milestone dan utilitas |
| Lead | 21–24 px | 18–20 px | Maksimum 50–58 karakter per baris |
| Body | 17–18 px | 16–17 px | Line-height 1,65–1,75; maksimum 60–68ch desktop |
| Caption/UI | 13–15 px | 13–15 px | Tidak bergantung pada hover atau opacity |
| Kicker | 12–13 px | 12–13 px | Letter-spacing 0,08–0,12em, maksimal dua baris |
| Ayat Arab | 36–48 px | 28–34 px | Amiri, RTL, line-height 1,8–2; tidak dipecah sebagai animasi huruf |

Ukuran dalam rem/fluid clamp; user zoom tetap berfungsi. Fallback: sans sistem, Georgia untuk serif, serif yang mendukung Arab. Self-host WOFF2 setelah memeriksa lisensi; font-display swap, preload hanya font kritis. Brand tidak diganti menjadi logo tipografis baru.

### Spacing dan layout

- Skala jarak: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px; implementasi rem.
- Container utama maksimum 1280 px; bacaan 680–720 px; foto maksimum ukuran sumber yang masih tampak tajam. Tidak membesarkan berkas 1080 px menjadi wallpaper 4K.
- Gutter: 20 px pada 320–479; 24–32 px tablet; 48–64 px desktop.
- Grid kerja: 12 kolom desktop, 6 tablet, 4 mobile; grid hanya alat penempatan, bukan alasan menjadikan semua konten kartu.
- Jarak bab besar 96–128 px desktop / 64–80 mobile; narasi 64–96 / 48–64; utilitas 48–64 / 32–48.
- Breakpoint berdasarkan isi: sekitar 640 dan 1024 px; verifikasi 320, 390, 768, 1024, 1440. Sticky hanya ketika tinggi dan lebar cukup; semua kembali ke document flow saat sempit atau zoom.

## 4. Hirarki dan arsitektur konten

Hirarki pembukaan: **nama angkatan → foto kebersamaan → konteks pesantren/tahun → narasi asli → aksi → metadata 2023/42/5**. Foto di hero harus terlihat lebih awal, bukan sesudah semua CTA dan statistik.

Pertahankan seluruh 15 section dan ID: `hero`, `hamasah`, `about`, `crest`, `philosophy`, `timeline`, `names`, `sebaran`, `gallery`, `memories`, `stats`, `voices`, `faq`, `farewell`, `contact`. Footer dan seluruh tautan tetap tersedia. Urutan dasar tidak perlu dirombak untuk mencapai konsep: foto utama diperkenalkan pada hero, tetapi tetap ada di galeri lengkap.

Tidak menulis ulang narasi, nama, tanggal, angka kegiatan, caption dokumentasi, ayat, maupun testimoni. Catatan masalah isi dipisahkan dari keputusan desain. Teks UI baru terbatas pada kontrol yang diperlukan seperti buka/tutup foto, sebelumnya/berikutnya, dan jeda animasi; bukan cerita baru.

## 5. Arahan tiap section

| Section | Tujuan dan komposisi desktop | Adaptasi mobile | Gerak yang relevan |
|---|---|---|---|
| **Hero** | Sampul ivory; judul tegas kiri, foto `fotoangkatan.jpeg` kanan berasio asli, sekitar 5/7 kolom. Lambang asli kecil tetapi jelas dekat identitas; tidak di belakang paragraf. Metadata menjadi colophon, bukan kartu KPI | Judul → foto utuh → konteks/narasi → dua aksi asli → metadata. Tinggi mengikuti konten; tidak memaksa semua muat satu viewport | Satu transisi awal 350–450 ms untuk bingkai foto; H1 dan foto utama terlihat sejak render; tanpa parallax foto kelompok |
| **Tentang** | Halaman editorial asimetris: judul serif 4 kolom, narasi 7 kolom, ruang pemisah 1 kolom. Makna/Visi/Misi sebagai catatan berlabel dan garis tipis | Satu kolom, teks lengkap, lead lebih kecil dari desktop; jarak mengikuti paragraf | Garis pembatas dapat memanjang sekali 250 ms; teks tidak menunggu reveal |
| **Perjalanan** | Rail tahun dan judul sticky 3 kolom, narasi 8 kolom; tiap milestone memiliki ruang proporsional isi. Foto wisuda pada milestone kelulusan 2023; tahun awal tetap tipografis | Timeline vertikal linear; tahun melekat pada entri; foto 2023 mengikuti teks, bukan panel pinned | Progress garis dan penanda tahun aktif berdasarkan posisi baca; tidak scroll-jacking atau memaksa scroll horizontal |
| **Alumni** | Halaman navy seperti daftar angkatan buku tahunan: 42 nama, nomor kecil, tiga kolom dengan gutter cukup, tanpa avatar/kartu individual | Satu kolom; semua nama terlihat, tetap urutan sumber; tidak collapse atau virtualisasi daftar | Hover perubahan garis/latar sangat halus hanya sebagai umpan balik; nama bukan tautan palsu |
| **Dokumentasi** | Album dengan bentangan foto angkatan, pasangan wisuda, satu bentangan Arena Gembira, lalu pasangan rihlah. Ukuran bervariasi menurut rasio asli, caption di luar foto | Semua foto satu kolom dengan rasio asli, caption tetap terlihat, tombol buka foto dengan target sentuh jelas | Hover bingkai/caption, bukan zoom yang memangkas wajah; lightbox 180–240 ms |
| **FAQ** | Judul di kolom kiri, daftar pertanyaan berseparator kanan; bidang paper bersih, lebar baca 720 px | Satu kolom, tombol seluruh baris, minimum hit area 44 px | Ikon plus/minus 160 ms; panel terbuka tanpa animasi tinggi panjang; status ARIA tetap sinkron |
| **Kontak** | Halaman penutup seperti surat: judul dan teks asli kiri, kanal kontak rapi; peta sebagai informasi pendukung kanan. Identitas asli tetap hadir | Kanal kontak sebelum peta; peta proporsional dan tidak ditutup overlay besar | Underline link dan fokus; peta boleh dimuat mendekati viewport, fungsi peta/tautan tetap ada |

### Section pendukung tetap dipertahankan

| Section | Rancangan khusus |
|---|---|
| Hamasah | Jeda kontemplatif pada navy; ayat, terjemahan, sumber tetap lengkap. Tidak ada parallax, animasi kata, atau gambar di belakang ayat |
| Lambang | Pelat identitas: logo utuh satu sisi, penjelasan unsur sebagai anotasi rapi di sisi lain. Tidak memodifikasi komponen logo; mobile ditumpuk |
| Filosofi | Tujuh entri bernomor seperti daftar isi dengan lebar/ritme bervariasi; seluruh ikon/konten yang ada dipertahankan, bukan tujuh kartu identik |
| Sebaran | Diagram dan 15 label tetap ada; desktop berdampingan dengan legenda, mobile legenda lebih dahulu. Diagram punya viewport scroll tersendiri yang diberi nama dan bisa diakses keyboard; tidak menyebabkan overflow halaman |
| Kenangan | Susunan kutipan asli seperti halaman catatan: satu bentangan lebar diselingi dua kolom, mobile linear; tanpa kertas miring yang mengganggu baca |
| Statistik | Strip metadata tenang; semua angka dan label asli tetap. Count hanya sekali; tahun tetap statis 2023; reduced motion menampilkan nilai akhir |
| Testimoni | Satu kutipan besar dengan navigasi dan penanda posisi. Slider serta autoplay tetap ada, dengan tombol jeda/lanjut yang terlihat; hover/fokus/tab tersembunyi tetap menjeda |
| Farewell | Penutup navy dengan teks asli berukuran nyaman, signature dan ruang hening; lambang boleh kecil sebagai penutup, tanpa watermark yang mengganggu baca |
| Footer | Colophon terstruktur, semua link dan teks asli, kontras cukup; tidak mengulang hero besar |

## 6. Sistem fotografi dan integritas aset

| Aset asli | Peran usulan | Batas editorial |
|---|---|---|
| `fotoangkatan.jpeg` | Hero dan pembuka album | Semua orang serta papan angkatan tetap dalam frame |
| `wisuda.jpeg` | Penutup timeline 2023 dan album | Rasio panorama asli; jangan dipaksa menjadi portrait |
| `wisudawati.jpeg` | Pasangan wisuda dalam album | Kedudukan visual setara dengan foto wisuda santri |
| `arenagembira.jpeg` | Bentangan album yang lebih gelap dan ekspresif | Warna panggung asli; tidak ditambah glow/filter |
| `rihla.jpeg` | Pasangan perjalanan di album | Pertahankan kelompok dan konteks lingkungan |
| `rihlahwati.jpeg` | Pasangan rihlah dalam album | Jangan crop orang di tepi atau mengganti latar |
| Kedua logo PNG | Header, pelat lambang, loading/penutup sesuai fungsi | Bentuk, warna, tulisan dan proporsi asli |

Semua foto asli tetap tersedia di repo. Turunan ukuran/format baru dibuat sebagai file terpisah pada fase implementasi yang disetujui; tidak menimpa sumber, tidak generative fill, face restoration, penggantian wajah, recolor, atau penajaman AI. Gunakan rasio alami dan `object-fit: contain` ketika frame dibatasi. Periksa visual hasil kompresi pada wajah dan tulisan.

Foto 2022/2023 tidak dipasangkan sebagai bukti peristiwa 2017/2019/2021. Tidak ada gambar rekaan untuk mengisi kekosongan kronologi. Label tahun yang sudah ada tetap; validitas historisnya tidak diasumsikan telah diverifikasi hanya karena foto tersedia.

## 7. Interaksi dan motion principles

### Navigasi

- Header solid ringkas; lambang + wordmark asli. Tautan desktop tetap dapat diakses; menu mobile menampung semua anchor yang sudah ada.
- Tambahkan skip-to-content; indikator aktif berupa underline dan `aria-current`, bukan warna saja.
- Saat menu terbuka, fokus berada di menu/close control dan latar tidak interaktif. Escape menutup dan fokus kembali ke pemicu. Setelah memilih anchor, fokus dipindahkan ke heading tujuan dengan scroll-margin agar tidak tertutup header.
- Menu mobile maksimal transisi 220 ms. Kontrol 44×44 px minimum; tidak memerlukan hover untuk menemukan navigasi.

### Timeline dan parallax

- Rail desktop sticky di bawah header; aktif ketika milestone melewati area baca sekitar 35–55% viewport. Tahun aktif dapat diklik sebagai anchor biasa.
- Scroll normal selalu berlaku. Tidak mem-pin seluruh halaman, mengubah kecepatan roda mouse, atau membuat user menunggu animasi agar bisa maju.
- Progress menggunakan transform scaleY atau update terjadwal satu RAF; baca ukuran saat resize, hindari layout read/write setiap elemen pada tiap scroll.
- Parallax hanya pada elemen dekoratif nonfoto maksimal 8–12 px desktop; tidak pada teks, wajah, ayat, maupun logo informatif. Nonaktif pada mobile/reduced motion; berhenti ketika section offscreen atau tab tersembunyi.

### Lightbox galeri

- Thumbnail tetap link gambar sebagai fallback tanpa JS. Enhancement membuka dialog berlabel; gambar `contain`, caption asli, posisi “1 dari 6”, tombol tutup, sebelumnya, berikutnya.
- Enter membuka, Tab/Shift+Tab tetap dalam dialog, Escape menutup, fokus kembali ke foto pemicu. Arrow kiri/kanan opsional untuk ganti foto; tombol terlihat tetap tersedia.
- Latar inert saat modal aktif, scroll halaman dikembalikan ke posisi sebelumnya saat tutup. Klik backdrop dapat menutup, tetapi tidak menjadi satu-satunya cara.
- Swipe merupakan tambahan, bukan persyaratan; pinch zoom browser tidak diblokir. Tidak auto-advance, audio, atau zoom yang mengubah wajah.
- Gambar gagal dimuat: tampilkan pesan UI dan link sumber; kontrol tutup/berikutnya tetap berfungsi. Prefetch maksimal satu tetangga setelah dialog dibuka, bukan seluruh gambar resolusi besar saat page load.
- Pola fokus dan Escape mengikuti [WAI dialog modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

### Durasi dan fallback

| Jenis | Normal | Reduced motion |
|---|---|---|
| Hover/fokus kontrol | 120–160 ms, underline/border; translate maksimal 2 px | Warna/outline langsung; tanpa perpindahan |
| Menu/lightbox | 180–240 ms opacity | Langsung atau fade ≤100 ms |
| Sampul foto | Sekali 350–450 ms, perpindahan ≤8 px | Terlihat langsung |
| Timeline | Progress posisi baca, tanpa menghilangkan isi | Tahun/entri aktif langsung; tanpa scrub/parallax |
| Narasi dan ayat | Tampil statis; jangan blur teks | Sama |
| Counter dan slider | Counter sekali; autoplay bisa dijeda | Nilai akhir; autoplay mati, kontrol manual hidup |
| Cursor/loader existing | Cursor opsional pointer-fine, hanya aktif saat input; loader nonblocking | Cursor dekoratif mati; loader tidak menahan isi |

Easing default `cubic-bezier(.2,.7,.2,1)`; jangan bounce atau overshoot. Maksimum satu gerak dominan pada satu viewport. Prefer transform/opacity; hindari blur besar, filter berulang dan animasi layout. Semua motion yang berjalan harus dapat berhenti saat preferensi berubah, bukan hanya saat initial load.

## 8. Aksesibilitas dan performa

### Kriteria aksesibilitas implementasi

- Heading semantik satu H1, urutan H2/H3 jelas; DOM tetap mengikuti urutan baca. Semua 42 nama tersedia tanpa JS.
- Kontras teks biasa ≥4,5:1, teks besar ≥3:1; verifikasi semua state. Outline fokus 2 px dengan offset, tidak tertutup elemen sticky.
- Operasi penuh dengan keyboard: header, menu, anchor, lightbox, FAQ, slider, peta/tautan. Tidak ada fokus pada konten tersembunyi; tidak menambahkan tabindex pada nama noninteraktif.
- Zoom 200% dan reflow pada lebar 320 CSS px; pembesaran teks tidak memotong H1 atau kontrol. Header sticky dinonaktifkan jika menghabiskan viewport.
- Target sentuh proyek 44×44 px; jarak kontrol setidaknya 8 px. Caption dan status tersedia tanpa hover. Alt deskriptif dari Tahap 1 dipertahankan.
- Uji keyboard dan satu screen reader secara manual setelah implementasi, bukan menyimpulkan aksesibilitas hanya dari ARIA.

### Anggaran performa usulan, bukan hasil ukur saat ini

- Target CWV lapangan persentil ke-75 terpisah mobile/desktop: **LCP ≤2,5 s, INP ≤200 ms, CLS ≤0,1**, mengikuti [Web Vitals](https://web.dev/articles/vitals). Lab dipakai untuk diagnosis; hasil Lighthouse bukan pengganti data lapangan.
- JS aplikasi awal ≤30 kB gzip; CSS ≤20 kB gzip; font kritis ≤120 kB total; transfer first viewport mobile sasaran ≤500 kB setelah turunan aset siap. Anggaran dievaluasi dengan kualitas foto, tidak memaksa kompresi merusak wajah.
- Hero memakai `<picture>`/srcset ukuran sesuai sumber, eager dan fetchpriority high hanya untuk kandidat LCP; tidak memasang lazy pada foto hero. Ukuran width/height atau aspect-ratio dideklarasikan sejak awal.
- Foto lain lazy dan decoding async; ukuran 480/768/1080 bila sumber memungkinkan, tidak upscaling. Uji WebP/AVIF dengan fallback asli. Logo header memakai turunan kecil; logo besar baru diunduh ketika dibutuhkan.
- Tidak ada video autoplay, canvas/WebGL, scroll hijacking, maupun library animasi besar. Peta tetap lazy, area ukurannya dicadangkan agar layout stabil.
- Profil CPU saat scroll dan saat idle; hentikan RAF cursor/parallax ketika tidak digunakan. Cache geometry dan batasi listener. Gunakan konten HTML sebagai baseline bila JS gagal.

## 9. Arsitektur implementasi yang diusulkan

Tetap **Vite + Vanilla TypeScript strict**. Tidak ada alasan saat ini untuk React, backend, atau library motion tambahan.

- `src/main.ts`: orchestration ringan seperti saat ini.
- `src/features/navigation.ts`: refine fokus, active state, menu dan anchor.
- `src/features/timeline.ts` + `scroll.ts`: rail tahun, progress, callback terjadwal.
- `src/features/gallery.ts` baru: lightbox progressive enhancement; interface `GalleryItem` untuk src, alt, caption, sumber resolusi, dan trigger. Baca metadata dari HTML supaya tidak membuat dua versi caption.
- `src/features/animations.ts`: bagi berdasarkan fungsi, bukan menerapkan `.reveal-up` global. Modul `motion.ts` kecil dapat memusatkan preference dan cleanup RAF/timer.
- `alumni.ts`, `locations.ts`, `faq.ts`, `testimonials.ts`, `loader.ts`, `counters.ts`, `footer.ts`: dipertahankan dan disesuaikan hanya sejauh kebutuhan rancangan.
- CSS dapat dipisahkan ke tokens/base/layout/section pada saat implementasi; tidak sekaligus merombak semua selector sebelum layout pertama teruji.
- Turunan gambar ditempatkan terpisah dari aset asli. Manifest memastikan asal setiap turunan diketahui.
- Tes invariant data dan hash aset asli tetap. Snapshot HTML/CSS Tahap 2 yang sengaja berubah perlu diubah menjadi pemeriksaan konten semantik, anchor, caption, email, dan data; jangan sekadar menghapus tes yang gagal karena redesign.

## 10. Urutan implementasi setelah persetujuan

| Tahap | Deliverable | Kriteria selesai |
|---|---|---|
| **3A sekarang** | Audit, tokens, arsitektur dan arah dalam dokumen ini | Pengguna menyetujui arah atau memberi revisi; belum ada coding redesign |
| **3B fondasi + sampul** | Specimen font dengan teks asli, tokens, header, hero pada 390/1440, fallback 320; turunan foto/logo | Foto angkatan utuh, brand jelas, kontras terukur, konten tidak berubah; tinjauan visual sebelum meluas |
| **3C cerita + angkatan** | About, Hamasah, Lambang, Filosofi, Timeline, Alumni/Sebaran | Tiap bagian punya irama berbeda; semua anchor, 42 nama, 15 wilayah dan timeline asli tetap |
| **3D album + interaksi** | Album keenam foto, dialog lightbox, Kenangan, Statistik/Testimoni | Keyboard/sentuh lengkap, wajah tidak terpotong, slider existing tetap bekerja, motion bisa dijeda |
| **3E penutup** | FAQ, Farewell, Kontak, Footer | Kontak mudah ditemukan; seluruh isi/tautan asli ada; email tetap menunggu keputusan terpisah |
| **3F QA dan pengukuran** | Regresi, screenshot, keyboard/screen reader, profiling/Lighthouse, build | Lulus 320/390/768/1024/1440, zoom, reduced motion dinamis, tanpa JS, error gambar; tidak ada perubahan data/aset sumber |

Setiap tahap memakai perubahan kecil dan checkpoint sebelum perubahan besar. Kegagalan motion tidak boleh menyembunyikan teks atau mengunci scroll. Publikasi tidak termasuk cakupan ini.

## 11. Keputusan yang diminta

Persetujuan **arah utama**: sampul fotografis dengan foto angkatan utuh, palette navy–ivory–gold dengan emas teks khusus, Plus Jakarta Sans + Source Serif 4 + Amiri, komposisi tiap bab yang berbeda, serta timeline/lightbox ringan berbasis vanilla TS.

Persetujuan ini tidak memverifikasi fakta konten. Email Gmail vs tujuan domain pesantren, atribusi testimoni, dan tanggal dokumentasi tetap tidak diubah tanpa keputusan tersendiri. Semua fitur lama tetap menjadi bagian rancangan; tidak ada penghapusan yang diasumsikan.

**Gerbang kerja:** sesuai instruksi pengguna, coding redesign baru dimulai setelah rencana disajikan dan disetujui. Tahap 3A berhenti pada dokumen ini.
