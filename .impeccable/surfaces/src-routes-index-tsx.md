---
version: 1
slug: "src-routes-index-tsx"
primary_target: "src/routes/index.tsx"
related_targets: ["src/routes","src/components"]
---

# Surface: aplikasi Jaminin (pembeli, penjual, tim)

Mode: Operate. Satu PWA untuk HP, iPad, laptop; demo presentasi kelas di satu perangkat dengan pindah akun.

Audiens dan tugas: pembeli memesan di jeda kelas dan perlu tahu jam ambil dalam sekali lihat; penjual membaca pesanan per jam ambil dari jarak lengan; tim menyetujui penjual baru dan melihat ringkasan uang.

Keputusan Haidar: gaya superapp (GoFood, GrabFood); logo A Piring jam dengan tulisan "jaminin" huruf kecil Plus Jakarta Sans ExtraBold; huruf isi Plus Jakarta Sans; ikon khusus Jaminin (garis 2 px membulat, bidang kuning saat aktif); foto stok Unsplash dan Pexels disimpan di aplikasi; HP navigasi bawah hanya di halaman utama tiap peran, iPad dan laptop navigasi kiri dengan kolom; tema ikut perangkat dengan tombol ganti; animasi halus dan cepat. Glisse (Liquid Glass) dipilih pada tingkat bening (blur 4 px) untuk navigasi bawah HP dan tombol bulat di atas foto. Huruf tampilan Bricolage Grotesque untuk teks besar.

## Direction contract

THESIS: Jam ambil adalah mata uang layar ini. Setiap kartu tenant, menu, dan pesanan menjawab "siap jam berapa, sisa berapa" sebelum harga atau deskripsi. Menolak beranda superapp generik yang dipenuhi banner promo, kategori ikon, dan rating bintang.

OWN-WORLD: Kepala biru tua #27323F dengan kolom cari putih; dasar terang abu kebiruan, kartu putih bersudut 1.5rem dengan garis tipis dan bayangan lembut, tanpa bayangan besar; kuning #FFEF4D hanya untuk jam tercepat, kode ambil, dan keadaan aktif; hijau untuk "siap". Foto makanan asli memenuhi kartu. Angka jam, kode, dan uang memakai Bricolage Grotesque tebal dengan angka tabular. Tema gelap memakai #1A212B sebagai kartu.

STORY: Pembeli melihat jam tercepat tiap tenant, memilih menu, memilih jam 5 menit dengan sisa kuota, membayar dalam 5 menit, lalu menunjukkan kode ambil 4 karakter. Penjual mendengar pesanan baru, menyiapkan per jam ambil, menyerahkan dengan kode. Tim menyetujui penjual dan melihat uang Rp1.000 + Rp1.000.

FIRST VIEWPORT: Beranda HP: kepala biru tua berisi logo, tombol akun, sapaan "Mau makan apa di jeda nanti?" dan kolom cari; deret pilihan waktu (Secepatnya, jam istirahat berikutnya); kartu putih "Paling cepat diambil" (versi V2 pilihan Haidar) dengan jam besar di pil kuning; karusel "Siap paling cepat" berfoto; bilah navigasi bawah. Aksi utama: mengetuk kartu tenant.

FORM: konvensi superapp pesan antar (canon, pintu keluar yang dipilih Haidar setelah tiga arah bertema ditolak). seed:cf5a341c91208009

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
