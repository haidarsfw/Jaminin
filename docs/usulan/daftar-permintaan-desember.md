# Daftar permintaan Haidar (Desember 2026)

Dokumen ini mencatat setiap permintaan Haidar satu per satu, supaya tidak ada yang terlewat walaupun sesi kerja dimulai ulang. Setiap butir baru dicentang setelah dikerjakan, diuji, dan disetujui Haidar lewat foto atau video.

Keterangan status: **Selesai** (sudah disetujui Haidar), **Dikerjakan**, **Belum**, **Menunggu jawaban** (perlu keputusan Haidar).

## Permintaan 6 Desember (setelah mencoba demo di iPhone)

| No | Permintaan | Status | Catatan |
|----|-----------|--------|---------|
| 1 | Logo OVO, BCA, dan bank lain terasa terlalu besar. | Selesai | Ukuran optik, disetujui di Foto 53. |
| 2 | Animasi masih berantakan dan banyak yang kaku. | Dikerjakan | Audit semua animasi di setiap halaman, HP dulu. |
| 3 | Ada jeda sepersekian detik sebelum animasi atau pindah halaman. | Dikerjakan | Diukur di build produksi dengan CPU diperlambat. |
| 4 | Animasi menu bawah patah saat bergerak, tidak mulus. | Dikerjakan | Penyebab: pil aktif menu bawah tertutup potret View Transition saat pindah tab. Pindah antartab kini tanpa View Transition; isi halaman memudar 180 ms dan semua halaman dimuat di latar sejak awal. |
| 5 | Animasi menu bawah mengecil canggung, kaku, bermasalah, tidak cocok. | Selesai | Pilihan Haidar (Foto 54 dan 55): bilah yang sama menyusut jadi pil kecil di tengah berisi semua ikon tanpa tulisan, tetap bisa diketuk (Video 56). Haidar minta keranjang ikut menyesuaikan: dari 5 variasi dipilih "Berdampingan" (Foto 57), lalu gaya "Kaca berbingkai" (Foto 58): keranjang menyusut jadi pil biru (kuning di tema gelap) berbingkai kaca 4 px di samping pil menu, satu baris di tengah. Video 59 dinilai belum cukup mulus dan keranjangnya belum pas. Animasi dibuat ulang supaya ringan (bilah glisse tidak lagi berubah ukuran; yang bergerak hanya tiruannya dengan translate). Keranjang dirombak: dari Foto 60 Haidar menyukai ikon keranjang tetapi meminta bentuk yang berbeda dan bilah penuh yang senada, lalu memilih Foto 61 arah 1 (kaca dengan bulatan ikon), nada kuning 1a di Foto 62 (kuning tembus pandang yang ikut tema terang dan gelap), dan teks bawah hanya nama tenant satu baris di Foto 63. Disetujui Haidar lewat Video 64. |
| 6 | Design system tidak konsisten: kartu "Siap paling cepat" masih bersudut kotak saat digulir, padahal yang lain membulat. Periksa juga yang lain. | Dikerjakan | Penyebab: bug Safari, sudut induk tidak memotong anak yang bergerak di dalam wadah gulir. |
| 7 | Masuk dan keluar halaman harus cepat, ringan, dan jelas. | Dikerjakan | |
| 8 | Tombol tidak boleh memunculkan garis tepi (outline) saat diklik atau disentuh, di PC maupun HP. | Dikerjakan | Garis hanya untuk papan ketik. |
| 9 | Kecepatan, kelancaran, dan kebersihan animasi harus seragam. | Dikerjakan | Haidar memilih A lewat Video 65: empat durasi (120, 200, 320, 420 ms) dan satu pegas yang sama dengan menu bawah. Sudah diterapkan di CSS, Motion, dan Web Animations (`src/styles.css`, `src/lib/gerak.ts`). Video 66 belum disetujui: Haidar menilai animasi masih harus jauh lebih halus (butir 33). |
| 10 | Dari layar utama iPhone, kembali ke Jaminin setelah pindah aplikasi selalu memuat ulang (halaman sama, berkedip). | Dikerjakan | Versi baru kini terpasang saat aplikasi dibuka ulang (keputusan Haidar). Tema dipasang sebelum halaman tampil supaya tidak berkedip. Pemakaian memori juga dikurangi. |
| 11 | Pilihan dan tampilan yang terlalu ramai dan tidak praktis, misalnya pemilih jam yang menampilkan grid 3 x 4 penuh. Periksa juga yang lain. | Menunggu jawaban | Beberapa pola pemilih jam akan ditunjukkan. |
| 12 | Design system tidak konsisten: sebagian sudah kaca (liquid glass), sebagian masih datar dan membosankan, misalnya kartu "Minta alat makan" dan sakelarnya. | Menunggu jawaban | Usulan dengan foto. |
| 13 | Di halaman pesanan, "Siap" dan "Siap diambil" digabung karena sama saja. | Dikerjakan, tunggu dicek | Keadaan itu kini hanya punya satu nama, "Siap diambil", di status atas, bilah langkah halaman pesanan, dan daftar pesanan. Tiket tidak lagi menulis "Siap." di depan; isinya "Tunjukkan kode ini ke penjual". Usulan, perlu persetujuan: label langkah boleh dua baris di layar 320 px, dan jam tiap langkah tetap sejajar di bawah. |
| 14 | Efek suara masih kurang kaya. | Belum | Contoh suara akan dikirim untuk didengar. |
| 15 | Tombol pengingat di halaman pesanan untuk mengingatkan mengambil pesanan beberapa menit sebelum jam ambil. | Menunggu jawaban | Batasan iPhone: aplikasi web tidak bisa menjadwalkan notifikasi tanpa server. Pilihan akan ditanyakan. |
| 16 | Pikirkan semuanya, riset mendalam, dan tanyakan semuanya. | Dikerjakan | |
| 17 | Selalu tanya ulang, periksa ulang, dan konfirmasi ulang. | Berlaku terus | |

## Permintaan 6 Desember malam (setelah Video 66)

| No | Permintaan | Status | Catatan |
|----|-----------|--------|---------|
| 28 | Masih banyak masalah yang sudah disebut sebelumnya tetap terjadi. | Dikerjakan | Butir 1 sampai 27 diperiksa ulang satu per satu. |
| 29 | Foto lama sekali dimuat. | Dikerjakan, tunggu dicek di iPhone | Foto tidak lagi menunggu terlihat dulu (lazy dibuang). Semua 29 foto diminta di latar setelah aplikasi tampil, jadi halaman tenant dan rincian menu mengambilnya dari cache. |
| 30 | Membuka dan menutup rincian menu makanan masih bermasalah dan canggung. | Dikerjakan, tunggu dicek di iPhone | Penyebab: setelah "Tambah ke keranjang" lembar langsung hilang tanpa gerak. Kini lembar turun keluar sambil foto terbang ke keranjang di atasnya. Usulan, perlu persetujuan: semua lembar bawah di HP bisa ditarik ke bawah untuk menutup seperti di iOS (tarik pendek kembali ke tempat, tarik jauh atau lempar cepat menutup, latar ikut memudar), dan batang gulir Windows tidak lagi hilang-muncul saat lembar terbuka. |
| 31 | Menu bawah terlalu tinggi saat dibuka sebagai PWA. | Dikerjakan, tunggu dicek di iPhone | Pilihan Haidar B: menu turun dari 42 px ke 22 px dari tepi bawah di PWA iPhone, tepat di atas garis beranda. Bilah keranjang ikut turun sama jauhnya. Diterapkan juga ke bilah Bayar di checkout (dari 46 px ke 22 px di bawah tombol). |
| 32 | Bilah keranjang tidak boleh tampil di semua halaman, hanya di halaman yang relevan. Contoh: bilah menutupi tombol Pesan lagi dan Laporkan masalah di rincian pesanan. | Dikerjakan, tunggu foto disetujui | Haidar menyerahkan pilihan, "mungkin Beranda juga". Bilah tampil di Beranda dan halaman tenant saja. Tanpa ikon keranjang di kepala tab lain (pilihan Haidar A). |
| 33 | Masih sangat banyak animasi yang rusak, kaku, berkedip, atau berkilat. Animasi harus jauh lebih halus, cair, dan rapi. | Belum | Lanjutan butir 2, 4, dan 9. |
| 34 | Mengetuk filter kategori di halaman tenant (misalnya Kopi, Minuman lain, Roti) tidak boleh mengembalikan posisi gulir. | Dikerjakan, tunggu video disetujui | Penyebab: chip berupa tautan #, melompat seketika dan menambah riwayat (tombol kembali tersangkut). Kini tombol yang menggulir halus, tidak menambah riwayat, dan chip aktif mengikuti bagian yang sedang terlihat. |
| 35 | Pindah tab lewat menu bawah sangat canggung dan tidak mulus. | Dikerjakan, tunggu dicek di iPhone | Penyebab: isi tab lama dibuang dulu, layar kosong sesaat, lalu isi tab baru naik dari bawah, dan posisi gulir dikembalikan ke atas lewat lompatan. Kini isi tab baru langsung tampil di tempatnya dan isi tab lama memudar di atasnya (200 ms), tanpa layar kosong. Usulan, perlu persetujuan: tiap tab mengingat posisi gulirnya sendiri, dan mengetuk tab yang sedang aktif menggulir halaman ke atas dengan halus seperti aplikasi iOS. Pilihan lain kalau masih terasa lambat: pindah tab tanpa gerak sama sekali, seperti Instagram. |
| 36 | Efek suara sedikit, pasaran, dan tidak cocok. Harus jauh lebih banyak, unik, dan relevan. | Belum | Lanjutan butir 14. |
| 37 | Kepala halaman terasa buram saat diam. Buram hanya saat sedang menggulir. | Dikerjakan, tunggu dicek di iPhone | Penyebab: buram itu bukan dari aplikasi, melainkan efek tepi atas iOS 26 yang selalu menyala pada aplikasi layar utama yang memakai status bar "black-translucent". Kini status bar memakai gaya bawaan dan sebuah pita tak terlihat setinggi 11 px di tepi atas memberi tahu iOS warna biru tua Jaminin, sehingga iOS tidak memasang buram. Penting: perubahan ini baru berlaku setelah ikon Jaminin di layar utama dihapus lalu ditambahkan ulang dari Safari. Usulan, perlu persetujuan: warna teks jam dan baterai dipilih otomatis oleh iOS, jadi perlu dicek di iPhone apakah tetap putih di atas biru tua. |
| 38 | Batas menu per pesanan hanya 10. | Dikerjakan, tunggu dicek | Pilihan Haidar: 10 porsi per menu, semua pilihan menu itu dijumlah. Berlaku di daftar menu, rincian menu, checkout, Pesan lagi (dipangkas), dan mesin pesanan. Stepper berhenti di 10 dengan teks Maksimal 10 porsi. |
| 39 | Sakelar, slider, dan kontrol sejenis diganti. Kalau belum tahapnya, dikerjakan nanti dan tidak dilupakan. | Belum | Lanjutan butir 12. |
| 40 | Kinerja: aplikasi belum terasa cepat dimuat. | Belum | |
| 41 | Pindah ke aplikasi lain lalu kembali ke PWA masih memuat ulang dengan layar hitam. Layar tidak perlu hitam, bisa menyatu dengan kepala halaman. | Dikerjakan, tunggu dicek di iPhone | Layar hitam berasal dari latar mode gelap (#07090d) saat memuat. Kini ada gambar pembuka iPhone dan iPad (62 ukuran, terang dan gelap) dan layar awal yang sama: biru tua kepala halaman dengan logo. Posisi gulir disimpan saat ditinggal dan dipulihkan setelah dimuat ulang (30 menit). iOS tetap bisa menutup PWA saat memori penuh; itu di luar kendali aplikasi. |
| 42 | Tarik ke bawah untuk menyegarkan, dengan logo Jaminin yang beranimasi. Latarnya menyatu dengan kepala halaman, bukan hitam. | Dikerjakan, tunggu dicek di iPhone | Di puncak Beranda, Pesanan, dan Akun (HP), tarikan ke bawah menurunkan pita biru tua dari balik kepala halaman, jadi latarnya menyatu dengan kepala. Logo jam Jaminin muncul di tengah: sendoknya (jarum menit) berputar mengikuti tarikan dan cincin piringnya terisi sampai ambang. Lepas setelah ambang: data demo dibaca ulang, sendok berputar sebentar, lalu halaman kembali ke tempatnya dengan pegas yang sama dengan menu bawah. Usulan, perlu persetujuan: bunyi pendek dua nada dan getar halus saat menyegarkan; tarikan makin berat makin jauh seperti pantulan iOS; halaman di dalam (rincian tenant, checkout) tidak punya tarik-segar. |
| 43 | Tidak bisa klik kanan dan memilih teks, terutama di HP. | Dikerjakan, tunggu dicek di iPhone | Berlaku di HP, iPad, dan laptop. Kolom isian (catatan, kotak cari) tetap bisa dipilih dan ditempel. |
| 44 | Menggulir sampai paling bawah tidak boleh memunculkan keranjang dan membesarkan menu. | Dikerjakan, tunggu dicek di iPhone | Penyebab: pantulan karet iOS di dasar halaman terbaca sebagai gulir ke atas. Kini posisi gulir dibatasi ke rentang sah. |
| 45 | Kembali dari halaman tenant (misalnya Bakso Malang) harus kembali ke posisi gulir terakhir, bukan ke atas. | Dikerjakan, tunggu video disetujui | Penyebab: tombol kembali membuka halaman baru, bukan mundur. Kini semua tombol kembali (tenant, checkout, bayar, rincian pesanan, notifikasi) mundur lewat riwayat kalau halaman sebelumnya memang tujuannya. Diuji di Chromium dan WebKit: 979 px kembali ke 979 px. |
| 46 | Tidak bisa diperbesar (zoom). Menahan foto di iPhone tidak boleh memunculkan menu gambar. | Dikerjakan, tunggu dicek di iPhone | Cubit dan ketuk dua kali diblokir di HP, iPad, dan trackpad laptop. Menahan foto atau tautan tidak memunculkan menu. Usulan, perlu persetujuan: zoom lewat papan ketik laptop (Ctrl atau Cmd +) dibiarkan. |
| 47 | Kode QR di halaman pesanan bisa diketuk dan membesar menjadi tampilan penuh dengan animasi (misalnya keluar dari tiket), berisi teks jelas untuk ditunjukkan ke kasir, dengan kode dan QR besar sekaligus. | Dikerjakan, tunggu dicek di iPhone | Mengetuk di mana saja pada tiket membuat potongan tiket berisi QR terlepas dan membesar menjadi kartu kuning di tengah layar (320 ms, pegas yang sama dengan menu): nama tenant dan kios, judul "Tunjukkan ke penjual", QR besar, kode ambil besar, nomor pesanan dan nama, serta jam ambil. Selama terbuka, tempat QR di tiket tinggal garis putus-putus. Tutup lewat tombol Tutup, ketuk latar gelap, Esc, atau tarik ke bawah; kartu mengecil kembali tepat ke potongan tiket. Usulan, perlu persetujuan: memakai kata "penjual" seperti di seluruh aplikasi, bukan "kasir"; lencana kecil bergambar empat sudut di pojok QR sebagai tanda bisa diperbesar; layar dijaga tetap menyala selama kode ditunjukkan. |
| 48 | Masih banyak teks yang mepet tombol, tidak sesuai, kepanjangan, atau tidak jelas maksudnya. | Belum | Periksa semua halaman. |
| 49 | Riset dan periksa semuanya di Chrome dan Safari, di iPhone, iPad, laptop, MacBook, Windows, dan Android. | Berlaku terus | |
| 50 | Arahan berlaku di semua tempat yang terkena masalah yang sama, tanpa menunggu disebut satu per satu. | Berlaku terus | |
| 51 | Arahan tidak perlu diulang dua kali. | Berlaku terus | |
| 52 | Fokus pada kualitas semua arahan, bukan tenggat. Presentasi demo terakhir Selasa, 8 Desember 2026, pukul 11.00. | Berlaku terus | |

## Permintaan besar sebelumnya yang belum selesai

| No | Permintaan | Status | Catatan |
|----|-----------|--------|---------|
| 18 | Tidak ada kedip dan animasi rusak di seluruh aplikasi. | Dikerjakan | Sama dengan butir 2 sampai 4. |
| 19 | Animasi ada di hampir semua bagian yang memerlukannya, tanpa berlebihan. | Belum | |
| 20 | Membuka dan menutup menu (lembar, dialog, menu akun) beranimasi. | Dikerjakan | Semua lembar dan dialog kini masuk dan keluar dengan gerak, termasuk saat ditutup oleh aplikasi (misalnya setelah Tambah). Menu akun diperiksa terpisah. |
| 21 | Kartu bernuansa warna merek seperti "Setoran hari ini" dipakai lebih banyak. | Belum | |
| 22 | Tampilan tidak datar dan membosankan: kedalaman dan detail jauh lebih banyak, termasuk latar. | Belum | |
| 23 | Layar konfirmasi saat berhasil (layar gagal sudah ada). | Belum | |
| 24 | Terasa hidup seperti Gojek: kartu yang "bernapas", progress bar beranimasi, dan sejenisnya yang relevan. | Belum | |
| 25 | Kembali dari kartu "Paling cepat diambil" harus mulus, teks tidak muncul dengan canggung. | Belum | |

## Pertanyaan lama yang belum dijawab

| No | Pertanyaan | Status |
|----|-----------|--------|
| 26 | PayLater memakai ikon umum atau logo layanan tertentu (misalnya SPayLater)? | Menunggu jawaban |
| 27 | Usulan: kartu uji berakhiran 0002 selalu ditolak, dan tombol Tolak di persetujuan dompet digital membuka layar gagal. | Menunggu jawaban |
