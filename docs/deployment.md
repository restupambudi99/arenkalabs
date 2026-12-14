# Deployment

## Rilis kesetaraan dan Gemini — 15 Desember 2026

Worker aplikasi telah diperbarui ke versi `5b65e96b-2cd8-4eb7-8b64-de0d769f5717`, custom domain tetap `labs.arenka.biz.id`. Binding DB/CMS/ASSETS dipertahankan. CMS tidak diubah atau dideploy ulang. Tidak ada migrasi baru atau secret Gemini server: key diberikan pengguna untuk tiap permintaan.

Sebelum deploy: 49/49 tes root, check dan build lulus; Wrangler dry-run berhasil. Setelah deploy: panel key terlihat di browser, Muat dari cloud berhasil dengan sesi CMS. Probe anonim health/editorial 200; state/AI/product-link 401. Panggilan Gemini memakai key nyata belum diuji; jaringan pada suite otomatis memakai mock. Hasil historis di bawah tetap terikat versi lamanya.

Aplikasi berhasil dideploy pada custom domain [labs.arenka.biz.id](https://labs.arenka.biz.id). Versi tercatat: 00cb282b-bcef-40c6-aafc-7554f2321088. Catatan versi ini tidak menyatakan seluruh perubahan berikutnya sudah terdeploy. CMS arenkalabs-cms sudah dideploy; integrasi root berhasil dengan binding DB, CMS, dan ASSETS. Probe produksi selesai: health 200, editorial 200, state anonim 401, bootstrap 200, setup langsung 503.

## Resource aktual

| Komponen | Nilai / hasil |
| --- | --- |
| Akun Cloudflare | df5ba4fe4d3e63a428fec0550589eb8e |
| D1 aplikasi | arenkalabs |
| Database ID | 088ab0b9-dc92-4ac8-8e14-ea345480ceea |
| Skema awal | 0001 workspace_state diterapkan melalui D1 console; respons sukses 618 ms, query 0,53 ms |
| Migrasi Wrangler | Berhasil dicatat |
| Konfigurasi | Database ID diperbarui dalam konfigurasi Wrangler |
| Versi tool | Wrangler 4.173.1; EmDash 1.7.1 |

ID akun/database merupakan pengenal resource, bukan kredensial. Gunakan database yang sudah ada. Penyimpanan CMS harus terpisah dari D1 aplikasi.

## Resource dan route CMS

Konfigurasi CMS terperinci ada di [cms/README.md](../cms/README.md). Resource khusus CMS, terpisah dari D1 aplikasi:

| Resource | Nilai |
| --- | --- |
| Worker / service binding aplikasi | arenkalabs-cms / CMS |
| D1 CMS_DB | arenkalabs-cms, b747f47f-15e1-4276-83be-1d1279bc717e |
| KV SESSION | 390c141d035d4a568d698dc77834bc3d |
| R2 CMS_MEDIA | arenkalabs-cms-media |
| Origin / Astro base | https://labs.arenka.biz.id / base / |

CMS tidak memiliki hostname publik, workers.dev, atau preview URL sendiri. Root mem-proxy /_emdash/* dan /_astro/* tanpa menghapus prefix. /cms mengarah ke /_emdash/admin; /cms/panduan dipetakan ke /panduan, /cms/bootstrap ke /bootstrap. Prefix /cms dihapus hanya pada proxy /cms/*. Pertahankan header protokol dan Set-Cookie admin; pemanggilan identity internal tetap meneruskan hanya Cookie.

Deploy CMS menggunakan konfigurasi hasil build dist/server/wrangler.json melalui script CMS, bukan bundle source. Migrasi EmDash memakai mode runtime auto; periksa tabel dan riwayat setelah request pertama, jangan menerapkan skema aplikasi ke database CMS. Worker CMS berhasil dideploy; integrasi root berhasil pada versi terkini dengan binding DB, CMS, dan ASSETS.

Bootstrap awal menggunakan secret operator CMS_BOOTSTRAP_TOKEN dan formulir /cms/bootstrap, dengan Origin check dan cookie bootstrap sementara. Setup resmi EmDash tetap mengharuskan pengguna mendaftarkan passkey. Jangan menaruh token pada URL, log, atau repositori; hapus secret/file/cookie bootstrap setelah setup sesuai CMS README.

## Autentikasi dan service binding

Kontrak final ada di [architecture.md](architecture.md). Jika konfigurasi ACCESS tersedia, aplikasi mewajibkan JWT tanpa fallback. Jika tidak tersedia, gunakan service binding CMS /api/identity dengan hanya header Cookie; wajib 2xx dan id string dari sesi CMS tervalidasi. Owner aplikasi diberi namespace emdash:<id>. Tidak perlu enrollment Access untuk cabang CMS; jangan mengisi konfigurasi Access sembarang karena itu memilih cabang JWT wajib.

Setelah Worker CMS siap, cocokkan service binding aplikasi dengan Worker CMS aktual dan uji login/session lintas komponen. Jangan menyatakan integrasi produksi selesai hanya berdasarkan tes lokal. /api/health dan editorial published-only bersifat publik; state tetap privat, PUT memeriksa origin dan CAS.

## Operasional

Gunakan Node.js 24. Pemeriksaan root tidak memasang dependensi runtime:

```sh
npm test
npm run check
npm run build
npx wrangler@4.173.1 whoami
npx wrangler@4.173.1 d1 migrations list arenkalabs --remote
```

Login CLI hanya bila diperlukan: npx wrangler@4.173.1 login. Untuk migrasi baru yang telah ditinjau, gunakan npx wrangler@4.173.1 d1 migrations apply arenkalabs --remote. Untuk redeploy yang sudah diizinkan dan divalidasi, gunakan npx wrangler@4.173.1 deploy. Catat versi dan hasil nyata setelahnya. Jangan mengulang skema awal tanpa memeriksa riwayat migrasi.

Route aplikasi:

```jsonc
"routes": [
  { "pattern": "labs.arenka.biz.id", "custom_domain": true }
]
```

CMS di cms/ memiliki manifest, lockfile, build, binding, dan migrasi terpisah. Route CMS memakai domain aplikasi: /cms mengarah ke /_emdash/admin; /cms/panduan ke /panduan. Worker CMS tidak memiliki hostname publik sendiri. Pastikan base path, aset, login/callback, published-only editorial, dan service binding bekerja pada URL final sebelum menutup deployment CMS.

## CI dan publikasi

Push awal ke repositori publik berhasil pada commit 5e7ace31f3c21f08e97d2874c7b2f36160a6f7ff. [CI run 49264309773](https://github.com/restupambudi99/arenkalabs/actions/runs/49264309773) berhasil untuk commit tersebut.

Workflow saat ini memisahkan job root dan CMS dengan Node 24. Root menjalankan npm test/check/build tanpa npm ci; tes root hanya tests/*.test.js. CMS memakai working-directory cms, cache npm dari cms/package-lock.json, lalu npm ci, npm test, npm run check, npm run build. CI awal tidak membuktikan job CMS baru sudah lulus. CI tidak menjalankan deploy karena secret deployment belum tersedia.

## Hasil deploy dan aktivasi pengguna

Integrasi root versi `00cb282b-bcef-40c6-aafc-7554f2321088` berhasil dengan binding DB, CMS, ASSETS. CMS arenkalabs-cms berhasil dideploy; 4/4 tes, check 0 error, build lulus. D1 CMS memiliki 99 migrasi dan 2 koleksi. Root memiliki 11 tes lulus.

Probe CMS: editorial 200; identity anonim dan cookie palsu 401; bootstrap tanpa kunci 503; setup dengan kunci sah 200. Probe produksi setelah integrasi selesai: health 200 dengan storage/CMS configured; editorial 200 dengan templates[] dan guides[]; state anonim 401; /cms/bootstrap 200; setup langsung 503. Halaman Panduan menampilkan keadaan kosong dengan benar.

Belum ada pengguna terdaftar. Langkah fungsional tersisa adalah login/session 200 dan cloud sync produksi setelah pengguna mendaftarkan passkey sendiri melalui [bootstrap CMS](https://labs.arenka.biz.id/cms/bootstrap). Kunci operator tersedia lokal di cms/.bootstrap-token dan diabaikan Git; nilainya tidak boleh disalin ke dokumentasi, chat, URL, log, atau Notion. Ikuti CMS README untuk menghapus secret/file/cookie bootstrap setelah setup.

Smoke test lokal 15 Desember pada lebar aktual 375 px mencakup beranda, menu navigasi dan form affiliate tanpa overflow horizontal (clientWidth = scrollWidth = 375). Seluruh alur/perangkat dan aksesibilitas otomatis belum diverifikasi; rincian ada di [desain](design.md).  keterbatasan visual ini terpisah dari keberhasilan deploy. Sebelum perubahan skema atau pemulihan D1, siapkan cadangan dan tinjau dampak data.

## Koreksi runtime Gemini dan CI

Versi final aplikasi: `1c75acb3-59b9-4848-8de9-271c65ba3b45`, menggantikan rilis awal 15 Desember di atas. Compatibility date proyek 2026-12-01 belum mendukung redirect:error tanpa flag; fetch sebelumnya gagal sebelum mengirim request. Kini memakai redirect:manual dengan endpoint tetap dan tidak mengikuti redirect, sehingga key tetap tidak diteruskan ke host lain. [Dokumentasi resmi Workers](https://developers.cloudflare.com/workers/runtime-apis/request/) menjelaskan dukungan error mulai compatibility date2026-12-22 atau flag eksplisit.

Uji produksi browser dengan nilai palsu yang bukan key pengguna kini mencapai penolakan Google400: UI menampilkan “Gemini menolak API key atau konfigurasi permintaan”. Nilai palsu langsung dihapus. Ini membuktikan jalur koneksi/error, bukan keberhasilan generasi dengan key nyata. 49 tes/check/build tetap lulus sesudah koreksi.

Commit fitur `c08aeb2bd080ce1d08fb4c3b9c7106c371f2fc98`: kedua job [CI49422427787](https://github.com/restupambudi99/arenkalabs/actions/runs/49422427787) berhasil. Koreksi runtime dan dokumentasi dikomit terpisah; hasil CI-nya dicatat setelah run tersedia.

Koreksi runtime commit `4ee8e40628aa17f4ff2feacffc03c2e80523b9b3`: kedua job aplikasi dan CMS pada [CI49422908440](https://github.com/restupambudi99/arenkalabs/actions/runs/49422908440) selesai sukses. Hasil ini mencakup koreksi redirect/error dan 49 tes root. Commit dokumentasi sesudahnya hanya mencatat hasil verifikasi, bukan perubahan runtime/deployment.
