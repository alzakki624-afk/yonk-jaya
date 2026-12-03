# Bukti verifikasi dan batas pengujian

Pengujian awal: **30 November 2026**; revisi antarmuka awal diuji **1 Desember 2026**, dilanjutkan verifikasi kaca, sidebar dan keamanan pada **2?3 Desember 2026**, Windows, Node.js 24, PostgreSQL 17 lokal dan Microsoft Edge melalui Playwright. Hasil ini menunjukkan cakupan yang benar-benar diperiksa; bukan janji bebas seluruh cacat atau sertifikasi keamanan/aksesibilitas.

## Pemeriksaan sumber

- 156 berkas asli di `Dokumen Capstone` diperiksa; SHA-256 tidak berubah.
- Inventaris mencakup 315 entri sumber, anggota arsip dan media. Semua format yang tersedia diekstrak/dibaca tanpa kegagalan ekstraksi yang dilaporkan.
- 126 HTML cocok dengan anggota arsip Stitch, dikelompokkan menjadi 44 state responsif.
- Rekonsiliasi historis menghasilkan pendapatan Rp4.637.507.712, 7.770 nota, 57.174 unit dan profit kotor Rp1.227.867.712. Sebanyak 3.638 detail yatim dikeluarkan dari join; 205 stok historis negatif tetap dilaporkan sebagai masalah data.

Bukti: `audit/source-inventory.json`, `audit/source-integrity.json`, `audit/stitch-hash-comparison.json` dan `audit/data-validation.json`.

## Kode, data dan transaksi

| Pemeriksaan           | Hasil / cakupan                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript dan ESLint | Lulus; tipe route dibuat oleh `next typegen` agar checkout baru tidak bergantung pada folder `.next` lama                                                          |
| Build produksi        | Lulus, output standalone Next.js                                                                                                                                   |
| Unit/data             | 11 tes: KPI referensi, filter, asosiasi, total/diskon, minimum ongkos, stok, CSV, tanggal, role daftar dan hash password                                           |
| Integrasi PostgreSQL  | 12 tes: atomicity, stok terakhir, pembayaran ganda, idempotency, HPP, analisis, ongkos, NOTIFY/rollback, constraint, snapshot seluruh populasi, role dan tutup kas |
| Dependency audit      | 0 advisory pada hasil `npm audit` yang disimpan; berlaku untuk lockfile/tanggal ini                                                                                |
| Mode pengembangan     | Login, 6 KPI/8 visual dan SSE berhasil dijalankan lewat `npm run dev`                                                                                              |
| PWA produksi          | Cache hanya `/offline.html`; putus koneksi menampilkan pemberitahuan publik dan koneksi dapat dipulihkan                                                           |

Tes snapshot memasukkan 501 nota tambahan di database pengujian: daftar tetap dibatasi 500, sementara KPI menghitung seluruh populasi. Waktu 00.05 WIB ikut memeriksa batas tanggal UTC/WIB. Kategori pada nota lama tetap dapat dipilih setelah kategori katalog berubah.

## Alur antarmuka

12 kelompok alur berhasil dijalankan pada database `_ui_test` terpisah:

1. Login melalui formulir dan cookie HttpOnly/SameSite.
2. Penolakan akses tanpa sesi, Origin asing, role OWNER pada pendaftaran, dan eskalasi akses.
3. Tambah barang serta penerimaan yang mengubah stok/kas.
4. Nota barang+jasa → draf → pekerjaan selesai → pembayaran → nota/kembalian.
5. Pembaruan 6 KPI/8 bagian visual melalui SSE tanpa reload halaman analisis.
6. Enam KPI arsip tetap sesuai referensi DS.
7. Asisten fallback berlabel dan pertanyaan di luar konteks bengkel.
8. Kasir mobile, peringatan sebelum meninggalkan nota, dialog, fokus dan Escape.
9. Pindah rak, riwayat, peta rak dan edit barang.
10. Tambah montir, minimum Rp35.000 dan bonus.
11. Kas manual, rentang tanggal dan CSV.
12. Tutup kas dan penolakan pencatatan di periode tertutup.

## Responsivitas dan aksesibilitas

- Tema Clear: 9 tampilan × 4 lebar (1440, 834, 390, 320) = 36 kombinasi; tidak ada halaman meluber horizontal atau JavaScript runtime error.
- Akun publik: login, daftar dua langkah, lupa/reset sandi × 4 lebar = 20 state; tidak ada halaman meluber horizontal atau runtime error.
- Tema Tinted: 9 tampilan × 2 lebar (1440 dan 390) = 18 kombinasi; tidak ada overflow, temuan Axe atau runtime error.
- Total 74 kombinasi halaman/state diperiksa, termasuk 44 pemindaian Axe pada desktop/ponsel serta pemeriksaan dialog pada alur kasir. Axe memeriksa WCAG 2 A/AA dan 2.1 AA. Pemeriksaan otomatis tidak mencakup seluruh aturan, pengalaman screen reader, atau usability pengguna nyata. Label SVG grafik juga diperiksa secara visual dan diberi warna mengikuti tema.
- Motion menghormati `prefers-reduced-motion`; grafik mempunyai alternatif tabel. Screenshot galeri berasal dari aplikasi yang dirender; profil pada galeri menggunakan akun fixture.

Masalah yang ditemukan dan diperbaiki: overflow kasir 320px, perjalanan terlalu panjang menuju keranjang mobile, label form yang ikut membaca opsi datalist, kontras tab/tombol, area scroll yang tidak bisa difokuskan, pembacaan realtime yang bertumpuk, dan timeout ringkasan saat pengujian bersamaan. Ringkasan sekarang memakai batch `RepeatableRead` dan satu kueri agregat tujuh hari.

## Revisi 1 Desember 2026

Build produksi, TypeScript, ESLint, 11 tes unit/data, 12 tes PostgreSQL dan 12 kelompok alur di atas lulus setelah revisi. Audit dependency terbaru melaporkan 0 kerentanan. Semua 156 dokumen asli tetap memiliki checksum yang sama.

Lima kelompok pemeriksaan tambahan pada build produksi lulus:

1. Enam judul utama tanpa panah kembali.
2. Hero PNG asli termuat; navbar/tombol berbentuk kapsul; radius panel sesuai jarak padding + border; blur kartu 64px dan overlay modal 22px aktif pada build produksi.
3. Navigasi cekung dan filter status pada 1440, 834, 390 dan 320px; tidak ada tab yang terpotong.
4. Modal 320px: scrollbar tersembunyi, gulir mouse, fokus keyboard, tombol tutup dan Escape bekerja.
5. Enam KPI/delapan visual arsip, dua seri bulanan, donut, garis jam dan diagonal bundling; nol temuan Axe dan nol overflow pada Clear/Tinted × desktop/ponsel.

74 kombinasi halaman/state utama diuji ulang tanpa overflow atau runtime error. Ditambah 4 kombinasi grafik historis, total 78 kombinasi dengan 48 pemindaian Axe halaman, serta pemeriksaan dialog terpisah. Semua hasil tersimpan pada `audit/revision-validation.json` dan `audit/design-revision-report.json`; laporan UI/alur/tema/akun/produksi juga diperbarui. `chart-labels-report.json` dan `runtime-dev.json` tetap merupakan bukti pemeriksaan awal 30 November, bukan pemeriksaan baru.

Perbaikan yang ditemukan saat pengujian revisi: tab stok terpotong di 320px, nominal KPI panjang mendorong grid mobile keluar layar, tipe domain grafik perlu mengikuti tuple readonly Recharts, dan optimasi CSS membuang deklarasi blur standar bila urutan prefiks terbalik. Urutan deklarasi diperbaiki dan seluruh pemeriksaan UI diulang dengan blur aktif. Tes pemulihan PWA juga menunggu transisi streaming selesai agar tidak memilih dua elemen main sementara. Hasil render final diperiksa pada dashboard desktop, analisis kedua tema, grafik historis mobile, dan modal sempit. Detail implementasi pada [UI-REVISION](UI-REVISION.md).

## Verifikasi revisi kaca, sidebar dan keamanan - 3 Desember 2026

- Build produksi dan TypeScript lulus. Unit/data/keamanan sekarang 14 tes; 12 integrasi PostgreSQL lulus ulang setelah pengaturan antrean transaksi berubah. Audit dependency pada lockfile yang sama: 0 advisory. Pemeriksaan secret tidak menemukan nilai rahasia lokal dalam sumber yang akan dikemas.
- Dua belas kelompok alur transaksi dan lima kelompok desain lulus: SSE tetap memperbarui 6 KPI/8 visual, stok/pembayaran/tutup kas konsisten, hero asli dipakai dan judul utama tanpa panah kembali.
- Cekungan status: 3 modul x 2 tema x 10 lebar (320, 360, 390, 640, 768, 834, 1024, 1280, 1440, 1920) = 60 kombinasi lulus. Titik lengkung SVG diukur terhadap pusat kapsul, jarak 6px, border/padding, hitungan tiga digit dan keyboard; 12 pemindaian Axe panel tidak menemukan pelanggaran.
- Sidebar pesan: 2 tema x 4 lebar = 8 kombinasi lulus dengan 0 temuan Axe. Pengiriman pesan API, label fallback/di luar konteks, fokus, Escape, retry error 503 dan layar pendek 390 x 420 diperiksa. Scrollbar disembunyikan tanpa menghilangkan fungsi gulir.
- Mode pengembangan diuji ulang: login, cekungan tab, sidebar, 6 KPI/8 visual dan jeda stabil tanpa reload berulang lulus. `npm run dev` memakai Webpack setelah mode Turbopack memicu restart HMR berulang pada lingkungan Windows ini. Cache development lama dipertahankan terpisah, bukan data proyek. Bukti: `audit/runtime-dev-final.json`.
- Sebanyak 74 kombinasi halaman/state utama (36 Clear, 20 auth, 18 Tinted) diperiksa pada build produksi terbaru: 0 overflow dan 0 runtime error. Grafik historis diperiksa terpisah pada 4 kombinasi tema/ukuran. PWA produksi lulus dua kelompok pemeriksaan.
- Pengaitan akun montir lewat UI lulus pada 1440/834/390/320px dengan nol overflow/temuan Axe. Persetujuan akun, pembacaan SSR hanya satu profil, pelepasan hubungan, pencabutan sesi dan empty state berhasil. Bukti: `audit/account-privacy-report.json`.
- Role SQL runtime dapat membaca tabel aplikasi tetapi tidak dapat CREATE TABLE, TRUNCATE atau membaca tabel migrasi. Dua akun montir, akun tanpa hubungan, perubahan ID request, perubahan profil sendiri, modul terlarang dan sesi palsu diperiksa melalui API.
- Uji beban lokal: **100 akun bersesi berbeda, 100 SSE terbuka, 500 pembacaan API, seluruhnya HTTP 200**. p50 3842 ms; p95 4793 ms; total 19246 ms. Koneksi PostgreSQL yang diamati: 10 pool + 1 LISTEN. Lima stream tambahan memeriksa batas tab; stream keenam akun yang sama ditolak. Sesi yang dicabut menutup stream pada heartbeat berikutnya.

Uji awal beban menemukan P2028 karena batas tunggu transaksi bawaan 2 detik. Akuisisi diubah menjadi 10 detik, eksekusi tetap dibatasi 15 detik, dan error kapasitas yang dikenal menjadi 503/Retry-After. Seluruh 500 pembacaan berhasil pada pengulangan; tidak ada retry tersembunyi di klien penguji. Ini workload baca dengan fixture 211 produk/6 nota pada Windows lokal, bukan jaminan latensi VPS, 100 pembayaran simultan, soak test atau ketahanan terhadap DDoS.

Bukti tambahan: `audit/status-notch-report.json`, `audit/message-sidebar-report.json`, `audit/security-load-report.json`, serta laporan UI/tema/akun/produksi yang diperbarui. Seluruh 156 sumber asli masih sesuai checksum. Backup privat database lokal dibuat sebelum migrasi aditif User-Mechanic; tidak ada reset database operasional.

Push ke repository privat berhasil pada 3 Desember 2026. CI versi awal main (b181954) lulus, termasuk quality dan publikasi dua image Docker ke GHCR: [run 47043475994](https://github.com/alzakki624-afk/yonk-jaya/actions/runs/47043475994). Revisi terbaru diperiksa melalui [PR #1](https://github.com/alzakki624-afk/yonk-jaya/pull/1). Bukti lokal di atas tetap dibedakan dari hasil CI Linux dan deployment VPS. Proteksi branch privat belum tersedia pada paket akun ini (HTTP 403); repository tetap privat.

## Cara mengulang

```powershell
npm run check
npm run test:integration
npm run build
npm run test:e2e -- --full-ui
# Seluruh tes browser di atas dijalankan pada fixture terpisah.
# Untuk pemeriksaan manual server utama:
npm run start
# Terminal lain, server utama tetap aktif:
npm run test:ui
node scripts/check-auth-ui.mjs
node scripts/check-theme-ui.mjs
node scripts/check-runtime.mjs
```

Skrip UI memerlukan Edge atau `PLAYWRIGHT_CHANNEL` yang sesuai. Tes integrasi/E2E membersihkan fixture hanya pada database dengan akhiran `_test`; tidak menggunakan database operasional. Laporan terbaru muncul di `.work/qa`; salinan hasil rilis ada di `docs/audit`.

## Belum diverifikasi di lingkungan luar

Deployment VPS/HTTPS/Nginx, email SMTP sungguhan, izin Looker Studio, layanan model AE, perangkat fisik, Safari/Firefox dan penetration test belum dijalankan. Docker tidak tersedia pada komputer pengerjaan. File deployment dan kontrak integrasi disertakan, tetapi belum boleh disebut berhasil produksi.

ZIP/aset Jayatrack yang tidak tersedia tidak dapat diuji kesamaan pixel. Ilustrasi kini memakai hero-dashboard.png yang diberikan pengguna; avatar tetap inisial, sesuai UI-UX.md. Pengujian dengan PIC UMKM serta pengukuran hasil bisnis tetap perlu dilakukan tim sesuai DEMO.md.

## Pemeriksaan CI lintas lingkungan

Run awal PR menemukan race pada tes tema: HTML dibaca sebelum preferensi tema tersimpan dipulihkan setelah navigasi. Tes kini menunggu atribut tema sesuai keadaan sebelumnya sebelum menekan tombol; seluruh 60 pemeriksaan geometri tetap dijalankan. Job container menambahkan smoke test runtime PostgreSQL terisolasi melalui `scripts/check-container.sh`. Status terbaru tersedia pada PR #1 dan tab Actions.

## Pembaruan seluruh preview - 3 Desember 2026

Semua 74 PNG yang sebelumnya ada di `docs/previews` diambil ulang dari build aplikasi. Galeri sekarang berisi **119 screenshot**: halaman utama Clear/Tinted, autentikasi, kedua langkah daftar, nota, modal, analisis historis, sidebar dan cekungan status. Halaman utama dan autentikasi mencakup 320/390/834/1440px; preview tablet Tinted yang tertinggal sudah diganti. Tidak ada PNG lama yang tersisa menurut pemeriksaan waktu capture. Manifest menyimpan checksum setiap gambar, dimensinya, waktu capture dan checksum sumber aplikasi.

Suite penuh pada fixture lokal lulus: 36 state Clear + 36 Tinted + 20 autentikasi = **92 state**, 60 geometri cekungan, 8 sidebar, 4 ukuran pengaitan akun, alur bisnis dan PWA. Nol error runtime, overflow atau temuan aksesibilitas pada pemindaian yang dijalankan. Uji 100 sesi/100 SSE/500 pembacaan API kembali seluruhnya HTTP 200; p50 3104 ms, p95 4514 ms pada pengulangan ini. Batas workload tetap sama seperti penjelasan di atas.

Buka `docs/previews/index.html` untuk pencarian berdasarkan halaman, tema dan ukuran. Semua identitas berasal dari fixture sintetis. Jalankan `npm run test:e2e -- --full-ui`, kemudian `python scripts/gallery.py` untuk memperbarui galeri; jangan memakai database operasional untuk menghasilkan bukti publik. CI juga mengunggah galeri sebagai artifact `ui-previews`.
