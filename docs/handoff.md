# Serah terima

Status 14 Desember 2026: studio dan CMS aktif pada [labs.arenka.biz.id](https://labs.arenka.biz.id). Admin sudah mendaftarkan passkey sendiri. Tidak ada langkah setup pengguna yang masih tertahan.

## Infrastruktur

- Worker aplikasi `arenkalabs`, versi aplikasi `00cb282b-bcef-40c6-aafc-7554f2321088`, binding DB, CMS, ASSETS.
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

AI Gemini dan scraping Shopee belum diimplementasikan. Mobile dan aksesibilitas otomatis belum terverifikasi. Isolasi dua pemilik dan konflik revisi diuji di unit/SQLite; belum ada pengujian login produksi dua akun. Menu Live View bawaan CMS untuk path konten individual belum memiliki kontrak route khusus; gunakan menu Panduan studio untuk membaca konten terbit.

Kode dan konfigurasi disimpan di GitHub; catatan aktivasi sudah ditulis dan terlihat di Notion. Jangan menyimpan kredensial, cookie, identitas pribadi, atau source upstream ke repositori publik.
