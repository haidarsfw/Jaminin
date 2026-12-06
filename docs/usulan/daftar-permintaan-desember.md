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
| 9 | Kecepatan, kelancaran, dan kebersihan animasi harus seragam. | Dikerjakan | Haidar memilih A lewat Video 65: empat durasi (120, 200, 320, 420 ms) dan satu pegas yang sama dengan menu bawah, menggantikan lebih dari 20 durasi dan 14 kurva. Sudah diterapkan di CSS, Motion, dan Web Animations (`src/styles.css`, `src/lib/gerak.ts`). Menunggu persetujuan lewat video aplikasi asli. |
| 10 | Dari layar utama iPhone, kembali ke Jaminin setelah pindah aplikasi selalu memuat ulang (halaman sama, berkedip). | Dikerjakan | Versi baru kini terpasang saat aplikasi dibuka ulang (keputusan Haidar). Tema dipasang sebelum halaman tampil supaya tidak berkedip. Pemakaian memori juga dikurangi. |
| 11 | Pilihan dan tampilan yang terlalu ramai dan tidak praktis, misalnya pemilih jam yang menampilkan grid 3 x 4 penuh. Periksa juga yang lain. | Menunggu jawaban | Beberapa pola pemilih jam akan ditunjukkan. |
| 12 | Design system tidak konsisten: sebagian sudah kaca (liquid glass), sebagian masih datar dan membosankan, misalnya kartu "Minta alat makan" dan sakelarnya. | Menunggu jawaban | Usulan dengan foto. |
| 13 | Di halaman pesanan, "Siap" dan "Siap diambil" digabung karena sama saja. | Belum | |
| 14 | Efek suara masih kurang kaya. | Belum | Contoh suara akan dikirim untuk didengar. |
| 15 | Tombol pengingat di halaman pesanan untuk mengingatkan mengambil pesanan beberapa menit sebelum jam ambil. | Menunggu jawaban | Batasan iPhone: aplikasi web tidak bisa menjadwalkan notifikasi tanpa server. Pilihan akan ditanyakan. |
| 16 | Pikirkan semuanya, riset mendalam, dan tanyakan semuanya. | Dikerjakan | |
| 17 | Selalu tanya ulang, periksa ulang, dan konfirmasi ulang. | Berlaku terus | |

## Permintaan besar sebelumnya yang belum selesai

| No | Permintaan | Status | Catatan |
|----|-----------|--------|---------|
| 18 | Tidak ada kedip dan animasi rusak di seluruh aplikasi. | Dikerjakan | Sama dengan butir 2 sampai 4. |
| 19 | Animasi ada di hampir semua bagian yang memerlukannya, tanpa berlebihan. | Belum | |
| 20 | Membuka dan menutup menu (lembar, dialog, menu akun) beranimasi. | Belum | |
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
