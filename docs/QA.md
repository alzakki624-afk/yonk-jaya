# Bukti verifikasi dan batas pengujian

Tanggal pengujian: **30 November 2026**, Windows, Node.js 24, PostgreSQL 17 lokal dan Microsoft Edge melalui Playwright. Hasil ini menunjukkan cakupan yang benar-benar diperiksa; bukan janji bebas seluruh cacat atau sertifikasi keamanan/aksesibilitas.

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

## Cara mengulang

```powershell
npm run check
npm run test:integration
npm run build
npm run test:e2e
npm run start
# Terminal lain, server utama tetap aktif:
npm run test:ui
node scripts/check-auth-ui.mjs
node scripts/check-theme-ui.mjs
node scripts/check-runtime.mjs
```

Skrip UI memerlukan Edge atau `PLAYWRIGHT_CHANNEL` yang sesuai. Tes integrasi/E2E membersihkan fixture hanya pada database dengan akhiran `_test`; tidak menggunakan database operasional. Laporan terbaru muncul di `.work/qa`; salinan hasil rilis ada di `docs/audit`.

## Belum diverifikasi di lingkungan luar

Docker/GHCR, deployment VPS/HTTPS/Nginx, email SMTP sungguhan, izin Looker Studio, layanan model AE, GitHub Actions remote, perangkat fisik, Safari/Firefox dan penetration test belum dijalankan. Docker tidak tersedia pada komputer pengerjaan. File deployment dan kontrak integrasi disertakan, tetapi belum boleh disebut berhasil produksi.

ZIP/aset Jayatrack yang tidak tersedia tidak dapat diuji kesamaan pixel. Galeri dan implementasi menggunakan pengganti lokal yang dijelaskan pada UI-UX.md. Pengujian dengan PIC UMKM serta pengukuran hasil bisnis tetap perlu dilakukan tim sesuai DEMO.md.
