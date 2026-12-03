# Pemasangan dan pengoperasian

## 1. Kebutuhan

Gunakan Node.js 24 LTS, npm, Git dan PostgreSQL 17. Proyek mengunci versi paket di `package-lock.json`; gunakan `npm ci`, bukan memperbarui semua paket sekaligus. Docker opsional. PostgreSQL dari Laragon sudah ditemukan pada komputer pengerjaan.

Python 3 hanya diperlukan untuk membuat ZIP dan menjalankan ulang skrip audit sumber. Aplikasi berjalan dengan Node.js dan PostgreSQL.

Folder ini sudah mempunyai `.env` lokal dan database proyek pada **127.0.0.1:55432**. Database PostgreSQL lain pada port 5432 tidak diubah. Data cluster berada di `.work/postgres`, sehingga jangan menghapus `.work` bila ingin mempertahankan transaksi lokal.

## 2. Komputer ini

```powershell
cd C:\laragon\www\yonk_jaya
powershell -ExecutionPolicy Bypass -File scripts/start-local-db.ps1
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Biarkan terminal terakhir terbuka, lalu buka `http://localhost:3000/login`. Gunakan akun admin yang Anda tentukan. Database menyimpan hash scrypt, bukan kata sandi asli. Terminal tidak mencetak kata sandi.

Untuk penggunaan sehari-hari setelah pemasangan, cukup jalankan skrip database dan `npm run dev`. Hentikan aplikasi dengan Ctrl+C. Membuka `http://yonk_jaya.test` melalui Apache Laragon tidak otomatis menjalankan Next.js.

## 3. ZIP/komputer baru

Ekstrak ZIP proyek ke folder kerja, buka PowerShell di folder yang memuat `package.json`, lalu:

```powershell
Copy-Item .env.example .env
notepad .env
```

Isi:

| Variabel              | Isi                                                                                     |
| --------------------- | --------------------------------------------------------------------------------------- |
| `DATABASE_URL`        | URL PostgreSQL, misalnya `postgresql://yonk_jaya:PASSWORD_DB@127.0.0.1:55432/yonk_jaya` |
| `APP_URL`             | `http://localhost:3000` untuk lokal; domain HTTPS saat produksi                         |
| `SEED_ADMIN_EMAIL`    | Email admin yang akan dibuat                                                            |
| `SEED_ADMIN_PASSWORD` | Kata sandi awal minimal 12 karakter; jangan commit                                      |
| `SEED_ADMIN_NAME`     | Nama pemilik                                                                            |
| `DEMO_DATA`           | `true` untuk demo sintetis; `false` untuk database operasional kosong                   |

Karakter khusus password database harus di-URL-encode. Kredensial akun aplikasi dan kredensial database berbeda. Jangan menyalin contoh `CHANGE_ME` ke produksi.

Jika PostgreSQL Laragon tersedia, jalankan langkah bagian 2. Skrip membuat cluster tersendiri, tidak mengubah layanan database lain. Jika menggunakan PostgreSQL yang dikelola sendiri, buat database dan user dengan hak pada database itu, isi `DATABASE_URL`, lalu lewati skrip `start-local-db.ps1`.

Alternatif Docker lokal: isi `POSTGRES_PASSWORD` dalam `.env`, sesuaikan password yang sama pada `DATABASE_URL`, jalankan `docker compose up -d db`, lalu migrasi dan seed. Gunakan salah satu penyedia pada port 55432, jangan keduanya sekaligus.

## 4. Build produksi lokal

```powershell
npm run build
npm run start
```

Skrip start menyalin aset publik/static ke output standalone dan menjalankan server pada loopback. Build tidak memerlukan pembacaan transaksi database, tetapi migrasi dan seed harus sudah dilakukan sebelum halaman setelah login digunakan.

## 5. Pemulihan kata sandi

Pada `npm run dev`, jika SMTP belum diisi, email simulasi ditulis ke `.work/outbox`. Buka berkas JSON terbaru secara lokal, gunakan tautan `reset` di dalamnya. Token sekali pakai, berlaku 30 menit; setelah reset, seluruh sesi lama dibatalkan. Folder outbox jangan dibagikan.

Pada mode produksi (`npm run start`/Docker), pemulihan email membutuhkan `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, dan `SMTP_FROM`. Respons publik tetap generik agar tidak mengungkap apakah suatu email terdaftar. Tidak ada tautan reset rahasia di browser atau log publik.

## 6. Masalah umum

| Gejala                                                    | Pemeriksaan                                                                                           |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm` tidak ditemukan                                     | Pasang Node.js, tutup/buka terminal, cek `node --version`                                             |
| PowerShell menolak `npm.ps1`                              | Gunakan `npm.cmd` tanpa mengubah kebijakan sistem                                                     |
| Halaman gagal memuat setelah login                        | Pastikan PostgreSQL aktif dan `npm run db:migrate` sudah berhasil                                     |
| Port 3000 digunakan                                       | Hentikan proses aplikasi lama; atau ubah PORT dan APP_URL dengan konsisten                            |
| Build Windows menampilkan `EBUSY` pada `.next/standalone` | Hentikan server `npm run start` yang sedang memakai hasil build, lalu jalankan build kembali          |
| Login gagal                                               | Periksa email seed, database yang digunakan, status ACTIVE dan password; seed tidak menimpa akun lama |
| Terlalu banyak percobaan                                  | Rate limit 15 menit; tunggu, jangan mematikan pembatas untuk produksi                                 |
| Pendaftaran berhasil tetapi belum bisa masuk              | Pemilik perlu mengaktifkan akun pada Pengaturan                                                       |
| Kas tanggal ini sudah ditutup                             | Periode sengaja terkunci; lakukan tutup kas paling akhir demo                                         |
| Grafik historis tidak berubah setelah penjualan           | Pilih **Operasional aplikasi**; arsip DS adalah dataset tetap                                         |
| Grafik live belum bertambah                               | Nota harus lunas dan tanggal/kategori harus mencakup transaksi; lihat indikator koneksi               |
| Realtime di belakang proxy tertunda                       | Nonaktifkan buffering SSE dan atur timeout pada Nginx Proxy Manager                                   |

Jangan menjalankan `prisma migrate reset` pada database yang ingin dipertahankan. Untuk demo baru yang bersih, gunakan database **baru**, lalu migrasi dan seed; simpan database lama sebagai arsip.

## Mode pengembangan pada Windows

`npm run dev` menggunakan opsi Next.js `--webpack` untuk menghindari restart HMR berulang yang ditemukan pada mode Turbopack di lingkungan pengerjaan. Kompilasi pertama dapat memerlukan waktu; tunggu pesan Ready dan proses kompilasi halaman selesai. Build produksi tetap memakai `npm run build`, lalu `npm run start`. Jangan menjalankan dua server pada port yang sama atau menjalankan build saat outputnya sedang dipakai server produksi.
