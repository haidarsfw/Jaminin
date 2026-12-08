# Checklist cek Haidar sebelum demo (8 Desember 2026)

Centang setiap butir setelah dicek di perangkat. Yang tidak sesuai, kirim nomornya (contoh "HP 7 masih patah"). Butir bertanda **Baru** diperbaiki pagi ini (commit 93c56f3).

## 0. Persiapan (wajib, sekali saja)

- [ ] 0.1 iPhone dan iPad: hapus ikon Jaminin dari layar utama, buka jaminin-demo.vercel.app di Safari, lalu Bagikan > Tambah ke Layar Utama. iOS hanya membaca gaya bilah status saat ikon dipasang, jadi tanpa langkah ini kepala halaman tetap buram (butir HP 5).
- [ ] 0.2 Laptop dan perangkat yang memakai web biasa: muat ulang paksa sekali (Cmd+Shift+R atau Ctrl+Shift+R). Setelah itu versi baru tampil sendiri saat Jaminin dibuka ulang atau dimuat ulang biasa.
- [ ] 0.3 Sakelar senyap di samping iPhone dalam posisi berbunyi, supaya efek suara terdengar.
- [ ] 0.4 Akun > Reset demo, supaya pesanan latihan hilang.
- [ ] 0.5 Jangan deploy apa pun selama demo.
- [ ] 0.6 Buka poster di jaminin-demo.vercel.app/a (tiket terpisah) atau /b (tiket lebar), atau berkasnya di `docs/poster/` di laptop presentasi, layar penuh, lalu scan QR dari kursi belakang dengan HP untuk memastikan langsung terbuka.

## HP (iPhone, PWA) sebagai Pembeli

- [ ] HP 1. Beranda: kartu Paling cepat diambil memakai foto, jam putih besar, tanpa kuning. Deret Siap paling cepat tetap bersudut bulat saat digulir ke samping.
- [ ] HP 2. Kartu tenant: foto di tengah tinggi kartu, deskripsi dua baris, baris Siap sejajar di semua kartu. Urutkan berupa ikon kecil di kanan judul Semua tenant.
- [ ] HP 3. Gulir ke bawah: menu bawah mengecil jadi pil ikon di tengah, pil keranjang di sampingnya. Gulir ke atas: membesar lagi. Sampai dasar halaman: menu tidak ikut membesar.
- [ ] HP 4. **Baru.** Pindah tab Beranda, Pesanan, Akun lewat menu: menu tidak mengecil sendiri, tidak berkedip, posisi gulir tiap tab diingat. Ketuk tab yang sedang aktif: halaman menggulir halus ke atas.
- [ ] HP 5. Kepala halaman tidak buram saat diam (setelah langkah 0.1).
- [ ] HP 6. Tarik ke bawah di puncak Beranda, Pesanan, Akun: pita biru turun dan logo jam berputar.
- [ ] HP 7. Halaman tenant: chip kategori tidak melompatkan layar. Tambah menu: foto terbang ke keranjang. Rincian menu terbuka dan tertutup halus, bisa ditarik ke bawah untuk menutup. Maksimal 10 porsi per menu.
- [ ] HP 8. Kembali dari tenant: posisi gulir Beranda sama seperti sebelum masuk. Kembali dari kartu Paling cepat: teks tidak muncul canggung.
- [ ] HP 9. Bilah keranjang hanya di Beranda dan halaman tenant: kaca, bulatan ikon kuning lembut, nama tenant satu baris, 22 px dari tepi bawah.
- [ ] HP 10. Checkout: Ganti jam membuka lembar roda dua kolom (jam dan menit) dengan sisa kuota. Makan di sini terpilih dan ada di depan. Minta alat makan berupa kotak centang.
- [ ] HP 11. Checkout, metode bayar: logo rata dan sama besar, nama di samping logo, PayLater dengan tiga logo (SPayLater, Kredivo, Akulaku). Kartu 4000 0000 0000 0002 ditolak; Tolak di dompet digital membuka layar gagal.
- [ ] HP 12. Bayar: layar Pembayaran berhasil tampil 1,5 detik, lalu larut ke tiket kode ambil.
- [ ] HP 13. Detail pesanan: bilah langkah paling atas dengan kilau hijau; tiket berisi kode, jam ambil, sisa menit, atas nama, nomor pesanan, QR. Ketuk tiket: layar Tunjukkan ke penjual membesar, tanpa ikon perbesar.
- [ ] HP 14. Detail pesanan: Ingatkan aku memakai ubin jam; Simpan ke Kalender membuka Tambah ke Kalender di iPhone. Setelah Geser jam ambil dipakai, Bagikan kode melebar penuh. Batalkan pesanan selebar baris.
- [ ] HP 15. Status hanya memakai satu nama, Siap diambil (tidak ada Siap dan Siap diambil terpisah).
- [ ] HP 16. Tab Pesanan: kartu Sedang berjalan biru merek; Riwayat berupa kartu selebar halaman dengan Pesan lagi.
- [ ] HP 17. Pesan lagi dari tenant yang sama: jam ambil, pilihan menu, dan catatan terakhir sudah terisi.
- [ ] HP 18. Pindah ke aplikasi lain lalu kembali: tidak memuat ulang dan tidak layar hitam.
- [ ] HP 19. Tidak bisa zoom, memilih teks, klik kanan, atau menahan foto. Tombol tidak bergaris tepi saat diketuk.
- [ ] HP 20. Efek suara baru (earshot) terdengar dan cocok: tambah (ketukan kaca yang naik nada), pilih jam (detak jam), bayar berhasil (koin dan denting kasir), batal (kertas disobek), pesanan siap (bel meja dua kali). Kalau tidak suka, bilang saja, suara lama bisa dikembalikan.
- [ ] HP 21. Tidak ada teks yang berulang tanpa perlu: detail pesanan tanpa chip status di bawah nama toko, status paling banyak 2 kali.

## Penjual (HP dan iPad)

- [ ] P 1. Tampilan besar, sekali lihat langsung paham; kepala toko satu baris.
- [ ] P 2. Pesanan baru berbunyi tiga ketukan dengan bel, lonceng berayun sekali.
- [ ] P 3. Siapkan, lalu Siap diambil: kartu meluncur keluar (iPad mendatar: terbang ke kolom Siap diambil).
- [ ] P 4. Serahkan dengan kode ambil; tutup sementara dan buka lagi.
- [ ] P 5. Menu dan pengaturan: sakelar Tersedia ringkas, bukan kaca.

## Tim

- [ ] T 1. Ringkasan hari ini tampil lengkap.
- [ ] T 2. Laporan: pilihan Status berupa pil meluncur; formulir Uang kembali terbuka halus.

## iPad

- [ ] I 1. Tegak: menu samping hanya ikon; daftar tenant satu kolom dengan deskripsi satu baris; huruf tidak kecil.
- [ ] I 2. Mendatar: foto di kartu utama Beranda tetap di samping judul, tidak turun ke bawah; kartu tenant dua baris.

## Laptop (MacBook dan Windows, Chrome dan Safari)

- [ ] L 1. Menu samping terbuka sekitar 280 px dengan teks; diciutkan menjadi ikon saja tanpa teks.
- [ ] L 2. **Baru.** Jarak menu samping ke isi 27 px.
- [ ] L 3. Kepala biru Beranda seukuran sebelum skala dinaikkan (judul 45 px), foto di samping judul.
- [ ] L 4. Bilah keranjang rata tengah terhadap isi.
- [ ] L 5. Kembali dari detail pesanan dan klik Bayar sekarang: tidak ada kedip blur.
- [ ] L 6. Detail pesanan selesai atau batal dan Riwayat tidak kosong; kotak bersebelahan sama tinggi.
- [ ] L 7. Tema terang dan gelap sama-sama rapi.

## Yang belum bisa saya pastikan

- Kehalusan animasi di iPhone asli. Saya hanya bisa mengukur di Chromium dan WebKit di server, jadi penilaian akhirnya ada di HP 3, 4, 7, 8, 12, dan P 3.
- Kepala halaman buram (HP 5). Perbaikannya terpasang sejak 6 Desember tetapi belum pernah terbukti di iPhone, dan hanya berlaku setelah ikon dipasang ulang (0.1). Kalau masih buram setelah itu, kirim foto.
- Suara, getar, Simpan ke Kalender, dan kabar perangkat hanya bisa diuji di perangkat sungguhan.
- Animasi tambahan di lebih banyak tempat (permintaan 7 Desember) baru sebagian.
