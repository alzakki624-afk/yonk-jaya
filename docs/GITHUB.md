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

## Buat remote melalui browser GitHub

1. Login ke GitHub dan pilih **New repository**.
2. Isi nama `yonk-jaya`, pilih **Private**, jangan menambahkan README/gitignore baru karena sudah ada lokal.
3. Setelah repository dibuat, salin URL HTTPS lalu jalankan (ganti `USERNAME`):

```powershell
git remote add origin https://github.com/alzakki624-afk/yonk-jaya.git
git push -u origin main
```

Jika remote `origin` sudah ada, periksa `git remote -v` sebelum menggantinya. Autentikasi GitHub melalui Git Credential Manager/browser; password akun GitHub biasa tidak dipakai sebagai password Git HTTPS.

Alternatif bila GitHub CLI sudah dipasang:

```powershell
gh auth login
gh repo create yonk-jaya --private --source=. --remote=origin --push
```

GitHub CLI belum tersedia saat pengerjaan lokal ini. Remote origin sudah disetel ke https://github.com/alzakki624-afk/yonk-jaya.git pada 2 Desember 2026. Pemeriksaan akses ditolak karena autentikasi GitHub belum tersedia; belum ada push yang berhasil.

## Mengirim revisi UI, realtime dan keamanan dari folder kerja ini

Repository lokal sudah ada, dan revisi berada pada branch `fix/rounded-glass-ui`. Jangan menjalankan `git init` ulang atau menghapus `.git`. Setelah autentikasi GitHub tersedia, kirim kedua branch lalu buka Pull Request:

```powershell
git status
git push -u origin main
git push -u origin fix/rounded-glass-ui
```

Pada GitHub pilih **Compare & pull request**, base `main`, compare `fix/rounded-glass-ui`. Periksa perubahan dan hasil CI sebelum merge. Bila memulai dari ZIP, `.git` memang tidak disertakan; ikuti langkah inisialisasi sekali di bagian awal dokumen.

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

`.env` tetap lokal. GitHub Actions menggunakan Secrets/Environment, bukan nilai di YAML atau README. Build GHCR memakai `GITHUB_TOKEN` dengan `packages: write`. Deployment VPS dilakukan dengan konfigurasi pada DEPLOYMENT.md; penyediaan VPS/domain, SSH key dan persetujuan environment dilakukan pemilik repository.

## Pemeriksaan sebelum push revisi ini

Remote sudah terpasang pada folder kerja asli: jangan jalankan remote add lagi. Gunakan integrasi GitHub yang terhubung atau Git Credential Manager saat `git push` meminta login browser. Jangan masukkan password/token ke README, URL remote, atau percakapan.

```powershell
npm run check:secrets
git remote -v
git fetch origin
git log --oneline --all -8
# Jika repository tujuan kosong:
git push -u origin main
git push -u origin fix/rounded-glass-ui
```

Jika tujuan sudah berisi commit, periksa riwayat dan integrasikan lewat branch/PR; jangan memakai force push. Dokumen asli UMKM dan ZIP lengkap tetap lokal/private. Baca [DEPLOYMENT.md](DEPLOYMENT.md) untuk konfigurasi job deploy yang baru berjalan setelah environment production diisi.
