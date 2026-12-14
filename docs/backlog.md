# Backlog

Daftar ini merupakan pekerjaan dan kriteria penerimaan; status implementasi harus diperbarui dari hasil agen utama. Tidak ada item yang dinyatakan selesai hanya berdasarkan rancangan.

| Prioritas | Pekerjaan | Kriteria penerimaan | Status dokumentasi |
| --- | --- | --- | --- |
| P0 | Fondasi lokal | Node 24, ESM, port 4173, tanpa dependensi runtime; start/test/check/build tersedia | src/ tersedia; agen utama melaporkan 8/8 tes serta check/build lulus |
| P0 | Navigasi dan formulir | Delapan navigasi; 12 format; 12 jenis; semua field produk dan pencarian | Generator Tumbler Arenka, save ke galeri, dan planner 7 hari diuji; cakupan lengkap masih perlu verifikasi |
| P0 | Generator manual | Label templat manual; tiga hook; enam scene untuk 15/30/60 detik; caption/tag/tips | Menunggu pengujian |
| P0 | Aksi dan persistence | Copy/reshuffle/save/teleprompter; produk, galeri, planner, tema bertahan setelah muat ulang | Menunggu pengujian browser |
| P0 | Planner | 7/14/30 hari; sembilan format; topik; aturan rasio 3:2 dan pembulatan jelas | Perlu penetapan sembilan format dan pembulatan |
| P0 | API cloud | Workers dan `/api/state`; `/api/health` publik | Worker utama siap menurut agen utama; belum dideploy |
| P0 | Autentikasi Access | Semua `/api` selain health menolak token hilang/tidak sah; validasi signature/issuer/audience/expiry | Menunggu konfigurasi dan pengujian |
| P0 | Isolasi D1 | Produk/galeri/rencana dibatasi pemilik dari JWT pada semua operasi | Wajib uji dua identitas |
| P0 | Deployment | D1 dibuat, ID nyata diisi, skema sesuai, Access dikonfigurasi, Worker berhasil dideploy | D1 dibuat, ID Wrangler diperbarui, skema 0001 workspace_state berhasil lewat console; Access/DNS perlu verifikasi; Worker belum dideploy |
| P0 | Subdomain kustom | Route labs.arenka.biz.id aktif; HTTPS, Access, dan health diverifikasi | Hostname final diberikan; aktivasi belum diverifikasi |
| P0 | Sesi deployment | Verifikasi Wrangler 4.173.1 whoami dan akses akun/zone | Browser Codex sudah login Cloudflare; npx wrangler@4.173.1 whoami masih menunggu hasil |
| P0 | CMS EmDash | EmDash 1.7.1 di cms/ sebagai Astro/Worker terpisah untuk templat editorial/panduan; storage terpisah dari D1 aplikasi | Agen CMS sedang mengimplementasikan cms/*; build/deploy belum dikonfirmasi |
| P0 | Route CMS | Tetapkan /cms atau hostname terpisah; uji base path, aset, callback, dan autentikasi admin | Belum final; tidak mengasumsikan route aktif |
| P1 | Integrasi editorial | Kontrak pembacaan konten terbitan, draft/publish, cache, dan build CMS terdokumentasi serta diuji | Menunggu implementasi final |
| P1 | Sinkronisasi opsional | Kegagalan terlihat; data lokal aman; arah sinkronisasi dan konflik terdokumentasi | Kebijakan konflik belum dikonfirmasi |
| P1 | Galeri | Filter all/text/favorite dan favorit bertahan setelah muat ulang | Menunggu verifikasi |
| P1 | Verifikasi rilis | Test/check/build hijau; smoke test lokal dan cloud dicatat dengan tanggal | 8/8 tes dan check/build lulus menurut agen utama; smoke test cloud belum dikonfirmasi |
| P1 | Notion | Catat revisi yang berhasil ditulis dan terlihat melalui connector atau browser | Progres awal berhasil melalui CUA browser pada halaman target; connector tetap object_not_found; revisi lokal berikutnya perlu konfirmasi sinkronisasi |

## Batas ruang lingkup

Tidak menambahkan integrasi AI baru, cloud auth alternatif, scraping backend sumber, atau prediksi pemasaran. Cloudflare Workers + D1 + Access, hostname final `labs.arenka.biz.id`, dan CMS EmDash editorial termasuk kebutuhan pengguna terbaru. Tugas dokumentasi ini tidak menjalankan deploy atau penulisan eksternal; pembatasan ini bukan larangan untuk agen implementasi yang sudah mendapat otorisasi.

## Bukti yang diperlukan untuk penutupan

Catat perintah dan hasil tes, URL deploy nyata, hostname aktif, hasil migrasi, dan pengujian akses dua pemilik tanpa menaruh token di repositori. Hostname final sudah tersedia dan sesi browser Cloudflare dilaporkan aktif; jika CLI atau konfigurasi resource belum siap, laporkan kebutuhan aktual tersebut. Catat build/deploy CMS dan keputusan route secara terpisah; jangan menggantinya dengan klaim keberhasilan.

Uji UI lokal yang dilaporkan agen utama mencakup generator Tumbler Arenka, simpan hasil ke galeri, serta planner 7 hari. Jangan menutup seluruh penerimaan 12 format, 12 jenis, dan durasi lain berdasarkan uji terbatas ini. Resource D1 dan hasil console aktual dicatat dalam [deployment](deployment.md); riwayat migrasi Wrangler perlu diperiksa sebelum apply lanjutan.
