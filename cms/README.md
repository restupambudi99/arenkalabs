# CMS editorial Arenka Labs

**Produksi sudah selesai setup.** Passkey admin dan sinkronisasi D1 terverifikasi. Secret bootstrap sudah dicabut dan file lokal dihapus. Gunakan admin CMS untuk login rutin; instruksi bootstrap di bawah hanya untuk instalasi baru.

Worker Astro terpisah bernama `arenkalabs-cms`, memakai **EmDash 1.7.1 asli**, adapter D1/R2 resmi 1.7.1, Astro 7.3.2, adapter Cloudflare 14.3.1, dan Wrangler **4.173.1**. Aplikasi utama tetap vanilla dan tidak bergantung pada paket CMS.

## Instalasi dan pemeriksaan

Gunakan Node.js 24 dari direktori `cms`:

```powershell
npm ci --include=optional
npm run check
npm test
npm run build
npm run preview
```

`npm run dev` memakai port 4321, sehingga tidak bertabrakan dengan server utama 4173. Jika npm melewatkan binary opsional Windows, jalankan `npm install --include=optional`. Tidak perlu mengaktifkan semua install script dependency. Font admin menggunakan fallback sistem (`fonts: false`) dan gambar passthrough agar tidak memerlukan Google Fonts atau layanan Cloudflare Images.

CI harus berupa job tersendiri dengan `working-directory: cms`, Node 24, lalu `npm ci --include=optional`, `npm run check`, `npm test`, `npm run build`. Workflow root tidak diubah oleh implementasi ini.

## Kontrak routing dan service binding

**Astro base tetap `/`**, bukan `/cms`. Origin publik adalah `https://labs.arenka.biz.id` melalui `EMDASH_SITE_URL`. Worker CMS tidak memiliki custom hostname, route publik, workers.dev, atau URL preview. Worker `arenkalabs` harus mengikat service `arenkalabs-cms` sebagai `CMS`.

| Jalur publik pada worker utama | Jalur menuju CMS | Perilaku |
| --- | --- | --- |
| `/cms` | — | Redirect ke `/_emdash/admin` |
| `/cms/panduan` | `/panduan` | Halaman panduan dan templat terbit |
| `/cms/bootstrap` | `/bootstrap` | Form kunci operator untuk bootstrap |
| `/_emdash/*` | path sama | Admin, autentikasi, setup, API EmDash, media |
| `/_astro/*` | path sama | Aset JS/CSS admin |
| `/api/editorial` | `/api/editorial` | JSON konten terbit; boleh publik |
| internal saja | `/api/identity` | Pemeriksaan sesi oleh worker utama |

Proxy `/cms/*` menghapus prefix `/cms`. Jangan menghapus prefix `/_emdash` atau `/_astro`. Pertahankan method, body, query, Cookie, Origin, dan header protokol EmDash. Teruskan `Set-Cookie` secara utuh pada respons admin. Tidak diperlukan `/_server-islands` pada implementasi saat ini. Jangan proxy `/cms/api/identity` sebagai sumber identitas tanpa memvalidasi sesi; hostname `cms.internal` sendiri bukan pembatas keamanan.

```js
const response = await env.CMS.fetch('https://cms.internal/api/identity', {
  headers: { Cookie: request.headers.get('Cookie') ?? '' },
});
```

`GET /api/identity`: `200 {"id":"<id pengguna EmDash>"}` jika sesi valid dan pengguna masih aktif; selain itu `401 {"error":"UNAUTHENTICATED"}`. Selalu `Cache-Control: private, no-store`, `Vary: Cookie`. Tidak mengirim email, role, atau metadata. Middleware autentikasi resmi EmDash memuat sesi Astro dari KV dan memeriksa pengguna D1; endpoint hanya membaca `locals.user`. Tidak menerima ID dari header, parameter, ataupun isi cookie mentah. Cookie Astro berisi pengenal sesi acak yang merujuk data server, bukan klaim identitas buatan klien. Tidak ada asumsi bahwa cookie itu JWT bertanda tangan.

Main dapat memetakan ID valid menjadi pemilik `emdash:<id>`. Main tetap harus menerapkan CSRF/Origin pada operasi tulis dengan autentikasi cookie. Respons identity dan hasil autentikasi tidak boleh di-cache lintas pengguna. Cloudflare Access tidak diaktifkan oleh CMS ini; tidak ada persetujuan paket atau persyaratan baru.

`GET /api/editorial`: `{ version: 1, templates: [...], guides: [...], limitPerCollection: 100 }`. Item hanya memuat `id`, `slug`, `title`, `summary`, `category`, `body`. Maksimum 100 item terbaru per koleksi, tanpa pagination pada kontrak versi 1. `503` jika loader mengembalikan error. Loader memfilter `published` dan tidak meminta `draftRevisions`, termasuk ketika pemanggil memiliki sesi editor; lapisan serialisasi kembali memeriksa status dan membuang metadata privat. Parameter preview dan cookie dibuang untuk jalur ini. Respons `no-store` agar unpublish segera terlihat. Teks body dirender dengan escaping Astro, tanpa HTML mentah.

## Infrastruktur dan bootstrap aman

Resource khusus CMS, terpisah dari D1 aplikasi dan situs Arenka Logistics:

- Account: `df5ba4fe4d3e63a428fec0550589eb8e`.
- D1 `CMS_DB`: `arenkalabs-cms`, `b747f47f-15e1-4276-83be-1d1279bc717e`.
- KV `SESSION`: `390c141d035d4a568d698dc77834bc3d`.
- R2 `CMS_MEDIA`: `arenkalabs-cms-media`.

`wrangler.jsonc` adalah konfigurasi sumber. Untuk akun lain, ganti ID resource dengan milik target; ID bukan kredensial. Deploy **konfigurasi hasil build** (`dist/server/wrangler.json`), bukan bundle source:

```powershell
npm run build
npm run deploy
npm run bootstrap:key
```

Script terakhir menghasilkan 32 byte acak dalam file lokal `.bootstrap-token` yang diabaikan Git, lalu memasukkannya ke Worker secret `CMS_BOOTSTRAP_TOKEN` tanpa mencetak nilainya. Jangan commit, log, kirim ke dokumentasi eksternal, atau membagikan file itu. Buka file hanya pada perangkat operator untuk mengambil kunci.

Sebelum `emdash:setup_complete` bernilai benar **dan** ada pengguna aktif di D1, seluruh `/_emdash*` terkunci dengan `503`, kecuali browser memegang cookie kunci bootstrap yang sah. Secret tidak terkonfigurasi berarti gagal tertutup. Buka `https://labs.arenka.biz.id/cms/bootstrap`, masukkan kunci operator; POST memeriksa Origin publik, lalu memberi cookie `__Host-cms-bootstrap` HttpOnly, Secure, SameSite Strict, Path `/`, masa berlaku 15 menit. Nilai kunci tidak ditempatkan dalam URL. Browser diarahkan ke `/_emdash/admin/setup`; pengguna sendiri harus mendaftarkan passkey dan menyelesaikan setup asli EmDash. Agen tidak membuat kredensial pengguna.

Sesudah setup, hapus secret dengan `npx wrangler secret delete CMS_BOOTSTRAP_TOKEN --config dist/server/wrangler.json`, hapus file `.bootstrap-token` lokal dan cookie bootstrap. Jika kehilangan semua admin, jangan membuka setup publik: pulihkan database atau siapkan jalur pemulihan operator yang diotorisasi.

Koleksi `templates` dan `guides` dideklarasikan dalam `.emdash/seed.json`, dengan dukungan draft/revisi. Seed tidak berisi artikel demo atau data pengguna. Runtime EmDash memakai migrasi otomatis bawaan dan memasang schema/seed saat inisialisasi; verifikasi tabel dan migration history D1 setelah request pertama. Jangan memasang skema manual yang berbeda dari migrasi EmDash.

CLI `npm run migrations:status -- --account-id <account> --wrangler-config wrangler.jsonc --json` merupakan jalur status migrasi deployment, tetapi adapter migrasi D1 EmDash 1.7.1 mensyaratkan `CLOUDFLARE_API_TOKEN`; sesi OAuth Wrangler saja tidak cukup untuk CLI tersebut. Jangan menyalin token OAuth Wrangler ke repositori. Jika memakai mode migrasi deployment di masa depan, ikuti fingerprint target dari CLI resmi sebelum apply. Konfigurasi saat ini tetap mode runtime `auto` bawaan, bukan deployment-managed.

## Sumber yang diverifikasi

- [Paket resmi EmDash 1.7.1](https://www.npmjs.com/package/emdash/v/1.7.1): repository metadata `emdash-cms/emdash`, README Quick Start `emdash/astro`, `src/live.config.ts`, dan loader runtime diverifikasi dari tarball npm.
- [Adapter Cloudflare 1.7.1](https://www.npmjs.com/package/@emdash-cms/cloudflare/v/1.7.1): descriptor `d1`, `r2`, autentikasi dan migrasi diverifikasi dari deklarasi tipe dan distribusi resmi.
- [Source resmi](https://github.com/emdash-cms/emdash): soft auth `src/astro/middleware/auth.ts` memuat sesi KV melalui `resolveSessionUser` lalu pengguna aktif dari D1; `src/loader.ts` membaca versi live bila `draftRevisions` tidak disediakan.
- [Panduan resmi EmDash](https://docs.emdashcms.com) dan [adapter Astro Cloudflare](https://docs.astro.build/en/guides/integrations-guide/cloudflare/).

Artefak inspeksi `.upstream`, dependency, hasil build, state lokal, dan kunci bootstrap diabaikan Git. Tidak ada source upstream yang disalin menjadi source proyek.

## Hasil aktual 14 Desember 2026

- `npm run check`: 0 error, 0 warning, 0 hint.
- `npm test`: 4/4 lulus, mencakup publikasi, seed resmi, kunci bootstrap, dan kontrak identity.
- `npm run build`: lulus; peringatan ukuran chunk admin tetap ada.
- Worker `arenkalabs-cms` berhasil diunggah; versi sebelum pemasangan secret `55582a0b-f624-408b-99b7-e4353583be5e`. Secret bootstrap berhasil diunggah sesudahnya. Tidak ada route publik langsung.
- Probe remote service binding: editorial `200` dengan dua koleksi kosong; identity anonim dan cookie/header palsu `401`; setup tanpa kunci `503`; wizard dengan cookie operator sah `200`.
- D1 remote: **99 migrasi** tercatat, dua koleksi editorial terpasang, `emdash:seed_complete=true`, pengguna **0**, setup admin belum selesai. Migrasi diterapkan runtime resmi, bukan CLI deployment yang meminta API token.
- Belum menguji identity `200` dari sesi login nyata, CRUD melalui admin, atau alur publish/unpublish end-to-end: semuanya menunggu pendaftaran passkey pengguna. Tidak membuat akun/sesi palsu untuk mengklaim login berhasil.
- Instalasi npm melaporkan 4 advisory moderat pada dependency transitif. Tidak menjalankan pembaruan paksa yang mengubah pin EmDash.

Integrasi hostname main dan service binding dilakukan oleh agen utama; probe di atas menguji CMS melalui service binding remote lokal, bukan bukti bahwa konfigurasi proxy main terbaru telah dideploy.

## Perbaikan origin formulir bootstrap — 14 Desember 2026

Header `Referrer-Policy: no-referrer` pada halaman bootstrap membuat POST formulir browser membawa origin `null` dan ditolak sebelum validasi kunci. Kebijakan diganti menjadi `strict-origin-when-cross-origin`; pemeriksaan origin tetap ketat.

CMS telah dideploy ulang pada versi `0a05a4d1-6770-4db5-af3b-7f173d9404aa`. Empat tes CMS, typecheck (0 error/warning), dan build lulus. Uji browser input palsu kini menampilkan `Kunci tidak valid`, sehingga origin same-site sudah lolos pemeriksaan. Probe produksi origin sendiri menghasilkan 403 untuk kunci palsu; origin asing dan `null` tetap 403 `Origin ditolak`. Kunci operator pengguna tidak dibaca atau dipakai untuk pengujian. Pendaftaran passkey tetap dilakukan pengguna.

## Aktivasi produksi setelah pendaftaran passkey

Setup sudah lengkap dan satu akun aktif terkonfirmasi. Dashboard admin, Muat dari cloud dan Simpan ke cloud bekerja memakai sesi nyata. Satu panduan penggunaan diuji draft/publish/unpublish/publish ulang dan ditinggalkan published.

`isSetupComplete()` dipakai bersama oleh gate dan halaman bootstrap. Setelah opsi setup benar dan pengguna aktif tersedia, halaman bootstrap menghapus cookie operator lalu 303 ke admin. Nilai salah, database kosong atau kegagalan baca tidak membuka setup publik. Lima tes CMS, typecheck dan build lulus. Versi kode deploy ini `d51911c6-a4f1-4eee-8c91-cae9edb4546d`; secret CMS_BOOTSTRAP_TOKEN dicabut sesudahnya dan salinan lokal dihapus. Sesi admin dan pembacaan D1 tetap bekerja setelah pencabutan.
