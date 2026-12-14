# Progres

Diperbarui 15 Desember 2026. Tabel memisahkan revisi lokal terbaru dan hasil historis; hasil lokal, CI per commit, dan deploy per versi memiliki cakupan berbeda.

| Bagian | Status |
| --- | --- |
| Aplikasi | src/ tersedia; vanilla JS ESM, Node 24, tanpa dependensi runtime |
| Deployment aplikasi | Berhasil di labs.arenka.biz.id; versi 00cb282b-bcef-40c6-aafc-7554f2321088 |
| D1 | arenkalabs tersedia; skema workspace_state dan pencatatan migrasi Wrangler berhasil |
| Tes root | Terbaru 40/40 lulus pada run lokal; termasuk empat tes frontend engine dan lima tes integrasi backend tambahan. Gemini/resolver diuji dengan mock; SQLite lokal terpisah. Bukan uji live key. |
| Check/build root | Lulus historis; hasil check/build revisi terbaru belum dicatat |
| UI lokal | Pengujian browser historis Tumbler/galeri/planner7/produk/teleprompter/affiliate5; kode frontend terbaru telah dibaca, tetapi UI final font/chip/ringkasan/modal/warna kartu sumber masih dikerjakan dan belum dinyatakan lulus browser |
| AI dan pembaca link | Route terautentikasi /api/ai dan /api/product-link terintegrasi; kontrak/mock diuji, belum live key/produksi |
| Lint UI | 0 kegagalan, 0 peringatan setelah perubahan ikon |
| Visual | Desktop ditinjau manual; inspector timeout CDP Page.enable; smoke test lokal aktual 375 px pada beranda/menu dan form affiliate tanpa overflow; seluruh alur/perangkat belum diuji |
| Autentikasi | Kontrak final JWT wajib jika Access dikonfigurasi; selain itu sesi EmDash tervalidasi lewat service binding CMS; tidak perlu enrollment Access untuk jalur CMS |
| CMS | arenkalabs-cms dan integrasi root berhasil dideploy; 5/5 tes, check 0 error, build lulus; D1 CMS 99 migrasi, 2 koleksi |
| GitHub | Push awal commit 5e7ace31f3c21f08e97d2874c7b2f36160a6f7ff berhasil |
| CI awal | Run 49264309773 berhasil untuk commit awal; tidak mewakili job CMS yang baru ditambahkan |
| CI sekarang | Job root dan CMS terpisah; tidak ada deploy |
| REA | Dua modul JS publik dianalisis statis; metadata di ledger, raw source diabaikan Git |
| Notion | Laporan audit interim 15 Desember ditambahkan dan diverifikasi setelah reload; laporan CI/deploy final revisi terbaru belum ditambahkan. Status connector terakhir object_not_found |

Aktivasi akun selesai: passkey admin terdaftar; sesi membuka CMS dan studio. Simpan/muat ulang satu draf melalui D1 produksi berhasil. Draft/publish/unpublish/publish ulang panduan berhasil; satu panduan terbit di studio. Kunci bootstrap sudah dicabut, file lokal dihapus, cookie bootstrap dibersihkan saat pengalihan ke admin. Anonim tetap ditolak dari state API (401).

Keterbatasan visual tetap dicatat terpisah: smoke test lokal 375 px beranda/menu dan form affiliate tanpa overflow sudah tersedia; seluruh alur/perangkat serta aksesibilitas otomatis belum terverifikasi. Notion memuat riwayat integrasi CMS dan laporan audit interim 15 Desember; laporan CI/deploy final revisi terbaru belum ditambahkan.

Lihat [deployment](deployment.md), [backlog](backlog.md), [design](design.md), dan [status Notion](notion-progress.md) untuk rincian tanpa memperluas klaim hasil yang sudah tersedia.

## Verifikasi CI final

Commit implementasi 7b91818002de7dcd9cbc331cac17cd7df630e318 telah di-push. Kedua job aplikasi dan CMS pada GitHub Actions run 49266322207 berhasil. Notion memuat laporan commit dan CI final. Pada saat run itu aktivasi masih menunggu; kini sudah selesai sebagaimana bagian Aktivasi akun dan uji produksi di bawah. Run tersebut tidak mencakup revisi AI/frontend 15 Desember.


## Perbaikan origin formulir bootstrap — 14 Desember 2026

Header `Referrer-Policy: no-referrer` pada halaman bootstrap membuat POST formulir browser membawa origin `null` dan ditolak sebelum validasi kunci. Kebijakan diganti menjadi `strict-origin-when-cross-origin`; pemeriksaan origin tetap ketat.

CMS telah dideploy ulang pada versi `0a05a4d1-6770-4db5-af3b-7f173d9404aa`. Empat tes CMS, typecheck (0 error/warning), dan build lulus. Uji browser input palsu kini menampilkan `Kunci tidak valid`, sehingga origin same-site sudah lolos pemeriksaan. Probe produksi origin sendiri menghasilkan 403 untuk kunci palsu; origin asing dan `null` tetap 403 `Origin ditolak`. Kunci operator pengguna tidak dibaca atau dipakai untuk pengujian. Pendaftaran passkey tetap dilakukan pengguna.

## Aktivasi akun dan uji produksi

Sesi admin diverifikasi lewat dashboard dan studio. D1 mengonfirmasi setup_complete=true serta satu pengguna aktif. Satu draf contoh tersimpan dan berhasil dimuat ulang setelah refresh; agregat database mengonfirmasi satu workspace dan satu draf. Panduan penggunaan pertama kini published setelah uji siklus publikasi lengkap; draft tidak muncul di API publik.

Versi kode CMS penutupan bootstrap: `d51911c6-a4f1-4eee-8c91-cae9edb4546d`. Secret bootstrap dicabut setelah deploy; salinan lokal dihapus. Login admin dan pembacaan cloud tetap berhasil sesudahnya. Lima tes CMS, check 0 error, dan build lulus. Sebelas tes root sebelumnya lulus; kode root tidak berubah.

Progres aktivasi sudah ditulis dan terlihat di halaman Notion. Tidak ada identitas atau kredensial pengguna yang disalin ke dokumentasi publik.

## Revisi AI/frontend — 15 Desember 2026

Backend Gemini 2.5 Flash memiliki empat aksi (test/polish/product/affiliate) dan output terstruktur affiliate lima otomatis/tiga angle spesifik. Resolver mengambil metadata HTML nyata dengan allowlist tiap redirect, timeout 12 detik dan batas baca 512 KiB; tidak memakai Gemini URL context. D1 menerima delapan field writingStyle opsional, termasuk nickname, melalui whitelist tanpa key. Kedua endpoint berada setelah autentikasi.

Frontend terbaru memuat profil delapan isian termasuk nama, salin key/tema sistem, video 4/6/8 scene, pilihan carousel/utas, pola planner 7 hari = 4:3 dan topik kosong, parser share text non-AI, fallback affiliate berlabel, polesan terpisah dengan upaya auto-save dan galeri per 40 item. Ini bukti kode dan sebagian tes engine, bukan hasil semua alur browser. Penutupan font/chip/ringkasan/modal/warna kartu sumber masih berlangsung; persist gagal, seluruh 22 angle, schema output sumber dan pagination/modal lengkap tetap perlu penerimaan.

**40/40 tes root lulus pada run lokal terbaru**, termasuk lima tes integrasi backend tambahan. Tes jaringan memakai mock. Belum ada pengujian live key Gemini, CI/deploy per revisi atau uji produksi baru yang terverifikasi untuk revisi ini. Hasil CMS 5/5, passkey dan D1 produksi sebelumnya tetap hasil historis terpisah. [Audit](audit-parity-2026-12-15.md) dan [matriks](parity-matrix.md) tidak menyatakan semua sama persis.

Ketepatan jumlah affiliate sumber: manual Semua formula memilih delapan angle dengan AUTO_FORMULAS(hasPrice, seed, 8), otomatis default lima. Satu angle khusus menjalankan tiga percobaan ber-seed lalu dedup teks post; hasil unik bisa kurang dari tiga. Daftar 22 angle bukan jumlah hasil sekaligus. Cabang lokal manual delapan pilihan sudah ada di kode; kesetaraan pemilihan seed/filter harga/dedup dan uji penerimaannya masih terbuka.

## Rilis kesetaraan dan key — 15 Desember 2026

49/49 tes root, check dan build lulus setelah perbaikan akhir. Gemini test/polish/product/affiliate, key tersamarkan, delapan gaya, chip kontrol/panjang, reader ringkasan, detail produk, planner, galeri/modal, teleprompter, 22 angle serta 8/5/3 pilihan telah diimplementasikan. Skor struktur mandiri tetap bukan prediksi viral. Bug harga desimal dan penerimaan captcha berdeskripsi diperbaiki dengan tes regresi.

Browser lokal: save/reload/delete key palsu; carousel10 + reload; galeri/modal/favorit; planner7 kosong; reader teks/harga→produk/detail→affiliate; delapan kartu manual + skor berhasil. Seluler aktual375 diperiksa terbatas. Worker terdeploy versi 5b65e96b-2cd8-4eb7-8b64-de0d769f5717; panel key produksi dan Muat dari cloud berhasil. Probe health/editorial200, state/AI/product-link anonim401. CMS tidak berubah.

Belum memakai live key Gemini atau menyatakan semua sama persis. [Matriks](parity-matrix.md) dan [audit](audit-parity-2026-12-15.md) mencatat delta implementasi mandiri serta penerimaan tersisa. Angka40/46 dan status belum deploy pada catatan sebelumnya adalah snapshot pengerjaan, telah disusul rilis ini.

Koreksi runtime akhir: fetch Gemini memakai redirect:manual karena compatibility date2026-12-01 belum mendukung error tanpa flag. Versi final aplikasi1c75acb3-59b9-4848-8de9-271c65ba3b45. Uji browser key palsu kini mencapai penolakan Google400 yang jelas; nilai palsu dihapus. Belum ada key pengguna atau generasi AI nyata. 49tes/check/build lulus setelah perubahan. Commit fitur c08aeb2, kedua job CI49422427787 berhasil; koreksi berikutnya memiliki commit/run sendiri.
