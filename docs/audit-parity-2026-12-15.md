# Audit kesetaraan Content Labs — 15 Desember 2026

Kesimpulan: **belum sama persis dan belum selesai**. Permintaan terbaru mencakup semua alur dan kontrol Content Labs yang dapat dijangkau pada mode sumber dengan delapan navigasi, termasuk penggunaan API key AI. Kesamaan nama halaman atau keberhasilan deploy tidak memenuhi target ini. Matriks lama merupakan ringkasan parsial; klaim selesai tidak berlaku untuk target yang diperluas dan diperjelas ini.

## Cakupan, bukti, dan batas

Cakupan audit adalah mode Content Labs dengan delapan navigasi yang terjangkau. Status implementasi lokal, pengujian mock, CI dan produksi dicatat terpisah; nilai kredensial tidak termasuk bukti.

Bukti yang dibaca: dua modul publik inert lokal `evidence/reference/app.js` dan `evidence/reference/scripts.js`; kode aplikasi `src/app.js` dan `src/engine.js`; backend terbaru `worker.js`, `ai.js`, `product-link.js` dan dua tes worker tambahan; dokumen ledger, progress, deployment, manifest dan daftar tes. Source referensi tidak dieksekusi atau disalin ke dokumen. Tidak ada `.codegraph/` pada akar saat pemeriksaan. Referensi tetap lokal dan diabaikan Git.

Observasi terbaru menyatakan **API key sumber sudah terpasang**. Ini mengoreksi kondisi historis UI-009 pada ledger (14 Desember: key tidak tersedia saat observasi). Nilai key tidak diperlukan untuk audit. Key terpasang tidak membuktikan keberhasilan setiap operasi Gemini. Tidak dibuat label UI-011 atau Evidence ID baru; UI-001–010 hanya merujuk ledger lama. Rujukan baris di bawah adalah lokasi pemeriksaan statis, bukan bukti runtime baru.

Backend dan autentikasi asli tidak tersedia untuk diperiksa. Endpoint atau percabangan di modul publik hanya menunjukkan kontrak yang diharapkan frontend, bukan bukti server beroperasi demikian. Jangan menyimpulkan kesamaan model, prompt privat, algoritme server, kualitas, latensi, maupun teks keluaran AI. Target pengalaman yang sama tetap berlaku; implementasi mandiri harus diuji dengan kriteria perilaku yang terukur.

Media/foto/video/suara, asisten, riset, kredit dan admin memiliki percabangan fitur/hak akses di aplikasi sumber. Keberadaan fungsi atau tautan admin tidak membuktikan akses di mode yang diaudit. Jangan memasukkan seluruh aplikasi ke cakupan atau menandai fitur tersembunyi sebagai parity wajib tanpa bukti keterjangkauan. Foto produk juga bersyarat pada kemampuan mode sumber.

## Inventaris sumber yang menjadi target

### Navigasi, beranda, akun

Delapan navigasi: beranda, script, rencana, threads-shopee, fb-shopee, produk, galeri, akun (UI-001). Audit perlu mencakup kartu format beranda, pintasan produk/afiliasi, filter platform dan transisi ke formulir format terfokus; URL masuk dari beranda dapat membatasi pilihan platform. Pembacaan terbaru menunjukkan navigasi lokal sudah delapan item; Panduan tidak lagi menjadi item nav utama. Kesetaraan seluruh kartu dan transisi tetap perlu uji UI.

Akun (`app.js`, sekitar 1326–1400) menampilkan profil dan status akses sesuai mode; simpan gaya terdiri dari **delapan isian**: nama panggilan, sapaan penonton, emoji (terserah/tanpa/sedikit/sedang/banyak), nada default, nama/karakter akun, niche, kata dilarang, contoh tulisan. Target mencakup penerapan gaya ke tools yang relevan, bukan sekadar menyimpan field. Tema: terang, gelap, ikuti HP/sistem. Key: status terpasang tersamarkan, simpan/ganti, tampil/sembunyi, salin, hapus. Uji perilakunya memakai key uji milik penguji, tanpa membaca key pengguna. Ada keluar; pergantian password, perpanjangan, instalasi aplikasi dan informasi kredit bersyarat, bukan otomatis terekspos pada semua akun.

### Script: input dan hasil

Dua belas format (UI-002): `tt_video`, `tt_caption`, `ig_reels`, `ig_carousel`, `ig_caption`, `ig_story`, `th_utas`, `th_post`, `th_carousel`, `fb_reels`, `fb_post`, `fb_album`.

Dua belas jenis (UI-003): review jujur, masalah→solusi, unboxing, before–after, perbandingan, soft selling, POV, tips/list, edukasi, mitos vs fakta, storytelling, behind the scenes. Tujuh pertama jualan, lima berikutnya umum.

Kontrol (`app.js`, sekitar 1501–1650): chip format per platform dan pintasan affiliate; jenis; ambil dari produk; baca link; topik wajib (120 karakter); poin (1500); masalah (120), audiens (80), harga (30) yang relevan dengan jualan; niche; lima tone (santai, energik, lucu, menyentuh, profesional); lima CTA (beli, komen, simpan/bagikan, follow, DM); durasi 15/30/60; carousel chip 5/7/10 slide; utas chip 4/6/8 post; buat, reset dengan konfirmasi, pemulihan formulir dan input dari query/planner/produk. Kontrol kondisional harus mengikuti format/jenis, termasuk masuk dari beranda.

Hasil bukan satu bentuk generik (`scripts.js`, sekitar 307–432):

- Tiga alternatif hook; caption, alternatif hook caption, hashtag, CTA, tips dan batas platform. Counter panjang serta chip metadata mengikuti hasil; copy bagian/semua, acak ulang, simpan dan teleprompter termasuk target.
- Video: hook awal 0–3 detik, body dipilih menurut jenis/poin dan durasi (permintaan body 2/4/6), CTA 3 detik untuk durasi 15, selain itu 4 detik. Total scene mengikuti body aktual + 2, **bukan selalu enam**. Visual, voice-over, teks layar dan timecode adalah field berbeda.
- Carousel/album: pembuka, body terpilih, kesimpulan/CTA. Jumlah aktual mengikuti ketersediaan beat; chip 5/7/10 bukan alasan mengarang hasil selalu tepat sejumlah itu.
- Utas: permintaan 4/6/8, pembuka, body dan penutup; setiap post dibatasi 500 karakter. Jangan menyamakan semua keluaran dengan caption yang dipotong.
- Story: hook, body terpilih, CTA; tiap frame punya teks dan visual, serta stiker polling/slider/kuis/pertanyaan/link menurut konteks. Bukan carousel biasa.
- Caption/post: bentuk dan panjang berbeda per platform. Metadata batas di sumber: TikTok caption 4000/tag 30, Instagram 2200/30, Threads 500/1, Facebook 5000/3. Ini metadata statis, bukan bukti seluruh batas diberlakukan server. Caption Facebook affiliate punya heuristik tambahan tersendiri.

Poles AI (`app.js`, sekitar 1654): versi AI ditampilkan terpisah, dapat disalin, dan UI sumber menyatakan tersimpan otomatis di galeri. Klaim auto-save server perlu uji runtime; target lokal harus membuktikan galeri memuat hasil setelah reload. Jangan menganggap tombol Poles saja cukup.

Teleprompter (`app.js`, sekitar 1669–1699): teks yang diucapkan sesuai format; mulai/jeda/lanjut, berhenti di akhir, speed 10–120 dengan default 40, ukuran 24–72 default 40, cermin, tutup, pemulihan fokus/scroll halaman; speed/ukuran disimpan. Keyboard Escape menutup, Spasi toggle kecuali fokus tombol/input, ArrowUp/Down mengubah speed ±10 kecuali input. Uji keyboard dan satuan kecepatan, bukan hanya perubahan label Jeda.

### Planner

Sumber (`app.js`, sekitar 1702–1754; `scripts.js`, sekitar 437–466): 7/14/30 hari; **sembilan format** yaitu semua format selain `tt_caption`, `ig_caption`, `fb_post`. Awalnya terpilih `tt_video`, `ig_reels`, `ig_carousel`; minimal satu pilihan. Campuran jualan/umum 3:2, jualan saja, umum saja; niche; topik per baris (1500), boleh kosong untuk ide umum; isi dari maksimal sepuluh produk. Buat dan reset; simpan formulir/hasil; tampilkan hari, tanggal, format, jenis, topik, ide/hook. Salin rencana dan CSV enam kolom; buka script dengan format/jenis/topik/seed/tone/niche yang sesuai.

Pola sumber campuran menempatkan umum pada indeks modulo lima 1 dan 3: untuk 7/14/30 hari menjadi jualan:umum 4:3, 8:6, 18:12. Rasio 3:2 adalah pola lima hari, bukan pembulatan global yang bebas dipilih. Kode lokal terbaru sudah memakai umum pada indeks 1 dan 3 dan menerima topik kosong; tes engine memeriksa 7 hari menjadi 4:3. Temuan awal 5:2 dan topik wajib sudah disusul perbaikan. Seluruh periode/pilihan UI tetap perlu pemeriksaan penerimaan.

### Produk dan baca link

CRUD, pencarian, halaman detail terpisah, ubah, hapus dengan konfirmasi, tautan produk, script dan pintasan affiliate serta hasil terkait produk adalah target (`app.js`, sekitar 549–660). Field: nama (maksimal 160), merek, kategori, harga, komisi, link, fitur/keunggulan, bahan/spesifikasi, target pembeli, deskripsi. Sumber memberi keterangan merek tidak disebut di script/post; penerapannya harus dibuktikan, tidak diasumsikan dari label. Foto/upload/scan AI bersyarat fitur, jangan otomatis menjadi kewajiban mode teks.

Baca link (`app.js`, sekitar 1755–1834; `scripts.js`, readLink): link atau teks Bagikan (2000), deskripsi opsional (8000), baca/ringkas lokal **tanpa AI**, reset dan pemulihan isian. Shopee/Tokopedia/TikTok Shop ditangani sebagai input; short link tidak menjamin informasi dapat dipulihkan tanpa layanan tambahan. Hasil: sumber, nama, ringkasan, merek, harga, ukuran, legalitas, cara pakai, link bersih, klaim judul, poin script, catatan/peringatan. Aksi salin ringkasan, script, simpan produk, affiliate Shopee; ringkas AI opsional bila deskripsi dan akses AI tersedia. Pisahkan ekstraksi lokal dari enrichment AI. Field fakta AI affiliate juga mencakup kategori, keunggulan, audiens, masalah, kekurangan ulasan, kepastian, asal halaman/pencarian dan sumber bila tersedia; jangan mempresentasikan inferensi sebagai fakta terverifikasi.

### Affiliate Threads dan Facebook

Sumber (`app.js`, sekitar 1839–2143; `scripts.js`, sekitar 562–856): otomatis dan manual; link produk biasa berbeda dari link affiliate; deskripsi produk opsional; deteksi metadata dan info produk; nama dapat diperbaiki. Otomatis mengupayakan **lima pilihan post AI**, analisis angle, alasan/target/insight jika ada, acak ulang. Manual **Semua formula memilih delapan angle** melalui `AUTO_FORMULAS(hasPrice, seed, 8)` (`app.js:2042`); bukan seluruh 22 angle sekaligus. Otomatis memakai pemilihan default lima. Untuk satu angle khusus (`app.js:2034`), sumber menjalankan generator tiga kali dengan seed berbeda, lalu menggabungkan dan mendeduplikasi berdasarkan teks post (`posts.join`), bukan jumlah angle atau reply. Targetnya tiga percobaan variasi; jumlah hasil unik dapat lebih sedikit bila teks post sama. Jumlah 22 adalah pilihan angle yang tersedia, bukan jumlah hasil Semua formula.

Dua puluh dua angle: 3 alasan; kesalahan waktu beli; ekspektasi vs realita; cocok buat siapa; hal kecil yang ngaruh; ide kado; tips pakai; opini; yang sering ditanya; rutinitas harian; obrolan sama teman; kata pembeli; dulu vs sekarang; hemat; nyesel baru tau; spill barang; pertanyaan obrolan; review jujur; cerita mini; hitung harga; jawaban pencarian; utas 4 post.

Isian manual: masalah (120), pengalaman (300), deskripsi/keunggulan (6000), harga (30), kekurangan (100), niche, tone, penempatan link di post atau balasan/komentar pertama; angle dan isi otomatis dari info produk dengan AI. Link biasa dan affiliate masing-masing maksimum 2000; nama maksimum 120. Mode otomatis memiliki deskripsi 6000 tersendiri. Target mencakup pembedaan field yang disembunyikan menurut mode, reset, busy/error/cancel, alternatif template dan versi AI opsional tiga versi.

Hasil per pilihan: nama angle/alasan, post atau utas, reply/komentar link, counter, salin bagian/semua, simpan galeri, rekomendasi terbaik, tag/hashtag, status affiliate dan tips. Threads ≤500/post dan satu tag; Facebook memiliki heuristik 1–3 hashtag, baris pendek dan ringkasan awal. Skor adalah **heuristik pola teks**, bukan prediksi atau jaminan viral; jangan menyajikannya sebagai hasil algoritme platform. Sumber menyediakan batal/pakai template dan jalur fallback; implementasi lokal harus memberi label template manual/non-AI dengan jelas, termasuk ketika AI gagal. Tidak boleh menyebut template sebagai keluaran Gemini.

### Galeri

Sumber (`app.js`, sekitar 1184–1265): semua/teks/favorit untuk mode ini; filter media bersyarat. Kartu membuka modal detail, judul/waktu/isi, favorit, salin, lanjutkan, hapus dengan konfirmasi dan tutup. Lanjutkan mempertahankan konteks hasil/tool/produk sejauh yang terlihat. Pagination berbasis cursor `before` dan tombol Muat lagi ditampilkan jika respons memuat sedikitnya 40 item; **40 adalah ambang frontend yang teramati**, bukan kontrak backend yang telah dibuktikan. Uji koleksi >40 untuk duplikasi, kehilangan, filter dan penghapusan.

## Hasil implementasi dan validasi final revisi

Temuan yang ditutup dan batas yang tersisa diringkas dalam [matriks terbaru](parity-matrix.md). Snapshot audit awal yang masih menyebut kontrol/font/detail/modal belum tersedia telah disusul perubahan ini.

Implementasi menyediakan panel key dan profil delapan field, empat operasi Gemini, kontrol format/panjang, story/stiker, planner, pembaca link/ringkasan, detail produk, 22 angle affiliate, delapan pilihan manual, lima otomatis/tiga versi AI manual, skor struktur transparan, galeri dan teleprompter. Font Plus Jakarta Sans dibundel dengan lisensi OFL. Tidak menyalin source upstream ke implementasi atau repo.

49/49 tes root, check dan build lulus. Tes jaringan memakai mock; SQLite lokal menguji isolasi pemilik/CAS. Browser lokal memverifikasi key uji palsu yang tersamarkan/bertahan reload/dihapus, carousel10 slide dan pemulihan hasil, galeri/modal/favorit, rencana tujuh hari tanpa topik, reader deskripsi→harga45000→produk/detail→affiliate, serta delapan kartu manual dengan penilaian struktur. Teleprompter cermin/Escape dan navigasi seluler aktual375 juga diperiksa. Tidak menguji penghapusan data produksi atau logout sesi pengguna.

Deployment aplikasi `1c75acb3-59b9-4848-8de9-271c65ba3b45` tersedia pada custom domain. Panel key terlihat dan Muat dari cloud berhasil dengan sesi CMS yang sudah ada. Probe anonim: health/editorial200, state/AI/product-link401. CMS tidak berubah; bootstrap tetap dicabut. Hasil GitHub Actions terikat commit dan dicatat di deployment, bukan disimpulkan dari hasil lokal.

## Pertanyaan penerimaan yang masih terbuka

- Key Gemini nyata belum dimasukkan di Arenka Labs. Sukses AI, error provider nyata, pengaruh semua gaya dan auto-save setelah reload masih harus diuji melalui UI dengan key pengguna, tanpa menyalinnya ke chat.
- Backend/model/prompt privat sumber tidak tersedia. Teks template, penilaian struktur, model lokal dan metode pagination mandiri tidak diklaim identik dengan sumber. Sumber memakai cursor/Muat lagi; lokal memakai halaman40.
- Belum ada perbandingan berpasangan semua format×jenis×panjang atau kesamaan piksel. Ikon, detail layout dan kalimat tertentu masih berbeda. Seluruh22 angle terdaftar dan diimplementasikan; semua kombinasinya belum diuji manual di browser.
- Koleksi galeri >40, dua akun produksi, seluruh keyboard/transisi, seluruh perangkat, serta aksesibilitas otomatis belum diuji. Smoke test375 bukan sertifikat seluruh mobile lulus.
- Metadata marketplace yang dibaca adalah informasi penjual yang belum diverifikasi. Halaman login/captcha ditolak; situs dapat membatasi pembacaan. Tidak boleh mengarang nama/harga/ulasan saat gagal.

Dengan batas tersebut, audit lengkap tersedia dan gap utama sudah diimplementasikan, tetapi **penerimaan sama persis belum selesai**. Langkah berikutnya adalah pengguna memasukkan key sendiri melalui Akun → Gemini API key → Simpan kunci → Tes kunci, kemudian menguji hasil AI dan mengoreksi delta yang ditemukan. Setup CMS tidak diulang.