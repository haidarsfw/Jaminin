# Keputusan 41 poin feedback kelas

Sumber poin: `docs/presentasi/HANDOFF-FEEDBACK-KELAS.md` (uji kelas Selasa, 8 Desember 2026). Setiap poin diputuskan Haidar: dikerjakan sekarang, ditunda ke versi sungguhan, atau tidak dikerjakan. Kolom Perubahan diisi setelah pekerjaannya selesai dan menjadi bahan butir "apa yang sudah diubah" di presentasi expert 15 Desember 2026.

Urutan kerja minggu ini (keputusan Haidar, 9 Desember 2026): feedback lebih dulu, lalu sisa daftar kerja, lalu bahan presentasi, lalu poles tampilan. Semua dikerjakan secepatnya tanpa batas unggah tertentu.

## Bug dan hal yang tidak jalan

| No | Poin | Keputusan | Perubahan |
|---|---|---|---|
| D2 | Bug pemilihan jam (Fathan, Kel. C) | Bug, diperbaiki langsung | Roda jam di iPad dan laptop menunjuk jam yang berbeda dari jam yang dipakai karena tinggi barisnya dikunci 44 px. Tinggi baris kini dibaca dari layar. Dicek di HP 390 px, iPad 820 px (Safari), laptop 1024 dan 1440 px. Commit 3b952a2. Fathan mencoba di laptop atau iPad, jadi penyebabnya cocok. Tambahan yang disetujui: kalau menit yang dipilih penuh, muncul kalimat singkat di bawah roda, misalnya "14.40 penuh, dipindah ke 14.45". |
| D1 + I1 | Menu masih sedikit, tambah menu (Farras, Kel. A) | Dikerjakan. Menu boleh dikarang karena ini demo. Semua tenant jadi sekitar 5 menu sesuai daftar yang disetujui; Mamadora (6) dan Rustic Grill (5) tetap; Dapur Bu Rini jadi 4. Teks di halaman tenant menjadi "Menu, harga, dan lama menyiapkan adalah contoh untuk demo." | |

## Usulan

| No | Poin | Keputusan | Perubahan |
|---|---|---|---|
| I8 | FAQ (Pak Rendy) | Dikerjakan. Dua FAQ: FAQ Pembeli untuk pembeli dan FAQ Penjual untuk penjual, masing-masing paling banyak 10 pertanyaan umum yang diurutkan sesuai alur pakai (bukan disalin dari pertanyaan penguji). Letaknya di Akun dan di halaman Masuk. Claude mengusulkan pertanyaan dan pilihan jawaban, Haidar memilih. Isi final ada di bagian FAQ di bawah. | |
| I9 | Tombol CS ke WhatsApp (Pak Rendy) | Belum dibahas | |
| I7 | Chat CS, chat AI, chat pembeli dengan penjual (Pak Rendy) | Belum dibahas | |
| I11 | Chat pembeli dengan penjual (Kayleena, Kel. E) | Belum dibahas | |
| I5 | Rekomendasi menu (Pak Rendy) | Belum dibahas | |
| I6 | AI menawarkan menu sesuai jam dan rentang harga (Pak Rendy) | Belum dibahas | |
| I10 | Dashboard penjual: cashflow, laporan, ekspor (Pak Rendy) | Belum dibahas | |
| I2 | Biaya bungkus (Kayleena, Kel. E) | Belum dibahas | |
| I3 | Pakai QR, bukan kode (Kayleena, Kel. E) | Belum dibahas | |
| I4 | Promo atau voucher (Justin, Kel. D) | Belum dibahas | |

## Pertanyaan

| No | Poin | Keputusan | Perubahan |
|---|---|---|---|
| Q1 | Kenapa ada kuota tiap menu (Pak Rendy) | Belum dibahas | |
| Q2 | Cara batal pesanan (Wanda) | Belum dibahas | |
| Q3 | Uang kembali ke mana (Kayleena) | Belum dibahas | |
| Q4 | Biaya admin (Hanif) | Belum dibahas | |
| Q5 | Bisa bayar tunai (Atmam) | Belum dibahas | |
| Q6 | Menu habis langsung diperbarui (Atmam) | Belum dibahas | |
| Q7 | Pemilik kantin tahu ada pesanan (Fauziah) | Belum dibahas | |
| Q8 | Versi untuk pegawai kantin (Kayleena) | Belum dibahas | |
| Q9 | Tenant baru bisa ikut (Hanif) | Belum dibahas | |
| Q10 | Tenant yang tutup jam 7 (Ethel) | Belum dibahas | |
| Q11 | Kerja sama dengan stand (Wanda) | Belum dibahas | |
| Q12 | Izin BINUS (Wanda) | Belum dibahas | |
| Q13 | Kelayakan eksekusi ke depan (Pak Rendy) | Belum dibahas | |
| Q14 | Sambung ke vending machine (Axel) | Belum dibahas | |
| Q15 | Dosen bisa pakai (Wanda) | Belum dibahas | |
| Q16 | Kalau pesanan terlalu menumpuk (Wanda) | Belum dibahas | |

## Yang disukai dan dijaga

| No | Poin | Keputusan | Catatan |
|---|---|---|---|
| L1 sampai L12 | Praktis, tanpa antre, ambil dengan kode, interaksi halus, rasa aplikasi, pesan dulu, metode bayar lengkap, otomatis, kabar Siap diambil, tampilan bersih | Belum dibahas | Setiap perubahan di atas tidak boleh merusak hal ini. |

## Tambahan di luar 41 poin

| Hal | Keputusan | Perubahan |
|---|---|---|
| Halaman Masuk membingungkan bagi beberapa penguji (disampaikan Haidar, 9 Desember 2026) | Direvisi dan desainnya diperbaiki. Yang membingungkan: tidak tahu harus memilih akun yang mana, dan tiket kuning dikira bisa diketuk. Pilihan desain ditunjukkan ke Haidar lewat foto. | |

## FAQ

Satu kalimat tetap di bawah FAQ: pemberitahuan bahwa ini prototipe dan pembayarannya simulasi (bunyinya ditanyakan).

### FAQ Pembeli (urut alur)

| No | Pertanyaan | Jawaban yang dipilih Haidar |
|---|---|---|
| 1 | Apa itu Jaminin? | Jaminin adalah aplikasi untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi. Pilih jam ambil, bayar di muka, lalu ambil sendiri tanpa antre. |
| 2 | Siapa saja yang bisa pakai Jaminin? | Siapa saja yang membeli di kantin BINUS @Bekasi, termasuk mahasiswa, dosen, staf, dan tamu. |
| 3 | Bagaimana cara memesan? | Pilih menu, pilih jam ambil, bayar, lalu simpan kode ambilnya. |
| 4 | Jam ambil apa saja yang bisa dipilih? | Belum dijawab |
| 5 | Bisa bayar pakai apa saja? | Belum dijawab |
| 6 | Ada biaya tambahan? | Belum dijawab (menunggu keputusan I2) |
| 7 | Bagaimana saya tahu pesanan sudah siap? | Belum dijawab |
| 8 | Bagaimana cara mengambil pesanan? | Datang ke tenant pada jam ambil, tunjukkan kode ambil ke penjual, lalu pesananmu diserahkan. |
| 9 | Bisakah pesanan dibatalkan? | Bisa, selama penjual belum mulai menyiapkan. Batalkan dari halaman pesanan, dan uangmu kembali penuh. |
| 10 | Bagaimana cara daftar jadi mitra? | Belum dijawab. Keputusan: dibuatkan formulir Daftar jadi mitra (nama tenant, jenis, nama pemilik, nomor HP); pendaftar baru muncul di Tim Jaminin untuk disetujui. |

### FAQ Penjual

Belum dibahas.

## Daftar menu tambahan yang disetujui (D1 + I1)

Harga dan lama menyiapkan adalah contoh. Foto memakai foto stok berlisensi bebas seperti foto lama.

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
