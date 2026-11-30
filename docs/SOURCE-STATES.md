# Pemetaan seluruh state Stitch

Audit memuat 126 HTML, 44 kelompok state, dan 315 entri sumber termasuk isi ZIP/media tertanam. Hash 126 HTML direktori cocok dengan ZIP. File asli tidak diubah. Mapping berikut adalah navigasi/handoff implementasi, bukan klaim pixel-identik atau pengaktifan integrasi eksternal yang belum tersedia. Perbedaan dan batas cakupan dijelaskan pada UI-UX.md.

| State sumber | Implementasi / pemicu | Perangkat sumber |
|---|---|---|
| `akun_berhasil_dibuat_yonk_jaya` | `/register` — Selesaikan pendaftaran → akun menunggu persetujuan pemilik | mobile, tablet, desktop |
| `analysis_bundling_yonk_jaya` | `/analisis` — Tab Bundling → pilih pasangan → buat nota paket bila kedua barang ada di katalog | mobile, tablet, desktop |
| `analysis_yonk_jaya` | `/analisis` — Tab Rekomendasi stok → pilih barang → catat barang masuk; tab Kinerja berisi 6 KPI/8 visual | mobile, tablet, desktop |
| `asisten_bengkel_di_luar_topik_yonk_jaya` | `/analisis` — Asisten → kirim pertanyaan di luar urusan bengkel | desktop |
| `asisten_bengkel_fallback_yonk_jaya` | `/analisis` — Asisten → layanan AE tidak tersedia → ringkasan aturan yang diberi label | desktop |
| `asisten_bengkel_normal_yonk_jaya` | `/analisis` — Asisten → pertanyaan; jawaban AI hanya bila layanan AE terkonfigurasi | desktop |
| `atur_ulang_kata_sandi_yonk_jaya` | `/forgot-password dan /reset-password` — Minta tautan; buka token yang sah; atur password baru | mobile, tablet, desktop |
| `bayar_ongkos_yonk_jaya` | `/montir` — Pilih montir → bayar ongkos → bonus → konfirmasi, khusus pemilik | mobile, tablet, desktop |
| `buangdrafnota.html` | `/kasir?buat=1` — Isi nota → kembali/navigasi lain → konfirmasi buang atau lanjut mengisi | desktop, mobile, tablet |
| `buat_nota_baru_yonk_jaya` | `/kasir?buat=1` — Katalog, jasa, pelanggan, jumlah, diskon, draf/pembayaran | mobile, tablet, desktop |
| `buatnotaerror.html` | `/kasir?buat=1` — Validasi jumlah/stok, pelanggan, diskon dan uang diterima | desktop, mobile, tablet |
| `buku_kas_kosong_yonk_jaya` | `/keuangan` — Rentang/filter tanpa hasil → empty state dan ajakan pencatatan | mobile, tablet, desktop |
| `buku_kas_yonk_jaya` | `/keuangan` — Buku kas, pencarian, jenis transaksi, paginasi dan CSV | mobile, tablet, desktop |
| `catat_barang_masuk_yonk_jaya` | `/stok` — Pilih barang → Catat barang masuk → jumlah/harga/supplier/catatan | mobile, tablet, desktop |
| `catat_transaksi_yonk_jaya` | `/keuangan` — Catat transaksi → jenis/tanggal/kategori/metode/nominal/keterangan | mobile, tablet, desktop |
| `daftar_langkah_1_data_diri_yonk_jaya` | `/register` — Langkah pertama nama/email | desktop, mobile, tablet |
| `daftar_langkah_2_peran_keamanan_yonk_jaya` | `/register` — Langkah kedua role staf/password/konfirmasi/persetujuan | desktop, mobile, tablet |
| `dashboard_akun_baru_kosong_yonk_jaya` | `/dashboard` — Database operasional tanpa transaksi → empty state | desktop, mobile, tablet |
| `dashboard_loading_skeleton_yonk_jaya` | `/[module]/loading.tsx` — Loading boundary saat server memuat halaman | desktop, mobile, tablet |
| `dashboard_transaksi_hari_ini_yonk_jaya` | `/dashboard` — Filter periode Hari ini; KPI hari ini dihitung server | mobile, tablet, desktop |
| `dashboard_yonk_jaya` | `/dashboard` — KPI, semua nota, filter, master-detail dan aksi nota | mobile, tablet, desktop |
| `ekspor_laporan_excel_yonk_jaya` | `/keuangan` — Ekspor laporan → rentang/jenis → CSV kompatibel Excel | mobile, tablet, desktop |
| `filter_lanjutan_yonk_jaya` | `/stok` — Ikon filter lanjutan → kondisi/harga maksimum; kategori/rak di bar utama | mobile, tablet, desktop |
| `hapus_barang_yonk_jaya` | `/stok` — Pemilik → arsipkan → hanya barang stok nol; riwayat tetap dipertahankan | mobile, tablet, desktop |
| `kasir_nota_yonk_jaya` | `/kasir` — Daftar/detail, draf → selesai → lunas, batal draf, cetak/salin | mobile, tablet, desktop |
| `keuangan_yonk_jaya` | `/keuangan` — Rekap harian/bulanan/tahunan dan detail arus kas | desktop, mobile, tablet |
| `masuk_default_yonk_jaya` | `/login` — Form awal dan tautan daftar/pemulihan | desktop, mobile, tablet |
| `masuk_error_memproses_yonk_jaya` | `/login` — Kirim login → status memproses/validasi gagal | desktop, mobile, tablet |
| `masuk_terisi_fokus_yonk_jaya` | `/login` — Isi field → focus ring, show/hide password, remember session | mobile, tablet, desktop |
| `montir_ongkos_dibayar_yonk_jaya` | `/montir` — Pembayaran tercatat → status dibayar dan riwayat | mobile, desktop, tablet |
| `montir_yonk_jaya` | `/montir` — Daftar, cari/status, pekerjaan hari ini dan riwayat pembayaran | mobile, tablet, desktop |
| `notatersimpan.html` | `/kasir` — Setelah pembayaran → modal nota, print/PDF, tutup | desktop, mobile, tablet |
| `pembayarannota.html` | `/kasir` — Pembayaran tunai/transfer/QRIS sebagai pencatatan; uang pas dan kembalian | desktop, mobile, tablet |
| `peta_rak_yonk_jaya` | `/stok` — Buka peta rak → pilih lokasi → daftar barang/lokasi | mobile, tablet, desktop |
| `pilih_rentang_tanggal_yonk_jaya` | `/keuangan` — Pilih rentang tanggal/preset → terapkan | mobile, tablet, desktop |
| `pindahkan_barang_yonk_jaya` | `/stok` — Pilih barang → pindahkan → lokasi tujuan → simpan | mobile, tablet, desktop |
| `riwayat_pergerakan_stok_yonk_jaya` | `/stok` — Pilih barang → riwayat → semua/masuk/keluar | mobile, tablet, desktop |
| `stok_lokasi_yonk_jaya` | `/stok` — Pencarian/kategori/rak/status, list-detail | mobile, tablet, desktop |
| `tambah_barang_yonk_jaya` | `/stok` — Tambah barang → informasi/harga/stok/lokasi | mobile, tablet, desktop |
| `tambah_montir_yonk_jaya` | `/montir` — Pemilik → tambah montir → nama/keahlian/telepon/minimum | mobile, tablet, desktop |
| `tambahjasaservis.html` | `/kasir?buat=1` — Tambah jasa → nama/tingkat/montir/biaya/ongkos | desktop, mobile, tablet |
| `tautan_terkirim_yonk_jaya` | `/forgot-password` — Kirim email → respons generik; SMTP atau outbox dev | mobile, tablet, desktop |
| `tutup_kas_hari_ini_yonk_jaya` | `/keuangan` — Pemilik → tutup kas → uang fisik/catatan → konfirmasi | mobile, tablet, desktop |
| `ubah_barang_yonk_jaya` | `/stok` — Pilih barang → ubah; stok tidak dapat diedit langsung | mobile, tablet, desktop |

## Path 126 file sumber

### akun_berhasil_dibuat_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/akun_berhasil_dibuat_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/akun_berhasil_dibuat_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/akun_berhasil_dibuat_yonk_jaya/code.html`

### analysis_bundling_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/analysis_bundling_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/analysis_bundling_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/analysis_bundling_yonk_jaya/code.html`

### analysis_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/analysis_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/analysis_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/analysis_yonk_jaya/code.html`

### asisten_bengkel_di_luar_topik_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/asisten_bengkel_di_luar_topik_yonk_jaya/code.html`

### asisten_bengkel_fallback_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/asisten_bengkel_fallback_yonk_jaya/code.html`

### asisten_bengkel_normal_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/asisten_bengkel_normal_yonk_jaya/code.html`

### atur_ulang_kata_sandi_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/atur_ulang_kata_sandi_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/atur_ulang_kata_sandi_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/atur_ulang_kata_sandi_yonk_jaya/code.html`

### bayar_ongkos_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/bayar_ongkos_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/bayar_ongkos_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/bayar_ongkos_yonk_jaya/code.html`

### buangdrafnota.html

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buangdrafnota.html/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buangdrafnotamobile.html/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buangdrafnotatablet.html/code.html`

### buat_nota_baru_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buat_nota_baru_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buat_nota_baru_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buat_nota_baru_yonk_jaya/code.html`

### buatnotaerror.html

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buatnotaerror.html/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buatnotaerrormobile.html/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buatnotaerrortablet.html/code.html`

### buku_kas_kosong_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buku_kas_kosong_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buku_kas_kosong_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buku_kas_kosong_yonk_jaya/code.html`

### buku_kas_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buku_kas_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buku_kas_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/buku_kas_yonk_jaya/code.html`

### catat_barang_masuk_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/catat_barang_masuk_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/catat_barang_masuk_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/catat_barang_masuk_yonk_jaya/code.html`

### catat_transaksi_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/catat_transaksi_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/catat_transaksi_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/catat_transaksi_yonk_jaya/code.html`

### daftar_langkah_1_data_diri_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/daftar_langkah_1_data_diri_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/daftar_mobile_langkah_1_data_diri_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/daftar_tablet_langkah_1_data_diri_yonk_jaya/code.html`

### daftar_langkah_2_peran_keamanan_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/daftar_langkah_2_peran_keamanan_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/daftar_mobile_langkah_2_peran_keamanan_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/daftar_tablet_langkah_2_peran_keamanan_yonk_jaya/code.html`

### dashboard_akun_baru_kosong_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_akun_baru_kosong_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_mobile_akun_baru_kosong_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_tablet_akun_baru_kosong_yonk_jaya/code.html`

### dashboard_loading_skeleton_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_loading_skeleton_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_mobile_loading_skeleton_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_tablet_loading_skeleton_yonk_jaya/code.html`

### dashboard_transaksi_hari_ini_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_mobile_transaksi_hari_ini_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_tablet_transaksi_hari_ini_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_transaksi_hari_ini_yonk_jaya/code.html`

### dashboard_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/dashboard_yonk_jaya/code.html`

### ekspor_laporan_excel_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/ekspor_laporan_excel_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/ekspor_laporan_excel_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/ekspor_laporan_excel_yonk_jaya/code.html`

### filter_lanjutan_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/filter_lanjutan_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/filter_lanjutan_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/filter_lanjutan_yonk_jaya/code.html`

### hapus_barang_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/hapus_barang_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/hapus_barang_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/hapus_barang_yonk_jaya/code.html`

### kasir_nota_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/kasir_nota_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/kasir_nota_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/kasir_nota_yonk_jaya/code.html`

### keuangan_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/keuangan_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/keuanganmobile.html/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/keuangantablet.html/code.html`

### masuk_default_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_default_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_mobile_default_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_tablet_default_yonk_jaya/code.html`

### masuk_error_memproses_yonk_jaya

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_error_memproses_yonk_jaya/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_mobile_error_memproses_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_tablet_error_memproses_yonk_jaya/code.html`

### masuk_terisi_fokus_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_mobile_terisi_fokus_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_tablet_terisi_fokus_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/masuk_terisi_fokus_yonk_jaya/code.html`

### montir_ongkos_dibayar_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/montir_mobile_ongkos_dibayar_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/montir_ongkos_dibayar_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/montir_tablet_ongkos_dibayar_yonk_jaya/code.html`

### montir_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/montir_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/montir_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/montir_yonk_jaya/code.html`

### notatersimpan.html

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/notatersimpan.html/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/notatersimpanmobile.html/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/notatersimpantablet.html/code.html`

### pembayarannota.html

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pembayarannota.html/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pembayarannotamobile.html/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pembayarannotatablet.html/code.html`

### peta_rak_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/peta_rak_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/peta_rak_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/peta_rak_yonk_jaya/code.html`

### pilih_rentang_tanggal_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pilih_rentang_tanggal_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pilih_rentang_tanggal_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pilih_rentang_tanggal_yonk_jaya/code.html`

### pindahkan_barang_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pindahkan_barang_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pindahkan_barang_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/pindahkan_barang_yonk_jaya/code.html`

### riwayat_pergerakan_stok_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/riwayat_pergerakan_stok_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/riwayat_pergerakan_stok_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/riwayat_pergerakan_stok_yonk_jaya/code.html`

### stok_lokasi_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/stok_lokasi_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/stok_lokasi_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/stok_lokasi_yonk_jaya/code.html`

### tambah_barang_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambah_barang_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambah_barang_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambah_barang_yonk_jaya/code.html`

### tambah_montir_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambah_montir_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambah_montir_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambah_montir_yonk_jaya/code.html`

### tambahjasaservis.html

- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambahjasaservis.html/code.html`
- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambahjasaservismobile.html/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tambahjasaservistablet.html/code.html`

### tautan_terkirim_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tautan_terkirim_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tautan_terkirim_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tautan_terkirim_yonk_jaya/code.html`

### tutup_kas_hari_ini_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tutup_kas_hari_ini_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tutup_kas_hari_ini_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/tutup_kas_hari_ini_yonk_jaya/code.html`

### ubah_barang_yonk_jaya

- mobile: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/ubah_barang_mobile_yonk_jaya/code.html`
- tablet: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/ubah_barang_tablet_yonk_jaya/code.html`
- desktop: `Dokumen Capstone/Design Dashboard From Stitch/stitch_yonk_jaya_workshop_pwa/stitch_yonk_jaya_workshop_pwa/ubah_barang_yonk_jaya/code.html`
