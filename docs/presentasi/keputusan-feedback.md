# Keputusan 41 poin feedback kelas

Sumber poin: `docs/presentasi/HANDOFF-FEEDBACK-KELAS.md` (uji kelas Selasa, 8 Desember 2026). Setiap poin diputuskan Haidar: dikerjakan sekarang, ditunda ke versi sungguhan, atau tidak dikerjakan. Kolom Perubahan diisi setelah pekerjaannya selesai dan menjadi bahan butir "apa yang sudah diubah" di presentasi expert 15 Desember 2026.

Cara bertanya (arahan Haidar, 9 Desember 2026): hal kecil seperti isi teks ditanyakan sekaligus dalam satu daftar; hal besar, penting, dan soal tampilan ditanyakan satu per satu. Pratinjau di kotak pertanyaan tidak terlihat oleh Haidar, jadi isi pilihan ditulis di chat dan tampilan ditunjukkan lewat foto.

Urutan kerja minggu ini (keputusan Haidar, 9 Desember 2026): feedback lebih dulu, lalu sisa daftar kerja, lalu bahan presentasi, lalu poles tampilan. Semua dikerjakan secepatnya tanpa batas unggah tertentu.

Di dalam feedback, poin dari dosen (Pak Rendy) dikerjakan lebih dulu (arahan Haidar, 9 Desember 2026): I8 FAQ dan I9 WhatsApp, lalu Q1 teks kuota, I7 chat, I5 dan I6 Tanya Jaminin, dan I10 laporan penjual. Sesudah itu poin lain: catatan roda D2, menu D1, halaman Masuk, I2, I3, I4, dan formulir Daftar jadi mitra.

## Bug dan hal yang tidak jalan

| No | Poin | Keputusan | Perubahan |
|---|---|---|---|
| D2 | Bug pemilihan jam (Fathan, Kel. C) | Bug, diperbaiki langsung | Roda jam di iPad dan laptop menunjuk jam yang berbeda dari jam yang dipakai karena tinggi barisnya dikunci 44 px. Tinggi baris kini dibaca dari layar. Dicek di HP 390 px, iPad 820 px (Safari), laptop 1024 dan 1440 px. Commit 3b952a2. Fathan mencoba di laptop atau iPad, jadi penyebabnya cocok. Tambahan yang disetujui: kalau menit yang dipilih penuh, muncul kalimat singkat di bawah roda, misalnya "14.40 penuh, dipindah ke 14.45". Sudah dipasang 9 Desember: kalimatnya muncul saat menit penuh diketuk atau roda berhenti di menit penuh, juga di Geser jam ambil, dan saat satu jam penuh semua ("Jam 11 penuh, dipindah ke 12.00."). |
| D1 + I1 | Menu masih sedikit, tambah menu (Farras, Kel. A) | Dikerjakan. Menu boleh dikarang karena ini demo. Semua tenant jadi sekitar 5 menu sesuai daftar yang disetujui; Mamadora (6) dan Rustic Grill (5) tetap; Dapur Bu Rini jadi 4. Teks di halaman tenant menjadi "Menu, harga, dan lama menyiapkan adalah contoh untuk demo." | Selesai (11 Desember). Ke-14 menu baru dari daftar di bawah sudah tampil dengan foto. Fotonya dicari lewat Openverse dengan saringan CC0 dan domain publik, dari StockSnap, Flickr, rawpixel, dan WordPress Photo Directory, lalu dipotong 4:3 seperti foto lama. Kreditnya ada di README dan `src/demo/photos.ts`. Menu tanpa berkas foto (misalnya tenant dari formulir Daftar jadi mitra) memakai ikon piring. Usulan, perlu persetujuan: foto Telur Balado (Gary Soup, Flickr) berlisensi CC BY 2.0, bukan CC0, karena tidak ada foto telur balado domain publik yang layak. Nama fotografer dan tautan lisensinya dicantumkan; kalau tidak mau, foto ini diganti ikon piring. |

## Usulan

| No | Poin | Keputusan | Perubahan |
|---|---|---|---|
| I8 | FAQ (Pak Rendy) | Dikerjakan. Dua FAQ: FAQ Pembeli untuk pembeli dan FAQ Penjual untuk penjual, masing-masing paling banyak 10 pertanyaan umum yang diurutkan sesuai alur pakai (bukan disalin dari pertanyaan penguji). Letaknya di Akun dan di halaman Masuk. Claude mengusulkan pertanyaan dan pilihan jawaban, Haidar memilih. Isi final ada di bagian FAQ di bawah. | Halaman Pertanyaan umum (/bantuan) dengan tab Pembeli dan Penjual, 10 pertanyaan masing-masing, jawaban terbuka saat diketuk. Bisa dibuka tanpa akun dari halaman Masuk, dan dari Akun bagian Bantuan dengan tab sesuai akun. Commit fc2fc20. |
| I9 | Tombol CS ke WhatsApp (Pak Rendy) | Dikerjakan. Tombol Hubungi tim Jaminin membuka WhatsApp tim di nomor 0878-3925-6171 (wa.me/6287839256171), nomor dari Haidar. Letaknya di bagian Bantuan Akun, di akhir FAQ, dan di lembar Laporkan masalah. | Tombol Hubungi tim Jaminin membuka WhatsApp 0878-3925-6171 dengan teks awal. Ada di Akun bagian Bantuan, di akhir Pertanyaan umum, dan di lembar Laporkan masalah (teks awal berisi kode pesanan dan nama tenant). Commit fc2fc20. |
| I7 | Chat CS, chat AI, chat pembeli dengan penjual (Pak Rendy) | Dikerjakan. Chat CS lewat WhatsApp (I9). Chat AI lewat asisten Tanya Jaminin (I5/I6). Chat pembeli dengan penjual seperti I11. | Chat CS sudah ada lewat WhatsApp (I9) dan chat pembeli dengan penjual sudah ada (I11). Chat AI lewat Tanya Jaminin (I5/I6) juga sudah ada. |
| I11 | Chat pembeli dengan penjual (Kayleena, Kel. E) | Dikerjakan sebagai chat simulasi per pesanan dengan balasan cepat. Pesan pembeli muncul di akun Penjual pada perangkat yang sama dan bisa dibalas; ada pesan siap pakai seperti "Saya sudah di depan tenant" dan "Pesanan siap, silakan ambil". Tanpa server, chat tidak sampai ke HP lain. | Tombol Chat penjual di halaman pesanan pembeli dan tombol Chat di kartu pesanan penjual, keduanya dengan jumlah pesan belum dibaca. Kartu penjual menampilkan pesan terbaru yang belum dibaca. Ada empat balasan cepat per pihak sesuai keputusan kecil nomor 18 dan teks bebas sampai 200 karakter. Pesan baru masuk ke Notifikasi lawan bicara. Chat hanya terbuka untuk pesanan yang sudah dibayar dan masih berjalan, lalu tertutup saat pesanan selesai atau batal. |
| I5 | Rekomendasi menu (Pak Rendy) | Dikerjakan dengan AI sungguhan (DeepSeek, saldo milik Haidar) lewat satu asisten Tanya Jaminin. Letaknya berbeda per perangkat, dipilih Haidar 9 Desember setelah melihat riset pola asisten chat: di HP tab Tanya di menu bawah membuka lembar dari bawah yang bisa diperbesar menjadi satu layar; di iPad ikon bulat di pojok kanan bawah Beranda membuka panel tepat di atas ikon itu; di laptop item Tanya di menu samping membuka panel setinggi layar di sisi kanan. Modal di tengah layar laptop ditolak karena menutupi halaman. Rujukan: panel samping Material Design (material.io/components/sheets-side), panduan chatbot PatternFly, tata letak asisten AI dari SAP dan LogRocket, ukuran peluncur Intercom, dan temuan Baymard bahwa tombol chat tidak boleh menutupi isi halaman. Satu tempat untuk semua pertanyaan: di kepala lembar ada tombol kecil "Chat CS" ke WhatsApp tim Jaminin. | HP: menu bawah pembeli empat tab (Beranda, Pesanan, Tanya, Akun). Tab Tanya tidak berpindah halaman; lembar Tanya Jaminin muncul di atas halaman yang sedang dibuka, dan tombol Perbesar menjadikannya satu layar penuh dengan kotak tanya tetap di bawah. iPad: ikon Tanya Jaminin hanya ikon, di pojok kanan bawah Beranda, naik ke atas bilah keranjang kalau keranjang tampil; panel melayang di atasnya tanpa menggelapkan halaman, jadi Beranda tetap bisa digulir. Laptop: item Tanya di menu samping (di atas Akun) membuka panel kanan setinggi layar, juga tanpa latar gelap. Esc menutup panel. Di semua perangkat: tombol "Chat CS" kecil (ikon dan teks pendek) ke WhatsApp 0878-3925-6171 di kepala lembar, kotak tanya di paling bawah, dan catatan "Dijawab AI, bisa keliru." di tengah, di bawah kotak tanya. Lembar tertutup sendiri saat pembeli mengetuk menu yang disarankan, dan jawaban terakhir tetap ada saat lembar dibuka lagi (Draf tampilan). Pembeli mengetik pertanyaan atau mengetuk salah satu dari tiga contoh. Jawaban DeepSeek (model deepseek-flash) tampil bersama paling banyak 4 kartu menu yang langsung membuka rincian menu itu. |
| I6 | AI menawarkan menu sesuai jam dan rentang harga (Pak Rendy) | Dikerjakan bersama I5. Pembeli mengetik kebutuhan (misalnya batas harga dan jam ambil); AI menyarankan menu yang benar-benar tersedia di jam itu dalam kartu yang bisa langsung diketuk, dan bisa menjawab pertanyaan seputar FAQ. Kunci API disimpan Haidar di Environment Variables Vercel, tidak di repo. Paket Vercel Hobby (dikonfirmasi Haidar) tidak bisa ditagih; pengaman dipasang supaya batas pemakaian tidak terlewati dan saldo DeepSeek tidak terkuras. | Aplikasi mengirim daftar menu yang sedang dijual beserta harga, lama menyiapkan, dan jam siap paling cepat hasil hitungan mesin Jaminin, ditambah FAQ Pembeli. AI hanya boleh memilih id dari daftar itu; id lain dibuang, dan harga serta jam di kartu diambil dari data Jaminin, bukan dari teks AI. Pengaman biaya: 10 pertanyaan per 10 menit per pengguna (di aplikasi dan di server), 300 pertanyaan per hari, jawaban paling panjang 400 token, waktu tunggu 20 detik. Kunci disimpan di Environment Variables Vercel sebagai sensitive. Uji langsung 9 Desember: jawaban datang sekitar 2 detik. |
| I10 | Dashboard penjual: cashflow, laporan, ekspor (Pak Rendy) | Selesai (9 Desember). Tab Setoran diganti Laporan, jadi menu bawah HP tetap tiga tab (pilihan Haidar). Tab Harian memuat setoran hari ini beserta rinciannya, Bulanan dan Tahunan memuat grafik penjualan, jumlah pesanan, menu terlaris, potongan, uang kembali, dan diterima bersih. Ketuk batang untuk melihat angkanya, ketuk lagi untuk membuka rincian hari atau bulan itu. Unduh PDF (jsPDF 4.2.1 dengan jspdf-autotable 5.0.9) dan Excel (.xlsx yang dibuat sendiri dengan fflate 0.8.3), dimuat hanya saat tombol ditekan. Bulan sebelum bulan berjalan memakai data contoh yang tetap sama tiap dibuka, ditandai batang bergaris dan catatan. | |
| I2 | Biaya bungkus (Kayleena, Kel. E) | Selesai (9 Desember). Biaya bungkus ditagih sekali per pesanan saat memilih Bungkus, diatur tiap tenant di Menu dan pengaturan (Rp0 sampai Rp5.000, langkah Rp500, bawaan Rp1.000). Uangnya masuk ke tenant, tampil di ringkasan checkout dan rincian pesanan, ikut dihitung di Laporan, dan dikembalikan kalau pesanan batal. Perubahan angka hanya berlaku untuk pesanan baru. | |
| I3 | Pakai QR, bukan kode (Kayleena, Kel. E) | Dikerjakan. Di Serahkan kode ada tombol Pindai QR yang membuka kamera. QR di HP pembeli berisi kode dan ringkasan pesanan (tenant, menu, jam ambil), jadi laptop atau iPad penjual bisa menampilkan dan menyerahkan pesanan dari HP lain. Status di HP pembeli tidak ikut berubah karena tidak ada server, dan ini dijelaskan di layar. Pemindai memakai pustaka gratis dari npm karena Safari belum punya pemindai bawaan. | Selesai (9 Desember). Pemindai memakai qr-scanner 1.4.2 (MIT, sekitar 16 kB gzip), dimuat hanya saat Pindai QR ditekan; memakai pemindai bawaan browser kalau ada. QR tiket kini berisi kode, nomor pesanan, nama pengambil, menu, tanggal, dan jam ambil. Pesanan yang ada di perangkat penjual langsung ditemukan seperti kode yang diketik; pesanan dari HP lain tampil sebagai ringkasan dengan catatan bahwa status di HP pembeli tidak ikut berubah. QR tenant lain dan QR tanggal lain ditolak dengan pesan. Header Permissions-Policy di vercel.json diubah supaya kamera boleh dipakai situs sendiri. Disetujui Haidar (11 Desember): (a) kalau kamera ditolak atau tidak ada, penjual bisa memilih foto QR dari galeri; (b) menyerahkan pesanan dari HP lain tidak tercatat di Laporan penjual, karena harga tidak ikut di QR. |
| I4 | Promo atau voucher (Justin, Kel. D) | Selesai (9 Desember) sebagai promo jam sepi sesuai PRD. Penjual memasang satu promo per tenant di Menu dan pengaturan: persen (5% sampai 50%) atau rupiah (Rp500 sampai Rp10.000), jam mulai dan selesai tiap 30 menit, dan sakelar aktif. Potongan ditanggung penjual, dikunci di pesanan saat dibuat (menggeser jam ambil tidak mengubah harga, sesuai Usulan U2), dan dihitung ulang kalau menu habis dihapus. Tanda "−10%" tampil di roda jam ambil, ringkasan jam, chip halaman tenant, ringkasan checkout, dan rincian pesanan. Laporan memakai penjualan setelah promo. Disetujui Haidar (11 Desember): jam selesai tidak termasuk (promo 14.00 sampai 15.00 berlaku untuk jam ambil 14.00 sampai 14.55), dan tanda promo tidak tampil di dialog Geser jam ambil. | |

## Pertanyaan

| No | Poin | Keputusan | Perubahan |
|---|---|---|---|
| Q1 | Kenapa ada kuota tiap menu (Pak Rendy) | Teks kuota di layar diperjelas (keputusan kecil nomor 1 sampai 4 di bawah). Kuota berlaku per jam ambil per tenant, bukan per menu. | Teks kuota diganti: chip tenant "Terima 3 pesanan tiap jam ambil", roda "sisa 2 pesanan", checkout "Tiap jam ambil hanya menerima 3 pesanan, supaya dapur tidak kewalahan.", lembar menu "Satu menu paling banyak 10 porsi per pesanan." Supaya seragam, kartu Beranda ("sisa 2 pesanan") dan ringkasan jam ambil ("Sisa 2 dari 3 pesanan") ikut diganti. Di HP 320 px kolom menit roda dilebarkan supaya keterangan tidak terpotong. |
| Q2 | Cara batal pesanan (Wanda) | Sudah ada di aplikasi, dijawab di FAQ (Pembeli nomor 10). | |
| Q3 | Uang kembali ke mana (Kayleena) | Dijawab di faq (Pembeli nomor 10 dan kalimat tetap prototipe). | |
| Q4 | Biaya admin (Hanif) | Dijawab di faq (Pembeli nomor 6). | |
| Q5 | Bisa bayar tunai (Atmam) | Dijawab di faq (Pembeli nomor 5). | |
| Q6 | Menu habis langsung diperbarui (Atmam) | Dijawab di faq (Penjual nomor 5). | |
| Q7 | Pemilik kantin tahu ada pesanan (Fauziah) | Dijawab di faq (Penjual nomor 1). | |
| Q8 | Versi untuk pegawai kantin (Kayleena) | Bahan presentasi (slide cadangan tanya jawab). | |
| Q9 | Tenant baru bisa ikut (Hanif) | Dijawab di faq (Pembeli nomor 11) dan formulir Daftar jadi mitra. | Selesai (9 Desember). Tautan Daftar jadi mitra di halaman Masuk membuka formulir /daftar-mitra yang bisa diisi tanpa akun. Pendaftar muncul di Tim Jaminin, Penjual, lengkap dengan nama pemilik dan nomor HP, dan tampil di Beranda setelah disetujui. |
| Q10 | Tenant yang tutup jam 7 (Ethel) | Bahan presentasi (slide cadangan tanya jawab). | |
| Q11 | Kerja sama dengan stand (Wanda) | Bahan presentasi (slide cadangan tanya jawab). | |
| Q12 | Izin BINUS (Wanda) | Bahan presentasi (slide cadangan tanya jawab). | |
| Q13 | Kelayakan eksekusi ke depan (Pak Rendy) | Bahan presentasi (slide cadangan tanya jawab). | |
| Q14 | Sambung ke vending machine (Axel) | Bahan presentasi (slide cadangan tanya jawab). | |
| Q15 | Dosen bisa pakai (Wanda) | Dijawab di faq (Pembeli nomor 2). | |
| Q16 | Kalau pesanan terlalu menumpuk (Wanda) | Dijawab di faq (Penjual nomor 7). | |

## Yang disukai dan dijaga

| No | Poin | Keputusan | Catatan |
|---|---|---|---|
| L1 sampai L12 | Praktis, tanpa antre, ambil dengan kode, interaksi halus, rasa aplikasi, pesan dulu, metode bayar lengkap, otomatis, kabar Siap diambil, tampilan bersih | Tidak butuh keputusan (disetujui Haidar). Dipakai sebagai daftar periksa. | Setiap perubahan di atas tidak boleh merusak hal ini. |

## Keputusan kecil (disetujui Haidar sekaligus, 9 Desember 2026)

Teks kuota (Q1):

1. Chip di halaman tenant: "Kuota 3 per jam ambil" menjadi "Terima 3 pesanan tiap jam ambil".
2. Di roda jam: "sisa 2" menjadi "sisa 2 pesanan".
3. Di checkout: "Tiap jam punya kuota supaya dapur tidak kewalahan." menjadi "Tiap jam ambil hanya menerima 3 pesanan, supaya dapur tidak kewalahan." Angkanya mengikuti kuota tenant.
4. Di lembar menu: "Paling banyak 10 porsi tiap menu" menjadi "Satu menu paling banyak 10 porsi per pesanan."

WhatsApp tim Jaminin (I9):

5. Teks awal dari Akun dan FAQ: "Halo tim Jaminin, saya mau bertanya: ".
6. Teks awal dari Laporkan masalah: "Halo tim Jaminin, saya mau melaporkan masalah pesanan [kode] di [tenant]: ".

FAQ (I8):

7. Di halaman Masuk ada tautan "Pertanyaan umum" yang membuka satu halaman dengan dua tab, Pembeli dan Penjual. Dari Akun, tab yang terbuka mengikuti peran yang sedang dipakai.

Daftar jadi mitra:

8. Isian: nama tenant, jenis (Makanan, Minuman, atau Makanan dan minuman), nama pemilik, nomor HP, dan satu menu pertama (nama, harga, lama menyiapkan) supaya tenant tidak tampil kosong di Beranda.
9. Setelah dikirim muncul "Pendaftaran terkirim. Tim Jaminin akan memeriksanya." Pendaftar masuk ke Tim Jaminin, Penjual, yang sudah punya tombol Setujui dan Tolak. Setelah disetujui, tenantnya tampil di Beranda.

Hasil (9 Desember): sesuai nomor 8 dan 9. Isian diperiksa sebelum dikirim: nama 2 sampai 40 huruf, nomor HP diawali 08 atau 62 (10 sampai 14 angka), harga Rp1.000 sampai Rp500.000 kelipatan Rp500 seperti harga menu lain, lama menyiapkan 1 sampai 60 menit, dan nama tenant tidak boleh sama dengan tenant yang sudah ada. Pendaftar ikut terbawa saat data demo dibuat ulang tiap hari. Disetujui Haidar (11 Desember): (a) tenant baru memakai nilai bawaan yang bisa diubah setelah disetujui: buka sepanjang hari, kuota 3 pesanan per jam ambil, batas waktu pesan 5 menit, biaya bungkus Rp1.000; (b) deskripsi tenant diisi otomatis dengan nama menu pertama, dan tenant tampil tanpa foto (ikon piring) sampai fotonya ada; (c) layar Pendaftaran terkirim punya tombol "Periksa sebagai Tim Jaminin" untuk mempercepat demo.

Biaya bungkus (I2):

10. Penjual mengaturnya di Menu dan pengaturan, dari Rp0 sampai Rp5.000 dengan langkah Rp500. Bawaannya Rp1.000; Rp0 berarti gratis.
11. Di ringkasan checkout muncul baris "Biaya bungkus" hanya kalau memilih Bungkus.

Promo jam sepi (I4):

12. Data contoh: Pizzario potongan 10% untuk jam ambil 14.00 sampai 15.00, dan Good Moments Coffee potongan Rp2.000 untuk jam ambil 15.00 sampai 16.00.
13. Di roda jam, menit berpromo diberi tanda kecil seperti "−10%".
14. Penjual mengatur satu promo per tenant di Menu dan pengaturan: jenis (persen atau rupiah), besar, jam mulai, jam selesai, dan sakelar aktif.

Tanya Jaminin (I5, I6):

15. Memakai model obrolan DeepSeek yang paling hemat (namanya dicek di dokumentasi resmi saat dikerjakan). Jawaban paling panjang sekitar 400 token, pertanyaan paling panjang 300 karakter.
16. Batas: 10 pertanyaan per 10 menit untuk tiap pengguna, 300 pertanyaan per hari untuk seluruh aplikasi, waktu tunggu 20 detik.
17. Kalau AI tidak bisa dipakai (kunci belum dipasang, batas habis, atau gagal), muncul "Tanya Jaminin sedang tidak tersedia." Pembeli tetap bisa mencari menu sendiri. Tidak ada jawaban palsu yang mengaku AI.

Chat (I11):

18. Balasan cepat pembeli: "Saya sudah di depan tenant", "Saya terlambat 5 menit", "Tolong tanpa sambal", "Terima kasih". Balasan cepat penjual: "Pesanan siap, silakan ambil", "Mohon tunggu sebentar", "Ada menu yang habis", "Terima kasih". Pesan juga bisa diketik bebas, paling panjang 200 karakter.

Pustaka:

19. Pemindai QR (I3) serta pembuat PDF dan Excel (I10) memakai pustaka gratis dari npm, dipilih setelah cek dokumentasinya. Tidak ada layanan berbayar.

Pertanyaan dan pujian:

20. Q2 sampai Q7, Q9, Q15, dan Q16 dijawab di FAQ. Q8 dan Q10 sampai Q14 menjadi bahan presentasi, sebagai slide cadangan untuk tanya jawab.
21. L1 sampai L12 tidak butuh keputusan dan dipakai sebagai daftar periksa supaya tiap perubahan tidak merusaknya.

## Tambahan di luar 41 poin

| Hal | Keputusan | Perubahan |
|---|---|---|
| Halaman Masuk membingungkan bagi beberapa penguji (disampaikan Haidar, 9 Desember 2026) | Direvisi dan desainnya diperbaiki. Yang membingungkan: tidak tahu harus memilih akun yang mana, dan tiket kuning dikira bisa diketuk. Pilihan desain ditunjukkan ke Haidar lewat foto. | Selesai (11 Desember). Haidar memilih Pembeli sebagai pilihan utama: kartu besar biru tua di bawah judul "Mau coba sebagai siapa?" dengan kalimat "Baru pertama kali? Mulai dari Pembeli." Penjual dan Tim Jaminin menjadi dua tombol kecil di bawah "Lihat dari sisi lain", ditambah saran urutan coba (pesan sebagai Pembeli, lalu ganti ke Penjual untuk melihat pesanan masuk). Tiket kuning tetap seperti sebelumnya atas pilihan Haidar. |

## FAQ

Kalimat tetap di bawah kedua FAQ: "Jaminin masih prototipe. Pembayaran dan uang kembali di sini simulasi, tanpa uang sungguhan."

Haidar memutuskan jumlahnya tetap 11 untuk Pembeli dan 12 untuk Penjual. Tambahan sesudah 9 Desember: Pembeli nomor 7 (promo jam sepi), Penjual nomor 10 (promo jam sepi) dan 12 (laporan bulanan dan tahunan), Penjual nomor 4 menyebut pindai QR, dan Penjual nomor 11 menyebut Laporan tab Harian.

### FAQ Pembeli (urut alur)

| No | Pertanyaan | Jawaban |
|---|---|---|
| 1 | Apa itu Jaminin? | Jaminin adalah aplikasi untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi. Pilih jam ambil, bayar di muka, lalu ambil sendiri tanpa antre. |
| 2 | Siapa saja yang bisa pakai Jaminin? | Siapa saja yang membeli di kantin BINUS @Bekasi, termasuk mahasiswa, dosen, staf, dan tamu. |
| 3 | Bagaimana cara memesan? | Pilih menu, pilih jam ambil, bayar, lalu simpan kode ambilnya. |
| 4 | Jam ambil apa saja yang bisa dipilih? | Tiap 5 menit, untuk hari ini atau besok. Jam paling awal sudah dihitung dari lama menyiapkan menumu, jadi pesanan pasti sempat disiapkan. |
| 5 | Bisa bayar pakai apa saja? | QRIS, dompet digital (GoPay, OVO, DANA, ShopeePay), virtual account bank, kartu debit atau kredit, dan PayLater. Pembayaran dilakukan di muka, jadi belum bisa bayar tunai. |
| 6 | Ada biaya tambahan? | Ada biaya layanan Rp1.000 per pesanan. Kalau memilih Bungkus, ada juga biaya bungkus dari tenant, biasanya Rp1.000. Keduanya tampil di ringkasan sebelum kamu membayar, dan ikut dikembalikan kalau pesanan batal. |
| 7 | Apa arti tanda −10% di jam ambil? | Itu promo jam sepi dari tenant. Pilih jam ambil yang bertanda itu, dan potongannya langsung tampil di ringkasan sebelum kamu membayar. Menggeser jam ambil sesudah membayar tidak mengubah harga. |
| 8 | Bagaimana saya tahu pesanan sudah siap? | Jaminin memberi kabar saat penjual menandai pesananmu siap diambil. Statusnya juga terlihat di halaman Pesanan. |
| 9 | Bagaimana cara mengambil pesanan? | Datang ke tenant pada jam ambil, tunjukkan kode ambil ke penjual, lalu pesananmu diserahkan. |
| 10 | Bisakah pesanan dibatalkan? | Bisa, selama penjual belum mulai menyiapkan. Batalkan dari halaman pesanan, dan uangmu kembali penuh. |
| 11 | Bagaimana cara daftar jadi mitra? | Isi formulir Daftar jadi mitra di halaman Masuk. Tim Jaminin memeriksa pendaftaranmu, dan tenantmu tampil di Beranda setelah disetujui. |

### FAQ Penjual (urut alur)

| No | Pertanyaan | Jawaban |
|---|---|---|
| 1 | Bagaimana pesanan masuk? | Pesanan yang sudah dibayar langsung muncul di papan Pesanan dengan bunyi. Pesanan otomatis diterima, tanpa perlu dikonfirmasi. |
| 2 | Pesanan mana yang disiapkan lebih dulu? | Papan Pesanan mengelompokkan pesanan per jam ambil. Siapkan mulai dari jam ambil yang paling dekat. |
| 3 | Bagaimana memberi tahu pembeli bahwa pesanan siap? | Ketuk Tandai siap. Pembeli langsung mendapat kabar. |
| 4 | Bagaimana menyerahkan pesanan? | Minta pembeli menunjukkan kode ambil. Di Serahkan kode, ketik kodenya atau pindai QR-nya dengan kamera, lalu serahkan pesanannya. |
| 5 | Bagaimana kalau menu habis? | Matikan menu itu di halaman Menu supaya tidak bisa dipesan. Kalau pesanan sudah terlanjur dibayar, tandai Habis di pesanan itu. Pembeli lalu memilih ganti menu, hapus menu, atau batal. |
| 6 | Bisakah toko tutup sementara? | Bisa, lewat Tutup sementara. Selama tutup, pembeli tidak bisa memesan. Pesanan yang sudah masuk tetap dikerjakan. |
| 7 | Bagaimana kalau kantin sedang ramai? | Tiap jam ambil hanya menerima 3 pesanan, jadi pesanan tidak menumpuk. |
| 8 | Bisakah pembeli membatalkan atau menggeser jam ambil? | Bisa, selama pesanan belum mulai disiapkan. Pesanan yang batal hilang dari papan. Jam ambil yang digeser langsung terlihat di pesanan. |
| 9 | Berapa potongan untuk penjual? | Rp1.000 per pesanan selesai. Pesanan yang batal tidak dipotong. |
| 10 | Bagaimana memasang promo jam sepi? | Buka Menu dan pengaturan, bagian Promo jam sepi. Pilih persen atau rupiah, besar potongan, jam mulai dan selesai, lalu nyalakan sakelarnya. Potongan ditanggung penjual dan hanya berlaku untuk pesanan baru. |
| 11 | Kapan uang penjualan diterima? | Setoran dihitung dari pesanan selesai tiap hari, lalu dikirim ke rekening penjual setelah hari itu berakhir. Rinciannya ada di Laporan, tab Harian. Di prototipe ini, pengirimannya masih simulasi. |
| 12 | Di mana melihat penjualan bulanan atau tahunan? | Di halaman Laporan. Pilih Harian, Bulanan, atau Tahunan untuk melihat penjualan, menu terlaris, potongan, dan uang yang diterima. Laporan bisa diunduh sebagai PDF atau Excel. |

## Daftar menu tambahan yang disetujui (D1 + I1)

Harga dan lama menyiapkan adalah contoh. Foto lama dari Unsplash dan Pexels; foto menu baru berlisensi CC0 atau domain publik, kecuali Telur Balado (CC BY 2.0, lihat baris D1 + I1 di atas).

| Tenant | Menu baru | Harga |
|---|---|---|
| Good Moments Coffee | Cappuccino (dingin atau panas) | Rp20.000 |
| Pizzario 1$ Pizza | Margherita | Rp15.000 |
| Pizzario 1$ Pizza | Chicken BBQ | Rp18.000 |
| Bakso Malang Mahkota | Bakso Urat (pilihan mi) | Rp22.000 |
| Bakso Malang Mahkota | Bakso Telur (pilihan mi) | Rp22.000 |
| Bakso Malang Mahkota | Bakso Bakar | Rp18.000 |
| Bakso Malang Mahkota | Es Teh Manis | Rp5.000 |
| Mama Bento | Chicken Karaage | Rp24.000 |
| Mie Ayam Bangka Asen | Mi Ayam Komplit (pangsit dan bakso) | Rp25.000 |
| Mie Ayam Bangka Asen | Pangsit Goreng | Rp12.000 |
| Mie Ayam Bangka Asen | Bakso Kuah | Rp15.000 |
| Mie Ayam Bangka Asen | Es Teh Manis | Rp5.000 |
| Warung Nusantara | Mie Rebus Tek Tek (level pedas) | Rp18.000 |
| Warung Nusantara | Bihun Goreng | Rp18.000 |
| Dapur Bu Rini (pendaftar) | Nasi Telur Balado | Rp15.000 |
| Dapur Bu Rini (pendaftar) | Es Teh Manis | Rp5.000 |
