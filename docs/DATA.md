# Data, definisi metrik dan validasi

## Dua sumber yang sengaja dipisahkan

**Operasional aplikasi** berasal dari PostgreSQL dan selalu menjadi pilihan awal analisis. Nota lunas, snapshot harga/HPP, stok, pembelian dan pengeluaran berasal dari pencatatan aplikasi. Seed menyediakan 211 produk, 6 montir fiktif dan 6 nota simulasi untuk mempermudah demo; ini tidak membuktikan transaksi nyata UMKM.

**Sintetis tim DS 2024–2025** adalah dataset arsip dari CSV/XLSX/notebook yang tersedia. Dataset disimpan terkurasi dalam `data/historical-analytics.json`; tidak ada nama pelanggan/email/kata sandi pada berkas tersebut. `data/demo-products.json` menyediakan katalog sintetis. SQL asli UMKM hanya untuk audit lokal, tidak diimpor secara membabi buta atau dimasukkan ke Git.

## Rekonsiliasi populasi historis

| Pemeriksaan                                         |               Hasil |
| --------------------------------------------------- | ------------------: |
| Barang                                              |                 211 |
| Header transaksi bersih                             |               7.770 |
| Seluruh detail pada CSV                             |              30.520 |
| Detail yang bergabung ke header valid               |              26.882 |
| Detail tanpa header yang dikeluarkan                |               3.638 |
| Selisih jumlah header vs subtotal detail yang valid |                 Rp0 |
| Header tanpa detail / tidak cocok                   |               0 / 0 |
| Unit barang dan jasa                                |              57.174 |
| Saldo rekonstruksi stok negatif                     | 205 dari 211 barang |

XLSX master dan join CSV menghasilkan ID detail, jumlah unit, pendapatan dan profit yang sama. Bukti ringkas terstruktur ada di `docs/audit/data-validation.json`.

Rekonstruksi stok historis: stok awal + pergerakan masuk − keluar. Nilai negatif adalah masalah kualitas dataset, tidak dibenarkan menjadi stok negatif di aplikasi. PostgreSQL operasional menolak stok negatif dan pembelian melebihi ketersediaan.

## Enam KPI

Angka di bawah adalah untuk arsip DS, semua kategori/status, **1 Januari 2024–31 Desember 2025**.

| KPI                       | Rumus dan grain                                   | Hasil referensi |
| ------------------------- | ------------------------------------------------- | --------------: |
| Total pendapatan          | Jumlah subtotal detail yang memiliki header valid | Rp4.637.507.712 |
| Total transaksi           | Banyak ID nota unik yang memiliki detail terpilih |           7.770 |
| Total unit terjual        | Jumlah kuantitas detail, termasuk unit jasa       |          57.174 |
| Estimasi profit kotor     | Pendapatan − HPP Rp3.409.640.000                  | Rp1.227.867.712 |
| Profit margin             | Profit kotor / pendapatan × 100                   |          26,48% |
| Rata-rata nilai transaksi | Pendapatan / jumlah nota unik                     |       Rp596.848 |

Arsip referensi memasukkan 5.644 lunas, 1.290 selesai dan 836 pending. Pendapatan pending Rp507.930.532. Karena itu label “seluruh status sesuai referensi DS” ditampilkan; angka arsip tidak boleh disebut kas yang sudah diterima. Filter status memungkinkan perbandingan yang benar.

Untuk **live**, hanya `Sale.status=PAID`, tanggal memakai `paidAt` dalam WIB. Pendapatan = subtotal − diskon; diskon dialokasikan proporsional ke setiap baris untuk filter kategori. HPP menggunakan `SaleLine.cost` ketika nota dibuat, tidak berubah ketika harga katalog berubah. Harga beli setelah penerimaan memakai rata-rata tertimbang. Pembulatan tampilan menggunakan rupiah; alokasi analisis menyimpan pecahan agar jumlah antarkategori tetap merekonsiliasi total nota.

Nilai arsip HPP menggunakan harga beli master yang tersedia, bukan rekonstruksi biaya historis setiap transaksi. Detail jasa tanpa barang tidak dikenai HPP barang. Ongkos montir dan beban operasional **belum** dikurangi dari profit kotor.

## Delapan bagian visual pada tab Kinerja

1. **Pendapatan kategori:** horizontal bar jumlah pendapatan per kategori.
2. **Top 10 fast-moving items:** horizontal bar kuantitas; penggabungan memakai ID stabil, bukan variasi ejaan nama.
3. **Proporsi status stok gudang:** donut kritis (`stok <= minimum`) dan aman. Ini snapshot saat ini untuk live / akhir 2025 untuk arsip, tidak berpura-pura mengikuti filter tanggal transaksi.
4. **Pemasukan vs pengeluaran bulanan:** dua seri. Arsip pengeluaran mengikuti notebook: operasional + pembelian + semua catatan payroll, termasuk yang berstatus belum dibayar. Pada live, pengeluaran benar-benar tercatat di buku kas. Pengeluaran tidak dialokasikan per kategori barang; keterangan ini selalu terlihat.
5. **Transaksi per hari operasional:** ID nota unik menurut hari Senin–Sabtu; Minggu muncul bila ada transaksi.
6. **Kesibukan per jam:** ID nota unik, zona waktu Asia/Jakarta.
7. **Matriks keterkaitan:** maksimal 12 item dari pasangan bundling terkuat, diurutkan menurut nama; bila pasangan sedikit, dilengkapi item terlaris. Isi sel adalah banyak nota yang memuat kedua item; diagonal nol ditampilkan sebagai garis kosong, mengikuti notebook sumber. Item berulang pada satu nota dihitung satu kali untuk asosiasi. Batas 12 menjaga tabel tetap dapat dibaca; tabel dapat digeser tanpa melebarkan halaman.
8. **Key Insight / Insight utama:** kategori terbesar, item terlaris, margin, dan catatan interpretasi yang dihitung dari hasil filter, bukan teks AI statis yang mengarang manfaat bisnis.

Semua grafik mengikuti sumber/rentang/kategori yang dipilih dengan pengecualian snapshot stok dan cakupan pengeluaran yang diberi label. Sumber historis menyediakan filter status. Sumber live hanya lunas. Tidak ada sinkronisasi otomatis dari Looker Studio; tombol membuka dashboard eksternal yang diberi pengguna, dan aksesnya bergantung pada izin Google.

## Realtime dan konsistensi

Trigger PostgreSQL pada Product, StockMovement, Sale, SaleLine, Mechanic, WagePayment, CashEntry dan CashClose memanggil `pg_notify`. PostgreSQL menyampaikan notifikasi setelah commit, bukan saat transaksi belum selesai. API SSE `/api/events` meneruskan sinyal tanpa payload pribadi. Browser mengambil snapshot dan menghitung ulang analisis live; filter pengguna tetap dipertahankan. Saat reconnect, data dimuat ulang. Cadangan pemeriksaan setiap 30 detik dan saat tab aktif menutup celah jika koneksi SSE terputus.

Ini pembaruan setelah commit dengan latensi jaringan/query, bukan janji jeda nol. Produksi perlu proxy tanpa buffering dan koneksi PostgreSQL langsung untuk LISTEN, bukan transaction pooling. Sesi yang dicabut memutus stream pada pemeriksaan heartbeat maksimal sekitar 20 detik, dan setiap API baca/mutasi tetap memeriksa sesi saat dipanggil.

Setiap pembacaan snapshot dan analisis memakai transaksi `RepeatableRead`, sehingga kueri dalam satu respons melihat versi data yang konsisten. Jika notifikasi baru datang ketika pembacaan masih berjalan, browser menjadwalkan pembacaan berikutnya agar perubahan terakhir tetap terambil.

## Entitas operasional

| Entitas                        | Grain / hubungan utama                                                   |
| ------------------------------ | ------------------------------------------------------------------------ |
| User / Session / PasswordReset | Satu akun; token acak disimpan sebagai hash dan terkait akun             |
| Product                        | Satu SKU aktif/arsip dengan stok, lokasi dan harga                       |
| StockMovement                  | Satu pergerakan bertanda (+masuk/−keluar/0pindah), saldo sesudahnya      |
| Sale / SaleLine                | Satu nota dan baris snapshot barang/jasa; total tersimpan integer rupiah |
| Mechanic / WagePayment         | Satu montir; pembayaran unik montir+tanggal                              |
| CashEntry                      | Satu arus kas; saleId/wageId unik mencegah pencatatan ganda              |
| CashClose                      | Satu tanggal penutupan; uang fisik vs saldo tunai kumulatif              |
| AuditLog                       | Aksi bisnis, pelaku dan referensi, tanpa password/token                  |

Pembayaran montir = `max(ongkos jasa pada nota lunas hari tersebut, minimum harian) + bonus`. Setelah dibayar, backend menolak pekerjaan baru untuk montir dan hari tersebut supaya pembayaran tidak tertinggal. Lakukan pembayaran ongkos setelah seluruh nota servis hari itu selesai dilunasi.

Dashboard daftar nota dibatasi 500 terbaru, riwayat stok ringkas 20 per barang, pembayaran montir 60 per montir, audit 100 terbaru. KPI 7 hari, analisis dan kas dihitung dari seluruh populasi yang relevan, tidak dari batas tampilan daftar. Pagination arsip server untuk histori besar merupakan pengembangan berikutnya.
