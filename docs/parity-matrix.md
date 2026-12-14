# Matriks kesetaraan fitur

Status di bawah adalah kebutuhan dan batas verifikasi. Tersedianya kebutuhan tidak berarti implementasi sudah lulus uji. Bukti sumber menggunakan [label UI](evidence-ledger.md), bukan REA Evidence ID.

| Area | Bukti sumber | Target Arenka Labs | Status verifikasi |
| --- | --- | --- | --- |
| Navigasi | UI-001 | Delapan area sesuai daftar sumber | Perlu pemeriksaan UI implementasi |
| Format skrip | UI-002 | Semua 12 identifier format tersedia | Perlu uji pilihan dan hasil tiap format |
| Jenis konten | UI-003 | Semua 12 jenis dapat dipilih | Perlu uji masukan dan keluaran |
| Struktur skrip | UI-004 | Tiga hook, enam scene, durasi 15/30/60 detik, caption/tag/tips | Perlu uji jumlah dan timecode |
| Aksi skrip | UI-005 | Reshuffle, copy, save, teleprompter | Perlu uji interaksi browser |
| Planner | UI-006 | 7/14/30 hari, sembilan format, topik, campuran 3:2 | Sembilan format dan pembulatan harus didokumentasikan implementasi |
| Produk | UI-007 | Semua field, foto, pencarian | Perlu uji formulir dan persistence |
| Galeri | UI-008 | All/text/favorite | Perlu uji filter dan favorit |
| AI | UI-009 | Templat manual berlabel jelas | Tidak ada klaim parity AI |
| Penyimpanan | UI-010 | localStorage lokal; cloud D1 opsional | Teknologi sumber tidak diketahui |
| Akun | UI-001 | Area akun; autentikasi cloud melalui Access setelah konfigurasi | Autentikasi cloud belum diverifikasi |
| Cloud dan domain | Permintaan pengguna lanjutan | Workers, D1, Access, `/api/state`, labs.arenka.biz.id | Worker siap; 8/8 tes dan check/build lulus menurut agen utama; whoami masih menunggu, deploy belum dikonfirmasi |
| CMS editorial | Permintaan pengguna lanjutan; bukan observasi UI sumber | EmDash 1.7.1 dalam cms/ sebagai Astro/Worker terpisah untuk templat/panduan | Agen CMS mengimplementasikan cms/*; mount /cms atau hostname terpisah belum final; storage terpisah dari D1 aplikasi |

## Daftar penerimaan rinci

- Format: `tt_video`, `tt_caption`, `ig_reels`, `ig_carousel`, `ig_caption`, `ig_story`, `th_utas`, `th_post`, `th_carousel`, `fb_reels`, `fb_post`, `fb_album`.
- Jenis: review, problem solution, unboxing, before after, comparison, soft sell, POV, tips, education, myth, story, BTS.
- Field produk: nama, merek, kategori, harga, komisi, URL, poin, spesifikasi, audiens, deskripsi, foto. Jangan menetapkan satuan komisi atau model upload berdasarkan dugaan.
- Timecode enam scene harus berurutan, tidak tumpang tindih, dan berakhir pada durasi yang dipilih. Ini kriteria implementasi mandiri, bukan hasil pengukuran algoritme sumber.
- Rasio planner 3:2 tidak selalu tepat pada 7 atau 14 hari. Aturan pembulatan harus transparan dan hasil tetap berjumlah hari yang diminta.

Kesetaraan yang dituju adalah alur dan kontrol yang teramati. Kesamaan output, kualitas AI, algoritme, backend, atau performa pemasaran tidak dibuktikan.

## Cakupan uji aktual terbaru

Agen utama melaporkan generator dengan produk Tumbler Arenka, simpan hasil ke galeri, dan planner 7 hari telah diuji di UI lokal. Ini bukti interaksi terbatas, bukan kelulusan semua format/durasi atau rasio semua periode. 8/8 tes serta check/build lulus. D1 telah dibuat dan skema workspace_state diterapkan lewat console; belum ada deploy Worker atau verifikasi API produksi.
