# Arenka Labs

Aplikasi mandiri untuk menyusun konten afiliasi berdasarkan observasi UI Content Labs tanggal 14 Desember 2026. Generator lokal menyediakan templat manual berlabel non-AI. Kode terbaru juga mengintegrasikan Gemini 2.5 Flash melalui API key pengguna untuk tes koneksi, poles, metadata produk dan affiliate; keberhasilan AI dengan live key di produksi belum diuji. Skor/templat bukan prediksi performa. Backend, storage, dan API layanan sumber tidak teramati.

Aplikasi tersedia di [labs.arenka.biz.id](https://labs.arenka.biz.id). Deployment terbaru versi `5b65e96b-2cd8-4eb7-8b64-de0d769f5717` mencakup revisi Gemini dan kelengkapan UI 15 Desember. Repositori publik: [restupambudi99/arenkalabs](https://github.com/restupambudi99/arenkalabs), push awal commit `5e7ace31f3c21f08e97d2874c7b2f36160a6f7ff`.

## Menjalankan dan memeriksa

Gunakan Node.js 24. Aplikasi utama memakai JavaScript ESM tanpa dependensi runtime; server lokal berjalan pada port 4173.

```sh
npm start
npm test
npm run check
npm run build
```

Buka [localhost:4173](http://localhost:4173). Untuk API jalankan `npm run dev:cloud`; server statis lokal tidak menyediakan Gemini/D1. Hasil terakhir: **49/49 tes root, check dan build lulus**. Tes root hanya mencakup `tests/*.test.js`. Jaringan Gemini/marketplace diuji dengan mock; SQLite lokal nyata memeriksa isolasi pemilik/CAS. Ini bukan bukti sukses live key. CI per commit ada pada [deployment](docs/deployment.md).

Masukkan key sendiri melalui [Akun](https://labs.arenka.biz.id/#/akun) → Gemini API key → Simpan kunci → Tes kunci. AI membutuhkan sesi CMS aktif. Key tidak masuk cadangan atau D1. Audit dan [matriks](docs/parity-matrix.md) menjelaskan perubahan serta batas; belum ada klaim kesamaan penuh atau kesamaan output AI sumber.

## Aplikasi dan CMS

Delapan navigasi: Beranda, Script, Rencana, Threads Shopee, FB Shopee, Produk, Galeri, Akun. Produk, galeri, planner, profil tulisan dan tema memakai localStorage. API key berada di sessionStorage, dengan opsi eksplisit ingat perangkat di localStorage; key dikecualikan dari backup/state cloud. Kode Worker terbaru menyediakan `/api/ai` dan `/api/product-link` setelah autentikasi. Resolver mengambil metadata HTML marketplace dengan allowlist setiap redirect dan batas jaringan; bila gagal, pengguna diminta melengkapi data. Ini bukan scraper umum atau bukti seluruh halaman marketplace terbaca. Sinkronisasi cloud opsional menggunakan `/api/state` dan D1 `workspace_state` per pemilik, dengan pemeriksaan origin pada PUT serta compare-and-swap (CAS).

Autentikasi privat memiliki dua cabang: bila konfigurasi Access tersedia, JWT wajib dan tidak ada fallback; jika tidak, aplikasi memvalidasi sesi melalui service binding CMS `/api/identity`. Identitas CMS menghasilkan pemilik `emdash:<id>`. `/api/health` dan `/api/editorial` bersifat publik; editorial hanya memuat konten terbitan. Enrollment Access tidak diperlukan untuk jalur sesi CMS. Detail ada di [arsitektur](docs/architecture.md).

CMS EmDash 1.7.1 berada di `cms/` sebagai proyek Astro/Worker terpisah untuk templat editorial dan panduan. Penyimpanan CMS terpisah dari D1 aplikasi. Worker CMS arenkalabs-cms berhasil dideploy dan diintegrasikan ke aplikasi utama melalui binding CMS. Admin memakai /_emdash/admin pada domain aplikasi dan /cms mengarah ke admin. CMS: **5/5 tes lulus, check 0 error, build lulus**. D1 CMS memiliki 99 migrasi dan 2 koleksi. Rincian ada di [CMS README](cms/README.md). Wrangler dipin 4.173.1. Batas nol dependensi runtime berlaku untuk aplikasi utama, bukan toolchain CMS.

CI memiliki job aplikasi utama dan job CMS terpisah. Job CMS menggunakan Node 24, cache dari `cms/package-lock.json`, lalu npm ci/test/check/build. Tidak ada deployment di CI.

## Dokumentasi

- [Arsitektur dan autentikasi](docs/architecture.md)
- [Deployment dan resource aktual](docs/deployment.md)
- [Desain dan batas verifikasi](docs/design.md)
- [Ledger bukti UI dan REA](docs/evidence-ledger.md)
- [Audit kesenjangan 15 Desember](docs/audit-parity-2026-12-15.md)
- [Matriks kesetaraan](docs/parity-matrix.md)
- [Backlog](docs/backlog.md)
- [Progres](docs/progress.md)
- [Serah terima](docs/handoff.md)
- [Notion: laporan audit interim 15 Desember tersinkron](docs/notion-progress.md)

Source upstream dan hasil REA mentah tidak dipublikasikan. Smoke test lokal 375 px pada beranda/menu dan form affiliate tidak menunjukkan overflow horizontal. Cakupannya belum seluruh alur/perangkat; aksesibilitas otomatis belum dinyatakan lulus. Lihat [desain](docs/design.md).

## Status produksi setelah aktivasi

Passkey admin sudah didaftarkan pengguna. Login CMS dan sinkronisasi D1 telah diuji melalui studio: satu draf berlabel Contoh disimpan ke cloud, kemudian dimuat kembali setelah refresh. Query agregat D1 mengonfirmasi satu workspace dan satu draf.

Panduan **Mulai membuat konten di Arenka Labs** sudah diterbitkan. Siklus draft → publish → unpublish → publish ulang telah diverifikasi di API dan studio. Versi draf tidak muncul di respons publik.

Kunci bootstrap sementara telah dicabut dan salinan file lokal dihapus. `/cms/bootstrap` kini menghapus cookie bootstrap lalu mengarah ke admin; pengguna anonim diarahkan ke login. Passkey dan sinkronisasi pengguna tetap bekerja. Versi kode CMS untuk penutupan ini: `d51911c6-a4f1-4eee-8c91-cae9edb4546d`; pencabutan secret dilakukan setelah deploy kode.

Buka [studio](https://labs.arenka.biz.id) atau [admin CMS](https://labs.arenka.biz.id/_emdash/admin/). Sinkronisasi cloud tetap manual melalui Pengaturan → Muat dari cloud / Simpan ke cloud. Ekspor cadangan sebelum memuat data cloud yang sudah berisi.

## Status revisi AI/frontend — 15 Desember 2026

Integrasi kode dan tes lokal terbaru terpisah dari deployment/CMS yang dicatat di atas. Belum ada uji live key Gemini atau verifikasi produksi untuk revisi ini. Font, chip, ringkasan produk, modal dan warna kartu sumber masih dalam perbaikan; kesetaraan seluruh fitur dan tampilan belum tercapai. Lihat audit/matriks untuk delta per kontrol.
