# Matriks kesetaraan

Label UI merujuk [observasi sumber](evidence-ledger.md), bukan ID REA. Tujuan kesetaraan adalah alur dan kontrol yang teramati, bukan algoritme, kualitas AI, atau teknologi backend sumber.

| Area | Bukti sumber | Target dan batas verifikasi |
| --- | --- | --- |
| Navigasi | UI-001 | Beranda, script, rencana, threads-shopee, fb-shopee, produk, galeri, akun |
| Format | UI-002 | tt_video, tt_caption, ig_reels, ig_carousel, ig_caption, ig_story, th_utas, th_post, th_carousel, fb_reels, fb_post, fb_album |
| Jenis | UI-003 | Review, problem solution, unboxing, before after, comparison, soft sell, POV, tips, education, myth, story, BTS |
| Skrip | UI-004 | Tiga hook; enam scene bertimecode 15/30/60 detik; caption/tag/tips; uji generator Tumbler Arenka tersedia, bukan semua kombinasi |
| Aksi | UI-005 | Reshuffle/copy/save/teleprompter; simpan ke galeri dan teleprompter Jeda diuji |
| Planner | UI-006 | 7/14/30 hari, sembilan format, topik, campuran selling/general 3:2; planner 7 hari diuji, periode lain belum dinyatakan lulus |
| Produk | UI-007 | Nama, merek, kategori, harga, komisi, URL, poin, spesifikasi, audiens, deskripsi, foto, pencarian; alur buat produk→script diuji |
| Galeri | UI-008 | All/text/favorite; penyimpanan hasil diuji, seluruh filter/persistence belum dinyatakan lulus menyeluruh |
| AI | UI-009 | Keluaran lokal templat manual, bukan AI/prediksi; eksekusi Gemini sumber tidak diketahui |
| Storage | UI-010 | localStorage dan D1 merupakan keputusan mandiri; backend sumber tidak teramati |
| Cloud/auth | Kebutuhan proyek | Deploy aplikasi dan migrasi berhasil; JWT wajib saat Access dikonfigurasi, selain itu sesi CMS; login admin dan simpan/muat D1 produksi terverifikasi untuk satu akun |
| CMS | Kebutuhan proyek | EmDash terpisah berhasil dideploy; 5/5 tes, check/build lulus; sesi login, sinkronisasi dan siklus publikasi produksi terverifikasi |

## Penerimaan yang masih perlu diperiksa

- Enam scene memiliki timecode berurutan, tidak tumpang tindih, dan berakhir pada 15/30/60 detik sesuai pilihan.
- Planner menghasilkan jumlah hari yang benar, sembilan format yang dijelaskan implementasi, serta pembulatan rasio 3:2 yang transparan untuk periode yang tidak habis dibagi lima.
- Semua field produk dan filter galeri bekerja setelah reload; jangan menyimpulkan model upload atau satuan komisi sumber dari dugaan.
- Published-only editorial tidak membocorkan draft; state privat mengisolasi dua pemilik, origin PUT dan CAS berlaku pada produksi.
- Mobile diuji pada clientWidth yang benar-benar berubah; tidak ada klaim aksesibilitas otomatis lulus.

11 tes root, check/build, dan CI awal memberi bukti dengan cakupan masing-masing; tidak menggantikan penerimaan setiap kombinasi UI atau CMS final. Lihat [progress](progress.md) dan [backlog](backlog.md).
