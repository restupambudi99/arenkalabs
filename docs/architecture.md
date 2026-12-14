# Arsitektur

Arenka Labs merupakan implementasi mandiri. Observasi UI dan analisis dua modul publik tidak membuktikan teknologi backend layanan sumber. Rincian bukti tersedia di [ledger](evidence-ledger.md).

## Komponen

Aplikasi utama menggunakan vanilla JavaScript ESM tanpa dependensi runtime, server statis Node.js 24 pada port 4173, dan Worker untuk aset/API cloud. localStorage menyimpan produk, galeri, planner, dan tema. Output lokal berasal dari templat manual afiliasi dengan label yang jelas.

D1 aplikasi menyimpan state privat di workspace_state. Produk, galeri, dan rencana adalah koleksi logis; jangan mengasumsikan ketiganya tabel terpisah. Semua operasi state dibatasi pemilik dari autentikasi server. PUT memeriksa origin dan memakai CAS untuk mencegah pembaruan berbasis revisi lama menimpa state baru. Kegagalan atau konflik sinkronisasi harus terlihat tanpa menghapus data lokal.

CMS EmDash 1.7.1 berada di cms/ sebagai proyek Astro/Worker terpisah, dengan penyimpanan D1/KV CMS yang terpisah dari D1 aplikasi. CMS mengelola templat editorial dan panduan, termasuk status draft/published dan sesi pengguna. Toolchain CMS memiliki dependensi sendiri; Wrangler dipin 4.173.1. CMS arenkalabs-cms berhasil dideploy dan binding CMS pada Worker aplikasi telah aktif bersama DB dan ASSETS. Route berada pada domain aplikasi. CMS: 4/4 tes, check 0 error, build lulus.

```mermaid
flowchart LR
  B[Browser] --> L[localStorage]
  B --> W[Worker aplikasi]
  W --> D[(D1 workspace_state per owner)]
  W --> C[Service binding CMS]
  C --> S[(D1/KV CMS)]
```

## Routing CMS

Worker aplikasi mengikat service arenkalabs-cms sebagai CMS. Astro memakai base /, origin publik labs.arenka.biz.id; Worker CMS tidak menyediakan hostname publik sendiri. /cms mengarah ke /_emdash/admin, /cms/panduan diproxy ke /panduan, dan /cms/bootstrap ke /bootstrap. /_emdash/* dan /_astro/* mempertahankan prefix. /api/identity adalah pemeriksaan sesi internal lewat service binding. Detail resource, bootstrap, dan routing ada di [CMS README](../cms/README.md).

## Kontrak autentikasi final

authenticate() memilih cabang berdasarkan konfigurasi server:

1. Jika konfigurasi ACCESS tersedia, JWT wajib divalidasi. Token hilang atau tidak sah ditolak tanpa fallback CMS. Validator JWT memeriksa signature, issuer, audience, dan masa berlaku melalui JWKS/Web Crypto.
2. Jika konfigurasi ACCESS tidak tersedia, panggil CMS /api/identity melalui service binding. Hanya header Cookie dari permintaan pengguna yang diteruskan. Respons harus 2xx dan memuat id bertipe string; selain itu autentikasi gagal. Owner aplikasi menjadi emdash:<id>.

Pada CMS, /api/identity mengambil identitas dari locals.user. Nilai tersebut dihasilkan middleware yang memvalidasi sesi terhadap D1/KV, bukan menerima id dari browser atau payload aplikasi. Service binding dan sesi CMS harus tersedia untuk pengujian cloud menyeluruh. Tidak perlu enrollment Cloudflare Access untuk menggunakan jalur sesi CMS. Access belum di-enroll; onboarding pemilihan paket tidak menjadi prasyarat jalur ini.

## Batas publik dan privat

| Endpoint | Akses dan kontrak |
| --- | --- |
| /api/health | Publik |
| /api/editorial | Publik, sengaja dirutekan sebelum autentikasi; hanya konten published |
| /api/state | Privat, owner dari identitas terverifikasi; PUT memeriksa origin dan CAS |
| /api/ai | Privat, POST JSON dan origin sama; Gemini menggunakan key yang dikirim pengguna untuk satu permintaan |
| /api/product-link | Privat, POST JSON dan origin sama; metadata HTML marketplace dengan redirect terbatas |

Endpoint editorial tidak boleh membocorkan draft atau state privat pengguna. Kontrak session CMS tidak menghapus pembatasan owner di aplikasi. Uji penolakan akses dan isolasi dua identitas tetap diperlukan pada lingkungan produksi setelah binding CMS final.

## Gemini dan pembacaan produk

Key Gemini berada di sessionStorage secara default. Pengguna dapat memilih untuk mengingatnya di perangkat melalui penyimpanan khusus yang terpisah dari state. Key tidak disertakan dalam ekspor cadangan atau sinkronisasi D1. Browser mengirim key lewat body HTTPS ke Worker, lalu Worker mengirimnya hanya lewat header `x-goog-api-key` ke endpoint Google yang tetap. Worker tidak menyimpan atau mencatat key dan tidak meneruskannya ke marketplace. Menghapus key membersihkan kedua lokasi penyimpanan browser.

`ai.js` menyediakan tes koneksi, poles script, metadata produk, dan pilihan affiliate. Model yang didukung eksplisit adalah `gemini-2.5-flash`. Respons terstruktur diperiksa sebelum dipakai; kegagalan kuota, respons tidak valid, dan timeout tampil sebagai kegagalan. Jika frontend menyediakan alternatif template, hasilnya harus tetap berlabel template, bukan keberhasilan Gemini. Tes unit menggunakan fetch simulasi; keberhasilannya bukan bukti panggilan Google dengan key pengguna.

`product-link.js` membatasi host HTTPS Shopee, Tokopedia, dan TikTok; setiap redirect diperiksa kembali. Tidak mengeksekusi JavaScript halaman produk. Metadata OG hanya data penjual yang belum diverifikasi. Bila halaman diblokir, pengguna diminta mengisi deskripsi. Input halaman diperlakukan sebagai data tidak tepercaya dalam prompt AI. Pembaca teks lokal tetap dapat berjalan tanpa AI; URL pendek saja tidak menjamin nama, harga, atau detail produk tersedia.

## Batas status

Aplikasi telah dideploy di [labs.arenka.biz.id](https://labs.arenka.biz.id), versi tercatat 00cb282b-bcef-40c6-aafc-7554f2321088. Migrasi D1 tercatat berhasil melalui Wrangler. Versi ini mencakup integrasi CMS dengan binding DB, CMS, ASSETS; sesi pengguna belum diuji sebelum passkey didaftarkan. Hasil root terbaru 11 tes lulus, termasuk isolasi dengan SQLite nyata. Rincian rilis ada di [deployment](deployment.md); hasil dan keterbatasan visual ada di [design](design.md).
