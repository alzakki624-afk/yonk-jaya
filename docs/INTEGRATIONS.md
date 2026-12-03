# Integrasi layanan eksternal

## Layanan asisten

Server Next.js dapat terhubung ke layanan asisten melalui `AI_API_URL` dan `AI_API_KEY`. Kredensial hanya digunakan server. Kontrak permintaan:

```http
POST /generate-insight
Authorization: Bearer <server-secret>
Content-Type: application/json
```

```json
{
  "prompt": "Barang apa yang perlu diperiksa?",
  "context": {
    "totalProducts": 211,
    "lowStock": [
      { "name": "Contoh oli", "stock": 2, "minStock": 5, "location": "Rak A-2" }
    ]
  }
}
```

Respons:

```json
{ "answer": "Periksa stok fisik Contoh oli di Rak A-2 sebelum membeli." }
```

Timeout permintaan adalah 8 detik; jawaban dibatasi 6.000 karakter. Respons invalid, timeout, atau layanan tidak tersedia menghasilkan ringkasan aturan stok yang diberi label. Asisten memberikan informasi dan tidak melakukan mutasi transaksi.

Layanan eksternal harus membatasi akses data/tool, memvalidasi output, dan menguji prompt adversarial. Filter konteks pada aplikasi tidak menggantikan kontrol keamanan layanan tersebut.

Rekomendasi restock memakai batas stok minimum; bundling memakai frekuensi kemunculan bersama. Integrasi model prediktif harus menentukan versi model, timestamp, satuan, cakupan data, evaluasi, dan skema error sebelum mengganti metode perhitungan.

## Email

SMTP mengirim tautan pemulihan kata sandi. Konfigurasi dan perbedaan mode pengembangan/produksi dijelaskan di [SETUP.md](SETUP.md). Token reset tidak dikirim melalui respons API publik.

## Dashboard eksternal

Tombol Looker Studio membuka dashboard eksternal. Hak akses mengikuti akun Google dan konfigurasi laporan. Data aplikasi tidak disinkronkan otomatis ke Looker Studio.

## Pembayaran

Tunai, transfer, dan QRIS merupakan metode pencatatan pelunasan. Integrasi payment gateway dan verifikasi dana otomatis tidak termasuk versi saat ini.
