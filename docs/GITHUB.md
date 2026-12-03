# Git dan GitHub

Git lokal menyimpan riwayat kode. Repository GitHub remote memerlukan akun dan nama repository tujuan. Tidak ada password atau data asli UMKM yang perlu dimasukkan ke Git.

## Periksa repository lokal

```powershell
cd C:\laragon\www\yonk_jaya
git status
git log -1 --oneline
git remote -v
```

Jika memakai ZIP tanpa folder `.git`, lakukan sekali:

```powershell
git init -b main
git add .
git status
git commit -m "feat: initialize Yonk Jaya capstone MVP"
```

Pastikan `.env`, `Dokumen Capstone`, `.work`, `artifacts`, `node_modules`, `.next` tidak muncul dalam staging. `.gitignore` sudah disiapkan. ZIP lengkap bersifat arsip lokal, bukan bahan unggahan publik.

## Repository yang sudah terhubung

Repository tujuan adalah [alzakki624-afk/yonk-jaya](https://github.com/alzakki624-afk/yonk-jaya), berstatus **private**. Pada 3 Desember 2026, push `main` dan `fix/rounded-glass-ui` berhasil. Revisi UI, realtime dan keamanan tersedia melalui [Pull Request #1](https://github.com/alzakki624-afk/yonk-jaya/pull/1). Status pemeriksaan dapat dilihat di [Actions](https://github.com/alzakki624-afk/yonk-jaya/actions).

Folder kerja asli sudah memiliki `.git`, remote `origin`, dan autentikasi Git Credential Manager. Tidak perlu `git init` atau `git remote add` ulang. Autentikasi memakai browser; jangan menuliskan token/password di URL Git, dokumen atau percakapan.

Setelah PR digabungkan, sinkronkan kode lokal:

```powershell
git status
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run db:migrate
npm run dev
```

Pastikan perubahan lokal sudah disimpan sebelum berpindah branch. `db:migrate` menerapkan migrasi yang belum dijalankan tanpa mereset data; jangan menjalankan `migrate reset` pada database bengkel. `npm ci` memasang versi dependency dari lockfile. Untuk demo produksi, ganti `npm run dev` dengan `npm run build`, lalu `npm run start`.

Jika memakai ZIP baru yang belum mempunyai `.git`, gunakan petunjuk inisialisasi di atas **atau**, lebih mudah, clone repository agar riwayat tim tetap utuh:

```powershell
# Jalankan di folder induk yang belum mempunyai folder yonk-jaya.
git clone https://github.com/alzakki624-afk/yonk-jaya.git
cd yonk-jaya
```

Ikuti [SETUP.md](SETUP.md) untuk `.env`, database dan pembuatan akun pertama pada instalasi baru. Jangan menimpa folder proyek lama atau menjalankan seed ulang pada database operasional hanya untuk sinkronisasi kode.

## Alur kerja tim sesuai panduan

```powershell
git switch main
git pull --ff-only
git switch -c feature/nama-fitur
# edit kode
npm run typecheck
npm run lint
npm test
git add src docs
git commit -m "feat: jelaskan perubahan konkret"
git push -u origin feature/nama-fitur
```

Buka Pull Request ke `main`. Reviewer memeriksa UI/data/migrasi, CI wajib lulus, baru merge. Pada Settings → Rules/Branches aktifkan perlindungan `main`, wajib PR dan status check `quality`; cegah force push. Jangan mengedit migrasi yang sudah dijalankan: buat migrasi baru melalui `npx prisma migrate dev --name nama_perubahan` di database pengembangan.

## Rahasia deployment

Proteksi branch belum aktif: pemeriksaan API pada 3 Desember 2026 mengembalikan HTTP 403 karena fitur ini pada repository privat memerlukan GitHub Pro. Repository tetap privat. Setelah paket akun mendukungnya, wajibkan PR, status check `quality` dan `container`, serta larangan force push. Selama itu, tim harus mengikuti alur PR secara disiplin; YAML CI sendiri tidak mencegah push langsung.

`.env` tetap lokal. GitHub Actions menggunakan Secrets/Environment, bukan nilai di YAML atau README. Build GHCR memakai `GITHUB_TOKEN` dengan `packages: write`. Deployment VPS dilakukan dengan konfigurasi pada DEPLOYMENT.md; penyediaan VPS/domain, SSH key dan persetujuan environment dilakukan pemilik repository.

## Pemeriksaan sebelum push berikutnya

```powershell
npm run check:secrets
git status
git diff --check
git remote -v
git push
```

Jangan memakai force push untuk mengatasi perbedaan riwayat. `.env`, dokumen asli UMKM, backup dan ZIP lengkap tetap lokal/private. Pengiriman kode dan image ke GitHub/GHCR berbeda dari deployment aplikasi: lihat [DEPLOYMENT.md](DEPLOYMENT.md) untuk VPS, HTTPS dan environment production.
