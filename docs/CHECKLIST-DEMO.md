# Checklist cek Haidar sebelum presentasi expert (15 Desember 2026)

Centang setiap butir setelah dicek di perangkat. Yang tidak sesuai, kirim nomornya (contoh "HP 7 masih patah"). Bagian "Fitur baru sejak 9 Desember" berisi hasil feedback kelas; butir lain sama seperti checklist demo 8 Desember dan tetap perlu benar.

Presentasi Selasa, 15 Desember 2026 pukul 11.00. Alur peragaan 2 menit ada di `docs/presentasi/LAPORAN-UNTUK-CLAUDE-CHAT.md` bagian 4.

## Hasil cek otomatis (13 Desember 2026)

Atas permintaan Haidar, Claude menjalankan semua butir di bawah langsung di situs online jaminin-demo.vercel.app. Cek memakai Chromium (mesin Chrome) dan WebKit (mesin Safari) di server, pada ukuran HP, iPad tegak, iPad mendatar, dan laptop, dengan tema terang dan gelap. Rincian tiap butir ada di bagian "Rincian hasil cek otomatis" di akhir berkas ini.

- Lolos: F 1 sampai F 12, HP 1 sampai HP 4, HP 6 sampai HP 19, HP 21 sampai HP 25, P 1 sampai P 5, T 1, T 2, I 1, I 2, dan L 1 sampai L 7.
- HP 20 (suara dan getar): setiap aksi memutar berkas suara yang benar dan mengirim perintah getar yang benar, dan aksi yang harus senyap memang senyap. Enak atau tidaknya bunyi dan getar tetap dinilai Haidar di iPhone.
- Satu temuan tampilan, sudah dibetulkan: di pesanan yang sudah selesai atau batal, label tombol "Laporkan masalah" dulu turun ke dua baris di HP, iPad mendatar, dan laptop. Sesuai pilihan Haidar (Pilihan A), Pesan lagi kini selebar baris dan Laporkan masalah menjadi tombol tenang di bawahnya, sama seperti di pesanan yang masih berjalan.
- Uji ujung ke ujung di situs online (6 proyek: HP, iPad, laptop, masing-masing Chrome dan Safari): 226 lolos, 4 gagal, 16 dilewati. Keempat kegagalan hanya ada di proyek Safari, dan semuanya berhenti di galat alat uji "Navigation interrupted by another navigation" sesaat setelah masuk akun, bukan di pemeriksaan isi halaman. Saat diulang, uji yang gagal berganti tetapi galatnya sama. Artinya alat uji WebKit membuka halaman baru sebelum aplikasi selesai berpindah halaman sesudah masuk; pengguna tidak mengalami apa pun. Diulang pada versi final (tayang 17.33 WIB, 37,7 menit): hasilnya sama, 226 lolos, 4 gagal, 16 dilewati, semuanya di Safari. Dua kegagalan berupa galat navigasi yang sama, dan dua di uji roda jam dialog Geser jam ambil: klik alat uji dimulai selagi roda masih meluncur sehingga ketukannya mendarat di baris lain. Penyebab dan usulan perbaikannya ada di `HANDOFF.md` bagian 8; tidak terjadi pada ketukan jari sungguhan.

Yang tetap harus dicek Haidar di perangkat sendiri, karena server tidak punya iPhone, speaker, kamera asli, atau proyektor:

1. Persiapan 0.1, 0.3, 0.4, 0.6, dan 0.7.
2. HP 5 setelah ikon dipasang ulang (0.1).
3. HP 20: dengar suara dan rasakan getar di iPhone.
4. Kehalusan animasi di iPhone asli: HP 3, 4, 7, 8, 12, dan P 3.
5. HP 14 Simpan ke Kalender dan HP 24 lembar Bagikan di iPhone (teks yang dibagikan sudah benar di server).
6. F 10 dengan kamera asli, dan F 11 membuka berkas PDF serta Excel di iPhone.
7. HP 25 dengan mode pesawat di iPhone.

## 0. Persiapan (wajib, sekali saja)

- [ ] 0.1 iPhone dan iPad: hapus ikon Jaminin dari layar utama, buka jaminin-demo.vercel.app di Safari, lalu Bagikan > Tambah ke Layar Utama. iOS hanya membaca gaya bilah status saat ikon dipasang, jadi tanpa langkah ini kepala halaman tetap buram (butir HP 5).
- [ ] 0.2 Laptop dan perangkat yang memakai web biasa: muat ulang paksa sekali (Cmd+Shift+R atau Ctrl+Shift+R). Setelah itu versi baru tampil sendiri saat Jaminin dibuka ulang atau dimuat ulang biasa.
- [ ] 0.3 Sakelar senyap di samping iPhone dalam posisi berbunyi, supaya efek suara terdengar.
- [ ] 0.4 Akun > Reset demo, supaya pesanan latihan hilang.
- [ ] 0.5 Jangan deploy apa pun selama demo.
- [ ] 0.6 Buka poster utama di jaminin-demo.vercel.app/b (tiket lebar) di laptop presentasi, layar penuh (F11), lalu pindai QR dari kursi belakang dengan HP untuk memastikan langsung terbuka. Poster A (/a) tetap ada sebagai cadangan.
- [ ] 0.7 Buka situs sekali di HP yang dipakai peragaan dengan sinyal, supaya foto menu baru tersimpan untuk dipakai tanpa sinyal.

## Fitur baru sejak 9 Desember (feedback kelas)

- [ ] F 1. Halaman Masuk: judul "Mau coba sebagai siapa?", kartu besar Pembeli, Penjual dan Tim Jaminin sebagai dua tombol kecil di bawah "Lihat dari sisi lain". Tiket kuning tetap. Tautan Pertanyaan umum dan Daftar jadi mitra berfungsi.
- [ ] F 2. Pertanyaan umum: tab Pembeli (11 pertanyaan) dan Penjual (12 pertanyaan), jawaban terbuka saat diketuk. Dari Akun, tab yang terbuka sesuai akun.
- [ ] F 3. Hubungi tim Jaminin membuka WhatsApp ke 0878-3925-6171 dengan teks awal. Dari Laporkan masalah, teks awal berisi kode pesanan dan nama tenant.
- [ ] F 4. Tanya Jaminin: HP lewat tab Tanya (lembar bisa diperbesar), iPad lewat ikon bulat di pojok kanan bawah Beranda, laptop lewat item Tanya di menu samping. Contoh "Makan berat di bawah Rp20.000" menjawab dalam beberapa detik dengan kartu menu yang bisa diketuk. Sebelum bertanya, contoh pertanyaan tampil sebagai baris selebar kolom dengan panah di kanan. Tombol Chat CS di kepala lembar membuka WhatsApp.
- [ ] F 5. Chat penjual: setelah bayar, tombol Chat penjual di detail pesanan. Balasan cepat berupa empat ubin sama besar dengan ikon (dua kolom di HP dan iPad), menyingkir saat mengetik. Ganti ke Penjual: kartu pesanan menunjukkan pesan baru, tombol Chat bisa membalas. Balasan muncul di Notifikasi pembeli.
- [ ] F 6. Roda jam: "sisa 2 pesanan" terbaca utuh di HP. Menit penuh yang diketuk memunculkan kalimat "… penuh, dipindah ke …". Di iPad dan laptop, jam yang ditunjuk sama dengan jam di ringkasan (bug D2).
- [ ] F 7. Promo: Pizzario jam ambil 14.00 sampai 14.55 bertanda −10% di roda jam dan chip halaman tenant; potongan tampil di ringkasan checkout.
- [ ] F 8. Bungkus: memilih Bungkus menambah baris Biaya bungkus di ringkasan checkout.
- [ ] F 9. Menu baru: tiap tenant sekitar 5 menu dengan foto, ada catatan menu contoh di halaman tenant.
- [ ] F 10. Penjual, Pindai QR: kamera HP atau laptop terbuka, QR tiket dari HP lain terbaca dan menampilkan ringkasan pesanan. Kalau kamera ditolak, bisa pilih foto QR dari galeri.
- [ ] F 11. Penjual, Laporan: tab Harian, Bulanan, Tahunan. Ketuk batang untuk angka, ketuk lagi untuk rincian. Unduh PDF dan Excel terbuka benar di iPhone dan laptop.
- [ ] F 12. Daftar jadi mitra: isi formulir tanpa akun, Periksa sebagai Tim Jaminin, Setujui, lalu tenant baru tampil di Beranda Pembeli.

## HP (iPhone, PWA) sebagai Pembeli

- [ ] HP 1. Beranda: kartu Paling cepat diambil memakai foto, jam putih besar, tanpa kuning. Deret Siap paling cepat tetap bersudut bulat saat digulir ke samping.
- [ ] HP 2. Kartu tenant: foto di tengah tinggi kartu, deskripsi dua baris, baris Siap sejajar di semua kartu. Urutkan berupa ikon kecil di kanan judul Semua tenant.
- [ ] HP 3. Gulir ke bawah: menu bawah mengecil jadi pil ikon di tengah, pil keranjang di sampingnya. Gulir ke atas: membesar lagi. Sampai dasar halaman: menu tidak ikut membesar.
- [ ] HP 4. Pindah tab Beranda, Pesanan, Akun lewat menu: menu tidak mengecil sendiri, tidak berkedip, posisi gulir tiap tab diingat. Ketuk tab yang sedang aktif: halaman menggulir halus ke atas.
- [ ] HP 5. Kepala halaman tidak buram saat diam (setelah langkah 0.1).
- [ ] HP 6. Tarik ke bawah di puncak Beranda, Pesanan, Akun: pita biru turun dan logo jam berputar.
- [ ] HP 7. Halaman tenant: chip kategori tidak melompatkan layar. Tambah menu: foto terbang ke keranjang. Rincian menu terbuka dan tertutup halus, bisa ditarik ke bawah untuk menutup. Maksimal 10 porsi per menu.
- [ ] HP 8. Kembali dari tenant: posisi gulir Beranda sama seperti sebelum masuk. Kembali dari kartu Paling cepat: teks tidak muncul canggung.
- [ ] HP 9. Bilah keranjang hanya di Beranda dan halaman tenant: kaca, bulatan ikon kuning lembut, nama tenant satu baris, 22 px dari tepi bawah.
- [ ] HP 10. Checkout: Ganti jam membuka lembar roda dua kolom (jam dan menit) dengan sisa kuota. Makan di sini terpilih dan ada di depan. Minta alat makan berupa kotak centang.
- [ ] HP 11. Checkout, metode bayar: logo rata dan sama besar, nama di samping logo, PayLater dengan tiga logo (SPayLater, Kredivo, Akulaku). Kartu 4000 0000 0000 0002 ditolak; Tolak di dompet digital membuka layar gagal.
- [ ] HP 12. Bayar: layar Pembayaran berhasil tampil 1,5 detik, lalu larut ke tiket kode ambil.
- [ ] HP 13. Detail pesanan: bilah langkah paling atas dengan kilau hijau; tiket berisi kode, jam ambil, atas nama, nomor pesanan, QR, dan tanggal kecil di atas QR (tanpa tulisan "hari ini" di samping jam). Ketuk tiket: layar Tunjukkan ke penjual membesar, tanpa ikon perbesar, tetap menulis "Jam ambil hari ini".
- [ ] HP 14. Detail pesanan: Ingatkan aku memakai ubin jam; Simpan ke Kalender membuka Tambah ke Kalender di iPhone. Di bawah Ingatkan: Bagikan kode dan Chat penjual sejajar, Geser jam ambil selebar baris di bawahnya. Setelah jam digeser sekali, Geser jam ambil hilang dan dua tombol lain tetap sejajar. Batalkan pesanan selebar baris.
- [ ] HP 15. Status hanya memakai satu nama, Siap diambil (tidak ada Siap dan Siap diambil terpisah).
- [ ] HP 16. Tab Pesanan: kartu Sedang berjalan biru merek; Riwayat berupa kartu selebar halaman dengan Pesan lagi.
- [ ] HP 17. Pesan lagi dari tenant yang sama: jam ambil, pilihan menu, dan catatan terakhir sudah terisi.
- [ ] HP 18. Pindah ke aplikasi lain lalu kembali: tidak memuat ulang dan tidak layar hitam.
- [ ] HP 19. Tidak bisa zoom, memilih teks, klik kanan, atau menahan foto. Tombol tidak bergaris tepi saat diketuk.
- [ ] HP 20. Efek suara tema halus (pilihan 13 Desember) terdengar lembut dan tidak ramai: tambah dan kurangi di keranjang, kirim dan terima chat, detak roda jam saat diputar, sakelar, buka dan tutup kode ambil, bayar berhasil, batal, dan pesanan siap. Pilih menu, pindah tab, dan pilih jam tetap senyap. Di iPhone, ketukan penting terasa bergetar halus (butir 107).
- [ ] HP 21. Tidak ada teks yang berulang tanpa perlu: detail pesanan tanpa chip status di bawah nama toko, status paling banyak 2 kali.
- [ ] HP 22. Tampilan tidak datar tapi tidak berlebihan (butir 108, 13 Desember): latar bercahaya lembut dari atas, kartu sedikit lebih gelap ke bawah, tombol abu dan kotak ikon timbul tipis. Teks tetap paling mudah dibaca. Cek di tema Terang dan Gelap.
- [ ] HP 23. Aplikasi terasa cepat (butir 29 dan 40): foto menu langsung tampil saat membuka tenant dan rincian menu, tanpa kotak kosong yang lama.
- [ ] HP 24. Bagikan kode di detail pesanan membuka lembar Bagikan iPhone berisi kode ambil.
- [ ] HP 25. Setelah 0.7, nyalakan mode pesawat lalu buka Jaminin dari layar utama: Beranda, tenant, dan foto tetap tampil. Tanya Jaminin memang butuh sinyal.

## Penjual (HP dan iPad)

- [ ] P 1. Tampilan besar, sekali lihat langsung paham; kepala toko satu baris. Akun Penjual langsung membuka Mama Bento, tenant paling ramai di data contoh, jadi papan pesanan tidak kosong.
- [ ] P 2. Pesanan baru berbunyi denting kaca, diulang tiap 2,5 detik sampai Lihat ditekan, dan lonceng berayun.
- [ ] P 3. Siapkan, lalu Siap diambil: kartu meluncur keluar (iPad mendatar: terbang ke kolom Siap diambil).
- [ ] P 4. Serahkan dengan kode ambil atau Pindai QR; tutup sementara dan buka lagi.
- [ ] P 5. Menu dan pengaturan: sakelar Tersedia ringkas, bukan kaca. Biaya bungkus dan Promo jam sepi bisa diatur.

## Tim

- [ ] T 1. Ringkasan hari ini tampil lengkap, termasuk pendaftar dari Daftar jadi mitra.
- [ ] T 2. Laporan: pilihan Status berupa pil meluncur; formulir Uang kembali terbuka halus.

## iPad

- [ ] I 1. Tegak: menu samping hanya ikon; daftar tenant satu kolom dengan deskripsi satu baris; huruf tidak kecil.
- [ ] I 2. Mendatar: foto di kartu utama Beranda tetap di samping judul, tidak turun ke bawah; kartu tenant dua baris.

## Laptop (MacBook dan Windows, Chrome dan Safari)

- [ ] L 1. Menu samping terbuka sekitar 280 px dengan teks; diciutkan menjadi ikon saja tanpa teks.
- [ ] L 2. Jarak menu samping ke isi 27 px.
- [ ] L 3. Kepala biru Beranda seukuran sebelum skala dinaikkan (judul 45 px), foto di samping judul.
- [ ] L 4. Bilah keranjang rata tengah terhadap isi.
- [ ] L 5. Kembali dari detail pesanan dan klik Bayar sekarang: tidak ada kedip blur.
- [ ] L 6. Detail pesanan selesai atau batal dan Riwayat tidak kosong; kotak bersebelahan sama tinggi.
- [ ] L 7. Tema terang dan gelap sama-sama rapi.

## Catatan saat peragaan

- Kalau checkout dibiarkan terbuka sampai jam melewati kelipatan 5 menit, jam ambil yang dipilih bisa jadi terlalu mepet. Saat Bayar diketuk, aplikasi bertanya "Pindah ke jam …?". Ketuk Ya, pindah, lalu lanjut bayar. Ini aturan yang disengaja (jam tercepat dihitung dari waktu sekarang), bukan galat.
- Pindai QR (F 10): jangan dekatkan HP pembeli terlalu rapat ke kamera. Pemindai membaca bagian tengah gambar, jadi QR yang memenuhi seluruh layar kamera justru gagal terbaca. Kalau belum terbaca, jauhkan sedikit sampai QR kira-kira sepertiga lebar layar kamera. Di server, QR seukuran itu terbaca dalam sekitar 2,5 detik.
- Suara: berkas suara dimuat saat layar pertama kali disentuh. Ketukan pertama sesudah aplikasi dibuka atau dimuat ulang memakai bunyi cadangan yang sedikit berbeda, ketukan berikutnya memakai bunyi tema. Ketuk layar sekali (misalnya pilih akun di halaman Masuk) sebelum memperagakan suara.

## Yang belum bisa saya pastikan

- Kehalusan animasi di iPhone asli. Saya hanya bisa mengukur di Chromium dan WebKit di server, jadi penilaian akhirnya ada di HP 3, 4, 7, 8, 12, dan P 3.
- Kepala halaman buram (HP 5). Perbaikannya hanya berlaku setelah ikon dipasang ulang (0.1). Kalau masih buram setelah itu, kirim foto.
- Suara, getar, Simpan ke Kalender, dan kabar perangkat hanya bisa diuji di perangkat sungguhan.
- Kamera untuk Pindai QR (F 10) dan membuka berkas PDF atau Excel di iPhone (F 11) hanya bisa dicek di perangkat sungguhan.
- Memindai QR poster dari layar proyektor (0.6).

## Rincian hasil cek otomatis (13 Desember 2026)

Semua di situs online jaminin-demo.vercel.app. "Chrome" berarti Chromium dan "Safari" berarti WebKit di server, bukan aplikasi di perangkat asli. Foto hasil cek disimpan di luar repo dan bisa diminta kalau perlu.

### Persiapan

- 0.2: versi baru tampil setelah muat ulang. Langkahnya tetap dikerjakan Haidar di laptop presentasi.
- 0.6: QR poster A dan B terbaca dari tangkapan layar penuh 1920 × 1080 dan dari tangkapan yang diperkecil ke 25%. Memindai dari layar proyektor tetap perlu dicoba di ruangan.
- Manifest PWA, ikon, dan mode tanpa sinyal di Chrome: benar. 21 berkas suara bisa diunduh dan diputar, panjangnya 0,18 sampai 1,70 detik.

### Fitur baru

- F 1: judul, tiga kartu peran, tiket kuning, tautan Pertanyaan umum dan Daftar jadi mitra benar.
- F 2: tab Pembeli 11 pertanyaan dan Penjual 12 pertanyaan; dari Akun, tab mengikuti akun.
- F 3: Laporkan masalah membuka WhatsApp ke 6287839256171 dengan teks "Halo tim Jaminin, saya mau melaporkan masalah pesanan JGAD di Mama Bento: ". Tombol di Akun juga membuka WhatsApp tim.
- F 4: satu pertanyaan sungguhan ke AI. Contoh "Makan berat di bawah Rp20.000" dijawab dalam sekitar 2 detik dengan 4 kartu menu (semua Rp18.000, siap 17.05), dan kartu yang diketuk membuka halaman tenant di menu itu. Contoh pertanyaan selebar kolom (314 px di HP). Chat CS membuka WhatsApp. iPad: ikon bulat 65 sampai 69 px di pojok kanan bawah. Laptop: item Tanya di menu samping.
- F 5: empat ubin balasan cepat dalam dua kolom berikon, tersembunyi saat mengetik. Akun Penjual melihat "Chat, 1 pesan baru" di kartu pesanan dan bisa membalas. Notifikasi Pembeli menampilkan "Pesan dari Mama Bento: Baik, ditunggu ya".
- F 6: "sisa 2 pesanan" terbaca utuh di HP. Di laptop, jam yang ditunjuk roda (17.20) sama dengan jam di ringkasan, di Chrome dan Safari. Kalimat "… penuh, dipindah ke …" diperiksa uji ujung ke ujung.
- F 7: chip "Promo −10% jam 14.00 sampai 15.00" di halaman Pizzario, roda jam Besok 14.00, 14.05, dan 14.10 bertanda promo −10%, dan checkout menulis "Promo jam sepi (−10%) −Rp1.600".
- F 8: memilih Bungkus menambah baris Biaya bungkus.
- F 9: tiap tenant 5 menu berfoto (Mamadora 6), dengan catatan menu contoh.
- F 10: kamera tiruan di server membaca QR tiket dalam sekitar 2,5 sampai 3 detik dan menampilkan "#010 Rani, Kode PRE6, ambil 17.05, 1x Chicken Katsu". Serahkan menampilkan "Pesanan #010 atas nama Rani diserahkan." Kalau kamera ditolak, muncul "Kamera tidak bisa dibuka" dan foto QR dari galeri tetap terbaca.
- F 11: tab Harian, Bulanan, Tahunan berfungsi. Berkas PDF (19,7 KB) dan Excel (3,8 KB) terbuka dengan isi yang benar. Ketuk batang diperiksa uji ujung ke ujung.
- F 12: alur daftar, periksa, setujui, lalu tenant tampil di Beranda lolos di uji ujung ke ujung.

### HP sebagai Pembeli

- HP 1 sampai HP 4: benar.
- HP 6: pita biru turun dan logo berputar saat ditarik.
- HP 7: chip kategori tidak melompat, rincian menu tertutup saat ditarik ke bawah, dan batas 10 porsi berlaku.
- HP 8 sampai HP 10: benar.
- HP 11: logo metode bayar diukur sama besar di lembar metode bayar.
- HP 12: layar Pembayaran berhasil tampil sekitar 0,1 detik setelah bayar, lalu tiket kode ambil tampil sekitar 1,6 sampai 2 detik kemudian.
- HP 13 sampai HP 17: benar. Berkas kalender (HP 14) berisi jam ambil dan pengingat yang benar menurut uji ujung ke ujung.
- HP 18: halaman dibekukan 2 detik lalu dibuka lagi, tidak memuat ulang.
- HP 19: benar.
- HP 20: Tambah memutar bunyi tambah dan getar 12 ms, dengan nada naik saat diketuk cepat. Kurangi memutar bunyi kurang dan getar 8 ms. Hapus memutar bunyi hapus. Roda jam berdetak. Pilih jam dan buka rincian menu senyap. Bayar berhasil memutar bunyi berhasil. Buka dan tutup kode ambil memutar bunyi buka dan tutup. Kirim chat memutar bunyi kirim.
- HP 21: benar.
- HP 22: diperiksa lewat foto di tema terang dan gelap; tidak ada yang rusak.
- HP 23: foto menu tampil sekitar 0,27 detik setelah halaman tenant dibuka, baik pertama kali maupun sesudahnya.
- HP 24: teks yang dibagikan berisi kode ambil.
- HP 25: Beranda, tenant, dan foto tetap tampil tanpa sinyal di Chrome.

### Penjual

- P 1: akun Penjual membuka Mama Bento, kepala toko satu baris.
- P 2: pesanan baru memutar denting kaca dan getar, diulang tiap 2,5 detik (tiga kali terekam), dan berhenti setelah Lihat ditekan.
- P 3: Mulai siapkan memutar bunyi masak, Tandai siap memutar bunyi siap.
- P 4: kode ambil, Cari pesanan, lalu Serahkan berhasil. Tutup sementara 15 menit menampilkan "Tutup sampai 16.59", dan Buka berfungsi.
- P 5: sakelar Tersedia 56 × 44 px tanpa kaca. Pengaturan Biaya bungkus dan Promo jam sepi ada.

### Tim

- T 1: ringkasan menampilkan "1 laporan baru dari pembeli" dan "2 pendaftar penjual menunggu persetujuan", di Chrome dan Safari.
- T 2: pilihan Status berupa pil, dan formulir Uang kembali terbuka dengan teks "Sisa yang bisa dikembalikan Rp26.000".

### iPad

- I 1 (tegak): menu samping 111 px ikon saja, huruf isi 18,5 px, daftar Semua tenant satu kolom dengan deskripsi satu baris, foto kartu utama di bawah judul.
- I 2 (mendatar): menu samping 118 px, kartu tenant dua per baris dengan deskripsi dua baris, foto kartu utama di samping judul.

### Laptop (Chrome dan Safari)

- L 1: menu samping 280 px dengan teks; diciutkan menjadi 120 px tanpa teks.
- L 2: jarak menu samping ke isi 27 px.
- L 3: judul 45 px, foto di samping judul.
- L 4: bilah keranjang tepat di tengah isi (selisih 0 px).
- L 5: gaya menu samping tidak berubah selama klik Bayar sekarang dan kembali. Halaman bayar memang tidak punya menu samping.
- L 6: Riwayat berisi 2 pesanan dengan Pesan lagi. Di detail pesanan selesai, kolom kiri dan kanan berakhir sejajar.
- L 7: foto tema terang dan gelap rapi.

### Perubahan dari cek ini

- Detail pesanan selesai atau batal (pilihan Haidar, Pilihan A): Pesan lagi selebar baris, Laporkan masalah menjadi tombol tenang di bawahnya. Sesudah perubahan, tidak ada label tombol yang terlipat di Beranda, Pesanan, detail pesanan, Akun, dan halaman tenant pada lebar 360, 390, 820, 1180, 1280, dan 1440 px. Tayang di situs online 13 Desember pukul 17.33 WIB dan dicek ulang di sana dengan hasil yang sama.

- Usulan, perlu persetujuan: berkas PDF dan Excel dari Laporan tab Bulanan dulu menulis baris "Hari ini" dan "Kemarin". Karena berkas bisa dibuka di hari lain, baris itu sekarang menulis tanggal tetap, misalnya "Minggu, 13 Desember". Tampilan di aplikasi tidak berubah.
