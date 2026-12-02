# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Pembeli: mahasiswa BINUS @Bekasi dengan jeda antarkelas sekitar 20 menit, juga dosen dan staf. Mereka memesan dari HP sambil berjalan keluar kelas atau dari kelas sebelumnya, lalu ingin makanan sudah siap saat sampai di kantin. Wawancara 10 mahasiswa (30 September dan 5 Oktober 2026): 9 dari 10 menyebut antrean memotong waktu jeda, 7 dari 10 takut terlambat masuk kelas, 8 dari 10 pernah tidak makan atau menunda makan, 4 dari 10 tidak bisa memperkirakan kapan makanannya jadi.
- Penjual: pemilik dan karyawan tenant kantin. Mereka memproses pesanan dari tablet atau HP di balik konter, dengan tangan sibuk dan suasana ramai saat jam istirahat.
- Tim Jaminin: anggota kelompok yang memantau pesanan dan menyetujui penjual baru.

## Product Purpose

Aplikasi web untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi: pilih jam ambil tiap 5 menit, bayar di muka, lalu ambil sendiri dengan kode tanpa antre. Berhasil kalau pembeli tetap makan dan masuk kelas tepat waktu, dan dapur tenant tidak kewalahan karena pesanan tersebar per jam ambil.

## Positioning

Jam ambil pasti tiap 5 menit dengan sisa kuota yang terlihat, untuk hari ini atau besok; pesanan langsung diterima begitu lunas; ambil sendiri dengan kode 4 karakter, tanpa kurir; dibuat khusus untuk tenant kantin kampus yang belum ada di GoFood, GrabFood, atau ShopeeFood; boleh batal dengan uang kembali penuh sebelum disiapkan, atau saat jam ambil tiba dan pesanan belum siap.

## Operating Context

- Demo prototipe untuk presentasi kelas Creativity and Innovation (Kelompok 2), dijalankan di HP, iPad, atau laptop, kemungkinan di satu perangkat dengan pindah akun Pembeli, Penjual, dan Tim Jaminin.
- Jam istirahat yang padat: pembeli butuh jawaban "jam berapa bisa ambil" dalam sekali lihat; penjual butuh membaca pesanan per jam ambil dari jarak lengan.
- Semua jam memakai WIB.

## Capabilities and Constraints

- Tanpa server dan tanpa database: semua aturan berjalan di perangkat dan data demo disimpan di browser, dibuat ulang setiap hari dan bisa di-reset.
- PWA yang dipasang ke layar utama dan tetap jalan tanpa sinyal setelah dibuka sekali; di-hosting statis di Vercel.
- Bahasa Indonesia saja.
- Pembayaran simulasi: QR dan kode bayar bertanda simulasi, dengan tombol Bayar sekarang. Tidak ada uang sungguhan.
- Aturan bisnis mengikuti PRD: jam tercepat = sekarang + 5 menit batas bayar + batas waktu pesan + lama menyiapkan terlama, dibulatkan ke kelipatan 5 menit; kuota 3 pesanan per jam ambil; bayar dalam 5 menit atau batal; biaya layanan Rp1.000 dari pembeli dan potongan Rp1.000 dari penjual, keduanya tidak berlaku untuk pesanan batal.
- Akun demo dipilih di halaman Masuk (Pembeli, Penjual, Tim Jaminin) dan bisa diganti sekali ketuk.
- Lingkup demo: pembeli (beranda, tenant, keranjang, checkout, bayar, status dan kode ambil, batal, notifikasi), penjual (pesanan masuk per jam ambil dengan bunyi, siapkan, siap, serahkan dengan kode, daftar siap-masak, menu habis, setoran), tim (ringkasan, persetujuan penjual baru, laporan pembeli dengan balasan dan uang kembali manual).

## Brand Commitments

- Nama: Jaminin. Slogan: "Pesan dulu, ambil tanpa antre." (dipilih Haidar).
- Gaya tampilan: mengikuti konvensi aplikasi besar seperti Gojek dan Grab (GoFood, GrabFood), dikerjakan rapi tanpa dunia visual khusus. Tiga arah bertema (mading kampus, papan keberangkatan, karcis antrean) ditolak Haidar karena tidak terasa seperti aplikasi sungguhan.
- Warna dari slide presentasi yang sudah dipakai: biru tua #27323F, kuning #FFEF4D, biru gelap kartu #1A212B. Haidar memilih aplikasi mengikuti warna ini.
- Logo sementara: konsep A "Piring jam" (piring dilihat dari atas, jarumnya garpu dan sendok) dengan tulisan "jaminin" huruf kecil, Plus Jakarta Sans ExtraBold.
- Huruf aplikasi: Plus Jakarta Sans untuk logo dan isi; Bricolage Grotesque untuk teks besar (judul halaman dan bagian, jam, kode ambil, angka uang), pilihan Haidar. Unbounded tidak dipakai.
- Ikon: set ikon khusus Jaminin, garis 2 px membulat, bidang kuning saat aktif.
- Bentuk: bersih dan membulat seperti Apple dan Gojek. Tombol, chip, dan tab bulat penuh; kartu bersudut 1.5rem dengan garis tipis 1 px dan bayangan lembut; kolom isian dan foto 0.75rem; lembar bawah dan jendela 2rem. Ukuran dasar huruf cair (16 px di HP sampai 18 px di laptop), jadi semua ukuran rem ikut membesar.
- Kaca (glisse, Liquid Glass): tingkat "bening" pilihan Haidar (blur 4 px, kaca putih 50%, gelap 58%) dengan pil biru tua, hanya untuk navigasi bawah di HP dan tombol bulat di atas foto. Label menu 12 px tanpa halo. Di tema gelap kacanya ikut gelap.
- Navigasi: menu bawah dan kepala biru tua hanya di halaman utama tiap peran, seperti Gojek; halaman dalam memakai tombol kembali. iPad dan laptop memakai menu samping, kecuali checkout dan bayar. Tombol ganti akun di HP berupa ikon peran dan panah kecil; kabar baru ditandai titik kecil yang menimpa ikon.
- Tema terang dan gelap, mengikuti perangkat dengan tombol ganti.

## Evidence on Hand

- Slide presentasi Assignment I (18 halaman) dan lembar Revenue Streams & Cost Structure.
- 8 tenant asli kantin BINUS @Bekasi dengan menu dan harga contoh; satu pendaftar baru adalah tokoh rekaan untuk demo persetujuan.
- Foto makanan akan memakai foto stok berlisensi bebas, bukan foto asli tenant.
- Belum ada: testimoni, angka pengguna, tenant yang diwawancarai. Jangan dibuat-buat.

## Product Principles

- Jam ambil adalah jawaban utama di setiap layar pembeli: kapan paling cepat, sisa berapa, dan berapa lama lagi.
- Satu perangkat cukup untuk menunjukkan seluruh alur: pembeli, penjual, dan tim saling memberi tanda.
- Aturan uang dan pembatalan selalu terlihat dan jujur, sama dengan yang dipresentasikan.
- Ringan dan cepat: tidak ada yang menunggu jaringan.

## Accessibility & Inclusion

WCAG 2.2 AA: kontras teks 4.5:1, target sentuh minimal 44 px, bisa dipakai dengan papan ketik, status tidak hanya dibedakan warna, menghormati pengaturan kurangi gerak, teks tetap terbaca saat diperbesar 200%.
