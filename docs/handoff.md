# Serah terima

Status produksi historis 14 Desember 2026; revisi lokal diperbarui 15 Desember: studio dan CMS aktif pada [labs.arenka.biz.id](https://labs.arenka.biz.id). Admin sudah mendaftarkan passkey sendiri. Tidak ada langkah setup pengguna yang masih tertahan.

## Infrastruktur

- Worker aplikasi `arenkalabs`, versi aplikasi `1c75acb3-59b9-4848-8de9-271c65ba3b45`, binding DB, CMS, ASSETS.
- Worker `arenkalabs-cms`, versi kode penutupan bootstrap `d51911c6-a4f1-4eee-8c91-cae9edb4546d`; secret bootstrap dicabut setelah deploy.
- D1 aplikasi menyimpan workspace per pemilik. D1 CMS terpisah dengan 99 migrasi dan dua koleksi; sesi di KV, media di R2.
- Detail resource dan deployment: [deployment](deployment.md), [CMS README](../cms/README.md).

## Validasi aktual

- Sesi passkey membuka dashboard CMS dan mengautentikasi Muat dari cloud di studio.
- Satu draf **Contoh — Memulai di Arenka Labs** disimpan ke D1 lalu dimuat ulang setelah refresh. Query agregat mengonfirmasi satu workspace dan satu draf.
- Panduan **Mulai membuat konten di Arenka Labs** diuji draft → publish → unpublish → publish ulang. Draft dan unpublish tidak terlihat di API, versi terbit terlihat di studio. Kondisi akhir satu panduan published.
- Opsi D1 `emdash:setup_complete=true` dan satu pengguna aktif telah diperiksa tanpa menyalin identitas pengguna.
- Kunci `CMS_BOOTSTRAP_TOKEN` sudah dicabut, file lokal dihapus. Bootstrap mengarah ke admin, membersihkan cookie bootstrap; sesi admin dan cloud tetap bekerja. Pengunjung anonim tetap mendapat 401 pada `/api/state`.
- Lima tes CMS, typecheck 0 error, build lulus untuk perubahan terbaru. Sebelas tes root sebelumnya lulus; root tidak diubah dalam aktivasi ini.
- CI untuk implementasi sebelumnya: [run 49266322207](https://github.com/restupambudi99/arenkalabs/actions/runs/49266322207), kedua job berhasil. Hasil CI perubahan penutupan bootstrap dicatat sesuai run commit-nya.

## Operasional

Login melalui [admin CMS](https://labs.arenka.biz.id/_emdash/admin/), bukan kunci bootstrap. Sinkronisasi cloud manual dari Pengaturan studio. Muat dari cloud membuat cadangan lokal dan mengganti data lokal bila cloud sudah berisi. Jangan membuka setup publik untuk pemulihan akun.

Jika ACCESS dikonfigurasi, JWT wajib tanpa fallback. Jika tidak, identitas berasal dari service CMS `/api/identity`, hanya meneruskan Cookie; owner `emdash:<id>`. `/api/health` dan editorial published-only publik. State privat memeriksa origin PUT dan CAS.

## Batas yang masih terbuka

Integrasi Gemini dan pembaca metadata marketplace kini tersedia dalam kode lokal melalui /api/ai dan /api/product-link yang membutuhkan autentikasi. Pembaca link menggunakan allowlist setiap redirect, budget 12 detik/512 KiB dan metadata HTML aktual; ini bukan scraper umum. Belum ada uji live key Gemini atau pembuktian deploy/produksi revisi terbaru. Smoke test lokal 15 Desember pada lebar aktual 375 px mencakup beranda, menu navigasi dan form affiliate tanpa overflow horizontal (clientWidth = scrollWidth = 375). Seluruh alur/perangkat dan aksesibilitas otomatis belum diverifikasi; rincian ada di [desain](design.md). Isolasi dua pemilik dan konflik revisi diuji di unit/SQLite; belum ada pengujian login produksi dua akun. Menu Live View bawaan CMS untuk path konten individual belum memiliki kontrak route khusus; gunakan menu Panduan studio untuk membaca konten terbit.

Kode dan konfigurasi disimpan di GitHub; catatan aktivasi sudah ditulis dan terlihat di Notion. Jangan menyimpan kredensial, cookie, identitas pribadi, atau source upstream ke repositori publik.

## Serah terima revisi AI/frontend — 15 Desember 2026

Hasil root terbaru: **40/40 tes lulus lokal**, termasuk empat tes frontend engine dan lima tes integrasi backend tambahan; angka 11 di bagian aktivasi adalah historis. Tes kontrak request Gemini/resolver menggunakan mock jaringan, bukan live key.

Kode terbaru memuat pengelolaan key sesi/opsi ingat perangkat (tidak masuk backup/cloud), profil tulisan delapan field termasuk nickname, tema sistem, hasil video dan panjang carousel/utas, planner 7 hari = 4:3/topik kosong, parser non-AI, pilihan affiliate terstruktur/fallback template, polesan terpisah dengan upaya auto-save, dan galeri pagination 40. Backend Gemini 2.5 Flash mendukung empat aksi dan count 3/5; D1 whitelist writingStyle mengecualikan key. Tidak ada bukti kesamaan model atau backend sumber.

Pekerjaan frontend font/chip/ringkasan/modal/warna kartu sumber masih ditutup. Penerimaan final perlu memeriksa error storage/auto-save, seluruh 22 angle serta konteks planner/produk, modal/pagination >40 dan keyboard/font. Uji live key hanya dengan key uji yang diizinkan, tanpa mencatat nilainya. Kelulusan engine/mock bukan penerimaan semua kontrol atau pixel parity. Status per kontrol: [audit](audit-parity-2026-12-15.md), [matriks](parity-matrix.md).

CI per commit, deploy per versi dan uji produksi terbaru belum dikonfirmasi di sini. Login rutin tetap passkey CMS; bootstrap tidak diaktifkan kembali.

Ketepatan jumlah affiliate sumber: manual Semua formula memilih delapan angle dengan AUTO_FORMULAS(hasPrice, seed, 8), otomatis default lima. Satu angle khusus menjalankan tiga percobaan ber-seed lalu dedup teks post; hasil unik bisa kurang dari tiga. Daftar 22 angle bukan jumlah hasil sekaligus. Cabang lokal manual delapan pilihan sudah ada di kode; kesetaraan pemilihan seed/filter harga/dedup dan uji penerimaannya masih terbuka.

## Rilis 15 Desember — tindak lanjut

49/49 tes root, check dan build lulus. Panel key dan Muat dari cloud telah diperiksa pada versi produksi baru. Audit dan matriks diperbarui sesudah penutupan kontrol, reader, detail produk, formulir persisten, galeri, affiliate dan gaya lokal. Key nyata belum dimasukkan: pengguna mengisinya melalui Akun, bukan chat. Jangan mengambil key sumber. Berikutnya uji sukses Gemini, auto-save reload, seluruh kombinasi dan galeri >40. CMS tidak berubah.

CI final kode runtime commit4ee8e40628aa17f4ff2feacffc03c2e80523b9b3: kedua job berhasil pada run49422908440. Catatan rilis dan penerimaan key sudah disimpan di Notion. Seluruh perubahan runtime terdeploy pada versi final di atas; commit dokumentasi sesudahnya tidak membutuhkan redeploy.
