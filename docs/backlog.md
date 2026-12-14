# Backlog

Status selesai hanya berlaku pada cakupan hasil yang dicatat. Deploy aplikasi tidak menutup penerimaan CMS atau pengujian produksi seluruh endpoint.

| Prioritas | Pekerjaan | Status / kriteria penutupan |
| --- | --- | --- |
| P0 | Fondasi aplikasi | Tersedia; root 11 tes, check/build lulus |
| P0 | Deploy dan D1 | Custom domain aktif pada versi tercatat; D1 serta pencatatan migrasi Wrangler berhasil |
| P0 | Autentikasi | Selesai untuk akun admin: login sesi dan D1 berhasil, anonymous tetap 401; dua akun produksi belum diuji |
| P0 | CMS | Deploy dan integrasi berhasil; 5/5 tes, check 0 error, build lulus; D1 CMS 99 migrasi, 2 koleksi |
| P0 | State privat | Simpan dan muat ulang draf melalui D1 produksi berhasil; satu workspace/satu draf terkonfirmasi |
| P0 | Editorial publik | Draft/publish/unpublish/publish ulang lulus; satu panduan penggunaan terbit |
| P1 | Fitur UI lengkap | Uji yang sudah ada: generator, galeri, planner 7 hari, produk→script, teleprompter Jeda, afiliasi 5; perlu cakupan format/durasi/periode lain |
| P1 | Sinkronisasi | Pastikan konflik dan gagal jaringan terlihat, tidak menimpa state baru atau menghapus data lokal |
| P1 | CI CMS | Kedua job implementasi pada run 49266322207 lulus; perubahan terbaru mengikuti CI per commit |
| P1 | Mobile | Belum terverifikasi; ubah viewport sampai clientWidth benar-benar berubah, lalu uji alur utama |
| P1 | Aksesibilitas | Belum ada hasil otomatis lulus; periksa keyboard, label, fokus, kontras, dan formulir |
| P1 | Desain | Lint UI 0/0, screenshot desktop ditinjau; inspector gagal timeout CDP, perlu hasil baru bila dijalankan ulang |
| P1 | Notion | Milestone integrasi, perbaikan origin, dan aktivasi akun/sinkronisasi/publikasi sudah tersimpan |

Revisi 15 Desember mengintegrasikan Gemini melalui key pengguna dan resolver metadata marketplace mandiri. Tidak mengakses backend privat sumber atau menjanjikan prediksi pemasaran. Source upstream tidak masuk repositori publik. Kontrak autentikasi final mendukung sesi CMS tanpa enrollment Access; konfigurasi Access bila tersedia tetap mengunci cabang JWT wajib.

Status di tabel adalah baseline aktivasi. Revisi terbaru: 49 tes root/check/build lulus, deploy aplikasi baru, browser key/form/galeri/planner/produk/affiliate dan smoke mobile375 terverifikasi terbatas. Pekerjaan penerimaan yang tersisa dijabarkan pada [matriks terbaru](parity-matrix.md): live Gemini, pengaruh seluruh gaya, seluruh kombinasi/keyboard/perangkat, galeri>40 dan perbandingan visual rinci.

Kunci bootstrap sudah dicabut dan alur setup ditutup setelah verifikasi akun aktif. P1 tambahan: tautan Live View bawaan CMS perlu route detail konten; pembacaan konten saat ini melalui Panduan studio.
