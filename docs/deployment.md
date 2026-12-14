# Deployment Cloudflare Workers + D1

**Status: belum ada keberhasilan deployment yang dikonfirmasi.** Worker utama sudah siap menurut agen utama; 8/8 tes, check, dan build dilaporkan lulus. Panduan ini disiapkan untuk langkah operasional berikutnya. Tidak ada perintah deployment yang dijalankan oleh tugas dokumentasi.

## Resource dan penerapan yang sudah berhasil

Status berdasarkan pembaruan agen utama tanggal 14 Desember 2026:

| Komponen | Hasil aktual |
| --- | --- |
| Akun Cloudflare | `df5ba4fe4d3e63a428fec0550589eb8e` |
| Nama D1 | `arenkalabs` |
| Database ID | `088ab0b9-dc92-4ac8-8e14-ea345480ceea` |
| Pembuatan | Berhasil melalui browser Cloudflare yang sudah login |
| Konfigurasi Wrangler | Database ID sudah diperbarui menurut agen utama |
| Skema 0001 | `workspace_state` diterapkan melalui D1 console; respons sukses 618 ms, query 0,53 ms |
| Validasi lokal | 8/8 tes, check, dan build lulus; UI generator Tumbler Arenka, save ke galeri, dan planner 7 hari diuji |
| Deploy Worker | **Belum dilakukan** |

ID akun/database adalah pengenal resource, bukan token autentikasi. Keberhasilan konsol D1 tidak membuktikan binding Worker produksi, Access, atau domain telah aktif. Skema yang diterapkan melalui console belum tentu dicatat dalam tabel riwayat migrasi Wrangler. Periksa skema aktual dan status migrasi sebelum menjalankan migrasi CLI agar tidak menerapkan ulang DDL secara membabi buta.

## Prasyarat

- Node.js 24 dan akses akun Cloudflare yang berwenang.
- `worker.js`, `wrangler.jsonc`, dan `migrations/0001_initial.sql` dari agen implementasi, sudah diperiksa.
- Hostname final aplikasi: `labs.arenka.biz.id`; verifikasi akses zone dan kesiapan DNS di Cloudflare.
- Pengguna menyatakan Cloudflare sudah login di browser Codex. Proses `npx wrangler@4.173.1 whoami` sedang berjalan/menunggu hasil menurut agen utama; lanjutkan dari hasil proses tersebut, jangan memulai ulang atau meminta login browser ulang tanpa kebutuhan aktual.
- CMS EmDash 1.7.1 dalam `cms/` adalah proyek Astro/Worker terpisah; rute `/cms` versus hostname terpisah belum final.
- Aplikasi Cloudflare Access dengan kebijakan pengguna yang diizinkan; catat team domain dan Application Audience (AUD).

Wrangler dipin ke **4.173.1** dan EmDash ke **1.7.1**, berdasarkan verifikasi npm agen utama tanggal 14 Desember 2026. Gunakan versi eksplisit pada perintah agar tidak mengambil versi terbaru tanpa sengaja. Toolchain CMS memiliki dependensi sendiri; kontrak nol dependensi runtime tetap berlaku untuk aplikasi utama.

## Urutan eksekusi

Perintah berikut adalah runbook umum dari akar repositori. Untuk status saat ini, D1 sudah ada dan skema sudah diterapkan lewat console: **lewati pembuatan database**, periksa sesi CLI dan status skema/migrasi sebelum melanjutkan. Jalankan sesuai kebutuhan aktual:

```sh
npm test
npm run check
npm run build
npx wrangler@4.173.1 whoami
```

Jika `whoami` menunjukkan sesi CLI belum tersedia, jalankan `npx wrangler@4.173.1 login` dan selesaikan otorisasi melalui sesi browser Cloudflare yang sudah login. Database sudah dibuat; gunakan resource di atas dan hindari pembuatan duplikat. Untuk lingkungan baru saja, pembuatan D1 dapat memakai `npx wrangler@4.173.1 d1 create arenkalabs`.

Konfigurasi Wrangler sudah diperbarui ke `database_id` `088ab0b9-dc92-4ac8-8e14-ea345480ceea` menurut agen utama; periksa binding yang disiapkan di `wrangler.jsonc`. Pastikan nama binding cocok dengan yang dibaca `worker.js`, nama database `arenkalabs`, dan direktori migrasi merujuk `migrations`. Jangan menyalin ID contoh sebagai ID produksi. D1 ini hanya untuk aplikasi utama; penyimpanan CMS harus terpisah.

Periksa status migrasi terlebih dahulu. Jalankan apply hanya setelah memastikan kesesuaiannya dengan skema `workspace_state` yang sudah diterapkan lewat console; jangan mengklaim apply CLI sudah berhasil.

```sh
npx wrangler@4.173.1 d1 migrations list arenkalabs --remote
```

Untuk migrasi yang memang belum diterapkan dan sudah ditinjau:

```sh
npx wrangler@4.173.1 d1 migrations apply arenkalabs --remote
```

Set `ACCESS_TEAM_DOMAIN` ke team domain Access yang benar dan `ACCESS_AUD` ke audience aplikasi yang melindungi hostname target. Ikuti normalisasi domain pada implementasi validator. Keduanya dapat ditetapkan melalui konfigurasi environment Worker atau secret Wrangler berikut:

```sh
npx wrangler@4.173.1 secret put ACCESS_TEAM_DOMAIN
npx wrangler@4.173.1 secret put ACCESS_AUD
npx wrangler@4.173.1 deploy
```

Masukkan nilai melalui prompt. Jangan menaruh JWT pengguna atau kredensial Cloudflare dalam berkas publik. Catat URL dan hasil deploy yang benar-benar dikeluarkan CLI; deploy gagal atau belum dijalankan harus tetap ditandai demikian.

## Subdomain dan Access

Tambahkan route hostname final aplikasi di `wrangler.jsonc` setelah zone dan konfigurasi deploy diperiksa:

```jsonc
"routes": [
  { "pattern": "labs.arenka.biz.id", "custom_domain": true }
]
```

Deploy ulang setelah route dan konfigurasi Access sesuai. Pastikan aplikasi Access melindungi `labs.arenka.biz.id`. `/api/health` dikecualikan dari validasi JWT oleh worker; jika Access di edge juga melindungi path itu, atur kebijakan path yang sesuai agar health benar-benar publik tanpa membuka endpoint privat. Pilih kebijakan Access berdasarkan pengguna yang diizinkan.

## Deployment CMS terpisah

Agen utama menyiapkan EmDash 1.7.1 di `cms/` sebagai aplikasi Astro dan Worker tersendiri. Instalasi, lockfile, build, migrasi, dan konfigurasi binding mengikuti implementasi CMS final; perintah CMS belum ditetapkan dalam dokumen ini. Jangan menjalankan migrasi CMS terhadap D1 aplikasi utama.

Sebelum menetapkan rute, pilih dan verifikasi salah satu opsi: `/cms` pada `labs.arenka.biz.id` atau hostname CMS terpisah. Keputusan masih terbuka; jangan membuat DNS/route CMS berdasarkan asumsi. Periksa base path aset, routing admin, callback autentikasi, dan isolasi binding sebelum deploy. Tetapkan autentikasi editor/admin dan batas draft versus konten terbitan. Deploy serta smoke test CMS dicatat terpisah dari aplikasi utama.

## Verifikasi sebelum menyatakan selesai

1. Ketiga perintah validasi lokal lulus; simpan ringkasan hasil aktual.
2. Migrasi remote terdaftar berhasil dan binding Worker menunjuk D1 yang dimaksud.
3. Hostname menggunakan HTTPS dan memuat aplikasi; `/api/health` dapat diakses tanpa token serta tidak membocorkan konfigurasi sensitif.
4. Semua `/api` lain menolak token hilang, kedaluwarsa, signature salah, issuer salah, atau audience salah. Kegagalan konfigurasi juga harus menolak akses.
5. Pengguna sah dapat memakai `/api/state`. Uji dua identitas untuk memastikan produk, galeri, dan rencana tidak saling terbaca atau tertimpa, termasuk bila payload mencoba menentukan pemilik lain.
6. Mode lokal tetap berfungsi saat cloud tidak tersedia. Gagal sinkronisasi tidak ditampilkan sebagai berhasil dan tidak menghapus data lokal.
7. Perbarui [progress](progress.md) dengan URL nyata, tanggal, dan batas verifikasi. Jangan mencantumkan token atau isi pribadi pengguna.
8. Setelah implementasi CMS siap, verifikasi build, login editor/admin, draft/publish templat dan panduan, serta route final. Pastikan data D1 aplikasi tetap terisolasi dan kegagalan CMS tidak merusak mode lokal aplikasi.

## Gangguan dan pemulihan

Jika Access gagal, periksa team domain, audience, issuer, kebijakan hostname, dan akses JWKS. Jangan menonaktifkan validasi API privat untuk mengatasi kegagalan. Jika D1 gagal, periksa binding dan status migrasi. Pertahankan data lokal selama investigasi. Sebelum perubahan skema lanjutan atau pemulihan database, siapkan cadangan dan tinjau dampak data; dokumen ini tidak mengasumsikan rollback SQL otomatis tersedia.
