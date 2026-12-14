# Progres

Catatan 14 Desember 2026. Tabel berikut menggambarkan status terkini; hasil lokal, CI per commit, dan deploy per versi memiliki cakupan berbeda.

| Bagian | Status |
| --- | --- |
| Aplikasi | src/ tersedia; vanilla JS ESM, Node 24, tanpa dependensi runtime |
| Deployment aplikasi | Berhasil di labs.arenka.biz.id; versi 00cb282b-bcef-40c6-aafc-7554f2321088 |
| D1 | arenkalabs tersedia; skema workspace_state dan pencatatan migrasi Wrangler berhasil |
| Tes root | 11 tes lulus; termasuk isolasi dengan SQLite nyata |
| Check/build root | Lulus |
| UI lokal | Generator Tumbler Arenka, simpan ke galeri, planner 7 hari; buat produk→script, teleprompter beralih ke Jeda, hasil afiliasi 5 diuji |
| Lint UI | 0 kegagalan, 0 peringatan setelah perubahan ikon |
| Visual | Desktop ditinjau manual; inspector timeout CDP Page.enable; mobile belum terverifikasi karena clientWidth tetap 1581 |
| Autentikasi | Kontrak final JWT wajib jika Access dikonfigurasi; selain itu sesi EmDash tervalidasi lewat service binding CMS; tidak perlu enrollment Access untuk jalur CMS |
| CMS | arenkalabs-cms dan integrasi root berhasil dideploy; 4/4 tes, check 0 error, build lulus; D1 CMS 99 migrasi, 2 koleksi |
| GitHub | Push awal commit 5e7ace31f3c21f08e97d2874c7b2f36160a6f7ff berhasil |
| CI awal | Run 49264309773 berhasil untuk commit awal; tidak mewakili job CMS yang baru ditambahkan |
| CI sekarang | Job root dan CMS terpisah; tidak ada deploy |
| REA | Dua modul JS publik dianalisis statis; metadata di ledger, raw source diabaikan Git |
| Notion | Tersinkron sampai milestone 3 melalui browser; connector tetap object_not_found |

Aktivasi akun belum selesai: belum ada pengguna, sehingga **login/session 200 dan cloud sync produksi memerlukan pendaftaran passkey manual**. Probe CMS: editorial 200; identity anonim dan cookie palsu 401; bootstrap tanpa kunci 503; setup dengan kunci sah 200. Integrasi root sudah dideploy dengan DB, CMS, ASSETS; probe produksi selesai: health 200 (storage/CMS configured), editorial 200 dengan templates[] dan guides[], state anonim 401, bootstrap 200, setup langsung 503. Halaman Panduan menampilkan kondisi belum ada konten dengan benar.

Keterbatasan visual tetap dicatat terpisah: mobile dan aksesibilitas otomatis belum terverifikasi. Notion tersinkron sampai milestone 3, termasuk integrasi CMS dan versi final.

Lihat [deployment](deployment.md), [backlog](backlog.md), [design](design.md), dan [status Notion](notion-progress.md) untuk rincian tanpa memperluas klaim hasil yang sudah tersedia.

## Verifikasi CI final

Commit implementasi 7b91818002de7dcd9cbc331cac17cd7df630e318 telah di-push. Kedua job aplikasi dan CMS pada GitHub Actions run 49266322207 berhasil. Notion memuat laporan commit dan CI final. Pendaftaran passkey admin serta login/sinkronisasi produksi masih menunggu pengguna.


## Perbaikan origin formulir bootstrap — 14 Desember 2026

Header `Referrer-Policy: no-referrer` pada halaman bootstrap membuat POST formulir browser membawa origin `null` dan ditolak sebelum validasi kunci. Kebijakan diganti menjadi `strict-origin-when-cross-origin`; pemeriksaan origin tetap ketat.

CMS telah dideploy ulang pada versi `0a05a4d1-6770-4db5-af3b-7f173d9404aa`. Empat tes CMS, typecheck (0 error/warning), dan build lulus. Uji browser input palsu kini menampilkan `Kunci tidak valid`, sehingga origin same-site sudah lolos pemeriksaan. Probe produksi origin sendiri menghasilkan 403 untuk kunci palsu; origin asing dan `null` tetap 403 `Origin ditolak`. Kunci operator pengguna tidak dibaca atau dipakai untuk pengujian. Pendaftaran passkey tetap dilakukan pengguna.
