# YONK JAYA

MVP manajemen **Bengkel Terus Jaya Motor**, tim AbanXku, Asah 2026, A26-CS049. Aplikasi menghubungkan stok dan lokasi sparepart, nota barang/jasa, ongkos montir, buku kas, serta analisis penjualan. Implementasi monolit Next.js App Router + Tailwind CSS + PostgreSQL + Prisma, mengikuti `Panduan Teknis Capstone.pdf`.

![Dashboard desktop](docs/previews/dashboard-1440.png)

## Jalankan di komputer ini

Di PowerShell, dari folder proyek:

```powershell
cd C:\laragon\www\yonk_jaya
powershell -ExecutionPolicy Bypass -File scripts/start-local-db.ps1
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Buka **http://localhost:3000**. Akun admin mengikuti email dan kata sandi yang Anda berikan, disimpan hanya di `.env` lokal. Jangan menimpa `.env` yang sudah ada. `npm ci` cukup saat pemasangan pertama atau setelah dependency berubah. Seed aman diulang: tidak mengganti kata sandi akun yang sudah ada dan tidak menggandakan data demo.

Untuk ZIP/komputer baru, ikuti [SETUP](docs/SETUP.md): buat `.env`, isi koneksi PostgreSQL dan kredensial seed terlebih dahulu. Laragon berfungsi menyediakan PostgreSQL; aplikasi Next.js dijalankan melalui Node.js, bukan Apache/PHP.

## Fitur yang dapat dicoba

| Modul         | Perilaku                                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Akun          | Login, daftar dua langkah, persetujuan akun oleh pemilik, pemulihan kata sandi, keluar, ubah profil/kata sandi                                        |
| Dashboard     | KPI operasional, tren 7 hari, pencarian/filter nota, daftar dan detail, notifikasi stok                                                               |
| Stok & Lokasi | Cari/kategori/rak/status/harga, tambah/ubah/arsip, penerimaan, pindah rak, riwayat, peta rak                                                          |
| Kasir & Nota  | Barang + jasa, klasifikasi servis, montir/ongkos, jumlah/diskon, draf, pekerjaan selesai, pelunasan, kembalian, cetak/PDF, salin tautan               |
| Montir        | Daftar/pekerjaan/ongkos, minimum hari sepi Rp35.000, bonus, pembayaran satu kali per hari, riwayat                                                    |
| Keuangan      | Pemasukan/pengeluaran, rekap harian/bulanan/tahunan, filter/rentang tanggal, buku kas/paginasi, CSV, tutup kas                                        |
| Analisis      | **6 KPI + 8 visualisasi termasuk Key Insight**, filter, data operasional langsung, arsip DS, rekomendasi minimum stok, bundling, tautan Looker Studio |
| Utilitas      | Tema Clear/Tinted, navigasi mobile, formulir/modal, empty/loading/error states, panduan, log audit, sidebar pesan asisten dengan fallback berlabel    |

Analisis operasional adalah pilihan awal. PostgreSQL `LISTEN/NOTIFY` memicu pembaruan SSE setelah commit, dengan pemeriksaan cadangan setiap 30 detik dan saat tab kembali aktif. Semua data dibaca kembali melalui API yang memeriksa sesi/peran. Data historis DS tetap terpisah, berlabel sintetis, dan tidak berubah ketika transaksi demo dibuat.

## Dokumentasi

- [Pemasangan, terminal, PostgreSQL, troubleshooting](docs/SETUP.md)
- [Demo langkah demi langkah dan evaluasi UMKM](docs/DEMO.md)
- [Git, GitHub, branch dan pull request](docs/GITHUB.md)
- [Kesesuaian Panduan Teknis Capstone dan status deployment](docs/CAPSTONE-CHECKLIST.md)
- [Rancangan UI/UX, responsivitas dan cakupan state](docs/UI-UX.md)
- [Revisi radius, navigasi cekung, glass dan bentuk grafik](docs/UI-REVISION.md)
- [Daftar 44 kelompok state / 126 HTML sumber](docs/SOURCE-STATES.md)
- [Definisi data, 6 KPI, 8 visualisasi dan rekonsiliasi](docs/DATA.md)
- [Arsitektur, kontrol keamanan dan batasan](docs/SECURITY.md)
- [Docker, GHCR, VPS, Nginx Proxy Manager dan backup](docs/DEPLOYMENT.md)
- [Kontrak layanan AE dan rencana penyelesaian tim](docs/AI-AND-TIMELINE.md)
- [Bukti pengujian](docs/QA.md)
- [Galeri hasil render](docs/previews/index.html)

## Perintah pengembangan

```powershell
npm run dev
npm run typecheck
npm run lint
npm test
npm run test:integration
npm run build
npm run start
npm run test:ui
npm run test:e2e
npm run test:e2e -- --full-ui
npm run test:e2e -- --panels-only --full-ui
node scripts/check-auth-ui.mjs
node scripts/check-theme-ui.mjs
npm run package
```

`test:integration` membuat database terpisah berakhiran `_test`; pembersihan fixture dibatasi di database tersebut. `test:ui` memerlukan server aktif, akun seed, dan Microsoft Edge (atau `PLAYWRIGHT_CHANNEL=chrome`). Hasil pemeriksaan UI otomatis tidak menggantikan uji pengguna atau seluruh uji aksesibilitas manual.

`test:e2e` memerlukan build dan PostgreSQL aktif; skrip memakai database `_ui_test` terpisah serta port 3100. Opsi `--full-ui` sekaligus memeriksa responsivitas, akun, kedua tema dan PWA dengan akun fixture; tidak memerlukan server utama. Skrip autentikasi/tema yang dijalankan sendiri memerlukan server aktif. `npm run package` membutuhkan Python 3 dan menghasilkan ZIP bersih beserta SHA-256 di `artifacts/`. Gunakan ZIP hasil skrip ini untuk distribusi; jangan memasukkan `.env` atau folder runtime ke arsip bersama.

## Struktur

```text
src/app/                 Halaman, layout, style, API autentikasi/modul/SSE
src/components/          Shell, modul, formulir dan modal
src/lib/                 Validasi, sesi, perhitungan, transaksi, analisis
prisma/                  Schema, migrasi SQL termasuk constraint/trigger, seed
data/                    Data sintetis terkurasi untuk demo/analisis
public/                  Logo dan ilustrasi lokal
scripts/                 Startup, QA, pengemasan
tests/                   Uji hitungan, data historis dan PostgreSQL
docs/                    Panduan, audit sumber dan bukti visual
.agents/skills/          Konteks data proyek yang dapat dipakai ulang
.github/workflows/       CI dan build image
Dokumen Capstone/        Dokumen asli lokal, dikecualikan dari Git
.work/                   Hasil ekstraksi/QA sementara dan PostgreSQL lokal
artifacts/               ZIP hasil pengemasan
```

## Status dan batasan penting

Ini MVP demonstrasi, sesuai batasan Use Case. Integrasi payment gateway, offline-first/sinkronisasi, perangkat printer khusus, dan akuntansi perusahaan bukan cakupan MVP. Transfer/QRIS adalah metode **pencatatan** pembayaran, bukan konfirmasi bank otomatis.

Model ML/GenAI terlatih, evaluasi model, SMTP produksi, domain/VPS memerlukan artefak/akses tim. Aplikasi sudah menyediakan titik integrasi AE; rekomendasi saat ini dinyatakan sebagai aturan stok dan asosiasi pembelian, bukan model terlatih.

Semua sumber yang tersedia telah diinventarisasi dan dibaca/diekstrak sesuai format. Ada nama berkas yang disebut tetapi tidak tersedia, termasuk ZIP avatar/kunci pas Jayatrack. URL aset Google pada HTML mengembalikan halaman login. Ilustrasi kini menggunakan `public/hero-dashboard.png` dari pengguna; avatar memakai inisial; bukan klaim identik pixel dengan aset yang tidak tersedia. Rincian pada [UI-UX](docs/UI-UX.md).

Informasi internal UMKM tidak boleh dipublikasikan. `.env`, SQL/dokumen asli, database lokal, dan ZIP lengkap tidak masuk Git. Mulai dengan repository **private**; audit data dan persetujuan UMKM sebelum membuka akses publik.

## Revisi 2 Desember 2026

Kaca transparan diperkuat dengan latar biru/aqua, cekungan status mengikuti ukuran kapsul, dan ikon pesan membuka sidebar asisten yang responsif. Akun montir hanya membaca profil yang dihubungkan pemilik lewat Pengaturan. SSE berbagi satu koneksi LISTEN per proses; API memiliki pembatas frekuensi/beban, pemeriksaan secret dan readiness deployment.

Repository privat [yonk-jaya](https://github.com/alzakki624-afk/yonk-jaya) sudah menerima push `main` dan branch revisi. Perubahan UI/keamanan ditinjau melalui [Pull Request #1](https://github.com/alzakki624-afk/yonk-jaya/pull/1); hasil CI tersedia pada tab Actions. Tidak perlu menginisialisasi Git ulang. Panduan Git ada di [GITHUB](docs/GITHUB.md), kontrol akses di [SECURITY](docs/SECURITY.md), dan batas kapasitas/cache/CDN di [SCALING](docs/SCALING.md). Migrasi tambahan bersifat aditif; database lokal dibackup sebelum diterapkan.
