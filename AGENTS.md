# Instruksi agen Arenka Labs

Gunakan Bahasa Indonesia untuk komunikasi dan dokumentasi kecuali pengguna meminta bahasa lain.

## Kolaborasi

Ikuti cakupan tugas aktif dan otorisasi pengguna. Koordinasikan perubahan paralel; jangan menimpa atau mengembalikan pekerjaan pihak lain. Lanjutkan pekerjaan yang sudah diizinkan tanpa meminta ulang izin. Penulisan eksternal mengikuti cakupan tugas aktif.

Aplikasi utama memakai JavaScript ESM, Node.js 24, nol dependensi runtime, dan server lokal port 4173. CMS EmDash 1.7.1 berada di cms/ sebagai Astro/Worker terpisah dengan dependensi sendiri. Wrangler dipin 4.173.1. Periksa manifest dan lockfile CMS sebelum memperbarui dependensi.

## Autentikasi dan data

- Jika konfigurasi Access tersedia, authenticate() wajib memvalidasi JWT; token gagal tidak boleh berpindah ke sesi CMS.
- Jika konfigurasi Access tidak tersedia, gunakan service binding CMS ke /api/identity dan teruskan hanya header Cookie. Wajib respons 2xx dan id string. Identitas endpoint CMS harus berasal dari locals.user yang divalidasi middleware sesi dengan D1/KV. Owner aplikasi adalah emdash:<id>.
- /api/health publik. /api/editorial sengaja diproses sebelum autentikasi dan hanya menampilkan konten published.
- State D1 tetap privat dan dibatasi owner dari identitas terverifikasi. PUT wajib pemeriksaan origin dan CAS. Jangan menerima owner dari payload sebagai identitas pengguna.
- Jalur sesi CMS tidak membutuhkan enrollment Access. Jangan mengubah kontrak ini menjadi kewajiban JWT untuk semua pengguna.
- localStorage tetap menjadi fallback. Gagal sinkronisasi tidak boleh menghapus data lokal atau ditampilkan sebagai berhasil.

Setup admin produksi telah selesai. Kunci bootstrap sudah dicabut dan file lokal dihapus; jangan mengaktifkan kembali bootstrap untuk login rutin. Gunakan passkey melalui admin CMS.

## Bukti dan pemeriksaan

Gunakan UI-001 dan seterusnya hanya untuk observasi sumber di [ledger](docs/evidence-ledger.md); bukan REA Evidence ID. REA CLI menganalisis dua modul JS publik secara statis. Jangan menyimpulkan perilaku runtime/backend atau menyalin source upstream. evidence/rea-analysis.json diabaikan Git dan tidak boleh dipublikasikan. Jangan menyimpan token, cookie, atau data pribadi ke repositori.

Output afiliasi lokal adalah templat manual, bukan AI atau prediksi. Eksekusi Gemini sumber tidak diketahui. Bedakan hasil lokal, hasil CI per commit, deployment per versi, dan pengujian produksi. Jangan menganggap versi deploy lama mencakup semua revisi terbaru.

Root: npm test (hanya tests/*.test.js), npm run check, npm run build. CMS memiliki npm ci/test/check/build sendiri. CI memakai job terpisah; tidak ada deploy otomatis. Hasil terbaru 11 tes root lulus; CMS 5/5 tes, check 0 error, dan build lulus. Lihat [progress](docs/progress.md) dan [deployment](docs/deployment.md).

Desain menggunakan design-taste-frontend, arah framed-sheet seed 40617774. Mobile belum terverifikasi karena override viewport tidak mengubah clientWidth 1581. Jangan mengklaim inspector atau aksesibilitas otomatis lulus.

## CodeGraph

Jika .codegraph/ ada di akar repositori, gunakan codegraph_explore atau codegraph explore sebelum pencarian teks atau membaca kode untuk memahami/menemukan implementasi. Jika tidak ada, lewati CodeGraph; jangan membuat indeks tanpa permintaan.
