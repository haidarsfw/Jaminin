# Audit sistem, alur, dan UX Jaminin

Tanggal: 28 November 2026. Lingkup: mesin aturan demo (`src/demo`), alur pembeli, penjual, dan tim, serta perbandingan dengan aplikasi pesan-ambil besar. Tampilan visual belum termasuk; itu tahap berikutnya.

## Ringkasan

Mesin aturan sudah sesuai rumus PRD dan teruji: jam tercepat, kuota per jam ambil, batas bayar 5 menit, batal dan uang kembali, nomor urut, dan kode ambil. Kelemahan terbesar ada di alur. Memesan butuh 7 ketukan karena keranjang dan checkout terpisah. Jam ambil dipilih dari satu daftar berisi ratusan baris. Beberapa fitur P0 di PRD juga belum ada. Semua itu sudah diperbaiki. Hasilnya: memesan menu tanpa pilihan cukup 5 ketukan, jam ambil dipilih dalam dua langkah, dan delapan fitur P0 yang tadinya hilang sekarang ada.

## Cara audit

1. Membaca ulang PRD bagian 5 sampai 18 dan mencocokkan setiap kriteria terima P0 dengan kode.
2. Membaca seluruh mesin (`engine.ts`, `rules.ts`, `store.ts`, `seed.ts`) dan semua halaman, mencari kasus tepi, pesan galat yang membingungkan, dan langkah yang bisa dipangkas.
3. Riset praktik aplikasi besar: Starbucks, McDonald's, Chipotle, Uber Eats, DoorDash, GoFood, GrabFood, Too Good To Go, ditambah riset Baymard Institute untuk situs pesan antar.
4. Menguji ulang setiap perubahan: 38 uji unit dan 21 uji ujung ke ujung (7 alur di HP, iPad, dan laptop).

## Perbandingan dengan aplikasi besar

### Jumlah langkah memesan

Sebelumnya: beranda, tenant, menu, tambah, bilah keranjang, halaman keranjang, tombol "Pilih jam ambil", checkout, bayar, lalu bayar sekarang. GrabFood dan GoFood menggabungkan keranjang dengan halaman ringkasan pesanan, dan menu tanpa pilihan bisa ditambah langsung dari daftar.

Sekarang Jaminin mengikuti pola itu. Untuk Chicken Katsu di Mama Bento: buka tenant, Tambah, bilah keranjang, Bayar, Bayar sekarang. Itu 5 ketukan, dan jam tercepat sudah terpilih otomatis. Langkah "Bayar sekarang" tetap ada karena demo menirukan QRIS. Di GoFood, langkah ini diganti PIN GoPay.

### Memilih jam ambil

Baymard menemukan bahwa daftar jam yang sangat panjang, roda gulir ganda, dan menu tarik-turun biasa membuat orang kesulitan di situs pesan antar dan takeout. Pemilih jam Jaminin dulu berupa satu menu tarik-turun dengan sekitar 170 pilihan. Sekarang pemilihannya dua langkah: pilih jam dulu (11.00, 12.00, dan seterusnya), lalu pilih menit tiap 5 menit. Setiap tombol menampilkan sisa kuota atau tulisan "penuh". Jam penuh tetap bisa diketuk, dan aplikasi langsung menawarkan jam berikutnya. Ini sesuai PRD B07.

Chipotle memakai jarak 15 menit antarjam ambil. Jaminin memakai 5 menit dengan sisa kuota yang terlihat, jadi lebih rapat dan lebih jujur soal kapasitas dapur.

### Jam istirahat kuliah

PRD meminta enam tombol cepat sesuai jeda kuliah BINUS @Bekasi: 09.05, 11.05, 13.05, 15.05, 17.05, dan 19.05. Sebelumnya beranda memakai daftar tiap 15 menit. Sekarang tombol jeda tampil di beranda. Kartu tenant langsung menunjukkan "Bisa diambil 11.05, sisa 2" atau "Penuh di 11.05", dan jam itu terbawa ke checkout. Inilah pembeda Jaminin dari GoFood dan GrabFood, jadi harus paling terlihat.

### Status pesanan dan kepercayaan

Kritik desain Too Good To Go (2026) menyebut pembeli bingung karena aplikasi tidak menunjukkan apakah penjual sudah menerima, mulai menyiapkan, atau sudah siap. Studi pengguna Starbucks juga melaporkan rasa yakin naik saat perkiraan waktu diganti tampilan kemajuan. Jaminin sudah menampilkan empat tahap dengan jamnya, hitung mundur ke jam ambil, dan kode ambil besar. Yang baru: tombol "Bagikan kode" untuk teman yang mengambilkan, "Geser jam ambil" sekali sebelum disiapkan, dan "Pesan lagi" untuk pesanan yang sudah selesai atau batal.

### Aturan batal

GoFood tidak mengizinkan batal untuk pesanan ambil sendiri setelah dipesan. Too Good To Go mengizinkan batal paling lambat 2 jam sebelum waktu ambil. Jaminin lebih ramah: pembeli boleh batal dengan uang kembali penuh selama penjual belum mulai menyiapkan, dan boleh batal lagi tepat di jam ambil kalau pesanan belum siap. Aturan ini sudah sesuai PRD dan tidak diubah.

### Waktu bayar habis

Sebelumnya isi keranjang hilang saat waktu bayar 5 menit habis. PRD 6.4 meminta isi keranjang tetap ada. Sekarang tombol "Pilih jam lagi" mengembalikan isi pesanan ke keranjang dan membuka checkout dengan jam yang sama kalau masih ada.

### Sisi penjual

Aplikasi Uber Eats Orders punya mode sibuk, jeda menerima pesanan, dan tanda menu habis. Layar dapur (KDS) dari Toast dan Epson mewarnai tiket menurut umurnya. Jaminin sekarang punya:

- sakelar "Terima pesanan baru" untuk tutup sementara (PRD J07);
- pengaturan kuota per jam ambil dan batas waktu pesan (J10, J11), yang langsung mengubah jam yang ditawarkan ke pembeli;
- tanda "Mulai siapkan sekarang" saat jam ambil dikurangi lama menyiapkan sudah tiba, dan "Lewat jam ambil" kalau terlambat;
- info alat makan dan jam yang digeser di kartu pesanan;
- kabar saat pembeli menekan "Sudah saya terima", saat pesanan digeser, dan saat pendaftaran ditolak beserta alasannya.

Bunyi pesanan baru tetap berulang sampai penjual menekan "Lihat", sesuai PRD J03.

### Pengambilan

Too Good To Go meminta pembeli menggeser tombol di aplikasi di depan petugas. McDonald's memakai nomor pengambilan. Jaminin memakai nomor urut, kode ambil 4 karakter tanpa huruf yang mirip (0/O, 1/I/L), dan QR. Penjual mengetik kode untuk menyerahkan, atau mencari pesanan lewat kode. Pindai QR dengan kamera tidak dipasang karena demo memakai satu perangkat.

## Daftar perbaikan

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Keranjang | Halaman sendiri, lalu checkout | Menyatu dengan checkout; bilah keranjang langsung ke checkout |
| Tambah menu | Selalu lewat jendela rincian | Menu tanpa pilihan langsung bertambah dari daftar, lengkap dengan penghitung jumlah |
| Pilihan wajib | Galat di bawah jendela | Label "Wajib, pilih 1" di tiap kelompok; galat membawa ke kelompok yang terlewat |
| Beranda | Daftar jam tiap 15 menit | Enam tombol jeda kuliah (PRD B02) dan pencarian menu atau tenant (B30) |
| Jam ambil | Satu daftar sekitar 170 jam | Jam lalu menit, dengan sisa kuota dan tawaran jam berikutnya |
| Checkout | Tanpa alat makan, nama "Pembeli" tetap | Alat makan (B06), nama dari profil, metode bayar QRIS simulasi, menu habis ditandai dan bisa dihapus |
| Waktu bayar habis | Keranjang hilang | Isi pesanan kembali, tombol "Pilih jam lagi" |
| Status pesanan | Tanpa bagikan dan geser | Bagikan kode (B11), geser jam sekali (B14), pesan lagi (B28) |
| Pengingat | Tidak ada | Kabar sebelum jam ambil, 5, 10, atau 15 menit sesuai pilihan (B21) |
| Kabar di luar aplikasi | Tidak ada | Tombol "Nyalakan kabar" dan panduan pasang ke layar utama (B20) |
| Penjual | Hanya tandai habis | Tutup sementara (J07), kuota dan batas waktu pesan (J10, J11), tanda mulai siapkan |
| Tim | Penolakan tanpa kabar | Penjual menerima alasan penolakan (T01); angka diberi label data contoh |
| Data contoh | Tanpa jam penuh, tanpa foto | Dua jam penuh di Mama Bento untuk naskah demo menit 3:00; 29 foto stok berkredit |

## Yang sengaja belum masuk demo

Fitur ini ada di PRD sebagai P0, tetapi tidak dibuat di demo satu perangkat. Keputusannya perlu dari Haidar.

- Menu habis setelah dibayar, dengan pilihan ganti, hapus, atau batal, plus penyelesaian otomatis 10 menit (B15, J06, O04). Naskah demo menit 7:00 bisa memakai batal sebagai gantinya.
- Laporan masalah dan uang kembali manual oleh tim (B18, T02, T03).
- Tombol WhatsApp ke penjual (B17). Demo tidak punya nomor penjual asli.
- Simulator Bayar di perangkat lain (T04). Diganti tombol "Bayar sekarang" sesuai keputusan Haidar.
- Pindai QR dengan kamera (J05). Tidak bisa dipakai di satu perangkat.
- Jadwal buka mingguan dan tutup hari (J09, O05). Tenant buka 24 jam selama demo sesuai keputusan Haidar, jadi pesanan tidak pernah berstatus "tidak diambil".
- Pendaftaran tenant lengkap dan kelola menu penuh (J01, J08), rekening dan setoran otomatis terjadwal (J12, O06).

## Keterbatasan yang tersisa

- Data demo dibuat ulang setiap pergantian hari (WIB). Pesanan untuk besok yang dibuat malam ini ikut terhapus besok paginya.
- Tanpa server, kabar di luar aplikasi hanya muncul selama Jaminin masih terbuka di latar.
- Nama pengambilan bawaan akun Pembeli adalah "Pembeli". Bisa diganti di halaman Akun.
- Halaman checkout di HP masih panjang. Tombol bayar akan dibuat menempel di bawah layar saat perombakan tampilan.

## Putaran kedua

Tinjauan kode independen atas `src/demo`, `src/routes`, `src/lib`, `src/components`, dan `src/features` menemukan lima masalah. Semuanya sudah diperbaiki:

1. Saat jam yang dipilih penuh dan tawaran jam berikutnya jatuh di jam sesudahnya (contoh 11.55 penuh, ditawarkan 12.00), pemilih jam tetap menampilkan deretan jam 11, jadi pilihan baru tidak terlihat. Sekarang tampilan ikut pindah ke jam pilihan.
2. Mengetuk kabar di perangkat bisa gagal membuka halaman kalau jendela Jaminin belum dikendalikan service worker. Sekarang Jaminin membuka jendela baru sebagai cadangan.
3. Reset demo ikut menghapus nama pengambilan dan menit pengingat. Sekarang profil pembeli tetap tersimpan.
4. Jam jeda yang sudah lewat (contoh 09.05 saat sudah 10.00) masih menyaring kartu tenant. Sekarang jam itu diabaikan.
5. Hasil cari untuk menu yang habis membuka halaman tenant tanpa rincian menu. Sekarang tautannya hanya membuka halaman tenant, dan label "Habis" tetap terlihat.

Riset tambahan:

- Midtrans memakai batas bayar QRIS 15 menit secara bawaan dan tidak menyarankan di bawah 15 menit karena penjadwalnya kurang andal. Xendit memakai 48 jam untuk QR dinamis. PRD Jaminin memakai 5 menit supaya kuota jam ambil tidak tertahan lama. Untuk demo, 5 menit tetap dipakai. Untuk versi sungguhan, angka ini perlu dicocokkan dengan penyedia pembayaran.
- Panduan QRIS dari EBANX menyarankan hitung mundur di halaman bayar dan pilihan simpan QR di HP, karena pembeli tidak bisa memindai layarnya sendiri. Jaminin sudah menampilkan hitung mundur. Tombol "Bayar sekarang" menggantikan pemindaian selama demo.
- Uber Eats mengizinkan pesanan terjadwal sampai seminggu ke depan. Menurut sumber dari sisi penjual, DoorDash dan Uber Eats sering meneruskan pesanan terjadwal ke dapur sebagai pesanan biasa, beberapa saat sebelum jamnya. Jaminin membatasi ke hari ini dan besok sesuai PRD, dan papan penjual menampilkan pesanan per jam ambil sejak dibayar. Dapur jadi bisa merencanakan lebih awal.
- Di tablet GrabFood, menandai pesanan siap memindahkannya ke bagian "Ready For Pick Up" dan mengirim kabar ke pembeli. Jaminin sudah memakai pola yang sama, ditambah kode ambil.

Uji ulang sesudah perbaikan: 38 uji unit dan 21 uji ujung ke ujung lulus.

## Putaran ketiga: semua selain tampilan

Atas permintaan Haidar, semua bagian selain tampilan diaudit sampai tuntas sebelum tampilan disentuh.

### Fitur yang ditambahkan

- Menu habis setelah dibayar (B15, J06, O04). Penjual menekan Habis di kartu pesanan. Semua pesanan berjalan yang memuat menu itu ikut ditandai. Pembeli memilih: ganti dengan menu yang sama atau lebih murah (selisihnya kembali), hapus, atau batal. Batas waktunya 10 menit atau sampai jam ambil, mana yang lebih dulu. Kalau tidak memilih, menu itu dihapus otomatis.
- Laporan masalah dan uang kembali manual (B18, T02, T03, U10). Pembeli melapor dari halaman pesanan. Tim membalas, mengubah status, dan memberi uang kembali penuh atau sebagian dengan alasan. Uang kembali itu dibebankan ke setoran tenant, paling banyak sebesar bagian penjual.
- Tutup sementara dengan durasi 15, 30, atau 60 menit, atau sampai dibuka lagi (U13). Ubah harga dan lama menyiapkan per menu (sebagian J08). Getar di Android untuk pesanan baru (J03).
- Ringkasan tim untuk hari-hari terakhir dan setoran per tenant per tanggal (T05, T06). Penjual menerima kabar setoran terkirim saat hari berganti.
- Ajakan memasang Jaminin ke layar utama setelah bayar, bisa ditutup (PRD 11.3).
- Pesanan Pembeli yang sudah dibayar untuk hari ini atau besok ikut terbawa saat hari berganti.
- Nama pengambilan bawaan: Haidar.

### Penguatan sistem

- Mode tanpa sinyal diuji pada hasil build: beranda, halaman tenant beserta fotonya, dan checkout terbuka tanpa jaringan dan tanpa galat. Foto WebP sekarang ikut disimpan service worker (76 berkas, sekitar 1,5 MB).
- Data demo dicek bentuknya sebelum dipakai. Kalau terjadi galat tak terduga, aplikasi menampilkan layar dengan tombol Muat ulang dan Reset data demo, bukan layar kosong.
- Setiap perubahan mengambil dulu data terbaru dari tab lain, supaya tab pembeli dan tab penjual di satu browser tidak saling menimpa.
- Header keamanan dasar di Vercel (nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy).
- Paket produksi bersih dari celah keamanan (seroval diperbarui). Sisa celah moderat hanya ada di alat build yang tidak ikut terkirim ke pengguna. Dua paket workbox yang tidak terpakai dibuang.
- README, HANDOFF, CLAUDE.md, dan panduan Kiro diperbarui: tidak ada lagi Supabase, Docker, atau Cloudflare.

### Tinjauan kode putaran ketiga

Lima temuan, semuanya sudah diperbaiki:

1. Alarm pesanan baru penjual berbunyi lagi untuk pesanan yang terbawa ke hari berikutnya.
2. Uang kembali manual penuh membuat setoran penjual minus.
3. Menu habis hanya ditandai di satu pesanan, padahal menunya jadi tidak tersedia untuk semua.
4. Kabar penolakan pendaftaran membuka halaman Akun.
5. Jumlah uji di HANDOFF basi.

Hasil akhir: 51 uji unit dan 24 uji ujung ke ujung (8 alur di HP, iPad, dan laptop) lulus. Typecheck dan lint bersih.

### Matriks kecocokan PRD (P0)

Keterangan: **Ada** berarti berjalan dan teruji. **Diganti** berarti diganti dengan keputusan Haidar. **Tidak di demo** berarti sengaja tidak dibuat untuk demo satu perangkat tanpa server.

| Kode | Fitur | Status |
|---|---|---|
| S01 | Bahasa Indonesia dan Inggris | Diganti: Indonesia saja (keputusan Haidar) |
| S02 | Tema terang dan gelap | Ada; kontras dicek ulang saat perombakan tampilan |
| S03 | Tata letak HP, iPad, laptop | Ada, tanpa geser ke samping; navigasi kiri untuk iPad dan laptop dibuat saat perombakan tampilan |
| S04 | Label "Draf tampilan" | Diganti: tampilan dirombak penuh atas permintaan Haidar |
| S05 | Aplikasi web yang bisa dipasang | Ada; ikon diganti logo A saat perombakan tampilan |
| S06 | Pencatatan error di Sentry | Tidak di demo: tanpa layanan luar; galat ditangkap layar Muat ulang |
| S07 | Mode demo | Ada: tiga akun, ganti sekali ketuk, data contoh berlabel, Reset demo |
| A01 sampai A05 | Masuk Google, email, lupa sandi, profil, hak akses | Diganti: pilih akun demo (keputusan Haidar); nama pengambilan di Akun |
| B01 | Beranda dengan jam tercepat | Ada |
| B02 | Tombol cepat jam istirahat | Ada |
| B03 | Halaman tenant dan menu | Ada |
| B04 | Pilihan tambahan termasuk berbayar | Ada |
| B05 | Satu keranjang aktif | Ada |
| B06 | Checkout lengkap | Ada |
| B07 | Tawaran jam berikutnya | Ada |
| B08 | Bayar simulasi | Ada; dibayar dengan tombol Bayar sekarang (keputusan Haidar) |
| B09 | Status pesanan realtime | Ada, termasuk antartab |
| B10 | Nomor urut, kode ambil, QR, tanpa sinyal | Ada |
| B11 | Bagikan kode ambil | Ada |
| B12 | Batal sebelum disiapkan | Ada |
| B13 | Batal saat belum siap di jam ambil | Ada |
| B14 | Geser jam ambil | Ada |
| B15 | Menu habis | Ada |
| B16 | Sudah saya terima | Ada |
| B17 | Tombol WhatsApp ke penjual | Tidak di demo: tidak ada nomor penjual asli |
| B18 | Laporan masalah | Ada, tanpa foto (data demo di browser) |
| B19 | Pesanan aktif | Ada |
| B20 | Panduan pasang dan Nyalakan kabar | Ada |
| B21 | Pengingat jam ambil | Ada (5, 10, 15 menit) |
| J01 | Pendaftaran tenant lengkap | Tidak di demo: pendaftar rekaan sudah tersedia untuk persetujuan |
| J02 | Papan pesanan realtime | Ada |
| J03 | Bunyi berulang dan getar | Ada |
| J04 | Tahap per pesanan dan sekaligus | Ada |
| J05 | Serahkan dengan kode atau QR | Ada dengan kode; pindai kamera tidak di demo (satu perangkat) |
| J06 | Tandai menu habis | Ada |
| J07 | Tutup pesanan sementara | Ada |
| J08 | Kelola menu | Sebagian: tersedia atau habis, harga, lama menyiapkan |
| J09 | Jadwal buka mingguan | Diganti: buka 24 jam selama demo (keputusan Haidar) |
| J10 | Batas waktu pesan | Ada |
| J11 | Kuota | Ada (kuota dasar; kuota per rentang jam tidak di demo) |
| J12 | Rekening dan jam setoran | Tidak di demo |
| J13 | Daftar setoran | Ada; transfer simulasi saat hari berganti |
| T01 | Persetujuan penjual | Ada |
| T02 | Penanganan laporan | Ada |
| T03 | Uang kembali manual | Ada |
| T04 | Simulator Bayar | Diganti: tombol Bayar sekarang (keputusan Haidar) |
| T05 | Dasbor dasar | Ada |
| T06 | Daftar setoran semua tenant | Ada |
| T07 | Anggota tim | Tidak di demo: tanpa akun sungguhan |
| O01 | Gugur bila tidak dibayar | Ada (tiap detik) |
| O02 | Pengingat jam ambil | Ada |
| O03 | Belum siap tepat jam ambil | Ada |
| O04 | Penyelesaian otomatis menu habis | Ada |
| O05 | Tutup hari | Tidak berlaku: buka 24 jam selama demo |
| O06 | Setoran otomatis | Ada, disimulasikan saat hari berganti |

Fitur P1 yang sudah ikut ada: daftar siap-masak (J14), layar dapur tetap menyala (J15), pusat notifikasi (B22), pesan lagi (B28), dan pencarian (B30).

## Sumber

- Baymard Institute, 3 temuan UX dari 1.100+ jam pengujian situs pesan antar dan takeout: https://baymard.com/blog/food-delivery-takeout-launch
- Baymard Institute, Food Delivery & Takeout Quantitative UX Insights 2026: https://baymard.com/research-articles/food-delivery-and-takeout-quantitative-ux-insights-2026
- Baymard Institute, Food Delivery & Takeout UX Benchmark 2026: https://baymard.com/blog/food-delivery-and-takeout-ux-benchmark-2026
- PYMNTS, cara Chipotle mengatur lonjakan pesanan aplikasi (jam ambil berjarak 15 menit): https://www.pymnts.com/restaurant-technology/mobile-order-ahead/2018/chipotle-mobile-ordering-app-restaurant-retail/
- Studi kasus Starbucks Mobile Order (tampilan kemajuan menaikkan rasa yakin): https://guspaludeti.webflow.io/starbucks-case-study
- Studi kasus konfirmasi pesanan Starbucks: https://www.jasminejones.design/work/starbucks-order-confirmation
- Pratt IxD, kritik desain Too Good To Go (2026): https://ixd.prattsi.org/2026/02/design-critique-too-good-to-go-mobile-app/
- Too Good To Go, cara mengambil pesanan: https://www.toogoodtogo.com/en-us/how-to-collect-too-good-to-go
- Gojek, cara pakai fitur pickup di GoFood: https://www.gojek.com/help/gofood/cara-pakai-fitur-pickup-di-gofood/
- Uber Eats, cara memakai Uber Eats Orders (mode sibuk, jeda, menu habis): https://merchants.ubereats.com/gb/en/resources/learning-center/uber-eats-orders-app/
- McDonald's, Mobile Order & Pay: https://www.mcdonalds.com/us/en-us/mobile-order-and-pay.html
- Restaurant Dive, DoorDash menambah pelacakan untuk pesanan ambil sendiri: https://www.restaurantdive.com/news/doordash-adds-customer-tracking-for-pickup-orders/578413/
- Just Eat, perombakan layar pelacakan pesanan: https://medium.com/jetux/redesigning-our-global-order-tracking-experience-1f0fd7c91418
- Toast, ringkasan layar dapur: https://doc.toasttab.com/doc/platformguide/platformKDSOverview.html
- Midtrans, integrasi GoPay QRIS dan batas waktu transaksi: https://docs.midtrans.com/docs/gopay-qris-pos-integration
- Xendit, dokumentasi QR: https://docs.xendit.co/docs/qr
- EBANX, QRIS untuk Indonesia: https://docs.ebanx.com/docs/pay-in/processing/payment-methods/country-specific/indonesia/qris
- Uber, UberEATS Scheduled Orders: https://www.uber.com/en-GB/newsroom/ubereats-scheduled-orders
- Otter, pesanan terjadwal dan ASAP di sisi dapur: https://helpdesk.tryotter.com/hc/en-us/articles/34199494930707
- Grab, menandai pesanan siap di tablet: https://getgrab.freshservice.com/support/solutions/articles/7000037825-marking-an-order-ready

