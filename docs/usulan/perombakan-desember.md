# Perombakan tampilan Desember 2026

Keputusan Haidar pada 4 Desember 2026, setelah audit lintas platform. Setiap keputusan diambil satu per satu dari foto atau rekaman pembanding purwarupa.

## Hasil audit yang memicu perombakan

- Audit memakai tiga mesin browser (Chromium untuk Chrome, Edge, Arc, dan Ardia; WebKit untuk Safari; Firefox), 24 ukuran layar (HP 320 px sampai monitor 2560 px, iPad tegak dan mendatar), tema terang dan gelap, dan 26 keadaan halaman, termasuk semua tenant, checkout, bayar, dan jendela.
- Kerusakan terberat ada di lebar 1024 sampai 1366 px (iPad mendatar dan laptop kecil). Kartu tenant dan kartu menu terlalu sempit, sehingga nama tertimpa foto dan teks keluar kartu. Di iPad Pro 11 mendatar tercatat 556 kejadian teks tertimpa.
- Di lebar 1024 px ke atas, kolom kanan beranda dan halaman tenant kosong. Di monitor 1920 px ke atas, isi hanya memakai separuh layar.
- Menu bawah penjual dan tim (lima tab, lebar tetap 368 px) terpotong di HP 320 dan 360 px.
- Tabel setoran terpotong di iPad mini, dan angka "5 menit" di pengaturan penjual terlalu mepet tombol.
- Kalau jam ambil kedaluwarsa tepat saat Bayar ditekan, pembayaran ditolak dengan pesan yang muncul di luar layar.
- Di Firefox, `AudioContext.resume()` yang tidak ditangkap memunculkan galat saat halaman ditinggal. Sudah diperbaiki.
- Gerak hampir tidak ada: hanya bilah keranjang, kabar, dan pudar silang 90 sampai 220 ms antarhalaman.
- Kinerja awal (patokan yang tidak boleh turun): di HP dengan CPU 6 kali lebih lambat, elemen terbesar tampil dalam 0,7 detik, tanpa pergeseran tata letak, dan gulir tetap 60 fps.

## Keputusan

| Bagian | Keputusan |
|---|---|
| Menu bawah HP | Mengecil seperti iOS 26. Gulir ke bawah: menu menjadi lingkaran kaca berisi ikon tab aktif, dan bilah keranjang muat satu baris di sebelahnya. Gulir ke atas atau ketuk: mengembang lagi. |
| Notifikasi | Pindah ke lonceng di kepala atas. Menu bawah jadi empat tab untuk penjual dan tim, tiga tab untuk pembeli. |
| Menu samping (iPad, laptop) | Kaca melayang yang bisa diciutkan menjadi rel ikon. Otomatis ciut di bawah 1280 px, pilihan pengguna diingat, Ctrl atau Cmd + B mengganti. |
| Kedalaman | Berlapis: kartu jelas terangkat dari kanvas, kepala biru diberi cahaya lembut. Kaca hanya untuk navigasi dan bilah yang melayang. |
| Gerak | Kaya dan cepat, tetap ringan di semua perangkat. Kurangi gerak di Mac Haidar tidak menyala. |
| Halaman tenant, layar lebar | Grid foto: tiga sampai empat kolom kartu dengan foto besar dan tombol Tambah selebar kartu. |
| Beranda, layar lebar | Lebar penuh: kartu tercepat di kepala biru, "Siap paling cepat" empat kolom, tenant tiga kolom. |
| Keranjang, layar lebar | Di menu samping, di atas tombol akun. Di HP tetap bilah melayang. |
| Jam ambil lewat saat Bayar | Jam digeser ke jam terdekat yang masih bisa, lalu muncul konfirmasi "Jam 11.05 baru saja lewat batas. Ambil 11.10?" |
| Cacat mekanis | Langsung diperbaiki bersama perombakan, lalu dicek lewat foto sebelum dan sesudah. |
| Ukuran menu bawah HP (5 Desember) | Bilah selebar layar dan lebih tinggi (tab 56 px, ikon 26 px, label 12,5 px). Empat tab membagi rata. Tiga tab memakai pilihan B: tiap tab 1,12 kali tab empat, sekitar 309 px di HP 390. |
| Kartu "Paling cepat diambil" (5 Desember) | Awalnya desain 3, bilah ringkas (kapsul). Setelah dilihat di layar, Haidar menilainya terlalu kecil dan tidak serasi, lalu memilih foto sorot tanpa kuning dengan jam putih besar (foto 22 dan 23, versi A). Deret "Siap paling cepat" mulai dari tenant kedua supaya tidak ada foto yang diulang (foto 24). |
| Monitor besar (5 Desember) | Semua isi membesar merata mulai 1600 px sampai 150% di 2560 px (foto 21, pilihan D). |
| Jarak menu samping ke isi (5 Desember) | Jarak 48 sampai 50 px di iPad dan laptop dinilai terlalu jauh. Haidar memilih 1,5rem (27 px di laptop), lebih rapat daripada tepi kanan (foto 26, pilihan B). |
| Kartu toko penjual di laptop (5 Desember) | Cacat mekanis: nama tenant terlipat satu kata per baris di 1280 sampai 1440 px. Tiga kolom kini ditentukan lebar kartu, kolom pilihan tenant dilebarkan, dan pemeriksa tata letak menolak teks yang terlipat per kata (foto 28). |
| Kotak di kartu toko penjual (5 Desember) | Kotak sakelar disamakan dengan pilihan tenant: label "Terima pesanan baru" di atas, kotak setinggi pilihan tenant yang hanya berisi "Buka" atau "Tutup sampai jam X". Kalimat "Pesanan yang sudah masuk tetap dikerjakan" pindah ke dialog Tutup sementara (foto 32 dan 33). |
| HP sempit 320 px (5 Desember) | Kartu foto sorot di bawah 360 px memakai nama 18 px dan jam 26 px (foto 29, pilihan B). Kartu pesanan berjalan di bawah 380 px menaruh kode ambil di bawah jam ambil (foto 30 dan 31, pilihan B). |
| Pindah halaman (5 Desember) | Video 34 dinilai kurang mulus. Versi baru memakai pola sumbu bersama: halaman lama hilang cepat (90 sampai 140 ms) dengan kurva yang langsung turun, halaman baru masuk setelah jeda 60 ms, jadi tidak ada pudar silang ganda. Foto tenant membesar dari kartunya dengan sudut ikut beranimasi, kartu info naik pekat, dan saat kembali foto mengecil ke kartunya. Kepala, menu bawah, dan bilah keranjang mengikuti halaman yang tampil sehingga tidak berkedip. Maju sekitar 0,35 detik, mundur sekitar 0,36 detik. Haidar menyetujui video 35. |
| Deret "Siap paling cepat" (5 Desember) | Cacat mekanis: peramban menggeser deret 16 px sampai kartu pertama menempel tepi kiri karena `snap-x` tanpa `scroll-padding`. Diperbaiki dengan `scroll-px-4`, dicek di Chromium, WebKit, dan Firefox (foto 36). |
| Kode ambil setelah bayar (5 Desember) | Haidar memilih versi A dari video 37: karcis keluar dari celah di tepi atasnya seperti dicetak, 0,6 detik, hanya sekali saat datang dari tombol Bayar sekarang. Membuka halaman pesanan lagi tidak memutar gerak ini, dan mode kurangi gerak mematikannya. Sekaligus diperbaiki kedipan layar "Pembayaran diterima" sesaat sebelum pindah ke halaman pesanan. |
| Huruf angka (5 Desember) | Semua angka besar memakai Plus Jakarta Sans tebal 800. Judul besar dan logo tetap Bricolage Grotesque. |
| Angka bergulir (5 Desember) | Haidar menyetujui video 38: angka yang berubah (jumlah di stepper, subtotal keranjang, total dan jam di checkout) bergulir seperti odometer. Digit lama keluar dan digit baru masuk dari arah yang sama dengan perubahannya, hanya digit yang berubah yang bergerak, dan pembaca layar tetap membaca angka utuh. Mode kurangi gerak mematikannya. |
| Kartu pesanan berjalan (5 Desember) | Cacat mekanis: kartu melebar sampai 408 px di HP 390 karena grid tanpa kolom eksplisit mengikuti nama tenant yang tidak dipotong, dan pelebaran ini juga membatalkan pindah halaman. Grid kini satu kolom yang bisa menyusut, nama tenant dipotong rapi, dan nomor pesanan pindah ke samping status (foto 39, pilihan A). |
| Pindah halaman versi 2 (5 Desember) | Video 40 dinilai patah-patah: daftar muncul satu per satu, layar sempat abu-abu kosong, dan saat kembali teks kartu muncul janggal di akhir. Versi 2: halaman lama tetap pekat di bawah selama halaman baru masuk (saat mundur halaman atas yang pergi), jadi latar kosong tidak pernah terlihat. Di HP maju mendorong halaman baru dari kanan (0,34 detik) dan mundur menariknya ke kanan (0,32 detik), dengan kepala biru dan menu bawah ikut halamannya. Di layar lebar halaman baru memudar sambil bergeser sedikit. Antartab cukup pudar silang 0,16 detik. Pada kartu "Paling cepat diambil", kotak, gradasi, dan teks ikut terangkat bersama fotonya: memudar saat foto mulai membesar, dan muncul tepat saat foto mendarat kembali. Daftar muncul berurutan dibuang. Rekaman diambil dengan animasi diperlambat empat kali lalu dipadatkan lagi, supaya video 60 fps tidak terseret lambatnya CPU perekam. Haidar menyetujui video 41. |
| Jam ambil kemepetan saat checkout (5 Desember) | Kalau jam ambil yang tampil terpilih kemepetan (waktu bayar, batas pesan, dan lama siap sudah melewatinya) atau baru saja penuh, pilihan pindah sendiri ke jam berikutnya dan catatan kuning muncul di bawah pemilih jam. Saat Bayar diketuk, aplikasi memeriksa jam dengan data detik itu juga. Kalau jamnya pindah tanpa diketuk pembeli, dialog bertanya "Pindah ke jam 11.15?" dengan isi "Jam 11.10 terlalu mepet, pesananmu tidak sempat disiapkan." (atau "baru saja penuh dipesan orang lain") dan tombol "Pilih jam lain" serta "Ya, pindah". Kalimat ini pilihan A dari foto 43, setelah kalimat pertama (foto 42) dinilai membingungkan. "Pilih jam lain" menutup dialog dan menggulir ke pemilih jam; ketukan Bayar berikutnya langsung membuat pesanan. Kalau jam terakhir hari itu yang penuh sementara jam lebih awal masih ada, pilihan pindah ke jam paling awal yang masih ada dan ditanyakan dengan cara yang sama (temuan periksa ulang 5 Desember; sebelumnya pilihan melompat diam-diam). Kalau hari itu sudah tidak ada jam lagi, galat tampil di bilah bayar HP, dekat tombol yang baru diketuk, karena ringkasan ada jauh di bawah, dan ruang kosong di bawah halaman ikut bertambah supaya isi terakhir tidak tertutup. Kalau penjual menutup tenant tepat saat Bayar diketuk, galatnya berbunyi "Mama Bento baru saja tutup sementara. Isi keranjang tetap tersimpan." (temuan periksa ulang yang sama; sebelumnya galatnya keliru menyebut tidak ada jam lain). |
| Kartu catatan ringkas (5 Desember) | Kartu kuning di pemilih jam dinilai terlalu besar untuk teksnya (foto 44). Dari tiga pilihan di foto 45, Haidar memilih B: jarak dalam lebih kecil (0,625 rem atas-bawah, 0,875 rem samping), ikon 18 px, teks tetap. Lebar kartu mengikuti panjang teks, sehingga catatan pendek tidak dibentangkan selebar kartu, dan ukuran ini berlaku di semua kartu catatan (foto 46 disetujui). |

## Cara cek setelah perombakan

Sapuan matriks yang sama (tiga mesin, 24 ukuran, dua tema), uji alur lengkap di Chrome, Safari, dan Firefox, ukur ulang kinerja dengan patokan di atas, lalu foto sebelum dan sesudah untuk Haidar.
