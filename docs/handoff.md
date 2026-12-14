# Serah terima

Aplikasi dan integrasi CMS berhasil dideploy di [labs.arenka.biz.id](https://labs.arenka.biz.id), versi terkini `00cb282b-bcef-40c6-aafc-7554f2321088`. Worker aplikasi memiliki binding DB, CMS, dan ASSETS; CMS menunjuk service arenkalabs-cms. D1 aplikasi dan pencatatan migrasi workspace_state berhasil. D1 CMS memiliki 99 migrasi dan 2 koleksi.

## Validasi

- Root: 11 tes lulus, termasuk isolasi SQLite nyata; check/build lulus.
- CMS: 4/4 tes lulus, check 0 error, build lulus.
- Probe CMS: editorial 200; identity anonim dan cookie palsu 401; bootstrap tanpa kunci 503; setup dengan kunci sah 200.
- Probe produksi: health 200 dengan storage/CMS configured; editorial 200 (templates[] dan guides[]); state anonim 401; /cms/bootstrap 200; setup langsung 503. Panduan menampilkan kondisi belum ada konten dengan benar.
- UI: generator, simpan galeri, planner 7 hari, produk→script, teleprompter Jeda, afiliasi 5 diuji. Lint 0/0 dan desktop ditinjau manual; inspector timeout CDP, mobile dan aksesibilitas otomatis belum terverifikasi.

## Langkah pengguna yang tersisa

Belum ada pengguna CMS. Login/session 200 dan cloud sync produksi memerlukan pengguna mendaftarkan passkey sendiri. Buka [bootstrap CMS](https://labs.arenka.biz.id/cms/bootstrap), ambil kunci operator dari `cms/.bootstrap-token` lokal yang diabaikan Git, tempel hanya pada form bootstrap, lalu selesaikan setup resmi EmDash. Jangan mengirim nilai kunci ke chat, URL, log, repositori, atau Notion. Pendaftaran passkey adalah langkah manual pengguna; jangan membuat kredensial pengguna lewat agen.

Setelah setup, hapus secret CMS_BOOTSTRAP_TOKEN, file lokal dan cookie bootstrap sesuai [CMS README](../cms/README.md). Kemudian verifikasi sesi 200 dan sinkronisasi state produksi. Jangan membuka ulang setup publik untuk pemulihan akun.

## Kontrak yang dipertahankan

JWT wajib tanpa fallback bila ACCESS dikonfigurasi. Jika tidak, gunakan service binding CMS /api/identity dengan hanya Cookie dan wajib 2xx + id string dari locals.user tervalidasi D1/KV; owner emdash:<id>. Health dan editorial published-only publik; state privat, PUT memeriksa origin dan CAS. Tidak perlu enrollment Access untuk jalur sesi CMS. Detail ada di [architecture](architecture.md).

CI root dan CMS terpisah; tidak ada deploy otomatis. Push awal commit 5e7ace31f3c21f08e97d2874c7b2f36160a6f7ff dan CI run 49264309773 berhasil; hasil CI itu tidak mewakili semua revisi final CMS. Notion tersinkron sampai milestone 3 termasuk integrasi CMS; status push kode berikutnya mengikuti hasil aktual.

Source upstream, evidence/rea-analysis.json, dan kunci bootstrap tidak dipublikasikan. Metadata REA dua modul statis ada di [ledger](evidence-ledger.md).
