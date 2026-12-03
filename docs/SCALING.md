# Kapasitas, cache dan operasional

Aplikasi ini ditujukan untuk satu bengkel. Tidak ada klaim mampu melayani seluruh penduduk dunia atau kapasitas VPS yang belum diukur. Pengujian lokal memakai build produksi, 100 akun dengan sesi berbeda, 100 koneksi SSE terbuka dan 500 pembacaan snapshot/analisis. Fixture kecil dan sesi dibuat langsung untuk mengukur trafik pengguna yang sudah login; ini bukan uji 100 hashing login bersamaan atau soak test berjam-jam. Hasil pengulangan: seluruh 500 HTTP 200, p50 3.842 ms, p95 4.793 ms dan durasi 19.246 ms. Angka aktual tersedia di `audit/security-load-report.json`.

## Proteksi yang benar-benar ada

- Pool PostgreSQL maksimum 10 koneksi per proses Node; satu koneksi tambahan untuk LISTEN bersama. Heartbeat SSE melakukan satu kueri batch, bukan satu kueri per tab. Setiap replika mendengar NOTIFY dari database yang sama.
- Maksimal 128 request API aktif per proses. Request berlebih mendapat 503/Retry-After; batas frekuensi per akun tersimpan atomik di PostgreSQL dan menghasilkan 429/Retry-After. Ini mengurangi beban internal, tetapi serangan volumetrik harus ditangani sebelum aplikasi.
- SSE maksimal 1.000 stream per proses dan lima tab per akun. Antrean tiap stream terbatas; sesi dicabut terdeteksi pada heartbeat berikutnya (maksimal sekitar 20 detik). API biasa selalu memeriksa sesi saat request.
- Akuisisi transaksi dibatasi 10 detik, eksekusi transaksi dan statement timeout 15 detik; stok/pembayaran memakai transaksi dan constraint. Snapshot menghitung KPI seluruh populasi, meskipun daftar nota dibatasi 500. Pemberitahuan frontend digabung selama 180ms dan tidak memuat ulang tab tersembunyi.

Dengan N replika, anggarkan paling sedikit `N × (10 pool + 1 LISTEN)` ditambah koneksi migrasi, backup, pemantauan dan cadangan administrator. Jangan menaikkan replika tanpa meninjau max_connections. [Panduan node-postgres](https://node-postgres.com/guides/pool-sizing).

## Cache, CDN dan database

| Konten                                           | Kebijakan                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `/_next/static/*` ber-hash, font dan aset publik | Dapat dilayani CDN; gunakan cache immutable untuk aset ber-hash                                        |
| `/api/*`, HTML/RSC akun, nota, profil            | Bypass CDN/shared cache; no-store pada API; jangan cache berdasarkan URL saja                          |
| SSE                                              | Tidak dicache dan tidak dibuffer; koneksi panjang harus didukung proxy                                 |
| Stok, pembayaran, kas, otorisasi                 | Query database otoritatif; tidak memakai cache yang dapat membuat keputusan berdasarkan stok/sesi lama |
| Analisis historis                                | Dataset tetap server-side; jangan mencampurkannya dengan analisis operasional live                     |

Redis belum diperlukan untuk MVP. Bila hasil profiling menunjukkan kueri analisis mahal, cache hanya agregat dengan key bengkel/peran/filter/versi data dan invalidasi setelah commit. Jangan menambahkan cache data pengguna tanpa membuktikan isolasinya. CDN bukan load balancer database dan tidak menambah kapasitas transaksi.

## Reverse proxy dan rate limit edge

Gunakan Nginx Proxy Manager sesuai panduan capstone. Tempatkan definisi zone pada konteks `http` (konfigurasi custom Nginx), bukan langsung pada kolom Advanced yang berada dalam konteks server:

```nginx
limit_req_zone $binary_remote_addr zone=yonk_per_ip:10m rate=10r/s;
limit_req_zone $server_name zone=yonk_total:10m rate=100r/s;
limit_conn_zone $binary_remote_addr zone=yonk_connections:10m;
```

Pada server/location aplikasi yang sesuai:

```nginx
client_max_body_size 64k;
client_body_timeout 10s;
limit_req zone=yonk_per_ip burst=30 nodelay;
limit_req zone=yonk_total burst=150 nodelay;
limit_req_status 429;
limit_conn yonk_connections 30;
proxy_buffering off;
proxy_cache off;
proxy_read_timeout 3600s;
```

Angka tersebut adalah titik awal konfigurasi, belum hasil sizing VPS. Uji NAT banyak staf, login, reload dan SSE; sesuaikan burst agar tidak menolak pengguna sah. Jalankan `nginx -t` sebelum reload. Bila memakai CDN, percaya header IP hanya dari rentang proxy/CDN yang terverifikasi; jangan menerima X-Forwarded-For bebas dari internet. Tutup port 3000/5432 dan arahkan semua trafik melalui proxy. [Dokumentasi Nginx limit_req](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html).

## Load balancing dan pengukuran berikutnya

Sesi, rate limit dan data ada di PostgreSQL sehingga tidak bergantung sticky session. Replika harus memakai APP_URL, database dan image SHA yang sama; SSE perlu graceful drain saat rolling restart. LISTEN memerlukan koneksi session/direct, bukan transaction pooling PgBouncer. Belum ada cluster/load balancer produksi yang dipasang atau diuji di sini.

Sebelum rilis: jalankan ulang workload dengan ukuran data nyata, kemudian soak test; catat throughput, p50/p95/p99, CPU/RAM, event-loop lag, pool wait, active connections, query lambat dan 429/503/5xx. Tentukan SLO dan alert berdasarkan VPS. Uji restore backup, database tidak tersedia, reconnect SSE, dan migrasi kompatibel versi lama. Readiness hijau diperlukan, tetapi tidak menggantikan pemeriksaan alur login–nota–analisis di domain produksi.

Bersihkan Session/PasswordReset/LoginAttempt kedaluwarsa melalui job administrator terjadwal dengan penghapusan bertahap. Jangan menghapus audit atau data transaksi tanpa kebijakan retensi yang disepakati.
