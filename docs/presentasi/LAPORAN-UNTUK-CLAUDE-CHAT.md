# Laporan untuk Claude Chat: bahan slide presentasi expert Jaminin

Berkas ini menjawab permintaan di `docs/presentasi/HANDOFF-FEEDBACK-KELAS.md` bagian 9. Isinya bahan untuk slide presentasi expert yang interaktif: apa yang sudah diubah dari feedback kelas, foto layar, FAQ final, alur peragaan, dan bahan merek.

- Presentasi: Selasa, 15 Desember 2026, pukul 11.00, paling lama 5 menit (1 menit ide, 2 menit prototipe, 2 menit feedback grid).
- Situs demo: https://jaminin-demo.vercel.app
- Foto layar: folder `docs/presentasi/foto/` (indeks di bagian 2 dan 5).
- Sumber keputusan per poin: `docs/presentasi/keputusan-feedback.md`. Sumber poin feedback dan Feedback Grid: `docs/presentasi/HANDOFF-FEEDBACK-KELAS.md` bagian 4 dan 5.
- Laporan disusun 12 Desember 2026 dan diperbarui 13 Desember 2026 (bagian 7, 9, 12, 13, dan 14). Semua angka di sini berasal dari repo. Tidak ada angka pengguna, testimoni, atau data tenant yang dikarang.
- Bahan merek siap pakai (logo, QR situs, poster): folder `docs/presentasi/merek/` (bagian 12).

### Isi paket untuk Claude Chat

Kalau berkas ini dikirim bersama berkas lain, urutan bacanya:

1. Berkas ini: bahan slide langsung.
2. `docs/presentasi/HANDOFF-FEEDBACK-KELAS.md`: permintaan asli tim, poin feedback kelas, dan Feedback Grid.
3. `docs/presentasi/keputusan-feedback.md`: keputusan Haidar untuk 41 poin feedback.
4. `docs/HANDOFF-CLAUDE-CHAT.md`: konteks lengkap produk (masalah, wawancara, aturan, pesaing). Ditulis 9 Desember; kalau berbeda dengan berkas ini, berkas ini yang berlaku.
5. `PRODUCT.md` dan `DESIGN.md`: arah produk dan design system.
6. `docs/PRD.md`: rencana produk lengkap. Bagian teknis berbasis Supabase tidak berlaku untuk demo.
7. `docs/CHECKLIST-DEMO.md`: daftar cek sebelum presentasi beserta hasil cek otomatis 13 Desember.
8. Folder `docs/presentasi/foto/` (foto layar) dan `docs/presentasi/merek/` (logo, QR, poster).

## 1. Tabel perubahan per poin feedback

Uji kelas Selasa, 8 Desember 2026: 15 orang (14 mahasiswa dan Pak Rendy), dihitung sebagai 6 unit. Ada 41 poin: 2 bug (D), 11 usulan (I), 16 pertanyaan (Q), dan 12 pujian (L). Semua poin diputuskan Haidar satu per satu.

Ringkasnya: kedua bug diperbaiki, semua 11 usulan dikerjakan, 10 pertanyaan kini dijawab langsung di aplikasi (FAQ atau fitur baru), dan 6 pertanyaan lain menjadi slide cadangan tanya jawab. Pujian L1 sampai L12 dipakai sebagai daftar periksa supaya tidak ada yang rusak.

### Bug

| No | Poin (dari siapa) | Status | Apa yang diubah |
|---|---|---|---|
| D2 | Pemilihan jam meleset (Fathan, Kel. C) | Diperbaiki | Di iPad dan laptop, roda jam menunjuk jam yang berbeda dari jam yang dipakai. Sekarang jam yang ditunjuk sama dengan jam yang dipesan. Kalau menit yang dipilih penuh, muncul kalimat seperti "14.40 penuh, dipindah ke 14.45". |
| D1 + I1 | Menu masih sedikit (Farras, Kel. A) | Dikerjakan | 14 menu baru dengan foto. Hampir semua tenant kini punya sekitar 5 menu. Halaman tenant memberi tahu bahwa menu, harga, dan lama menyiapkan adalah contoh untuk demo. |

### Usulan

| No | Poin (dari siapa) | Status | Apa yang diubah |
|---|---|---|---|
| I8 | FAQ (Pak Rendy) | Dikerjakan | Halaman Pertanyaan umum dengan tab Pembeli (11 pertanyaan) dan Penjual (12 pertanyaan). Bisa dibuka tanpa akun dari halaman Masuk, dan dari Akun bagian Bantuan. |
| I9 | Tombol CS ke WhatsApp (Pak Rendy) | Dikerjakan | Tombol Hubungi tim Jaminin membuka WhatsApp tim (0878-3925-6171) dengan teks awal. Ada di Akun, di akhir FAQ, dan di Laporkan masalah (teks awalnya sudah berisi kode pesanan dan nama tenant). |
| I7 | Chat CS, chat AI, chat dengan penjual (Pak Rendy) | Dikerjakan | Tiga jalur: CS lewat WhatsApp (I9), AI lewat Tanya Jaminin (I5, I6), dan chat pembeli dengan penjual (I11). |
| I5 | Rekomendasi menu (Pak Rendy) | Dikerjakan | Asisten AI Tanya Jaminin. Di HP ada tab Tanya di menu bawah, di iPad ikon bulat di pojok kanan bawah Beranda, di laptop item Tanya di menu samping. Jawaban datang bersama paling banyak 4 kartu menu yang bisa langsung diketuk. |
| I6 | AI menawarkan menu sesuai jam dan harga (Pak Rendy) | Dikerjakan | AI hanya boleh memilih dari menu yang benar-benar dijual, dan harga serta jam siap di kartu diambil dari data Jaminin, bukan dari teks AI. Ada batas pemakaian supaya biaya tidak membengkak. Tertulis "Dijawab AI, bisa keliru." |
| I10 | Dashboard penjual: cashflow, laporan, ekspor (Pak Rendy) | Dikerjakan | Tab Setoran menjadi Laporan dengan tab Harian, Bulanan, dan Tahunan: grafik penjualan, jumlah pesanan, menu terlaris, potongan, uang kembali, dan uang diterima bersih. Bisa diunduh sebagai PDF dan Excel. |
| I11 | Chat pembeli dengan penjual (Kayleena, Kel. E) | Dikerjakan | Chat per pesanan dengan balasan cepat, misalnya "Saya sudah di depan tenant" dan "Pesanan siap, silakan ambil". Pesan baru masuk ke Notifikasi. Karena demo tanpa server, chat hanya terlihat di perangkat yang sama. |
| I2 | Biaya bungkus (Kayleena, Kel. E) | Dikerjakan | Biaya bungkus diatur tiap tenant (Rp0 sampai Rp5.000, bawaan Rp1.000), ditagih sekali per pesanan Bungkus, masuk ke penjual, dan ikut dikembalikan kalau batal. |
| I3 | Pakai QR, bukan kode (Kayleena, Kel. E) | Dikerjakan | Penjual bisa menekan Pindai QR di Serahkan kode untuk memindai QR di HP pembeli. Kalau kamera tidak bisa dipakai, penjual bisa memilih foto QR dari galeri. Mengetik kode tetap bisa. |
| I4 | Promo atau voucher (Justin, Kel. D) | Dikerjakan | Promo jam sepi: penjual memasang potongan persen atau rupiah untuk rentang jam ambil tertentu. Jam berpromo diberi tanda "−10%" di roda jam. Contoh di demo: Pizzario 10% untuk jam ambil 14.00 sampai 15.00, Good Moments Coffee Rp2.000 untuk 15.00 sampai 16.00. |

### Pertanyaan

Nomor FAQ di tabel ini mengikuti FAQ final di bagian 3.

| No | Pertanyaan (dari siapa) | Status | Jawaban di aplikasi |
|---|---|---|---|
| Q1 | Kenapa ada kuota tiap menu (Pak Rendy) | Teks diperjelas | Kuota berlaku per jam ambil per tenant, bukan per menu. Teks di layar kini berbunyi "Terima 3 pesanan tiap jam ambil", "sisa 2 pesanan", dan "Tiap jam ambil hanya menerima 3 pesanan, supaya dapur tidak kewalahan." |
| Q2 | Cara batal pesanan (Wanda) | Dijawab di FAQ | FAQ Pembeli nomor 10. |
| Q3 | Uang kembali ke mana (Kayleena) | Dijawab di FAQ | FAQ Pembeli nomor 10 dan catatan prototipe di bawah FAQ. |
| Q4 | Biaya admin (Hanif) | Dijawab di FAQ | FAQ Pembeli nomor 6. |
| Q5 | Bisa bayar tunai (Atmam) | Dijawab di FAQ | FAQ Pembeli nomor 5. |
| Q6 | Menu habis langsung diperbarui (Atmam) | Dijawab di FAQ | FAQ Penjual nomor 5. |
| Q7 | Pemilik kantin tahu ada pesanan (Fauziah) | Dijawab di FAQ | FAQ Penjual nomor 1. |
| Q9 | Tenant baru bisa ikut (Hanif) | Dijawab di FAQ dan fitur baru | FAQ Pembeli nomor 11, ditambah formulir Daftar jadi mitra di halaman Masuk. Pendaftar diperiksa Tim Jaminin, lalu tenantnya tampil di Beranda. |
| Q15 | Dosen bisa pakai (Wanda) | Dijawab di FAQ | FAQ Pembeli nomor 2. |
| Q16 | Kalau pesanan menumpuk (Wanda) | Dijawab di FAQ | FAQ Penjual nomor 7. |
| Q8 | Versi untuk pegawai kantin (Kayleena) | Slide cadangan | Lihat bagian 8. |
| Q10 | Tenant yang tutup jam 7 (Ethel) | Slide cadangan | Lihat bagian 8. |
| Q11 | Kerja sama dengan stand (Wanda) | Slide cadangan | Lihat bagian 8. |
| Q12 | Izin BINUS (Wanda) | Slide cadangan | Lihat bagian 8. |
| Q13 | Kelayakan eksekusi ke depan (Pak Rendy) | Slide cadangan | Lihat bagian 8. |
| Q14 | Sambung ke vending machine (Axel) | Slide cadangan | Lihat bagian 8. |

### Tambahan di luar 41 poin

| Hal | Status | Apa yang diubah |
|---|---|---|
| Halaman Masuk membingungkan: tidak tahu harus pilih akun mana, dan tiket kuning dikira bisa diketuk (disampaikan Haidar) | Dikerjakan | Judul baru "Mau coba sebagai siapa?". Pembeli menjadi pilihan utama dengan kartu besar dan kalimat "Baru pertama kali? Mulai dari Pembeli." Penjual dan Tim Jaminin menjadi dua tombol kecil di bawah "Lihat dari sisi lain", ditambah saran urutan coba. Tiket kuning tetap. |

### Untuk slide "apa yang sudah diubah"

Kalau slide hanya muat beberapa butir, urutan yang disarankan mengikuti Feedback Grid (paling sering disebut lebih dulu) dan permintaan dosen:

1. Pertanyaan soal uang dan sisi tenant (4 dari 6 unit) kini dijawab di aplikasi lewat FAQ Pembeli dan Penjual (I8).
2. Bantuan di aplikasi (2 dari 6 unit, termasuk dosen): WhatsApp tim (I9), Tanya Jaminin dengan AI (I5, I6), dan chat dengan penjual (I11).
3. Bug pemilihan jam diperbaiki (D2) dan menu ditambah (D1).
4. Laporan penjual dengan unduh PDF dan Excel (I10).
5. Biaya bungkus (I2), pindai QR (I3), promo jam sepi (I4), dan formulir Daftar jadi mitra (Q9).

## 2. Foto sebelum dan sesudah

Semua di `docs/presentasi/foto/sebelum-sesudah/`, ukuran HP (lebar 390 px). Foto "sebelum" diambil dari versi yang diuji di kelas 8 Desember. Foto "sesudah" dari versi sekarang.

| Berkas | Poin | Yang terlihat berubah |
|---|---|---|
| `01-masuk-sebelum.jpg` / `01-masuk-sesudah.jpg` | Halaman Masuk, I8, Q9 | Pembeli jadi pilihan utama, tautan Pertanyaan umum dan Daftar jadi mitra. |
| `02-tenant-kuota-menu-sebelum.jpg` / `-sesudah.jpg` | Q1, D1, I4 | Teks kuota baru, menu lebih banyak, catatan menu contoh. |
| `03-roda-jam-sebelum.jpg` / `-sesudah.jpg` | D2, Q1, I4 | Roda jam dengan "sisa 2 pesanan", kalimat menit penuh, tanda promo. |
| `04-checkout-sebelum.jpg` / `-sesudah.jpg` | Q1, I2 | Kalimat kuota di checkout dan baris biaya bungkus. |
| `05-akun-bantuan-sebelum.jpg` / `-sesudah.jpg` | I8, I9 | Bagian Bantuan di Akun: Pertanyaan umum dan Hubungi tim Jaminin. |
| `06-tiket-kode-ambil-sebelum.jpg` / `-sesudah.jpg` | I11, I3 | Tombol Chat penjual di halaman pesanan, QR berisi ringkasan pesanan. |
| `07-setoran-jadi-laporan-sebelum.jpg` / `-sesudah.jpg` | I10 | Setoran menjadi Laporan dengan tab Harian, Bulanan, Tahunan. |
| `08-menu-pengaturan-penjual-sebelum.jpg` / `-sesudah.jpg` | I2, I4 | Pengaturan biaya bungkus dan promo jam sepi. |
| `09-beranda-tab-tanya-sebelum.jpg` / `-sesudah.jpg` | I5 | Tab Tanya di menu bawah HP. |

Fitur baru yang tidak punya foto "sebelum" ada di `docs/presentasi/foto/fitur-baru/`:

| Berkas | Poin |
|---|---|
| `I8-pertanyaan-umum.jpg` | FAQ dengan tab Pembeli dan Penjual |
| `I11-chat-pembeli-penjual.jpg` | Chat pesanan dengan balasan cepat |
| `I5-I6-tanya-jaminin.jpg` | Tanya Jaminin dengan kartu menu |
| `I3-pindai-qr-kamera.jpg` | Pindai QR dengan kamera |
| `I3-pindai-qr-tanpa-kamera.jpg` | Pindai QR dari foto galeri kalau kamera tidak bisa dipakai |
| `I4-promo-di-roda-jam.jpg` | Tanda −10% di roda jam |
| `I4-promo-di-halaman-tenant.jpg` | Chip promo di halaman tenant |
| `I10-laporan-bulanan.jpg` | Grafik laporan bulanan |
| `Q9-daftar-jadi-mitra.jpg` | Formulir Daftar jadi mitra |
| `D1-menu-baru-pizzario.jpg` | Menu baru Pizzario |
| `D1-menu-baru-warung-nusantara.jpg` | Menu baru Warung Nusantara |

## 3. FAQ final

Teks di bawah sama dengan yang tampil di aplikasi (`src/lib/bantuan.ts`). Haidar memilih jumlahnya tetap 11 untuk Pembeli dan 12 untuk Penjual, karena promo jam sepi dan laporan bulanan butuh penjelasan sendiri.

Kalimat tetap di bawah kedua FAQ: "Jaminin masih prototipe. Pembayaran dan uang kembali di sini simulasi, tanpa uang sungguhan."

### FAQ Pembeli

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

### FAQ Penjual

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

## 4. Usulan alur peragaan prototipe (sekitar 2 menit)

Satu HP cukup. Data demo tersimpan di perangkat, jadi pesanan Pembeli hanya terlihat oleh akun Penjual di HP yang sama. Ganti akun lewat tombol akun di pojok kanan atas (di laptop, di menu samping).

Persiapan sebelum maju: buka situs sekali di HP yang dipakai supaya foto tersimpan, lalu reset demo dari halaman Akun supaya data kembali ke awal. Sesudah reset, papan Penjual tetap berisi beberapa pesanan contoh dari pembeli lain, dan akun Penjual langsung terbuka di Mama Bento, tenant yang sama dengan alur di bawah. Jangan mengunggah perubahan apa pun ke situs selama hari presentasi, karena versi baru terpasang sendiri saat aplikasi dibuka.

| Detik | Akun | Layar | Yang dilakukan dan disebut |
|---|---|---|---|
| 0 sampai 10 | (belum masuk) | Masuk | Pindai QR di poster atau buka situs. Ketuk Pembeli. Sebut: tanpa daftar akun, bisa dipasang di layar utama seperti aplikasi. |
| 10 sampai 25 | Pembeli | Beranda | Tunjukkan jam ambil paling cepat dan sisa pesanan tiap tenant. Ketuk Mama Bento. |
| 25 sampai 40 | Pembeli | Tenant, rincian menu | Ketuk Chicken Katsu, Tambah ke keranjang, lalu Keranjang. |
| 40 sampai 60 | Pembeli | Checkout | Jam ambil tercepat sudah terpilih. Ketuk Ganti jam untuk memperlihatkan roda tiap 5 menit dan "sisa 2 pesanan". Pilih Makan di sini atau Bungkus. Ketuk Bayar. |
| 60 sampai 75 | Pembeli | Bayar, tiket | Pilih metode (simulasi), Bayar sekarang. Muncul layar berhasil, lalu tiket kuning dengan kode ambil dan QR. |
| 75 sampai 80 | Pembeli ke Penjual | Tombol akun | Ganti ke Penjual. |
| 80 sampai 100 | Penjual | Papan Pesanan | Pesanan baru masuk dengan bunyi, dikelompokkan per jam ambil. Ketuk Mulai siapkan, lalu Tandai siap. |
| 100 sampai 110 | Penjual | Serahkan kode | Ketik kode ambil dari tiket, atau sebut bahwa QR bisa dipindai dengan kamera. Ketuk Serahkan. |
| 110 sampai 120 | Penjual | Laporan | Tunjukkan tab Harian dan Bulanan, sebut unduh PDF dan Excel. |

Kalau masih ada waktu (atau saat tanya jawab):

- Kembali ke Pembeli: status pesanan berubah menjadi selesai, dan ada Chat penjual di halaman pesanan.
- Tab Tanya: ketuk contoh "Makan berat di bawah Rp20.000" untuk memperlihatkan Tanya Jaminin. Butuh sinyal internet.
- Akun, bagian Bantuan: Pertanyaan umum dan Hubungi tim Jaminin lewat WhatsApp.
- Tim Jaminin: Ringkasan transaksi, lalu setujui pendaftar penjual baru.

Cadangan kalau sinyal buruk: semua alur di tabel utama tetap jalan tanpa sinyal setelah situs pernah dibuka sekali. Hanya Tanya Jaminin, tombol WhatsApp, dan halaman poster yang butuh internet.

## 5. Foto layar terbaru tiap peran

Semua di `docs/presentasi/foto/peran/`. Foto HP berukuran lebar 390 px, tema terang.

| Peran | Berkas |
|---|---|
| Pembeli | `pembeli-1-beranda.jpg`, `pembeli-2-tenant.jpg`, `pembeli-3-rincian-menu.jpg`, `pembeli-4-checkout.jpg`, `pembeli-5-bayar.jpg`, `pembeli-6-tiket-kode-ambil.jpg` |
| Penjual | `penjual-1-papan-pesanan.jpg`, `penjual-2-siap-diambil.jpg`, `penjual-3-serahkan.jpg`, `penjual-4-laporan-harian.jpg`, `penjual-5-menu-dan-pengaturan.jpg` |
| Tim Jaminin | `tim-1-ringkasan.jpg` |
| Laptop (1440 px) | `laptop-beranda.jpg`, `laptop-papan-penjual.jpg`, `laptop-laporan-penjual.jpg`, `laptop-tim.jpg` |
| iPad mendatar (1180 × 820 px) | `ipad-beranda.jpg`, `ipad-papan-penjual.jpg` |

Catatan: dulu ada halaman Setoran. Sejak I10, isinya pindah ke Laporan tab Harian, jadi foto `penjual-4-laporan-harian.jpg` menggantikan foto Setoran.

## 6. Alamat situs dan waktu unggah

- Situs: https://jaminin-demo.vercel.app (gratis, paket Vercel Hobby).
- Poster proyektor: https://jaminin-demo.vercel.app/b (utama) dan https://jaminin-demo.vercel.app/a (cadangan). Lihat bagian 9.
- Waktu unggah terakhir: lihat bagian 13.
- Batas unggah: Haidar ingin semua diunggah secepatnya. Yang pasti, tidak boleh ada unggahan selama presentasi Selasa, 15 Desember 2026 pukul 11.00, karena versi baru terpasang sendiri saat aplikasi dibuka.

## 7. Hasil cek dan butir yang belum terbukti di perangkat asli

Pada 13 Desember 2026, semua butir `docs/CHECKLIST-DEMO.md` (persiapan, 12 butir fitur baru, 25 butir HP, 5 penjual, 2 tim, 2 iPad, 7 laptop) dijalankan otomatis di situs online dengan mesin Chrome dan Safari di server, pada ukuran HP, iPad, dan laptop, tema terang dan gelap. Rincian per butir ada di akhir berkas checklist itu.

| Cek | Hasil |
|---|---|
| Butir fitur baru, HP, penjual, tim, iPad, dan laptop | Lolos. Satu temuan tampilan kecil (label "Laporkan masalah" di pesanan selesai turun ke dua baris) sudah dibetulkan sesuai pilihan Haidar. |
| Uji ujung ke ujung di situs online (6 proyek: HP, iPad, laptop, masing-masing Chrome dan Safari) | Diulang pada versi final (tayang 17.33 WIB): 226 lolos, 4 gagal, 16 dilewati. Keempat kegagalan hanya di proyek Safari dan berasal dari alat uji, bukan dari aplikasi: dua berhenti di galat "Navigation interrupted by another navigation" saat membuka halaman sesudah masuk akun, dan dua di uji roda jam dialog Geser jam ambil, karena klik alat uji dimulai selagi roda masih bergerak. Pembeli sungguhan tidak mengalami keduanya. |
| Uji unit (aturan harga, jam ambil, kuota, promo, dan bungkus, serta chat, laporan, kalender, QR, dan Tanya Jaminin) | 113 lolos dari 113, dijalankan di lingkungan pengembangan (bukan di situs online). |
| Suara | 21 berkas suara bisa diunduh dan diputar; tiap aksi memutar bunyi yang benar dan aksi yang harus senyap memang senyap. |
| QR situs dan poster | Terbaca dari gambar penuh dan dari gambar yang diperkecil ke 25%. |

Butir di bawah hanya bisa dipastikan di perangkat sungguhan. Sampai laporan ini diperbarui, belum ada konfirmasi dari Haidar bahwa butir ini sudah dicek.

| Butir | Status |
|---|---|
| Kehalusan animasi di iPhone asli | Belum dicek Haidar |
| Kepala halaman yang sempat buram di PWA iPhone (perbaikan berlaku setelah ikon di layar utama dipasang ulang) | Belum dicek Haidar |
| Suara dan getar terdengar dan terasa di iPhone | Belum dicek Haidar; di server bunyi dan perintah getar sudah benar |
| Simpan ke Kalender dan lembar Bagikan di iPhone | Belum dicek Haidar; isi berkas kalender dan teks bagikan sudah benar di server |
| PWA tanpa sinyal di iPhone | Belum dicek Haidar; di Chrome server sudah berjalan |
| Memindai QR poster dari layar proyektor dengan HP | Belum dicek Haidar |
| Pindai QR tiket dengan kamera asli HP atau laptop penjual (fitur baru I3) | Belum dicek Haidar; dengan kamera tiruan di server QR terbaca dalam sekitar 2,5 detik |
| Membuka unduhan PDF dan Excel Laporan di iPhone | Belum dicek Haidar; isi kedua berkas sudah benar di server |

Saran untuk slide: jangan menjanjikan butir di tabel kedua sebagai sudah teruji di iPhone, kecuali Haidar sudah mengeceknya.

## 8. Hal yang sengaja tidak diubah, dan alasannya

Bahan untuk menjawab pertanyaan expert. Alasan diambil dari keputusan Haidar dan `docs/HANDOFF-CLAUDE-CHAT.md` bagian 14, 15, dan 17.

| Hal | Keadaan di demo | Alasan |
|---|---|---|
| Pembayaran sungguhan | Simulasi dengan logo metode bayar | Demo tanpa server dan tanpa uang sungguhan. Untuk versi sungguhan, penyedia seperti Midtrans atau Xendit beserta biayanya masih harus dipilih (tarif QRIS Midtrans 0,7%, sekitar Rp147 untuk pesanan Rp21.000). |
| Uang kembali dan setoran ke rekening penjual | Simulasi | Sama: perlu penyedia pembayaran dan mungkin izin penampungan dana. |
| Chat dan pesanan antar-HP | Hanya di perangkat yang sama | Data tersimpan di tiap perangkat. Membuat pesanan terlihat di HP lain berarti membutuhkan server, perubahan besar yang belum diputuskan. |
| Masuk dengan akun sungguhan | Pilih akun demo tanpa kata sandi | Supaya satu perangkat cukup untuk memperagakan tiga peran. |
| Jam buka tiap tenant | Tenant buka sepanjang hari | Supaya demo bisa dicoba kapan saja. |
| Menu, harga, dan lama menyiapkan asli | Contoh untuk demo | Belum ada tenant yang diwawancarai. |
| Tanya Jaminin (AI) | AI sungguhan dengan batas pemakaian | Satu-satunya bagian yang memakai layanan luar. Saldo AI milik Haidar, dibatasi 10 pertanyaan per 10 menit per pengguna dan 300 per hari. |

Pertanyaan kelas yang dijadikan slide cadangan tanya jawab. Bahan jawabannya hanya dari yang sudah tercatat; selebihnya perlu dijawab tim sendiri.

| No | Pertanyaan | Bahan yang sudah ada |
|---|---|---|
| Q8 | Versi untuk pegawai kantin | Akun Penjual sudah dipakai pemilik atau karyawan tenant, dan penjual bisa memilih tenant yang dipegang. Undang karyawan dan peran staf belum ada (rencana P1 di PRD). |
| Q10 | Tenant yang tutup jam 7 | Demo membuat tenant buka sepanjang hari. Jadwal buka mingguan ada di PRD untuk versi sungguhan. Penjual sudah bisa Tutup sementara. |
| Q11 | Kerja sama dengan stand | Formulir Daftar jadi mitra sudah ada. Pendapat tenant belum ditanyakan (bagian 17). |
| Q12 | Izin BINUS | Belum ada. Izin pengelola kantin dan kampus tercatat sebagai hal terbuka (bagian 17). |
| Q13 | Kelayakan eksekusi ke depan | Hal terbuka di bagian 17: penyedia pembayaran, jalan uang, pendapat tenant, kesediaan membayar biaya layanan Rp1.000, dan hosting berbayar kalau sudah menerima uang sungguhan. |
| Q14 | Sambung ke vending machine | Tidak ada di PRD. Belum ada bahan. |

## 9. Poster proyektor

- Pilihan Haidar: poster B sebagai poster utama, poster A tetap disimpan.
- Poster B: https://jaminin-demo.vercel.app/b (tiket lebar yang memuat logo, slogan, QR besar, dan alamat situs).
- Poster A: https://jaminin-demo.vercel.app/a (tiket terpisah di samping logo dan slogan).
- Ukuran 16:9. Tekan F11 untuk layar penuh. Poster butuh internet.
- Gambar poster untuk ditempel di slide (1920 × 1080 px): `docs/presentasi/merek/poster-b.png` dan `poster-a.png`. QR di kedua gambar sudah dicek terbaca dan mengarah ke https://jaminin-demo.vercel.app.

## 10. Daftar fitur yang disebut saat peragaan

Urutannya sama dengan alur di bagian 4.

1. Masuk tanpa daftar akun, tiga peran dalam satu aplikasi, bisa dipasang di layar utama (PWA) dan jalan tanpa sinyal.
2. Beranda dengan jam ambil paling cepat dan sisa pesanan tiap tenant.
3. Halaman tenant dengan foto menu, pilihan menu, dan catatan.
4. Jam ambil tiap 5 menit untuk hari ini atau besok. Jam paling awal dihitung otomatis dari lama menyiapkan, dan tiap jam ambil hanya menerima beberapa pesanan supaya dapur tidak kewalahan.
5. Makan di sini atau Bungkus, dengan biaya bungkus per tenant.
6. Promo jam sepi bertanda −10% di roda jam.
7. Bayar di muka dengan QRIS, dompet digital, virtual account, kartu, atau PayLater (simulasi).
8. Tiket dengan kode ambil 4 karakter dan QR.
9. Papan pesanan penjual: pesanan masuk otomatis dengan bunyi, dikelompokkan per jam ambil, lalu Mulai siapkan dan Tandai siap. Pembeli langsung mendapat kabar.
10. Serahkan dengan mengetik kode atau memindai QR.
11. Laporan penjual Harian, Bulanan, Tahunan, dengan unduh PDF dan Excel.
12. Bantuan: Tanya Jaminin (AI), Pertanyaan umum, WhatsApp tim, chat dengan penjual.
13. Tim Jaminin: ringkasan transaksi, persetujuan penjual baru, penanganan laporan dan uang kembali.

## 11. Data dan template yang menjadi dasar produk

| Bahan | Letak | Isi |
|---|---|---|
| Wawancara 10 mahasiswa (30 September dan 5 Oktober 2026) | `docs/HANDOFF-CLAUDE-CHAT.md` bagian 16.1 | 9 dari 10 menyebut antrean memotong waktu jeda. 7 dari 10 takut terlambat masuk kelas. 8 dari 10 pernah tidak makan, menunda makan, atau melewatkan makanan berat karena waktu mepet. 4 dari 10 tidak bisa memperkirakan kapan makanannya selesai. |
| Dugaan kerugian penjual | Bagian 16.1 yang sama | Pembeli batal karena antrean, porsi tidak sesuai kebutuhan, dapur kosong di jam sepi. Belum diuji karena belum ada tenant yang diwawancarai. |
| PRD | `docs/PRD.md` | Rencana produk lengkap. Sebagian bagian teknisnya (bagian 16, Supabase) tidak berlaku untuk demo. |
| Feedback Grid uji kelas 8 Desember | `docs/presentasi/HANDOFF-FEEDBACK-KELAS.md` bagian 4 dan 5 | Siapa yang menguji (15 orang, 6 unit) dan tema yang paling sering disebut. |
| Keputusan per poin feedback | `docs/presentasi/keputusan-feedback.md` | Keputusan Haidar untuk 41 poin beserta perubahannya. |
| Posisi terhadap aplikasi lain | `docs/HANDOFF-CLAUDE-CHAT.md` bagian 16.2 dan 16.3 | Perbandingan dengan ShopeeFood, GoFood, GrabFood, Chipotle, Too Good To Go, Uber Eats. |
| Keputusan desain | `PRODUCT.md`, `DESIGN.md` | Arah produk dan design system. |

Template mata kuliah yang sudah diisi kelompok, transkrip wawancara mentah, dan berkas PDF, Excel, atau Word lain tidak ada di repo. Kalau slide butuh isi template itu, ambil dari berkas milik kelompok.

## 12. Bahan merek untuk slide

Disertakan atas persetujuan Haidar.

- Nama: Jaminin. Slogan: "Pesan dulu, ambil tanpa antre."
- Logo "Piring jam": piring dilihat dari atas dengan jarum jam berupa garpu dan sendok, disertai tulisan "jaminin" huruf kecil.
- Logo lengkap (tanda dan tulisan) siap tempel, latar transparan, 1386 × 432 px: `docs/presentasi/merek/logo-jaminin-terang.png` (tulisan arang, untuk slide berlatar terang) dan `logo-jaminin-gelap.png` (tulisan putih, untuk slide berlatar gelap). Perbandingan tanda, tulisan, dan jaraknya sama dengan logo di aplikasi.
- QR ke situs demo: `docs/presentasi/merek/qr-situs.svg` (bisa diperbesar tanpa pecah) dan `qr-situs.png` (2048 × 2048 px). Sudah dicek terbaca sampai diperkecil ke 10%.
- Berkas logo lain: `public/favicon.svg` (tanda saja, SVG), `public/icons/icon-512.png` dan `icon-192.png` (PNG), `public/icons/maskable-512.png` (ikon dengan ruang aman), `public/icons/apple-touch-icon.png`. Komponen logo dan tulisan ada di `src/components/Brand.tsx`.
- Huruf: Plus Jakarta Sans untuk isi, Bricolage Grotesque untuk judul dan angka besar. Keduanya gratis di Google Fonts.

| Warna | Kode | Dipakai untuk |
|---|---|---|
| Biru tinta | #27323F | Warna utama: kepala halaman, tombol utama |
| Kuning tiket | #FFEF4D | Aksen: tiket kode ambil, jam tercepat. Teks di atasnya selalu arang. |
| Arang | #1A212B | Teks utama, kartu di tema gelap |
| Kanvas | #E7EBF0 | Latar halaman tema terang |
| Putih | #FFFFFF | Kartu |
| Abu teks | #5B6673 | Teks kedua |
| Hijau siap | #0D7043 | Status siap diambil |
| Merah batal | #B42318 | Status batal |
| Kanvas gelap | #07090D | Latar halaman tema gelap |

## 13. Catatan unggahan

- Unggahan terakhir yang mengubah aplikasi: Minggu, 13 Desember 2026, tayang pukul 17.33 WIB (tombol Pesan lagi dan Laporkan masalah di pesanan selesai atau batal). Unggahan sebelumnya pukul 17.13 WIB mengubah unduhan Laporan menjadi bertanggal tetap. Unggahan sesudahnya hanya mengubah dokumen, sampai ada catatan baru di baris ini.

## 14. Perubahan 13 Desember 2026

Bagian ini ditambahkan setelah laporan pertama (12 Desember). Semua perubahan sudah tayang di situs, dan setiap perubahan tampilan dipilih Haidar lewat foto, video, atau rekaman suara. Foto di bagian 5 (tiap peran di HP, iPad, dan laptop), foto "sesudah" di bagian 2, dan foto fitur baru I5-I6, I8, I10, I11, serta Q9 sudah diganti dengan tampilan terbaru (diambil 13 Desember, jam demo diatur ke 15 Desember pukul 10.47). Foto I3 dan D1, serta foto I4 di halaman tenant, diambil ulang 13 Desember dengan kedalaman UI yang baru. Foto I4 di roda jam ambil sama persis dengan pengambilan 11 Desember karena lembar roda tidak berubah.

| Bagian | Yang berubah |
|---|---|
| Chat pembeli dan penjual (I11) | Dirombak menjadi satu layar penuh di HP dan jendela di iPad serta laptop. Kepala chat memakai foto tenant, pesan beruntun digabung dengan jam dan tanda Dibaca, dan balasan cepat menjadi empat ubin sama besar dalam dua kolom. |
| Tanya Jaminin (I5, I6) | Memakai gelembung dan kotak ketik yang sama dengan chat penjual, menyimpan beberapa tanya-jawab terakhir seperti percakapan, dan contoh pertanyaan tampil sebagai baris selebar kolom. |
| Rincian pesanan di papan penjual | Ditata ulang supaya penjual sekali lihat langsung paham: jam ambil, cara makan, dan alat makan dalam satu ringkasan tiga kolom, catatan pembeli berikon, foto tiap menu dengan jumlah porsi tebal, tombol Tandai habis bergaris merah, dan tombol aksi yang menempel di bawah. |
| Roda jam ambil | Kalau jam yang dipilih penuh atau lewat, roda meluncur sendiri ke jam berikutnya dalam sekitar seperempat detik, cukup cepat supaya pembeli sadar tetapi tetap halus. |
| Efek suara dan getar | Semua bunyi memakai satu tema halus. Pesanan baru di papan penjual berbunyi denting kaca yang diulang tiap 2,5 detik sampai penjual membukanya. Keranjang, chat, dan detak roda jam ikut berbunyi pelan. Di Android, ketukan penting bergetar; di iPhone, getar halus dicoba lewat sakelar sistem dan masih perlu dicek di iPhone asli. |
| Data contoh saat demo dibuka | Riwayat Pembeli berisi dua pesanan yang sudah selesai (Mama Bento kemarin, Good Moments Coffee dua hari lalu) lengkap dengan Pesan lagi, Notifikasi berisi kabarnya, dan akun Penjual langsung terbuka di Mama Bento yang punya pesanan, bukan tenant yang kosong. |
| Gerak | Ganti tema Terang dan Gelap memudar halus tanpa kedip, dan angka di papan penjual laptop (jumlah pesanan per kolom, Rekap masak, Selesai) bergulir saat berubah. Halaman kosong memakai ikon yang sesuai isinya. |
| Teks dan tata letak | Teks yang keluar kotak atau mepet tepi dibetulkan di semua halaman: angka besar Laporan, chip balasan cepat, nama tenant dan menu yang panjang, tombol berlabel panjang. Diperiksa otomatis di 14 lebar layar, tema terang dan gelap. |
| Kedalaman tampilan | Tampilan tidak lagi datar: latar bercahaya lembut dari atas, kartu sedikit lebih gelap ke bawah, serta tombol abu dan kotak ikon yang timbul tipis. Teks dan angka tetap paling menonjol. |
| Detail pesanan | Tombol di bawah Ingatkan disusun dua sejajar (Bagikan kode, Chat penjual) dengan Geser jam ambil selebar baris di bawahnya. Tulisan "hari ini" di tiket kode ambil diganti tanggal kecil di atas QR; layar besar Tunjukkan ke penjual tetap menulis "Jam ambil hari ini". |
| Unduhan Laporan penjual | Berkas PDF dan Excel tab Bulanan menulis tanggal tetap (misalnya "Minggu, 13 Desember") di tiap baris, bukan "Hari ini" atau "Kemarin", karena berkasnya bisa dibuka di hari lain. Tampilan di aplikasi tidak berubah. Usulan, perlu persetujuan. |
| Cek otomatis | Semua butir daftar cek presentasi dijalankan di situs online. Hasilnya ada di bagian 7. |
| Detail pesanan selesai atau batal | Pesan lagi selebar baris, Laporkan masalah menjadi tombol tenang di bawahnya (sebelumnya dua tombol sejajar dengan label Laporkan masalah terlipat dua baris). Dipilih Haidar lewat foto. |

Untuk slide "apa yang sudah diubah", perubahan 13 Desember paling cocok disebut sebagai polesan setelah uji kelas: chat yang lebih rapi, papan penjual yang lebih mudah dibaca, dan suara pesanan masuk yang terdengar di kantin ramai.
