# Revisi komponen — 1 Desember 2026

Sumber utama bentuk komponen adalah `Referensi Design Dashboard/Design Dashboard.jpeg`, gambar contoh pengguna, dan layout Stitch. Sumber jenis grafik adalah `Menu yang ada dalam Dashboard Analisis/Item Menu dalam Dasboard Kinerja Bengkel.png`, dengan perhitungan mengikuti notebook DS dan `DATA.md`. Looker Studio tidak dapat dibaca melalui akses otomatis sesi ini; tombol menuju laporan eksternal tetap tersedia.

## Navigasi dan radius

Navbar, tombol aksi, filter status dan bar navigasi ponsel memakai radius kapsul; tombol ikon berbentuk lingkaran. Panah pada judul enam modul utama dihapus sesuai keputusan pengguna. Tombol kembali ke daftar di dalam detail tetap tersedia.

Panel nota mempunyai ceruk transparan di tepi atas untuk kapsul status, seperti referensi. Sejak koreksi 2 Desember, `NotchedPanel` mengukur dimensi kapsul nyata melalui `ResizeObserver`: radius cekungan = setengah tinggi kapsul + jarak 6px. Dua pusat lengkung sama dengan pusat ujung kapsul, dan ukuran mask tidak lagi diregangkan ke lebar tetap. Border kapsul ikut dihitung. Isi berada dalam grid normal tanpa offset negatif. Di bawah 1024px judul panel pindah ke baris bawah; pada stok 320px angka ditaruh di bawah label agar hitungan lebih panjang tetap muat.

Kartu utama memakai radius 28px; panel ruang kerja 32px desktop dan 28px ponsel. Untuk permukaan anak, jarak `d` dihitung dari tepi terluar, termasuk border:

```text
R = radius luar induk
r0 = radius asli elemen anak
d = padding + tebal border induk
rDekat = max(R / 2, R - d)
t = clamp((d - R) / R, 0, 1)
rAnak = rDekat + (r0 - rDekat) × t
```

Contoh panel desktop: R=32, padding=22, border=1 menghasilkan d=23 dan radius anak=16px. Batas setengah radius mengikuti permintaan; setelah batas ini pusat lengkung tidak lagi identik secara geometri. Saat d mencapai 2R, radius kembali ke r0. Tombol tetap kapsul sesuai permintaan eksplisit; rumus digunakan pada permukaan kartu, ringkasan, dan tabel bertingkat.

## Kaca, warna dan gerak

- Clear: putih dengan alpha 0,28; Tinted: `rgb(24 31 65 / 0,40)`; kartu menggunakan blur 64px dengan saturasi 125%. Latar biru, aqua dan violet dengan bidang diagonal serta pantulan tepi membuat warna terlihat menembus kaca, mengikuti contoh terbaru pengguna.
- Panel navy memiliki lapisan kaca gelap dan blur 64px. Detail violet lebih pekat agar isi transaksi terbaca. Teks, tooltip, grid dan seri chart mengikuti palet masing-masing tema.
- Transparansi tidak diterapkan merata pada area input/tooltip/nota. Latar di belakang kaca ikut memengaruhi kontras sehingga area tugas tetap mempunyai lapisan penyangga.
- Motion singkat, fokus keyboard terlihat, dan `prefers-reduced-motion` dihormati. Preferensi mengurangi transparansi mengganti kartu dengan permukaan opak dan menonaktifkan blur.
- Deklarasi `-webkit-backdrop-filter` ditempatkan sebelum `backdrop-filter`. Urutan ini menjaga properti standar tetap tersimpan setelah optimasi CSS; tes produksi memeriksa blur kartu 64px dan overlay modal 22px langsung dari browser.
- Ilustrasi menggunakan berkas asli `public/hero-dashboard.png`, tanpa mengubah bitmap. Gambar mempertahankan rasio dan memakai `object-fit: contain`.

Pilihan ini mempertimbangkan [kontras teks WCAG](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) dan perilaku [backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter). Hasil pemindaian otomatis tidak sama dengan sertifikasi aksesibilitas.

## Enam KPI dan delapan visual

| Urutan  | Bentuk mengikuti PNG                       | Data                                                              |
| ------- | ------------------------------------------ | ----------------------------------------------------------------- |
| KPI 1–6 | Enam ringkasan sejajar; responsif          | Pendapatan, transaksi, unit, profit kotor, margin, rata-rata nota |
| 1       | Bar horizontal biru dengan label           | Pendapatan per kategori                                           |
| 2       | Bar horizontal biru, urut menurun          | Top 10 item menurut unit                                          |
| 3       | Donut oranye/biru, persentase kritis       | Status stok kritis/aman                                           |
| 4       | Dua garis lurus bertitik; area lebih lebar | Pemasukan biru, pengeluaran oranye per bulan                      |
| 5       | Bar vertikal biru dengan angka             | Transaksi per hari operasional                                    |
| 6       | Garis oranye bertitik                      | Kesibukan per jam WIB                                             |
| 7       | Heatmap merah muda, header horizontal      | Nota yang membeli pasangan item, diagonal kosong                  |
| 8       | Key Insight                                | Ringkasan yang dihitung dari filter aktif                         |

Desktop memakai grid 12 kolom dengan lebar panel 5/4/3, 6/3/3, lalu 7/5. Tablet memakai dua kolom dan ponsel satu kolom. Nilai kosong tetap ditampilkan jujur; tidak diisi angka contoh agar grafik tampak ramai. Semua grafik memiliki tabel alternatif. Realtime tetap bersumber dari PostgreSQL setelah commit, bukan angka pada screenshot.

Sumbu grafik garis menyesuaikan rentang pengamatan dengan ruang 15% di ujungnya, sehingga perubahan terlihat seperti referensi. Nilai sumbu selalu ditampilkan. Grafik batang tetap dimulai dari nol. Nominal KPI panjang memakai grid `minmax(0, 1fr)` dan ukuran teks responsif agar tidak mendorong halaman keluar layar.

## Modal dan pemeriksaan

Tombol pesan di navbar membuka **Asisten bengkel** sebagai dialog samping kanan (lebar maksimal 460px). Pada layar sampai 600px dialog mengisi layar, memakai tinggi dinamis dan safe-area. Percakapan bergulir di tengah; kolom pesan tetap di bawah. Pada viewport pendek bagian pengantar disederhanakan agar tombol kirim tetap terjangkau. Tombol notifikasi juga membuka panel samping. Escape/tombol tutup mengembalikan fokus ke tombol pembuka; halaman di belakang dialog tidak dapat dioperasikan.

Pesan merupakan percakapan dengan asisten otomatis, bukan chat dengan staf atau layanan manusia. Mode aturan/AI/di luar konteks ditampilkan. Jawaban dibaca dari API yang memeriksa sesi/peran dan batas permintaan; tidak mengubah transaksi. Saat gagal, pertanyaan dipertahankan untuk dicoba lagi. Percakapan berakhir ketika panel ditutup. Kontrol blur dan transparansi tetap mengikuti preferensi OS.

Judul serta tombol tutup berada di luar area gulir. Isi modal tetap dapat digulir dengan sentuhan, roda mouse dan fokus keyboard; hanya visual scrollbar yang disembunyikan. Footer aksi tetap mudah dicapai. Menghilangkan scrollbar memerlukan mekanisme gulir alternatif yang berfungsi, sebagaimana dijelaskan pada [MDN scrollbar-width](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-width).

`scripts/check-design-revision.mjs` memeriksa enam judul, bentuk tombol dan radius panel yang dirender, filter pada 1440/834/390/320px, modal panjang pada 320px, serta arsip enam KPI/delapan visual dalam kedua tema. Hasil akhir dan batas lingkungan ada pada `QA.md`.

Koreksi 2 Desember menambahkan `scripts/check-status-notch.mjs`: selain overflow halaman, tes membaca path mask yang sebenarnya lalu memeriksa kedua sisi lengkung terhadap pusat kapsul, jarak bawah, irisan dengan judul, ruang konten, batas tombol, perubahan badge tiga digit dan keyboard. `scripts/check-message-sidebar.mjs` memeriksa posisi sidebar, percakapan API, label sumber, fokus kembali, error/retry, aksesibilitas dan viewport pendek. Mode `npm run test:e2e -- --panels-only --full-ui` menjalankan tes panel serta seluruh audit visual pada fixture terpisah tanpa mengulang skenario transaksi.

Git sudah terinisialisasi. Revisi dikerjakan pada branch `fix/rounded-glass-ui`; tidak perlu menghapus `.git`, menjalankan ulang seed, atau membuat ulang database. Untuk mencoba perubahan di komputer ini cukup jalankan PostgreSQL lokal dan `npm run dev`. Panduan GitHub tetap pada `GITHUB.md`.
