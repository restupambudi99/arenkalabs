# Backlog

Status selesai hanya berlaku pada cakupan hasil yang dicatat. Deploy aplikasi tidak menutup penerimaan CMS atau pengujian produksi seluruh endpoint.

| Prioritas | Pekerjaan | Status / kriteria penutupan |
| --- | --- | --- |
| P0 | Fondasi aplikasi | Tersedia; root 11 tes, check/build lulus |
| P0 | Deploy dan D1 | Custom domain aktif pada versi tercatat; D1 serta pencatatan migrasi Wrangler berhasil |
| P0 | Autentikasi | Anonymous/fake-cookie identity 401; login/session 200 masih menunggu passkey manual pengguna |
| P0 | CMS | Deploy dan integrasi berhasil; 4/4 tes, check 0 error, build lulus; D1 CMS 99 migrasi, 2 koleksi |
| P0 | State privat | 11 tes root termasuk SQLite nyata lulus; cloud sync produksi menunggu sesi pengguna setelah passkey |
| P0 | Editorial publik | Editorial produksi 200 dengan koleksi kosong; Panduan menampilkan kondisi belum ada konten dengan benar |
| P1 | Fitur UI lengkap | Uji yang sudah ada: generator, galeri, planner 7 hari, produk→script, teleprompter Jeda, afiliasi 5; perlu cakupan format/durasi/periode lain |
| P1 | Sinkronisasi | Pastikan konflik dan gagal jaringan terlihat, tidak menimpa state baru atau menghapus data lokal |
| P1 | CI CMS | Job ditambahkan; tunggu hasil npm ci/test/check/build pada commit yang memuat perubahan final CMS |
| P1 | Mobile | Belum terverifikasi; ubah viewport sampai clientWidth benar-benar berubah, lalu uji alur utama |
| P1 | Aksesibilitas | Belum ada hasil otomatis lulus; periksa keyboard, label, fokus, kontras, dan formulir |
| P1 | Desain | Lint UI 0/0, screenshot desktop ditinjau; inspector gagal timeout CDP, perlu hasil baru bila dijalankan ulang |
| P1 | Notion | Milestone 2 sudah tersinkron; final CMS menjadi pembaruan terpisah setelah hasil tersedia |

Tidak menambah AI baru, prediksi pemasaran, atau scraping backend sumber. Source upstream tidak masuk repositori publik. Kontrak autentikasi final mendukung sesi CMS tanpa enrollment Access; konfigurasi Access bila tersedia tetap mengunci cabang JWT wajib.
