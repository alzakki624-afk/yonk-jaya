"""Generate reviewable source inventory and state mapping without publishing raw UMKM data."""
from pathlib import Path
import json, shutil

root = Path(__file__).resolve().parents[1]
out = root / 'docs/audit'
out.mkdir(parents=True, exist_ok=True)
sources = {
    '.work/source-audit/inventory.json': 'source-inventory.json',
    '.work/data-audit/validation.json': 'data-validation.json',
    '.work/reference-audit/archive-directory-comparison.json': 'stitch-hash-comparison.json',
}
for source, name in sources.items():
    if (root / source).exists(): shutil.copy2(root / source, out / name)

states_path = root / '.work/reference-audit/state-map.json'
if not states_path.exists(): raise SystemExit('Run source audit before generating the state handoff.')
states = json.loads(states_path.read_text('utf8'))
mapping = {
'akun_berhasil_dibuat_yonk_jaya': ('/register', 'Selesaikan pendaftaran → akun menunggu persetujuan pemilik'),
'analysis_bundling_yonk_jaya': ('/analisis', 'Tab Bundling → pilih pasangan → buat nota paket bila kedua barang ada di katalog'),
'analysis_yonk_jaya': ('/analisis', 'Tab Rekomendasi stok → pilih barang → catat barang masuk; tab Kinerja berisi 6 KPI/8 visual'),
'asisten_bengkel_di_luar_topik_yonk_jaya': ('/analisis', 'Asisten → kirim pertanyaan di luar urusan bengkel'),
'asisten_bengkel_fallback_yonk_jaya': ('/analisis', 'Asisten → layanan AE tidak tersedia → ringkasan aturan yang diberi label'),
'asisten_bengkel_normal_yonk_jaya': ('/analisis', 'Asisten → pertanyaan; jawaban AI hanya bila layanan AE terkonfigurasi'),
'atur_ulang_kata_sandi_yonk_jaya': ('/forgot-password dan /reset-password', 'Minta tautan; buka token yang sah; atur password baru'),
'bayar_ongkos_yonk_jaya': ('/montir', 'Pilih montir → bayar ongkos → bonus → konfirmasi, khusus pemilik'),
'buangdrafnota.html': ('/kasir?buat=1', 'Isi nota → kembali/navigasi lain → konfirmasi buang atau lanjut mengisi'),
'buat_nota_baru_yonk_jaya': ('/kasir?buat=1', 'Katalog, jasa, pelanggan, jumlah, diskon, draf/pembayaran'),
'buatnotaerror.html': ('/kasir?buat=1', 'Validasi jumlah/stok, pelanggan, diskon dan uang diterima'),
'buku_kas_kosong_yonk_jaya': ('/keuangan', 'Rentang/filter tanpa hasil → empty state dan ajakan pencatatan'),
'buku_kas_yonk_jaya': ('/keuangan', 'Buku kas, pencarian, jenis transaksi, paginasi dan CSV'),
'catat_barang_masuk_yonk_jaya': ('/stok', 'Pilih barang → Catat barang masuk → jumlah/harga/supplier/catatan'),
'catat_transaksi_yonk_jaya': ('/keuangan', 'Catat transaksi → jenis/tanggal/kategori/metode/nominal/keterangan'),
'daftar_langkah_1_data_diri_yonk_jaya': ('/register', 'Langkah pertama nama/email'),
'daftar_langkah_2_peran_keamanan_yonk_jaya': ('/register', 'Langkah kedua role staf/password/konfirmasi/persetujuan'),
'dashboard_akun_baru_kosong_yonk_jaya': ('/dashboard', 'Database operasional tanpa transaksi → empty state'),
'dashboard_loading_skeleton_yonk_jaya': ('/[module]/loading.tsx', 'Loading boundary saat server memuat halaman'),
'dashboard_transaksi_hari_ini_yonk_jaya': ('/dashboard', 'Filter periode Hari ini; KPI hari ini dihitung server'),
'dashboard_yonk_jaya': ('/dashboard', 'KPI, semua nota, filter, master-detail dan aksi nota'),
'ekspor_laporan_excel_yonk_jaya': ('/keuangan', 'Ekspor laporan → rentang/jenis → CSV kompatibel Excel'),
'filter_lanjutan_yonk_jaya': ('/stok', 'Ikon filter lanjutan → kondisi/harga maksimum; kategori/rak di bar utama'),
'hapus_barang_yonk_jaya': ('/stok', 'Pemilik → arsipkan → hanya barang stok nol; riwayat tetap dipertahankan'),
'kasir_nota_yonk_jaya': ('/kasir', 'Daftar/detail, draf → selesai → lunas, batal draf, cetak/salin'),
'keuangan_yonk_jaya': ('/keuangan', 'Rekap harian/bulanan/tahunan dan detail arus kas'),
'masuk_default_yonk_jaya': ('/login', 'Form awal dan tautan daftar/pemulihan'),
'masuk_error_memproses_yonk_jaya': ('/login', 'Kirim login → status memproses/validasi gagal'),
'masuk_terisi_fokus_yonk_jaya': ('/login', 'Isi field → focus ring, show/hide password, remember session'),
'montir_ongkos_dibayar_yonk_jaya': ('/montir', 'Pembayaran tercatat → status dibayar dan riwayat'),
'montir_yonk_jaya': ('/montir', 'Daftar, cari/status, pekerjaan hari ini dan riwayat pembayaran'),
'notatersimpan.html': ('/kasir', 'Setelah pembayaran → modal nota, print/PDF, tutup'),
'pembayarannota.html': ('/kasir', 'Pembayaran tunai/transfer/QRIS sebagai pencatatan; uang pas dan kembalian'),
'peta_rak_yonk_jaya': ('/stok', 'Buka peta rak → pilih lokasi → daftar barang/lokasi'),
'pilih_rentang_tanggal_yonk_jaya': ('/keuangan', 'Pilih rentang tanggal/preset → terapkan'),
'pindahkan_barang_yonk_jaya': ('/stok', 'Pilih barang → pindahkan → lokasi tujuan → simpan'),
'riwayat_pergerakan_stok_yonk_jaya': ('/stok', 'Pilih barang → riwayat → semua/masuk/keluar'),
'stok_lokasi_yonk_jaya': ('/stok', 'Pencarian/kategori/rak/status, list-detail'),
'tambah_barang_yonk_jaya': ('/stok', 'Tambah barang → informasi/harga/stok/lokasi'),
'tambah_montir_yonk_jaya': ('/montir', 'Pemilik → tambah montir → nama/keahlian/telepon/minimum'),
'tambahjasaservis.html': ('/kasir?buat=1', 'Tambah jasa → nama/tingkat/montir/biaya/ongkos'),
'tautan_terkirim_yonk_jaya': ('/forgot-password', 'Kirim email → respons generik; SMTP atau outbox dev'),
'tutup_kas_hari_ini_yonk_jaya': ('/keuangan', 'Pemilik → tutup kas → uang fisik/catatan → konfirmasi'),
'ubah_barang_yonk_jaya': ('/stok', 'Pilih barang → ubah; stok tidak dapat diedit langsung'),
}
assert set(mapping) == {s['state'] for s in states}, 'Every source state must be mapped.'
text = ['# Pemetaan seluruh state Stitch', '', 'Audit memuat 126 HTML, 44 kelompok state, dan 315 entri sumber termasuk isi ZIP/media tertanam. Hash 126 HTML direktori cocok dengan ZIP. File asli tidak diubah. Mapping berikut adalah navigasi/handoff implementasi, bukan klaim pixel-identik atau pengaktifan integrasi eksternal yang belum tersedia. Perbedaan dan batas cakupan dijelaskan pada UI-UX.md.', '', '| State sumber | Implementasi / pemicu | Perangkat sumber |', '|---|---|---|']
for s in states:
    route, action = mapping[s['state']]
    text.append(f"| `{s['state']}` | `{route}` — {action} | {', '.join(s['devices'])} |")
text += ['', '## Path 126 file sumber', '']
for s in states:
    text += [f"### {s['state']}", '']
    for device, path in s['sources'].items(): text.append(f"- {device}: `{path.replace(chr(92), '/')}`")
    text.append('')
(root/'docs/SOURCE-STATES.md').write_text('\n'.join(text), 'utf8')
print('Source handoff created:',len(states),'state groups')
