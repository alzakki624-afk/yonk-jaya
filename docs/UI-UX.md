# Rancangan dan handoff UI/UX

Prioritas tata letak adalah ZIP Stitch YONK JAYA yang diberikan. Dua JPEG referensi mendukung bentuk komponen, sedangkan PNG Dashboard Kinerja Bengkel menentukan enam KPI dan delapan bagian visual analisis. Dokumen penggunaan/teknis menentukan perilaku dan keamanan. Permintaan terbaru memakai PostgreSQL, realtime, tombol/nav kapsul, radius kartu bertingkat, dan kaca dengan blur lebih kuat. Spesifikasi revisi dan rumus radius ada pada [UI-REVISION.md](UI-REVISION.md).

## Struktur visual

Desktop memakai brand kiri, navigasi kapsul navy tengah, utilitas kanan, judul/CTA, empat kartu KPI operasional, filter, lalu panel master-detail navy/violet. Area kerja dibatasi 1600 piksel dan latar mengisi viewport. Auth memakai ilustrasi kiri dan formulir kanan. Analisis menambah tab kinerja 6 KPI/8 visual sambil mempertahankan shell; rekomendasi stok/bundling memakai panel master-detail.

Tablet mengubah KPI menjadi 2×2, navigasi menjadi baris tersendiri, panel bertumpuk. Ponsel menggunakan navigasi bawah lima slot; “Lainnya” menjaga akses Montir/Analisis/Pengaturan. KPI horizontal snap, daftar dan detail berpindah fokus, modal menjadi sheet, kasir memisahkan pemilihan barang dan rincian nota agar pengguna tidak perlu menggulir puluhan kartu untuk membayar.

## Token dan implementasi

| Unsur         | Keputusan                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------- |
| Font          | Plus Jakarta Sans, disertakan lokal tanpa CDN                                             |
| Aksen / tinta | Violet `#5643DC`, navy berlapis; chart biru/oranye mengikuti tema                         |
| Latar         | Ambient violet/biru/pink, kartu putih transparan                                          |
| Glass         | Blur 64px; Clear alpha 0,44, Tinted 0,56; area tugas memakai lapisan penyangga            |
| Radius        | Kartu 28px, panel 32px, anak mengikuti inset; navbar dan tombol full rounded              |
| Spasi         | Skala 4/8/12/16/24/32/40/48/64; gutter desktop 32 dan mobile 16                           |
| Ikon          | Satu keluarga Lucide, ikon bersama label / accessible name                                |
| Motion        | Transisi 160–280ms, muncul halaman/modal/toast, hover ringan; tidak mengganggu entri data |
| Preferensi OS | `prefers-reduced-motion`, `prefers-reduced-transparency`, safe-area mobile                |
| Tema          | Clear dan Tinted menggunakan variabel palet terpisah                                      |

Tidak semua “hukum UX” adalah formula numerik universal. Penerapannya diuji terhadap tugas pengguna: pencarian barang, pengisian nota, memahami kas dan tindakan aman.

## Penerapan usability

- Jakob: pola pencarian/filter, list-detail, formulir berlabel dan posisi navigasi konsisten.
- Fitts: tombol aksi utama/touch target umumnya minimal 44px, CTA mobile mudah dicapai.
- Hick/Miller: formulir dikelompokkan; pendaftaran dua langkah; filter lanjutan tidak memenuhi bar utama.
- Proximity/ritme: grup harga terpisah dari stok/lokasi, judul dan isi memiliki jarak konsisten.
- Serial position/Zeigarnik: CTA pembayaran di akhir ringkasan, draf/status nota jelas, progres daftar terlihat.
- Selective attention: satu CTA utama per konteks, warna status disertai teks, tidak memakai urgensi palsu.
- Error prevention: validasi client+server, konfirmasi pembatalan/arsip/tutup kas, mencegah klik ganda, kondisi kosong dan pemulihan error.
- Aksesibilitas: focus ring, skip link, dialog dengan judul/focus trap/Escape, label form, tabel yang bisa difokuskan dan digeser, reduced motion. Audit otomatis tidak sama dengan sertifikasi aksesibilitas penuh.

## State dan prototipe

Prototipe adalah aplikasi interaktif yang sama dengan implementasi Next.js, bukan gambar dengan tombol mati. Daftar semua 44 kelompok/126 varian sumber tersedia pada SOURCE-STATES.md. Satu komponen responsif menangani desktop/tablet/mobile, sehingga tidak dibuat 126 implementasi terpisah yang berpotensi berbeda perhitungan.

State meliputi kosong, memuat, validasi gagal, menyimpan, sukses, draf, selesai, lunas, batal, stok menipis/habis, kas tutup, akun pending, tema, modal/form, asisten normal/fallback/di luar topik. Tampilan snapshot ada pada galeri `docs/previews/index.html`; snapshot adalah bukti render, bukan hasil uji kesamaan pixel otomatis dengan sumber yang tidak menyertakan screenshot.

## Perbedaan yang disengaja dan aset tidak tersedia

1. Social login Google/Apple pada mockup tidak diaktifkan tanpa provider OAuth. UI menggunakan login email yang berfungsi.
2. Pendaftar publik tidak dapat memilih Pemilik; hanya Kasir/Montir dengan persetujuan pemilik. Ini mencegah eskalasi akses.
3. Ekspor berfungsi sebagai CSV yang dapat dibuka Excel; bukan klaim file XLSX.
4. Angka durasi servis, peningkatan omzet, prediksi AI dan contoh hardcoded tidak dipertahankan tanpa data pendukung. Arus kas tidak diberi judul profit bersih.
5. Penerimaan barang dicatat per barang dengan supplier/harga/jumlah; belum dokumen pembelian multi-baris. Riwayat memakai data sebenarnya dan batas tampilan yang dijelaskan pada DATA.md.
6. Tidak ditemukan `stitch_jayatrack_workshop_dashboard.zip`, `1795800305433_image.png`, `Document dan Data Capstone.zip`, atau `Panduan Teknis Capstone_1.pdf` dengan nama itu. Ada dokumen/data terpisah, PNG menu analisis, dan `Panduan Teknis Capstone.pdf`.
7. Dua belas URL aset Google pada HTML mengembalikan halaman login. Revisi menggunakan `public/hero-dashboard.png` yang diberikan pengguna untuk ilustrasi dashboard, stok, montir, dan auth. Avatar tetap memakai inisial karena aset profil Jayatrack belum tersedia. Jangan menyalin halaman HTML login menjadi file gambar.

Skill eksplisit yang tersedia digunakan untuk audit data, analisis, dashboard/query, validasi dan konteks data. Nama `ui-ux-pro-max-skill`, `taste-skill`, `morning`, `google-workspace` tidak ditemukan pada katalog/instalasi sesi. Karena itu keputusan design di atas berasal dari sumber pengguna dan implementasi yang diuji, bukan klaim menjalankan skill yang tidak tersedia.
