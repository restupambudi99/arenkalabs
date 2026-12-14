# Serah terima

## Untuk agen implementasi utama

Dokumentasi mengacu pada observasi UI yang diberikan tanggal 14 Desember 2026 dan kebutuhan cloud lanjutan. Label UI-001 sampai UI-010 adalah label internal, bukan REA Evidence ID. Tidak ada klaim akses backend asli atau keberhasilan AI.

Implementasi yang diharapkan: vanilla JavaScript ESM, nol dependensi runtime aplikasi utama, Node.js 24, server lokal port 4173, dan perintah `npm start`, `npm test`, `npm run check`, `npm run build`. Produk, galeri, planner, serta tema menggunakan localStorage. Keluaran konten diberi label templat manual afiliasi.

Target cloud terbaru: `worker.js`, `wrangler.jsonc`, `migrations/0001_initial.sql`, D1 untuk produk/galeri/rencana per pemilik, autentikasi Cloudflare Access, dan sinkronisasi opsional `/api/state`. Validasi JWT memakai JWKS/Web Crypto dan menutup seluruh `/api` selain `/api/health`. Hostname final adalah `labs.arenka.biz.id`. Pengguna menyatakan Cloudflare sudah login di browser Codex; periksa autentikasi Wrangler CLI secara terpisah. Status terbaru agen utama: src/ tersedia di akar, worker utama siap, 8/8 tes lulus, check/build lulus. Proses npx wrangler@4.173.1 whoami masih menunggu hasil; cloud belum dikonfirmasi dideploy.

Agen CMS sedang mengimplementasikan cms/*. CMS EmDash 1.7.1 ditempatkan di `cms/` sebagai proyek Astro/Worker terpisah untuk templat editorial dan panduan. D1 aplikasi tetap terpisah dari penyimpanan CMS. Route `/cms` versus hostname CMS terpisah belum final; tetapkan setelah memeriksa base path, aset, callback, dan autentikasi admin. Gunakan Wrangler 4.173.1; pin kedua versi berdasarkan verifikasi npm agen utama tanggal 14 Desember 2026. Sesuaikan pemeriksaan CMS dengan manifest/lockfile final, tanpa menganggap CI aplikasi utama sudah mencakup CMS.

## Pemeriksaan penerimaan

1. Cocokkan semua format, jenis konten, navigasi, field produk, dan aksi dengan [matriks](parity-matrix.md).
2. Uji timecode enam scene pada 15/30/60 detik, tiga hook, serta perilaku copy/save/reshuffle/teleprompter.
3. Verifikasi jumlah hari planner, sembilan format yang dipilih, pembulatan rasio 3:2, topik, dan persistence setelah reload.
4. Jalankan test/check/build; catat hasil dan perbaiki kegagalan sebelum mengklaim siap rilis.
5. Uji API tanpa token dan dengan token tidak sah, lalu uji dua pemilik berbeda dan upaya memalsukan pemilik lewat payload.
6. Dokumentasikan metode/payload `/api/state`, kebijakan konflik, dan pemulihan dari gagal sinkronisasi sesuai implementasi final.
7. Ikuti [deployment](deployment.md) untuk labs.arenka.biz.id setelah CLI, konfigurasi Access, database ID, dan DNS diperiksa. Jangan menyatakan deploy selesai tanpa URL dan pemeriksaan aktual.
8. Tetapkan route CMS dan kontrak konten terbitan; catat hasil build, login editor/admin, draft/publish, serta deploy CMS secara terpisah.

## Integrasi dan keterbatasan

Remote GitHub mengarah ke [restupambudi99/arenkalabs](https://github.com/restupambudi99/arenkalabs); tugas dokumentasi tidak melakukan push. Connector halaman Notion `4368d523635c80e296b4c315f03f8964` mengembalikan `object_not_found`, tetapi fallback CUA browser berhasil menulis progres awal pada halaman yang persis diminta dan hasilnya terlihat menurut agen utama. [Status dan salinan pembaruan](notion-progress.md) membedakan keberhasilan awal dari revisi lokal berikutnya yang belum dikonfirmasi tersinkron. Tidak perlu menganggap connector pulih atau halaman hilang.

Tidak ada perubahan pada source/package oleh tugas dokumentasi. Dokumen sengaja menandai pengujian dan deployment yang belum terverifikasi. Instruksi AGENTS sekarang bersifat handoff umum; batas tugas dokumentasi tidak melarang agen berikutnya melaksanakan implementasi/deploy yang telah diizinkan pengguna.

REA CLI berhasil atas dua modul JS publik. [Ledger](evidence-ledger.md) mencatat Evidence ID, digest, statistik ringkas, dan batas analisis statis dari JSON lokal. `evidence/rea-analysis.json` diabaikan Git; jangan memasukkan source upstream atau JSON mentah ke repositori. Analisis tidak membuktikan eksekusi runtime atau backend sumber.

## Handoff cloud dan uji UI terbaru

D1 arenkalabs sudah dibuat pada akun `df5ba4fe4d3e63a428fec0550589eb8e`, database ID `088ab0b9-dc92-4ac8-8e14-ea345480ceea`. Konfigurasi Wrangler sudah diperbarui menurut agen utama. Skema 0001 workspace_state diterapkan melalui D1 console, respons sukses 618 ms dan query 0,53 ms. Jangan membuat ulang database; periksa skema serta riwayat migrasi CLI sebelum apply. Worker belum dideploy, sehingga Access/DNS dan isolasi produksi tetap membutuhkan verifikasi.

8/8 tes, check, dan build tetap lulus menurut agen utama. UI lokal telah diuji untuk generator Tumbler Arenka, penyimpanan hasil ke galeri, dan planner tujuh hari. CMS masih dikerjakan agen CMS; hasil tersebut tidak meliputi build/deploy CMS.
