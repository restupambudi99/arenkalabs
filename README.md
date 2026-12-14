# Arenka Labs

Rekonstruksi mandiri alur pembuatan konten afiliasi berdasarkan observasi UI Content Labs pada 14 Desember 2026. Ini proyek baru; backend, penyimpanan, dan API layanan sumber tidak teramati. Keluaran lokal menggunakan templat manual dan tidak diklaim sebagai AI atau prediksi performa.

Target repositori publik: [restupambudi99/arenkalabs](https://github.com/restupambudi99/arenkalabs). Keberadaan remote bukan bukti perubahan sudah dipublikasikan.

## Menjalankan secara lokal

Gunakan Node.js 24. Aplikasi utama menggunakan JavaScript ESM tanpa dependensi runtime.

```sh
npm start
```

Buka [localhost:4173](http://localhost:4173). Kontrak pemeriksaan proyek:

```sh
npm test
npm run check
npm run build
```

CI menjalankan ketiga perintah tersebut dengan Node.js 24. Tidak ada langkah `npm ci` karena proyek lokal tidak memiliki dependensi yang perlu dipasang. Status terbaru dari agen utama: **8/8 tes lulus**, `npm run check` dan `npm run build` lulus. Ini hasil validasi aplikasi/worker yang dilaporkan, bukan bukti deployment atau kelulusan CMS.

## Ruang lingkup

Delapan navigasi: Beranda, Script, Rencana, Threads Shopee, FB Shopee, Produk, Galeri, dan Akun. Alur mencakup skrip berbasis templat, planner, pengelolaan produk, serta galeri. Produk, galeri, planner, dan tema disimpan melalui localStorage. Sinkronisasi cloud bersifat opsional melalui `/api/state`; mode lokal tetap menjadi fallback. Autentikasi cloud menggunakan Cloudflare Access dan perlu konfigurasi sebelum dipakai.

Hostname final aplikasi adalah `labs.arenka.biz.id`, dengan Cloudflare Workers + D1. Pengguna menyatakan Cloudflare sudah login di browser Codex; proses `npx wrangler@4.173.1 whoami` masih menunggu hasil; keberhasilan deploy tetap perlu diverifikasi. Deploy **belum dikonfirmasi berhasil**. D1 `arenkalabs` sudah dibuat dan skema `workspace_state` diterapkan lewat konsol; database ID sudah diperbarui di konfigurasi Wrangler menurut agen utama. Access dan DNS produksi masih perlu diperiksa. Panduan langkah demi langkah ada di [deployment](docs/deployment.md).

CMS yang diminta adalah **EmDash 1.7.1**, untuk templat editorial dan panduan, sebagai proyek Astro/Worker terpisah di `cms/`. D1 aplikasi utama tetap terpisah dari penyimpanan CMS. Pilihan mount `/cms` atau hostname CMS terpisah belum final dan ditetapkan agen utama. Toolchain CMS memiliki dependensi sendiri; batas nol dependensi runtime berlaku pada aplikasi utama. Wrangler dipin ke **4.173.1** berdasarkan verifikasi npm agen utama tanggal 14 Desember 2026.

Analisis REA CLI berhasil atas dua modul JavaScript publik. [Ledger](docs/evidence-ledger.md) mencatat metadata ID/digest dan batas analisis statis. Source upstream dan hasil mentah tidak dipublikasikan ke repositori.

## Dokumentasi

- [Arsitektur dan batas sistem](docs/architecture.md)
- [Ledger bukti dan ketidakpastian](docs/evidence-ledger.md)
- [Matriks kesetaraan fitur](docs/parity-matrix.md)
- [Backlog dan kriteria penerimaan](docs/backlog.md)
- [Progres dan pemeriksaan](docs/progress.md)
- [Serah terima implementasi](docs/handoff.md)
- [Status Notion dan salinan pembaruan](docs/notion-progress.md)

Tidak ada klaim eksekusi Gemini, akses backend asli, kesetaraan algoritme asli, atau keberhasilan publikasi tanpa bukti verifikasi.

Status uji UI lokal menurut agen utama: generator dengan produk Tumbler Arenka, simpan hasil ke galeri, dan planner tujuh hari telah diuji. D1 siap pada tahap resource/skema; **Worker belum dideploy**. Detail ID dan hasil console tersedia dalam [deployment](docs/deployment.md).
