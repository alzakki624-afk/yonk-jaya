# Arsitektur, keamanan dan batas operasional

## Batas kepercayaan

Browser hanya mengirim input, bukan otoritas akses/harga/stok. Server Next.js memeriksa sesi dan role, memvalidasi Zod, menghitung harga/total, kemudian menjalankan transaksi PostgreSQL. Prisma tidak diekspos ke browser. Variabel rahasia tidak menggunakan awalan NEXT_PUBLIC.

```mermaid
flowchart LR
  B[Browser Next.js + Tailwind] -->|Cookie HttpOnly + JSON| A[API Next.js]
  A --> V[Sesi / peran / Origin / Zod]
  V --> T[Transaksi Serializable]
  T --> P[(PostgreSQL)]
  P -->|NOTIFY setelah commit| S[SSE terautentikasi]
  S -->|Sinyal perubahan| B
  A -->|Opsional, server ke server| AI[API tim AE]
```

## Kontrol yang diterapkan

| Area        | Implementasi                                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Password    | scrypt, salt acak per akun, perbandingan timing-safe; minimal 12 karakter untuk akun baru/reset                                  |
| Sesi        | Token acak 32 byte, hash SHA-256 dalam database, expiry 8 jam / 7 hari; cookie HttpOnly, SameSite=Lax, Secure bila APP_URL HTTPS |
| Pendaftaran | CASHIER/MECHANIC saja, PENDING, persetujuan OWNER; backend menolak pemilihan OWNER                                               |
| Pemulihan   | Token sekali pakai 30 menit, respons generik, revoke seluruh sesi setelah reset                                                  |
| Rate limit  | Counter atomik PostgreSQL untuk login, daftar, reset, profil dan asisten; tidak hanya memori satu instance                       |
| CSRF        | Origin harus cocok APP_URL untuk mutasi, Content-Type JSON, cookie same-site; tidak membuka CORS publik                          |
| Validasi    | ID/role/status/tanggal/nominal/jumlah tervalidasi; maksimum nota Rp1 miliar; ukuran payload dibatasi                             |
| Integritas  | Serializable dengan retry konflik, update stok bersyarat, idempotency key, unique pembayaran dan ledger, SQL CHECK constraint    |
| Riwayat     | Soft archive barang, pembatalan hanya draf, snapshot baris nota dan audit aksi bisnis                                            |
| Tutup kas   | Advisory lock + pengecekan periode tertutup dalam transaksi server, termasuk penolakan backdating                                |
| Ekspor      | CSV quoting dan pencegahan formula injection                                                                                     |
| Browser     | CSP, frame denial, nosniff, referrer/permissions policy, font/gambar lokal, React escaping                                       |
| Offline     | Service worker hanya menyimpan halaman pemberitahuan publik; halaman akun/nota/API tidak dicache                                 |
| Rahasia     | .env dan dokumen asli diabaikan Git/ZIP proyek; tidak dicetak dalam log                                                          |

## Hak akses

| Aksi                                 | Pemilik            | Kasir | Montir                         |
| ------------------------------------ | ------------------ | ----- | ------------------------------ |
| Stok/lokasi baca                     | Ya                 | Ya    | Ya (harga modal disembunyikan) |
| Barang, penerimaan, nota, kas        | Ya                 | Ya    | Tidak                          |
| Arsip barang                         | Ya, stok harus nol | Tidak | Tidak                          |
| Analisis/asisten                     | Ya                 | Ya    | Tidak                          |
| Baca pekerjaan/ongkos tim            | Ya                 | Ya    | Ya                             |
| Tambah montir/bayar ongkos/tutup kas | Ya                 | Tidak | Tidak                          |
| Kelola akun/audit                    | Ya                 | Tidak | Tidak                          |
| Ubah profil sendiri                  | Ya                 | Ya    | Ya                             |

Akun montir memiliki pandangan baca rekap tim, bukan pemisahan akun per-record montir. Jika operasional memerlukan privasi ongkos per orang, tambahkan relasi User–Mechanic dan row-level filtering sebelum produksi.

## Batas keamanan yang harus dipahami

Ini kontrol MVP yang diuji, bukan jaminan kebal celah atau hasil penetration test. CSP saat ini mengizinkan inline script/style yang dibutuhkan bootstrap Next.js; peningkatan nonce per request dapat dikerjakan sebelum peluncuran publik. Belum ada MFA, antivirus upload (aplikasi tidak menerima unggahan), pemantauan SIEM atau audit eksternal. Endpoint SSE menggunakan satu koneksi LISTEN per tab aktif; ukur kapasitas bila jumlah pengguna bertambah.

Aktifkan HTTPS, batasi akses database ke jaringan internal, gunakan user database aplikasi dengan hak minimum, simpan kredensial di secret store/server, rotasi password demo sebelum penggunaan nyata. Backup terenkripsi di lokasi terpisah dan latihan restore diperlukan; file backup juga berisi data pribadi/keuangan.

`npm audit` adalah pemeriksaan advisory dependency pada waktu pengujian, bukan bukti bahwa seluruh kode aman. Override `effect=3.22.1` mengatasi [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw) pada toolchain Prisma. Pembaruan dependency berikutnya harus diikuti build dan pengujian ulang, bukan `npm audit fix --force` tanpa review.
