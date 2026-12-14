# Arsitektur

## Prinsip dan batas

Arenka Labs adalah rekonstruksi mandiri berdasarkan [observasi UI](evidence-ledger.md). Tidak ada pengetahuan terverifikasi tentang backend, storage, atau API Content Labs. Arsitektur berikut merupakan keputusan proyek sendiri, bukan rekonstruksi teknologi internal layanan sumber.

## Aplikasi lokal

Frontend menggunakan JavaScript ESM tanpa dependensi runtime. Server statis Node.js 24 berjalan pada port 4173 melalui `npm start`. Kontrak validasi: `npm test`, `npm run check`, `npm run build`.

Delapan area navigasi mengelola beranda, skrip, rencana, Threads Shopee, FB Shopee, produk, galeri, dan akun. Produk menjadi masukan konten. Generator templat menyusun hook, scene, caption, tag, dan tips; hasil dapat disalin, diacak ulang, disimpan, dan ditampilkan sebagai teleprompter sesuai kebutuhan fitur. Galeri menampilkan hasil tersimpan dan favorit; planner mengelola rencana harian.

Produk, galeri, planner, dan tema disimpan dalam localStorage browser. Data lokal terikat origin dan profil browser, dapat hilang ketika penyimpanan dibersihkan, serta belum otomatis menjadi cadangan cloud. Nama key dan skema internal mengikuti implementasi agen utama; dokumen ini tidak menetapkan nama key yang belum diperiksa.

Output lokal adalah templat manual afiliasi. Tidak ada klaim eksekusi Gemini atau prediksi performa. UI harus menjelaskan batas tersebut di dekat aksi pembuatan hasil.

## Cloud yang diminta

Target aplikasi adalah Cloudflare Workers + D1 pada hostname final `labs.arenka.biz.id`. Agen implementasi menyiapkan `worker.js`, `wrangler.jsonc`, dan `migrations/0001_initial.sql`. Agen utama melaporkan worker utama siap, 8/8 tes lulus, serta check/build lulus. Validasi ini tidak membuktikan binding D1 produksi, Access, atau deployment sudah aktif. Tool deployment dipin ke Wrangler 4.173.1.

```mermaid
flowchart LR
  U[Browser] --> L[localStorage]
  U --> W[Workers: aset dan API]
  A[Cloudflare Access] --> W
  W --> J[JWKS dan validasi JWT]
  W --> D[(D1: produk, galeri, rencana per pemilik)]
  U --> C[CMS EmDash: Astro Worker terpisah]
  C --> S[(Penyimpanan CMS terpisah)]
```

Sinkronisasi opsional memakai `/api/state`. Metode HTTP, payload, dan respons harus mengikuti implementasi final; dokumen ini tidak mengarang kontraknya. Tema tetap termasuk persistence lokal; sinkronisasi tema belum ditetapkan.

Semua endpoint `/api` dilindungi JWT Cloudflare Access kecuali `/api/health`. Worker memvalidasi JWT melalui JWKS dan Web Crypto, termasuk tanda tangan, issuer, audience, dan masa berlaku. `ACCESS_TEAM_DOMAIN` serta `ACCESS_AUD` wajib dikonfigurasi sebelum API privat digunakan. Saat konfigurasi atau validasi gagal, API privat harus menolak akses.

Identitas pemilik diambil dari token terverifikasi, bukan dari body atau query yang dapat dipilih pengguna. Operasi baca, tulis, ubah, dan hapus D1 harus selalu dibatasi pemilik. Koleksi cloud mencakup produk, galeri, dan rencana; skema fisik mengikuti migrasi implementasi.

## Sinkronisasi dan kegagalan

Mode lokal harus tetap dapat digunakan ketika cloud belum dikonfigurasi. Kegagalan autentikasi atau jaringan harus ditampilkan sebagai kegagalan sinkronisasi, bukan keberhasilan. Jangan menghapus data lokal setelah kegagalan cloud. Kebijakan penggabungan konflik, arah sinkronisasi, dan pemulihan perlu ditetapkan serta diuji sebelum menyatakan sinkronisasi aman untuk penggunaan produksi.

Hostname final telah diberikan: `labs.arenka.biz.id`. Pengguna menyatakan Cloudflare sudah login di browser Codex. Proses npx Wrangler whoami masih menunggu hasil. Sesi browser tidak membuktikan database ID sudah terikat, Access siap, atau domain telah aktif. Status saat dokumentasi disusun: **belum ada keberhasilan deploy yang dikonfirmasi**. Urutan operasional ada di [deployment.md](deployment.md).

## CMS editorial EmDash

Gunakan EmDash **1.7.1** dalam proyek Astro/Worker terpisah di `cms/`, sedang diimplementasikan agen CMS dalam `cms/*`. Versi EmDash dan Wrangler berasal dari verifikasi npm agen utama tanggal 14 Desember 2026. Dependensi dan proses build CMS terpisah dari kontrak aplikasi vanilla JS tanpa dependensi runtime.

CMS mengelola templat editorial dan panduan yang ditulis untuk Arenka Labs. CMS tidak menggantikan D1 aplikasi untuk produk, galeri, atau planner per pemilik, dan tidak menyimpan source upstream. Resource, binding, kredensial, dan migrasi CMS harus dipisahkan dari D1 aplikasi.

Keputusan publikasi CMS **belum final**: mount `/cms` pada domain aplikasi atau hostname CMS terpisah ditetapkan agen utama setelah memeriksa dukungan base path, aset, callback autentikasi, dan route Worker. Diagram menunjukkan batas komponen, bukan route yang telah aktif. Autentikasi admin CMS harus ditetapkan sendiri; kontrak JWT `/api` di atas berlaku pada Worker aplikasi utama dan tidak otomatis menentukan API EmDash.

Cara aplikasi membaca konten terbitan CMS, skema templat/panduan, aturan draft versus published, serta kebijakan cache belum ditetapkan. Jangan mengklaim integrasi konten atau build CMS sudah berjalan sampai kontrak final dan hasil uji tersedia.

## Status resource D1 aktual

D1 `arenkalabs` sudah dibuat melalui browser Cloudflare; database ID `088ab0b9-dc92-4ac8-8e14-ea345480ceea` telah diisi dalam konfigurasi Wrangler menurut agen utama. Skema 0001 `workspace_state` diterapkan melalui D1 console dengan respons sukses. Nama produk/galeri/rencana di atas adalah koleksi logis; jangan menyimpulkan ketiganya memiliki tabel fisik terpisah. Penerapan skema console tidak membuktikan pencatatan migrasi CLI, isolasi pemilik pada produksi, atau binding Worker aktif. Worker belum dideploy.
