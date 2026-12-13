# Handoff Jaminin untuk Claude Chat

Ditulis Rabu, 9 Desember 2026, oleh Claude Code (sesi yang membangun aplikasi Jaminin), atas permintaan Haidar.

Dokumen ini berisi konteks lengkap tentang aplikasi Jaminin tanpa pembahasan kode. Isinya menggambarkan keadaan aplikasi versi online per 9 Desember 2026. Tujuannya supaya Claude Chat, yang sudah memegang konteks mata kuliah dan feedback kelas, bisa menggabungkan keduanya. Hasil dari Claude Chat nanti diberikan Haidar kembali ke Claude Code untuk dikerjakan.

Beberapa hal di sini adalah keputusan yang sudah diambil Haidar. Hal yang belum diputuskan atau belum terbukti ditulis terang sebagai "belum diputuskan" atau "belum dicek".

> **Pembaruan 13 Desember 2026.** Dokumen ini menggambarkan keadaan 9 Desember, sebelum feedback kelas dikerjakan. Keadaan terbaru ada di `docs/presentasi/LAPORAN-UNTUK-CLAUDE-CHAT.md` bagian 1 dan 14. Kalau isinya berbeda, laporan itu yang berlaku. Bagian yang sudah berubah:
>
> - Bagian 1: perbaikan minggu ini sudah diputuskan per poin (41 poin, `docs/presentasi/keputusan-feedback.md`) dan sudah tayang. Poster B dipilih sebagai poster utama, poster A tetap ada.
> - Bagian 6: Pembeli kini punya tab Tanya di menu bawah HP (asisten AI Tanya Jaminin), pilihan Bungkus dengan biaya bungkus per tenant, tanda promo jam sepi di roda jam, Chat penjual per pesanan, Pertanyaan umum, dan tombol WhatsApp tim Jaminin.
> - Bagian 7: menu Penjual menjadi Pesanan, Menu, Laporan, Notifikasi, Akun. Setoran (7.3) diganti Laporan dengan tab Harian, Bulanan, Tahunan dan unduhan PDF serta Excel. Serahkan bisa lewat Pindai QR. Menu dan pengaturan (7.2) bertambah Biaya bungkus dan Promo jam sepi.
> - Bagian 8: pendaftar dari formulir Daftar jadi mitra masuk ke akun Tim Jaminin untuk disetujui.
> - Bagian 12.4: sejak 13 Desember semua bunyi memakai satu tema halus pilihan Haidar. Tambah dan kurangi di keranjang, chat, detak roda jam, sakelar, serta buka dan tutup kode ambil berbunyi pelan lagi. Pilih menu, pindah tab, dan pilih jam tetap senyap. Pesanan baru di penjual berbunyi denting kaca tiap 2,5 detik sampai Lihat ditekan. Keputusan "Tambah ke keranjang tanpa bunyi" di 18.3 sudah diganti.
> - Bagian 12 dan 13: logo lengkap (PNG transparan, versi terang dan gelap), QR situs (SVG dan PNG), dan gambar poster A dan B ada di `docs/presentasi/merek/`.
> - Bagian 14: Pindai QR dengan kamera, pendaftaran tenant lewat formulir, chat per pesanan, dan promo jam sepi kini ada. Tombol WhatsApp ke penjual tetap tidak ada; yang ada WhatsApp ke tim Jaminin.
> - Bagian 18: hasil cek otomatis seluruh daftar cek di situs online pada 13 Desember ada di laporan bagian 7 dan `docs/CHECKLIST-DEMO.md`.

## Daftar isi

1. Situasi sekarang
2. Jaminin dalam satu halaman
3. Tim, mata kuliah, dan bahan yang sudah ada
4. Riwayat singkat proyek
5. Tiga akun demo
6. Alur Pembeli, lengkap
7. Alur Penjual, lengkap
8. Alur Tim Jaminin, lengkap
9. Aturan bisnis
10. Uang
11. Data contoh
12. Tampilan, merek, gerak, dan suara
13. Perangkat, cara membuka, dan poster
14. Yang sengaja tidak ada di demo
15. Batasan demo yang penting saat membaca feedback
16. Bukti, riset, dan posisi terhadap aplikasi lain
17. Hal yang masih terbuka untuk versi sungguhan
18. Status kualitas dan hal yang belum dicek
19. Cara Haidar bekerja dengan Claude Code
20. Daftar istilah

## 1. Situasi sekarang

- Presentasi Jaminin ke expert dijadwalkan Selasa, 15 Desember 2026. Sebelumnya kelompok mengira presentasinya Selasa, 8 Desember 2026, jadi masih ada sekitar satu minggu untuk perbaikan.
- Pada Selasa, 8 Desember 2026, dosen meminta setiap kelompok mengumpulkan feedback dari minimal 10 mahasiswa di kelas, ditambah feedback dari dosen sendiri. Semua feedback itu ada di sesi Claude Chat, belum ada di dokumen ini.
- Aplikasi sudah online di https://jaminin-demo.vercel.app dan bisa dibuka siapa saja dari HP, iPad, atau laptop tanpa memasang apa pun.
- Ada dua pilihan poster untuk proyektor, masing-masing dengan QR besar ke situs: https://jaminin-demo.vercel.app/a dan https://jaminin-demo.vercel.app/b. Haidar belum memilih salah satunya.
- Perbaikan apa yang dikerjakan minggu ini belum ditentukan. Rencananya ditentukan dari feedback kelas dan dosen.

## 2. Jaminin dalam satu halaman

Jaminin adalah aplikasi web untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi. Slogannya "Pesan dulu, ambil tanpa antre."

Cara kerjanya:

1. Pembeli membuka Jaminin, melihat tenant mana yang paling cepat bisa menyiapkan pesanan, lalu memilih menu.
2. Pembeli memilih jam ambil. Jam ambil tersedia tiap 5 menit (11.00, 11.05, 11.10, dan seterusnya), untuk hari ini atau besok.
3. Pembeli membayar di muka. Di demo, pembayaran hanya simulasi.
4. Penjual langsung menerima pesanan, menyiapkannya sebelum pembeli datang, lalu menandai siap.
5. Pembeli datang di jam ambil, menunjukkan kode 4 karakter atau QR, lalu mengambil pesanannya tanpa mengantre.

Jaminin tidak mengantar makanan dan tidak memakai kurir. Pembeli selalu mengambil sendiri.

Masalah yang dijawab: jeda antarkelas di BINUS @Bekasi sekitar 20 menit, dan antrean kantin memakan sebagian besar jeda itu. Dari wawancara 10 mahasiswa, 8 orang pernah tidak makan, menunda makan, atau melewatkan makanan berat karena waktunya mepet.

Untuk penjual, Jaminin memberi tahu pesanan lebih awal, membatasi jumlah pesanan per jam ambil lewat kuota supaya dapur tidak kewalahan, dan menghitung setoran harian.

Untuk tim Jaminin, ada halaman untuk memantau pesanan, menyetujui penjual baru, dan menangani laporan pembeli.

## 3. Tim, mata kuliah, dan bahan yang sudah ada

- Kelompok 2: Haidar Shofwan Bani, Abdul Azis, Dafi Ardian Pasha, dan Muhammad Evan Maulana Rifqi.
- Haidar adalah pemberi keputusan untuk semua hal tentang Jaminin. Haidar bukan orang teknis.
- Jaminin adalah proyek kelas Creativity and Innovation.
- Bahan yang sudah ada sebelum aplikasi dibangun:
  - slide presentasi Assignment I (18 halaman);
  - lembar Revenue Streams & Cost Structure;
  - wawancara 10 mahasiswa BINUS @Bekasi pada 30 September dan 5 Oktober 2026.
- Warna aplikasi diambil dari slide presentasi yang sudah dipakai kelompok.

## 4. Riwayat singkat proyek

| Tanggal (2026) | Kejadian |
|---|---|
| 30 September dan 5 Oktober | Wawancara 10 mahasiswa BINUS @Bekasi. |
| 7 Oktober | Dokumen kebutuhan produk (PRD) versi pertama selesai. Rencana awalnya memakai server dan database sungguhan, masuk dengan akun Google atau email, dua bahasa (Indonesia dan Inggris), dan halaman Simulator Bayar terpisah di laptop. |
| Oktober sampai November | Versi awal dibangun dengan server dan database. |
| 28 November | Haidar memutuskan Jaminin menjadi demo prototipe tanpa server dan tanpa database. Semua aturan berjalan di perangkat pembeli, sehingga ringan, cepat, dan tidak bisa mati karena server. Sistem dan alur diaudit dan dirapikan dulu sebelum tampilan. |
| Akhir November sampai 3 Desember | Audit sistem dan alur, perbandingan dengan aplikasi besar, dan penambahan fitur yang hilang. |
| 4 sampai 8 Desember | Perombakan tampilan bergaya aplikasi besar seperti Gojek dan Grab, lalu poles animasi, suara, dan tata letak di HP, iPad, dan laptop. Setiap perubahan tampilan disetujui Haidar lewat foto atau video. |
| 8 Desember | Efek suara dikurangi atas permintaan Haidar karena terlalu ramai. Dua pilihan poster proyektor dibuat dan bisa dibuka di web. Dosen memberi tugas mengumpulkan feedback. |
| 15 Desember | Presentasi ke expert. |

## 5. Tiga akun demo

Di halaman Masuk, pengguna memilih salah satu dari tiga akun demo. Tidak ada kata sandi, dan akun bisa diganti kapan saja dengan sekali ketuk dari tombol ganti akun.

| Akun | Siapa | Yang bisa dilakukan |
|---|---|---|
| Pembeli | Mahasiswa, dosen, atau staf. Nama pengambil bawaan: Haidar. | Memesan, membayar, melihat status, mengambil dengan kode, membatalkan, menggeser jam, melapor. |
| Penjual | Pemilik atau karyawan tenant. Penjual bisa memilih tenant mana yang sedang dipegang. | Menerima pesanan, menyiapkan, menyerahkan, mengatur menu, kuota, dan tutup sementara, melihat setoran. |
| Tim Jaminin | Anggota kelompok sebagai pengelola Jaminin. | Melihat ringkasan, menyetujui atau menolak penjual baru, menangani laporan, memberi uang kembali. |

Tujuan desain akun demo: satu perangkat cukup untuk memperagakan seluruh alur. Pembeli memesan, lalu ganti ke akun Penjual untuk melihat pesanan itu masuk, lalu ganti lagi ke Pembeli untuk melihat statusnya berubah.

## 6. Alur Pembeli, lengkap

Menu bawah di HP: Beranda, Pesanan, Akun. Notifikasi ada di ikon lonceng di kepala halaman. Di iPad dan laptop, menu pindah ke samping kiri dan bisa diciutkan menjadi ikon saja.

### 6.1 Beranda

- Kartu besar "Paling cepat diambil" di atas: foto tenant yang paling cepat siap dan jam ambil paling cepatnya.
- Deret "Siap paling cepat" yang bisa digeser ke samping, berisi tenant lain beserta jam siapnya.
- Enam tombol jeda kuliah: 09.05, 11.05, 13.05, 15.05, 17.05, 19.05. Jeda kuliah BINUS @Bekasi jatuh di jam 9, 11, 13, 15, 17, dan 19, dan kelas berikutnya mulai 20 menit kemudian. Memilih satu tombol menandai tenant mana yang masih bisa melayani jam itu beserta sisa kuotanya, dan jam itu langsung terpilih saat checkout. Jam jeda yang sudah lewat diabaikan.
- Pencarian menu atau tenant, dengan jam siap tercepat di hasilnya.
- Daftar semua tenant dengan foto, deskripsi dua baris, dan jam siap tercepat. Urutan awal dari yang paling cepat siap, bisa diganti ke A sampai Z lewat tombol ikon kecil.
- Tarik ke bawah di puncak halaman untuk menyegarkan, dengan logo jam yang berputar.

### 6.2 Halaman tenant

- Foto besar, nama, lokasi kios, dan menu per kategori. Chip kategori di atas untuk melompat ke kategori.
- Setiap menu menampilkan foto, nama, harga contoh, lama menyiapkan, penanda (pedas, dingin, panas), dan tanda Habis kalau tidak tersedia.
- Menu tanpa pilihan bisa langsung ditambah dengan tombol Tambah. Fotonya terbang ke bilah keranjang sebagai tanda.
- Menu dengan pilihan membuka lembar rincian dari bawah. Contoh pilihan: suhu (dingin atau panas), level pedas, gula, pilihan mi, tambahan berbayar seperti extra keju +Rp3.000 atau extra shot +Rp5.000. Pilihan wajib diberi label "Wajib, pilih 1".
- Maksimal 10 porsi per menu.
- Satu keranjang hanya untuk satu tenant. Menambah menu dari tenant lain memunculkan konfirmasi untuk mengganti isi keranjang.
- Bilah keranjang melayang di bawah layar, hanya di Beranda dan halaman tenant.

### 6.3 Checkout

Keranjang dan checkout ada di satu halaman. Isinya:

- Daftar menu dengan jumlah yang bisa diubah.
- Jam ambil. Jam paling cepat sudah terpilih otomatis. Tombol Ganti jam membuka lembar dengan roda gulir dua kolom (jam dan menit tiap 5 menit) untuk hari ini atau besok, lengkap dengan sisa kuota di tiap jam. Jam yang penuh tidak bisa dipilih, dan aplikasi menunjuk jam berikutnya yang masih ada.
- Kalau jam yang terpilih menjadi terlalu mepet atau baru saja penuh dipesan orang lain, pilihan pindah sendiri ke jam berikutnya. Saat tombol Bayar diketuk, muncul pertanyaan, contoh: "Pindah ke jam 11.15? Jam 11.10 terlalu mepet, pesananmu tidak sempat disiapkan." dengan tombol "Pilih jam lain" dan "Ya, pindah".
- Nama pengambil (terisi dari Akun, bisa diganti untuk memesankan teman).
- Makan di sini atau bungkus. Bawaannya Makan di sini.
- Kotak centang Minta alat makan.
- Catatan untuk penjual, maksimal 200 karakter.
- Metode bayar (semuanya simulasi): QRIS sebagai bawaan; dompet digital (GoPay, OVO, DANA, ShopeePay); virtual account (BCA, Mandiri, BNI, BRI); kartu debit atau kredit; PayLater (SPayLater, Kredivo, Akulaku). Pilihan terakhir diingat.
- Ringkasan: subtotal, Biaya layanan Rp1.000, dan total.
- Pesan lagi dari tenant yang sama otomatis mengisi jam ambil yang mirip, pilihan menu terakhir, dan catatan terakhir.

### 6.4 Bayar

- Halaman bayar menampilkan QR dan kode bayar bertanda simulasi, nominal, dan hitung mundur 5 menit. Tombol Bayar sekarang menggantikan proses membayar di aplikasi bank.
- Begitu lunas, layar "Pembayaran berhasil" tampil sekitar 1,5 detik, lalu berganti ke tiket kode ambil yang muncul seperti karcis yang dicetak.
- Layar gagal "Pembayaran belum masuk" bisa diperagakan: kartu berakhiran 0002 selalu ditolak, dan tombol Tolak di persetujuan dompet digital juga menggagalkan pembayaran. Ada pilihan Coba lagi dan Ganti metode.
- Kalau 5 menit habis, pesanan gugur dan kuota jam itu dilepas. Tombol "Pilih jam lagi" mengembalikan isi pesanan ke keranjang.
- Setelah bayar pertama, ada ajakan memasang Jaminin ke layar utama HP yang bisa ditutup.

### 6.5 Detail pesanan

- Bilah langkah paling atas: Diterima, Disiapkan, Siap diambil, Diambil. Langkah yang sedang berjalan diberi kilau halus.
- Tiket kode ambil berisi kode 4 karakter (contoh K7Q2), QR, jam ambil, sisa menit menuju jam ambil, nama pengambil, dan nomor pesanan (contoh #023). Kode dan QR tetap bisa dibuka tanpa sinyal.
- Mengetuk tiket membuka layar besar "Tunjukkan ke penjual" supaya mudah dilihat di konter. Selama layar ini terbuka, HP dijaga tetap menyala.
- Tombol yang muncul sesuai keadaan:
  - Ingatkan aku: pengingat beberapa menit sebelum jam ambil untuk pesanan ini.
  - Simpan ke Kalender.
  - Geser jam ambil: sekali saja, selama penjual belum mulai menyiapkan.
  - Batalkan pesanan: selama penjual belum mulai menyiapkan, dengan uang kembali penuh.
  - Batalkan dengan uang kembali penuh: muncul tepat di jam ambil kalau pesanan belum siap.
  - Bagikan kode: untuk teman yang mengambilkan.
  - Sudah saya terima: menyelesaikan pesanan kalau penjual belum menekan Serahkan.
  - Laporkan masalah: kategori dan cerita, lalu balasan tim terlihat di sini.
  - Pilihan menu habis: kalau penjual menandai menu habis setelah dibayar, pembeli memilih ganti dengan menu yang harganya sama atau lebih murah, hapus menu itu, atau batalkan seluruh pesanan.
- Pesanan yang selesai, batal, atau kedaluwarsa memakai ringkasan berfoto dengan rincian uang.

### 6.6 Tab Pesanan

- Kartu "Sedang berjalan" untuk semua pesanan aktif. Beberapa pesanan ke tenant berbeda boleh berjalan bersamaan.
- Riwayat berupa kartu selebar halaman, masing-masing dengan tombol Pesan lagi.

### 6.7 Notifikasi

Pusat notifikasi mencatat semua kabar: pesanan diterima, mulai disiapkan, siap diambil, pengingat jam ambil, menu habis, uang kembali, waktu bayar habis, jam digeser, dan balasan laporan. Kabar baru ditandai titik kecil di ikon lonceng.

### 6.8 Akun

- Nama pengambil.
- Pengingat jam ambil: 5, 10, atau 15 menit sebelumnya (bawaan 5).
- Nyalakan kabar di perangkat, dan panduan memasang Jaminin ke layar utama (khusus iPhone dan iPad ada panduan bergambar).
- Suara: nyala atau mati.
- Tema: ikuti perangkat, terang, atau gelap.
- Reset demo: mengembalikan semua tenant, menu, dan pesanan ke data contoh hari ini.

## 7. Alur Penjual, lengkap

Menu: Pesanan, Menu, Setoran, Notifikasi, Akun.

### 7.1 Papan pesanan

- Dirancang "sekali lihat langsung paham" karena penjual bekerja dengan tangan sibuk di jam ramai.
- Tiga tab status besar dengan angka: Perlu disiapkan, Siap diambil, Selesai. Di layar lebar, dua kolom tampil berdampingan.
- Pilihan Hari ini dan Besok, karena pembeli boleh memesan untuk besok.
- Pesanan dikelompokkan per jam ambil. Kartu besar memuat nomor pesanan, jam ambil, nama pengambil, isi pesanan beserta pilihannya, dan satu tombol utama: Mulai siapkan, lalu Tandai siap, lalu Serahkan.
- Rincian lain (catatan, makan di sini atau bungkus, alat makan, jam yang pernah digeser) ada di lembar Rincian.
- Tanda "Mulai sekarang" muncul saat jam ambil dikurangi lama menyiapkan sudah tiba, dan "Lewat jam ambil" kalau terlambat.
- Tombol "Mulai semua" dan "Siap semua" untuk satu jam ambil sekaligus.
- Pesanan baru berbunyi berulang dan lonceng berayun sampai penjual menekan Lihat. Di HP Android, HP juga bergetar.
- Serahkan dengan mengetik kode ambil pembeli. Kode yang salah ditolak dengan pesan jelas.
- Tandai menu habis langsung dari kartu pesanan. Semua pesanan berjalan yang memuat menu itu ikut ditandai, dan pembeli diminta memilih.
- Daftar siap-masak: ringkasan porsi per jam ambil, contoh "Untuk 11.05: 3 katsu, 2 teriyaki".
- Tutup sementara (Terima pesanan baru dimatikan) selama 15 menit, 30 menit, 1 jam, atau sampai dibuka lagi. Pesanan yang sudah masuk tetap dikerjakan.
- Layar dijaga tetap menyala selama papan terbuka.

### 7.2 Menu dan pengaturan

- Tandai menu tersedia atau habis dengan sakelar.
- Ubah harga dan lama menyiapkan per menu.
- Kuota per jam ambil (bawaan 3 pesanan).
- Batas waktu pesan (bawaan 5 menit).
- Perubahan langsung mengubah jam ambil yang ditawarkan ke pembeli.

### 7.3 Setoran

- Setoran hari ini yang masih berjalan, dan setoran hari-hari sebelumnya berstatus Terkirim (simulasi).
- Rincian: penjualan, potongan Jaminin Rp1.000 per pesanan, uang kembali yang dibebankan ke tenant, dan jumlah yang diterima penjual.
- Setoran "dikirim" saat hari berganti, dan penjual menerima kabar.

## 8. Alur Tim Jaminin, lengkap

Menu: Ringkasan, Penjual, Laporan, Notifikasi, Akun.

- Ringkasan hari ini: jumlah pesanan (dibayar, berjalan, selesai, batal), nilai transaksi hari ini, pendapatan Jaminin, dan pesanan per tenant, juga untuk beberapa hari terakhir. Angkanya berlabel data contoh.
- Penjual: pendaftar baru menunggu persetujuan. Di demo, pendaftarnya tokoh rekaan bernama Dapur Bu Rini, lengkap dengan menu yang didaftarkan. Tim bisa menyetujui (tenant langsung tampil ke pembeli) atau menolak dengan alasan (penjual menerima alasannya).
- Laporan: laporan dari pembeli beserta rincian pesanannya. Tim membalas, mengubah status (baru, diproses, selesai), dan bisa memberi uang kembali penuh atau sebagian dengan alasan tertulis. Uang kembali itu dibebankan ke setoran tenant, paling banyak sebesar bagian penjual.

## 9. Aturan bisnis

Semua aturan dijalankan otomatis oleh aplikasi, tanpa campur tangan orang. Semua jam memakai WIB.

### 9.1 Jam ambil

- Tiap 5 menit, hanya untuk hari ini atau besok.
- Selama demo, semua tenant buka 24 jam supaya demo bisa dilakukan kapan saja.

### 9.2 Jam ambil paling cepat

Jam paling cepat = sekarang + 5 menit batas bayar + batas waktu pesan penjual + lama menyiapkan menu terlama di keranjang, lalu dibulatkan ke kelipatan 5 menit berikutnya.

Contoh: sekarang 10.47, batas waktu pesan 5 menit, menu terlama (katsu) butuh 12 menit. 10.47 + 5 + 5 + 12 = 11.09, dibulatkan menjadi 11.10.

Di Beranda, jam tercepat tiap tenant dihitung dengan menu tercepat di tenant itu, karena keranjang belum diisi.

### 9.3 Kuota

- Kuota adalah jumlah pesanan paling banyak untuk satu jam ambil di satu tenant. Di demo, kuotanya 3 pesanan per jam ambil, berapa pun isi pesanannya.
- Pesanan yang belum dibayar ikut menahan kuota selama 5 menit. Kalau tidak dibayar, kuotanya dilepas.
- Pembeli melihat sisa kuota di tiap jam ambil, contoh "sisa 1" atau "penuh".

### 9.4 Pesanan

- Satu pesanan untuk satu tenant. Pesanan ke tenant lain dibuat terpisah dan boleh berjalan bersamaan.
- Satu pembeli hanya boleh punya satu pesanan yang menunggu pembayaran.
- Pesanan langsung diterima begitu lunas, tanpa persetujuan penjual.
- Status lunas hanya berubah lewat proses bayar. Penjual tidak bisa menandai lunas.
- Nomor pesanan harian per tenant (contoh #023). Kode ambil 4 karakter dan kode bayar 6 karakter tidak memakai huruf dan angka yang mirip (0, O, 1, I, L).
- Kode ambil dan QR hanya tampil setelah lunas.

### 9.5 Saat ada masalah

| Kejadian | Aturan | Uang |
|---|---|---|
| Tidak dibayar dalam 5 menit | Pesanan gugur, kuota dilepas. | Tidak ada uang berpindah. |
| Pembeli batal sebelum penjual mulai menyiapkan | Boleh. | Kembali penuh, termasuk Biaya layanan. Potongan penjual tidak ditagih. |
| Pembeli ingin menggeser jam ambil | Boleh sekali, sebelum disiapkan, ke jam yang masih ada kuota dan memenuhi rumus jam tercepat. | Harga tetap seperti saat dibayar. |
| Pesanan belum siap tepat di jam ambil | Pembeli diberi kabar dan boleh membatalkan. | Kembali penuh. |
| Menu habis setelah dibayar | Pembeli memilih ganti (sama atau lebih murah), hapus, atau batal. | Ganti lebih murah: selisih kembali. Hapus: harga menu itu kembali. Batal: kembali penuh. |
| Pembeli tidak memilih soal menu habis | Setelah 10 menit atau saat jam ambil, mana yang lebih dulu, menu itu dihapus otomatis. Kalau semua menu habis, pesanan batal. | Harga menu yang dihapus kembali. |
| Pembeli terlambat | Pesanan yang sudah siap tetap bisa diambil. | Tidak berubah. |
| Penjual kewalahan | Tutup sementara. Pesanan yang sudah masuk tetap dikerjakan. | Tidak berubah. |
| Pesanan salah atau masalah lain | Pembeli melapor, tim menangani. | Tim bisa memberi uang kembali penuh atau sebagian. |

Aturan tutup hari dari PRD (pesanan siap yang tidak diambil sampai tutup, atau pesanan yang belum pernah siap saat tutup) tidak berlaku di demo karena tenant buka 24 jam.

### 9.6 Status pesanan

Menunggu pembayaran, Waktu bayar habis, Pesanan diterima, Sedang disiapkan, Siap diambil, Selesai, Dibatalkan. Status "Tidak diambil" ada di aturan, tetapi tidak muncul di demo karena tenant tidak pernah tutup.

## 10. Uang

- Pembeli membayar Biaya layanan Rp1.000 di atas harga makanan.
- Penjual dipotong Rp1.000 dari bagian penjualannya.
- Jaminin menerima Rp2.000 per pesanan, berapa pun isinya.
- Kalau pesanan batal, Biaya layanan dikembalikan ke pembeli dan potongan penjual tidak ditagih.
- Nama "Biaya layanan" dipilih supaya tidak terkesan sebagai biaya QRIS, karena biaya QRIS tidak boleh dibebankan ke pembeli.
- Semua nominal dalam rupiah bulat.

Contoh dengan harga makanan Rp20.000:

| | Nominal |
|---|---|
| Harga makanan | Rp20.000 |
| Biaya layanan | Rp1.000 |
| Dibayar pembeli | Rp21.000 |
| Bagian penjual (setelah potongan Rp1.000) | Rp19.000 |
| Pendapatan Jaminin | Rp2.000 |

Biaya menjalankan Jaminin saat ini Rp0 per bulan, karena semua layanan yang dipakai gratis. Domain sendiri belum dibeli; alamatnya memakai alamat gratis Vercel.

## 11. Data contoh

Delapan tenant memakai nama asli tenant kantin BINUS @Bekasi. Menu diambil dari yang terbaca di foto papan menu, sedangkan harga, lama menyiapkan, dan kuota adalah contoh, bukan data asli tenant.

| Tenant | Menu contoh | Kisaran harga contoh |
|---|---|---|
| Good Moments Coffee | Kopi Susu, Americano, Matcha Latte, Roti Mentega | Rp12.000 sampai Rp22.000 |
| Pizzario 1$ Pizza | Pizza per potong: Truffle Mushroom, Triple Cheese, Pepperoni | Rp16.000 sampai Rp18.000 |
| Mamadora Sweet & Savoury | Waffle Choco Milky, Chocolate, Choco Oreo, Choco Cheese, Choco Banana, Air Mineral | Rp5.000 sampai Rp17.000 |
| Rustic Grill BBQ | Nasi Ayam Katsu, Nasi Ayam Grill, Burger, Spaghetti, Kentang Goreng | Rp12.000 sampai Rp27.000 |
| Bakso Malang Mahkota | Bakso Malang (mi kuning, bihun, atau tanpa mi) | Rp20.000 |
| Mama Bento | Rice Bowl, Chicken Katsu, Teriyaki, Chicken Wings | Rp20.000 sampai Rp25.000 |
| Mie Ayam Bangka Asen | Mi Ayam, tambahan pangsit atau bakso | Rp18.000 |
| Warung Nusantara | Nasi Goreng Tek Tek, Mie Goreng Tek Tek, Kwetiau Goreng | Rp18.000 sampai Rp20.000 |

Tambahan:

- Dapur Bu Rini (Nasi Rames Ayam, Nasi Sayur Lodeh) adalah pendaftar rekaan untuk memperagakan persetujuan penjual.
- Foto makanan adalah foto stok berlisensi bebas dari Unsplash, Pexels, dan sumber domain publik lain, bukan foto asli tenant.
- Data dibuat ulang setiap hari, lengkap dengan pesanan contoh dari pembeli rekaan yang jamnya menyesuaikan jam saat aplikasi dibuka. Beberapa jam ambil di Mama Bento sengaja dibuat penuh supaya aturan kuota bisa diperagakan.
- Pesanan Pembeli yang sudah dibayar untuk hari ini atau besok ikut terbawa saat hari berganti.
- Angka di ringkasan tim berlabel data contoh dan tidak boleh dipakai sebagai data asli di presentasi.

## 12. Tampilan, merek, gerak, dan suara

### 12.1 Merek

- Nama: Jaminin. Slogan: "Pesan dulu, ambil tanpa antre."
- Logo: "Piring jam", yaitu piring dilihat dari atas dengan jarum jam berupa garpu dan sendok, disertai tulisan "jaminin" huruf kecil.
- Warna dari slide presentasi: biru tua #27323F, kuning #FFEF4D, dan biru gelap kartu #1A212B.
- Huruf: Plus Jakarta Sans untuk isi, Bricolage Grotesque untuk judul dan angka besar.
- Ikon dibuat khusus untuk Jaminin.

### 12.2 Gaya tampilan

- Mengikuti kebiasaan aplikasi besar seperti Gojek, GoFood, dan GrabFood, supaya terasa seperti aplikasi sungguhan. Tiga arah bertema (mading kampus, papan keberangkatan, karcis antrean) pernah diusulkan dan ditolak Haidar karena tidak terasa seperti aplikasi sungguhan.
- Bentuk bersih dan membulat. Kartu terangkat dari latar dengan bayangan lembut.
- Menu bawah HP memakai efek kaca bening (gaya Liquid Glass iOS) dan mengecil menjadi pil saat halaman digulir ke bawah.
- Kepala biru tua dan menu bawah hanya tampil di halaman utama tiap peran. Halaman dalam memakai tombol kembali.
- iPad dan laptop memakai menu samping dan tata letak dua kolom, bukan tampilan HP yang diperlebar. Ukuran huruf di iPad dan laptop dinaikkan supaya tidak terlalu kecil.
- Tema terang dan gelap.
- Kode ambil ditampilkan seperti karcis kertas.

### 12.3 Gerak

Animasi dibuat halus dan cepat, tanpa efek kilau berlebihan. Contohnya:

- pindah halaman yang mendorong dan menarik seperti aplikasi HP;
- foto tenant yang membesar dari kartunya saat dibuka;
- karcis kode ambil yang keluar seperti dicetak setelah bayar;
- angka yang bergulir seperti odometer saat jumlah atau total berubah;
- kartu pesanan berjalan yang "bernapas", ikon menu bawah yang melenting, dan titik status Buka penjual yang memancar;
- logo jam yang berputar saat memuat.

Pengaturan "kurangi gerak" di perangkat mematikan animasi besar.

### 12.4 Suara dan getar

- Pada 8 Desember, Haidar menilai efek suara terlalu banyak dan bunyi ketukan kecil tidak cocok, terutama saat mengatur menu dan menambah ke keranjang.
- Sekarang ketukan kecil (tambah, kurang, pilih, pilih jam) tidak berbunyi, hanya bergetar di HP yang mendukung.
- Bunyi hanya di momen penting: bayar berhasil, bayar gagal, pesanan siap diambil, kabar baru, batal, dan di sisi penjual: pesanan baru, mulai siapkan, tandai siap, serahkan, tutup dan buka toko.
- Suara bisa dimatikan di Akun. Di iPhone, suara ikut sakelar senyap di samping HP.
- Pertanyaan apakah tambah ke keranjang perlu bunyi baru yang lembut belum dijawab Haidar. Usulan Claude Code: tetap tanpa bunyi.

## 13. Perangkat, cara membuka, dan poster

- Alamat: https://jaminin-demo.vercel.app.
- Bisa dibuka di HP, iPad, dan laptop. Browser yang diuji hanya Chrome, Safari, dan browser berbasis Chromium (keputusan Haidar). Firefox tidak diuji.
- Bisa dipasang ke layar utama HP seperti aplikasi biasa (PWA). Di iPhone dan iPad: buka di Safari, Bagikan, lalu Tambah ke Layar Utama.
- Setelah dibuka sekali, aplikasi tetap jalan tanpa sinyal, termasuk foto menu.
- Versi baru terpasang sendiri saat aplikasi dibuka atau dimuat ulang. Karena itu, jangan ada perubahan yang diunggah selama presentasi.
- Poster proyektor (16:9, layar penuh dengan F11): https://jaminin-demo.vercel.app/a (tiket terpisah di samping logo dan slogan) dan https://jaminin-demo.vercel.app/b (tiket lebar yang memuat semuanya). Keduanya berisi logo, slogan, QR besar ke situs, dan alamat situs. Poster butuh sinyal internet.
- Halaman Masuk punya tiket contoh dengan QR yang juga mengarah ke situs.

## 14. Yang sengaja tidak ada di demo

PRD versi pertama lebih luas daripada demo. Bagian di bawah ini sengaja tidak dibuat atau diganti, sebagian besar karena keputusan demo tanpa server.

| Rencana di PRD | Keadaan di demo | Alasan |
|---|---|---|
| Masuk dengan Google atau email dan kata sandi, formulir profil | Diganti pilih akun demo | Keputusan Haidar, tanpa server. |
| Bahasa Indonesia dan Inggris | Indonesia saja | Keputusan Haidar. |
| Simulator Bayar di laptop terpisah | Diganti tombol Bayar sekarang | Keputusan Haidar, satu perangkat cukup. |
| Pindai QR dengan kamera penjual | Serahkan dengan mengetik kode | Tidak bisa dipakai di satu perangkat. |
| Tombol WhatsApp ke penjual | Tidak ada | Tidak ada nomor penjual asli. |
| Jadwal buka mingguan, tutup hari, status Tidak diambil | Tenant buka 24 jam | Keputusan Haidar supaya demo bisa kapan saja. |
| Pendaftaran tenant lengkap oleh penjual | Satu pendaftar rekaan untuk persetujuan | Cukup untuk memperagakan alur tim. |
| Kelola menu penuh (tambah menu, kategori, pilihan) | Hanya tersedia atau habis, harga, lama menyiapkan | Lingkup demo. |
| Kuota per rentang jam | Hanya kuota dasar | Lingkup demo. |
| Rekening dan jam setoran | Setoran dikirim saat hari berganti | Lingkup demo. |
| Anggota tim, peran admin dan staf | Tidak ada | Tanpa akun sungguhan. |
| Notifikasi push dari server | Kabar di perangkat hanya selama Jaminin masih terbuka di latar | Tanpa server. |
| Foto pada laporan masalah | Laporan tanpa foto | Data disimpan di perangkat. |
| Fitur tambahan (P1): chat per pesanan, penilaian, struk, favorit, filter penanda menu, promo jam sepi, daftar tunggu jam penuh, stok harian, batas pesanan per hari, undang karyawan, pengelola banyak tenant, tangguhkan akun, atur biaya, catatan aktivitas, kebijakan privasi, hapus akun, penjelasan cara kerja | Tidak ada | Belum dikerjakan. |

Fitur tambahan yang sudah ada walau awalnya dijadwalkan nanti: pusat notifikasi, riwayat, pesan lagi dengan pilihan terakhir, pencarian lintas tenant, simpan ke kalender, daftar siap-masak, layar penjual tetap menyala, pengingat per pesanan, dan metode bayar simulasi berlogo.

## 15. Batasan demo yang penting saat membaca feedback

Bagian ini penting untuk menilai feedback dari teman sekelas, karena sebagian keluhan bisa berasal dari sifat demo, bukan dari kesalahan aplikasi.

- Data tersimpan di masing-masing perangkat. Kalau teman memesan dari HP-nya sendiri, pesanan itu hanya ada di HP itu. Penjual di HP atau laptop lain tidak akan melihat pesanan tersebut. Untuk melihat pesanan masuk ke penjual, pengguna harus mengganti akun ke Penjual di perangkat yang sama.
- Setiap orang yang membuka situs mendapat data contoh sendiri. Tidak ada kuota yang benar-benar diperebutkan antarorang.
- Pembayaran hanya simulasi. Tidak ada uang yang berpindah, dan logo metode bayar hanya untuk peragaan.
- Harga, lama menyiapkan, dan kuota adalah contoh. Menu belum dicocokkan dengan papan menu asli semua tenant.
- Kabar di luar aplikasi hanya muncul selama Jaminin masih terbuka di latar.
- Data contoh dibuat ulang setiap hari.
- Tenant selalu buka, jadi feedback tentang jam buka tenant belum bisa diuji di demo.
- Mengubah salah satu batasan di atas (misalnya pesanan yang terlihat lintas perangkat, atau masuk dengan akun sungguhan) berarti membutuhkan server lagi. Itu perubahan besar, bukan perbaikan kecil untuk seminggu, dan harus diputuskan Haidar.

## 16. Bukti, riset, dan posisi terhadap aplikasi lain

### 16.1 Wawancara 10 mahasiswa (30 September dan 5 Oktober 2026)

- 9 dari 10 menyebut antrean memotong waktu jeda secara langsung.
- 7 dari 10 takut terlambat masuk kelas, tetapi hanya 1 dari 10 bercerita sampai benar-benar terlambat. Yang lebih sering dikorbankan adalah makanannya.
- 8 dari 10 pernah tidak makan, menunda makan, atau melewatkan makanan berat karena waktu mepet.
- 4 dari 10 tidak bisa memperkirakan kapan makanannya selesai.

Dari sisi penjual, ada tiga dugaan kerugian: pembeli batal karena antrean panjang, porsi yang disiapkan tidak sesuai kebutuhan, dan dapur kosong di jam sepi. Ketiganya belum diuji karena belum ada tenant yang diwawancarai.

Belum ada testimoni, angka pengguna, atau data tenant asli. Angka seperti itu tidak boleh dibuat-buat di presentasi.

### 16.2 Posisi Jaminin

- Jam ambil pasti tiap 5 menit dengan sisa kuota yang terlihat, untuk hari ini atau besok.
- Pesanan langsung diterima begitu lunas, tanpa menunggu balasan penjual.
- Ambil sendiri dengan kode 4 karakter, tanpa kurir.
- Dibuat khusus untuk tenant kantin kampus yang belum ada di GoFood, GrabFood, atau ShopeeFood.
- Boleh batal dengan uang kembali penuh sebelum disiapkan, atau saat jam ambil tiba dan pesanan belum siap.

### 16.3 Perbandingan dengan aplikasi besar (dari audit 28 November)

- ShopeeFood punya pesanan terjadwal untuk ambil sendiri, tetapi paling cepat 30 menit ke depan. Jaminin memakai jam tiap 5 menit dengan batas waktu yang diatur penjual, ditambah kuota per jam ambil.
- Chipotle memakai jarak 15 menit antarjam ambil. Jaminin lebih rapat dan menunjukkan sisa kapasitas dapur.
- GoFood tidak mengizinkan batal untuk pesanan ambil sendiri setelah dipesan. Too Good To Go mengizinkan batal paling lambat 2 jam sebelum waktu ambil. Aturan batal Jaminin lebih ramah.
- Memesan menu tanpa pilihan di Jaminin cukup 5 ketukan, mengikuti pola GoFood dan GrabFood yang menyatukan keranjang dengan ringkasan pesanan.
- Pemilih jam dibuat dua langkah (jam lalu menit) karena riset Baymard menunjukkan daftar jam yang sangat panjang menyulitkan orang.
- Penjual meniru pola Uber Eats Orders (mode sibuk, jeda pesanan, menu habis) dan tablet GrabFood (pesanan siap pindah ke bagian siap diambil).

## 17. Hal yang masih terbuka untuk versi sungguhan

Semua ini sengaja ditunda karena demo tidak memakai uang sungguhan. Kemungkinan bisa ditanyakan expert.

- Penyedia pembayaran sungguhan (contoh Midtrans atau Xendit) dan biayanya. Tarif QRIS Midtrans 0,7% berarti sekitar Rp147 untuk pesanan Rp21.000. Tarif standar Xendit 0,70% + Rp4.000 justru lebih besar dari pendapatan per pesanan.
- Jalan uang: apakah uang masuk ke Jaminin dulu lalu disetor ke penjual (model yang dipakai demo), beserta izin penampungan dana yang mungkin diperlukan.
- Apakah nama dan penagihan Biaya layanan sesuai aturan bahwa biaya QRIS tidak boleh dibebankan ke pembeli.
- Waktu dan kepastian uang kembali di penyedia pembayaran.
- Cara setoran sungguhan ke rekening penjual.
- Batas bayar 5 menit: Midtrans memakai 15 menit sebagai bawaan untuk QRIS, jadi angka ini perlu dicocokkan dengan penyedia.
- Menu, harga, lama menyiapkan, dan jam buka asli tiap tenant.
- Apakah 8 tenant itu sudah semua tenant di kantin, siapa pengelola kantin, dan izin dari pengelola serta kampus.
- Apakah tenant sudah terdaftar di GoFood, GrabFood, atau ShopeeFood.
- Pendapat tenant. Belum ada tenant yang diwawancarai.
- Kesediaan pembeli membayar Biaya layanan Rp1.000.
- Hosting: paket gratis Vercel yang dipakai sekarang hanya untuk penggunaan non-komersial. Kalau Jaminin menerima uang sungguhan, perlu paket berbayar atau pindah hosting.
- Jaminin tidak menyelesaikan antrean lift dan sulitnya tempat duduk. Pengingat jam ambil bisa diatur sampai 15 menit untuk memberi waktu turun.

## 18. Status kualitas dan hal yang belum dicek

### 18.1 Yang sudah diuji

- Semua aturan bisnis diuji otomatis (78 uji aturan lulus).
- Alur ujung ke ujung untuk ketiga peran diuji otomatis di ukuran HP, iPad, dan laptop, di Chrome dan Safari.
- Pemeriksa tata letak otomatis memastikan teks tidak keluar kartu, tidak tertutup, dan tombol cukup besar untuk jari (minimal 44 piksel).
- Uji di versi online: 11 halaman di tiga peran terbuka tanpa galat di Chrome dan Safari, dan aplikasi tetap terbuka tanpa sinyal di Chrome.
- Kontras warna dan aksesibilitas dasar diperiksa di tema terang dan gelap.

### 18.2 Yang belum terbukti

- Kehalusan animasi di iPhone asli. Pengujian hanya di mesin browser di server.
- Kepala halaman yang sempat terlihat buram di PWA iPhone. Perbaikannya sudah terpasang, tetapi baru berlaku setelah ikon di layar utama dihapus lalu dipasang ulang, dan belum dipastikan di iPhone Haidar.
- Suara, getar, Simpan ke Kalender, dan kabar perangkat hanya bisa dicek di perangkat sungguhan.
- PWA tanpa sinyal di iPhone.
- Memindai QR poster dari layar proyektor dengan HP sungguhan.
- Banyak butir di daftar cek Haidar sebelum demo (21 butir HP, 5 penjual, 2 tim, 2 iPad, 7 laptop) masih menunggu dicek langsung oleh Haidar.

### 18.3 Usulan yang dulu menunggu persetujuan Haidar

Semua sudah diputuskan Haidar: menu dan hasil cari muncul berurutan, halaman kosong dengan ikon di lingkaran kuning, Reset demo ikut menghapus pilihan terakhir pembeli, dan Tambah ke keranjang tanpa bunyi disetujui 12 Desember. Poster B menjadi poster utama, poster A tetap tayang.

## 19. Cara Haidar bekerja dengan Claude Code

Bagian ini membantu Claude Chat menyusun rencana yang mudah dilanjutkan Claude Code.

- Haidar yang memutuskan. Claude Code tidak boleh berasumsi, sekecil apa pun, dan selalu bertanya lewat kotak pilihan dengan rekomendasi di urutan pertama.
- Setiap pertanyaan tentang tampilan disertai foto atau pratinjau. Satu foto untuk satu pertanyaan, dan pertanyaan ditanyakan satu per satu.
- Keputusan kecil yang terpaksa diambil Claude Code ditandai "Usulan, perlu persetujuan".
- Fungsi lebih dulu, tampilan sesudahnya. Bug langsung diperbaiki tanpa perlu ditanya.
- HP lebih dulu, lalu iPad, lalu laptop, dengan kenyamanan yang sama di ketiganya.
- Semua layanan harus gratis, kecuali domain. Layanan berbayar harus ditanyakan dulu.
- Bahasa percakapan, dokumen, dan catatan perubahan: Indonesia.
- Animasi harus halus, tidak berlebihan, dan tidak terlihat murahan.
- Tampilan tidak boleh terlihat seperti buatan AI.
- Pengunggahan versi baru tidak boleh gagal, dan tidak boleh ada pengunggahan selama presentasi.

## 20. Daftar istilah

| Istilah | Arti |
|---|---|
| Tenant | Kios makanan atau minuman di kantin. |
| Jam ambil | Jam yang dipilih pembeli untuk mengambil pesanan, tiap 5 menit. |
| Jam tercepat | Jam ambil paling awal yang bisa dipilih. |
| Kuota | Jumlah pesanan paling banyak untuk satu jam ambil di satu tenant. |
| Batas waktu pesan | Paling lambat berapa menit sebelum jam ambil pesanan boleh masuk. Diatur penjual. |
| Lama menyiapkan | Menit yang dibutuhkan untuk membuat satu menu. |
| Batas bayar | 5 menit untuk membayar setelah pesanan dibuat. |
| Nomor pesanan | Nomor harian per tenant untuk dipanggil, contoh #023. |
| Kode ambil | Kode 4 karakter untuk mencocokkan pesanan saat diambil. |
| Biaya layanan | Rp1.000 dari pembeli per pesanan. |
| Potongan penjual | Rp1.000 dari bagian penjual per pesanan yang tidak batal. |
| Setoran | Uang bagian penjual yang dikirim setiap hari (simulasi). |
| Tutup sementara | Penjual berhenti menerima pesanan baru untuk sementara. |
| Daftar siap-masak | Ringkasan porsi yang harus dibuat per jam ambil. |
| PWA | Aplikasi web yang bisa dipasang ke layar utama HP seperti aplikasi biasa dan tetap jalan tanpa sinyal. |
| PRD | Dokumen kebutuhan produk versi pertama (7 Oktober 2026). Demo sekarang lebih sempit dari PRD, lihat bagian 14. |
| Reset demo | Tombol di Akun untuk mengembalikan data ke contoh hari ini. |
| Data contoh | Tenant, menu, harga, dan pesanan rekaan untuk demo. |
