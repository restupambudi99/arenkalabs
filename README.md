# Arenka Labs

Aplikasi mandiri untuk menyusun konten afiliasi berdasarkan observasi UI Content Labs tanggal 14 Desember 2026. Output lokal menggunakan templat manual, bukan AI atau prediksi performa. Backend, storage, dan API layanan sumber tidak teramati.

Aplikasi tersedia di [labs.arenka.biz.id](https://labs.arenka.biz.id). Deployment tercatat pada versi `00cb282b-bcef-40c6-aafc-7554f2321088`; versi ini bukan klaim semua revisi setelahnya sudah terdeploy. Repositori publik: [restupambudi99/arenkalabs](https://github.com/restupambudi99/arenkalabs), push awal commit `5e7ace31f3c21f08e97d2874c7b2f36160a6f7ff`.

## Menjalankan dan memeriksa

Gunakan Node.js 24. Aplikasi utama memakai JavaScript ESM tanpa dependensi runtime; server lokal berjalan pada port 4173.

```sh
npm start
npm test
npm run check
npm run build
```

Buka [localhost:4173](http://localhost:4173). Tes root hanya mencakup `tests/*.test.js`, sehingga tidak mengambil tes CMS. Hasil terbaru: **11 tes root lulus**; check dan build root lulus. Pengujian mencakup isolasi state dengan SQLite nyata. [CI awal berhasil](https://github.com/restupambudi99/arenkalabs/actions/runs/49264309773) untuk commit awal; hasil itu tidak mewakili job CMS yang baru ditambahkan.

## Aplikasi dan CMS

Delapan navigasi: Beranda, Script, Rencana, Threads Shopee, FB Shopee, Produk, Galeri, Akun. Produk, galeri, planner, dan tema memakai localStorage. Sinkronisasi cloud opsional menggunakan `/api/state` dan D1 `workspace_state` per pemilik, dengan pemeriksaan origin pada PUT serta compare-and-swap (CAS).

Autentikasi privat memiliki dua cabang: bila konfigurasi Access tersedia, JWT wajib dan tidak ada fallback; jika tidak, aplikasi memvalidasi sesi melalui service binding CMS `/api/identity`. Identitas CMS menghasilkan pemilik `emdash:<id>`. `/api/health` dan `/api/editorial` bersifat publik; editorial hanya memuat konten terbitan. Enrollment Access tidak diperlukan untuk jalur sesi CMS. Detail ada di [arsitektur](docs/architecture.md).

CMS EmDash 1.7.1 berada di `cms/` sebagai proyek Astro/Worker terpisah untuk templat editorial dan panduan. Penyimpanan CMS terpisah dari D1 aplikasi. Worker CMS arenkalabs-cms berhasil dideploy dan diintegrasikan ke aplikasi utama melalui binding CMS. Admin memakai /_emdash/admin pada domain aplikasi dan /cms mengarah ke admin. CMS: **4/4 tes lulus, check 0 error, build lulus**. D1 CMS memiliki 99 migrasi dan 2 koleksi. Rincian ada di [CMS README](cms/README.md). Wrangler dipin 4.173.1. Batas nol dependensi runtime berlaku untuk aplikasi utama, bukan toolchain CMS.

CI memiliki job aplikasi utama dan job CMS terpisah. Job CMS menggunakan Node 24, cache dari `cms/package-lock.json`, lalu npm ci/test/check/build. Tidak ada deployment di CI.

## Dokumentasi

- [Arsitektur dan autentikasi](docs/architecture.md)
- [Deployment dan resource aktual](docs/deployment.md)
- [Desain dan batas verifikasi](docs/design.md)
- [Ledger bukti UI dan REA](docs/evidence-ledger.md)
- [Matriks kesetaraan](docs/parity-matrix.md)
- [Backlog](docs/backlog.md)
- [Progres](docs/progress.md)
- [Serah terima](docs/handoff.md)
- [Notion: tersinkron sampai milestone 3](docs/notion-progress.md)

Source upstream dan hasil REA mentah tidak dipublikasikan. Mobile dan aksesibilitas otomatis belum dinyatakan lulus.

## Aktivasi sesi pengguna

Integrasi terbaru berhasil dideploy pada versi `00cb282b-bcef-40c6-aafc-7554f2321088`, dengan binding **DB + CMS + ASSETS**. Hasil root: **11 tes lulus**; CMS: **4/4 tes, check 0 error, build lulus**. Probe CMS menghasilkan editorial 200, identity anonim maupun cookie palsu 401, bootstrap tanpa kunci 503, dan setup dengan kunci sah 200. Probe produksi selesai: health 200 (storage dan CMS configured), editorial 200 dengan templates[] dan guides[], state anonim 401, /cms/bootstrap 200, setup langsung 503. Halaman Panduan menampilkan kondisi belum ada konten dengan benar.

Belum ada pengguna yang terdaftar. Untuk menyelesaikan login/session 200 dan cloud sync produksi, buka [bootstrap CMS](https://labs.arenka.biz.id/cms/bootstrap), salin kunci operator dari berkas lokal `cms/.bootstrap-token` yang diabaikan Git, lalu daftarkan passkey sendiri pada setup EmDash. Jangan menyalin kunci ke chat, URL, log, repositori, atau Notion. Kunci tidak dicantumkan dalam dokumentasi. Setelah setup selesai, hapus secret/file/cookie bootstrap sesuai [panduan CMS](cms/README.md).
