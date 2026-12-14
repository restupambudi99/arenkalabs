# Instruksi agen Arenka Labs

Selalu gunakan Bahasa Indonesia untuk komunikasi dan dokumentasi kecuali pengguna meminta bahasa lain.

## Kolaborasi dan serah terima

- Ikuti cakupan tugas aktif dari pengguna. Pembagian tugas dokumentasi sebelumnya bukan larangan permanen mengubah source, package, CMS, atau deployment.
- Koordinasikan perubahan aplikasi, server, worker, CMS, D1, dan pengujian. Jangan menimpa pekerjaan paralel atau mengembalikan perubahan yang bukan milik sendiri.
- Pertahankan JavaScript ESM, Node.js 24, dan nol dependensi runtime aplikasi utama. Server lokal menggunakan port 4173.
- Jalankan pemeriksaan yang sesuai perubahan. Jangan menyatakan tes lulus bila belum ada hasil eksekusi.
- Lanjutkan implementasi, integrasi, dan deployment yang telah diizinkan pengguna. Catat hasil aktual serta kebutuhan konfigurasi yang masih terbuka; jangan meminta ulang izin yang sudah diberikan. Penulisan eksternal mengikuti cakupan tugas aktif.
- CMS editorial menggunakan EmDash 1.7.1 dalam proyek Astro/Worker terpisah di `cms/`. Pin Wrangler 4.173.1. Nol dependensi runtime berlaku untuk aplikasi utama, bukan toolchain CMS.

## Bukti dan kejujuran produk

- Gunakan `UI-001` dan seterusnya hanya untuk observasi UI yang tercatat dalam [ledger](docs/evidence-ledger.md). ID tersebut bukan ID bukti REA.
- Analisis REA CLI berhasil pada dua modul JavaScript publik. Metadata ID/digest tersedia di [ledger](docs/evidence-ledger.md); jangan memperluas kesimpulannya menjadi bukti runtime/backend. `evidence/rea-analysis.json` diabaikan Git dan memuat artefak mentah; jangan menyalin atau memublikasikan source upstream ke repositori.
- Bedakan observasi sumber, kebutuhan implementasi, keputusan desain, dan verifikasi aktual.
- Output afiliasi lokal adalah templat manual, bukan AI atau prediksi. Eksekusi Gemini sumber tidak diketahui karena API key tidak tersedia saat observasi.
- Backend, skema penyimpanan, dan API sumber tidak teramati. Workers, D1, dan localStorage merupakan keputusan proyek mandiri.
- Jangan menaruh API key, token, cookie, atau data pribadi dalam repositori publik.

## Cloud dan validasi

Target cloud: Cloudflare Workers + D1 pada `labs.arenka.biz.id`, autentikasi Cloudflare Access. Pengguna menyatakan Cloudflare sudah login di browser Codex; sesi browser bukan bukti autentikasi Wrangler atau deployment berhasil. Semua `/api` aplikasi utama harus memerlukan JWT Access kecuali `/api/health`. Validasi token melalui JWKS dan Web Crypto harus memeriksa tanda tangan, issuer, audience, serta masa berlaku. Semua record D1 aplikasi harus dibatasi pemilik yang berasal dari identitas terverifikasi.

CMS menyimpan templat editorial dan panduan secara terpisah dari D1 aplikasi. Mount `/cms` versus hostname CMS terpisah belum final; agen utama menetapkan route, autentikasi admin, dan binding setelah implementasi CMS diperiksa. Jangan mengasumsikan route atau kontrak API CMS sama dengan aplikasi utama.

localStorage tetap berfungsi ketika cloud tidak dikonfigurasi. Sinkronisasi opsional menggunakan `/api/state`. Jangan menandai cloud siap produksi sampai pengujian autentikasi, isolasi pemilik, migrasi, dan hostname selesai.

Perintah pemeriksaan: `npm test`, `npm run check`, `npm run build`. CI memakai Node.js 24 tanpa `npm ci`. Panduan operasional: [deployment](docs/deployment.md).

## CodeGraph

Jika `.codegraph/` ada di akar repositori, gunakan `codegraph_explore` atau `codegraph explore` sebelum pencarian teks atau membaca kode untuk memahami dan menemukan implementasi. Jika direktori tersebut tidak ada, lewati CodeGraph; jangan membuat indeks tanpa permintaan pengguna.
