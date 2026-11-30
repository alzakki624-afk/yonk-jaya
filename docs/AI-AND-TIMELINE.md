# Integrasi AE dan tindak lanjut capstone

## Status yang dapat dinyatakan

Frontend/backend PostgreSQL, perhitungan operasional, analisis historis, UI realtime dan adapter API asisten telah dibuat. Rekomendasi stok saat ini menggunakan `max(1, 2×minimum − stok)`; bundling memakai frekuensi kemunculan bersama dan confidence/support. Keduanya berlabel sesuai metode, bukan disebut model terlatih.

Berkas model hasil training, API FastAPI yang berjalan, API key GenAI, laporan pembandingan model dan metrik unseen test set belum disertakan dalam sumber. Karena itu hasil MQ/SQ terkait model tidak boleh ditandai selesai hanya karena UI sudah tersedia.

## Kontrak layanan asisten

Atur `AI_API_URL` ke origin layanan tim AE dan `AI_API_KEY` pada server Next.js. Browser tidak menerima key. Next.js mengirim:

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

Respons yang diterima:

```json
{ "answer": "Periksa stok fisik Contoh oli di Rak A-2 sebelum membeli." }
```

Timeout 8 detik, jawaban maksimal 6.000 karakter. Respons invalid, timeout, atau layanan tidak tersedia mengaktifkan fallback berbasis data stok dengan label yang jelas. Prompt di luar domain bengkel mendapatkan penjelasan lingkup. Filter kata kunci domain adalah pembatas awal, bukan pertahanan penuh prompt injection; layanan AE tetap harus membatasi tool/data, memvalidasi keluaran dan menguji prompt adversarial.

Untuk prediksi restock/bundling model, sepakati endpoint terpisah, versi model, timestamp data, interval prediksi, unit, confidence/evaluasi dan skema error sebelum mengganti rekomendasi aturan. Jangan menukar angka snapshot historis negatif menjadi stok aktual model.

## Pembagian berikutnya berdasarkan timeline yang diberikan

Tanggal berikut berasal dari timeline tim, bukan bukti pekerjaan sudah selesai.

| Tanggal 2026 | Fokus tim | Bukti yang perlu tersedia |
|---|---|---|
| 30 Nov–1 Des | FS: review UI dan aturan keuangan | Catatan review, hasil test dan PR |
| 2–3 Des | FS + DS: validasi dashboard operasional/historis | Rekonsiliasi 6 KPI, definisi 8 visual, populasi dan batasan |
| 4–5 Des | AE + FS: model dan API GenAI | Artefak model, API, pembandingan baseline/model, kasus fallback |
| 6 Des | FS: VPS, GHCR, Nginx Proxy Manager | URL HTTPS, CI lulus, migrasi, backup/restore |
| 7–9 Des | Semua: E2E dan perbaikan | Bukti input valid/invalid, dua kasir, role, responsive, model unseen set |
| 10 Des | Semua: finalisasi Project Brief/README | Hapus placeholder draft; tautkan bukti aktual dan pembagian kontribusi |
| 11 Des | Demo UMKM | Rekaman/catatan yang disetujui peserta dan tabel feedback |
| 12–14 Des | Buffer revisi | Daftar temuan, perbaikan, pengujian ulang |

Pada Project Brief, gunakan nama produk YONK JAYA, jelaskan data sintetis, pisahkan hasil pengujian internal dari hasil demo UMKM. Cocokkan kembali ID anggota dengan dokumen resmi karena ada variasi penulisan pada lampiran. Jangan mengisi nama advisor, tanggal mentoring, hasil evaluasi, atau tautan deployment dengan perkiraan.

## Checklist pengumpulan

- Repository dapat diakses reviewer sesuai kebijakan tim; rahasia dan informasi keuangan asli tetap terlindungi.
- README menjelaskan masalah, dataset/library/API, preprocessing, pembagian peran, cara menjalankan dan keterbatasan.
- Sertakan tabel perbandingan model/alasan pemilihan setelah AE benar-benar melatih dan mengevaluasi.
- Bukti pengujian model memakai data yang tidak dipakai training; minimal sepuluh pertanyaan di luar domain sesuai rencana AE.
- Project Brief berupa laporan hasil aktual, bukan salinan Project Plan. Ikuti format PDF, font/spasi dan penamaan dari template yang diberikan.
- Uji akses tautan bukti dari akun reviewer, tanpa membuka file internal UMKM secara publik.
