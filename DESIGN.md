---
name: Jaminin
description: Pesan dulu, ambil tanpa antre. PWA pesan makanan kantin BINUS @Bekasi dengan jam ambil tiap 5 menit.
colors:
  biru-tinta: "#27323f"
  biru-tinta-dalam: "#1f2833"
  kuning-tiket: "#ffef4d"
  arang: "#1a212b"
  kanvas: "#e7ebf0"
  permukaan: "#ffffff"
  permukaan-2: "#eef1f5"
  abu-teks: "#5b6673"
  abu-garis: "#7a8591"
  biru-lembut: "#e8ebef"
  hijau-siap: "#0d7043"
  hijau-siap-lembut: "#e3f4ea"
  merah-batal: "#b42318"
  merah-batal-lembut: "#fdecea"
  kuning-peringatan: "#fff6d6"
  cokelat-peringatan: "#8a5a00"
  kanvas-gelap: "#07090d"
  permukaan-gelap-2: "#212b37"
  teks-gelap: "#eef1f5"
  abu-teks-gelap: "#a3adb9"
  hijau-siap-gelap: "#5fd69a"
  merah-batal-gelap: "#ff8a7a"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
  numeral:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1
  headline:
    fontFamily: "Bricolage Grotesque Variable, Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "Bricolage Grotesque Variable, Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
  pill:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  kontrol: "0.75rem"
  pemberitahuan: "1rem"
  kartu: "1.5rem"
  lembar: "2rem"
  penuh: "9999px"
spacing:
  rapat: "0.5rem"
  dasar: "1rem"
  kartu-lebar: "1.25rem"
  bagian: "1.5rem"
  tepi-lebar: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.biru-tinta}"
    textColor: "{colors.permukaan}"
    rounded: "{rounded.penuh}"
    padding: "0 1.25rem"
    height: "3rem"
  button-primary-gelap:
    backgroundColor: "{colors.kuning-tiket}"
    textColor: "{colors.arang}"
    rounded: "{rounded.penuh}"
    padding: "0 1.25rem"
    height: "3rem"
  button-secondary:
    backgroundColor: "{colors.permukaan-2}"
    textColor: "{colors.arang}"
    rounded: "{rounded.penuh}"
    padding: "0 1.25rem"
    height: "3rem"
  button-kuning:
    backgroundColor: "{colors.kuning-tiket}"
    textColor: "{colors.arang}"
    rounded: "{rounded.penuh}"
    padding: "0 1.25rem"
    height: "3rem"
  button-danger:
    backgroundColor: "{colors.merah-batal-lembut}"
    textColor: "{colors.merah-batal}"
    rounded: "{rounded.penuh}"
    padding: "0 1.25rem"
    height: "3rem"
  card:
    backgroundColor: "{colors.permukaan}"
    textColor: "{colors.arang}"
    rounded: "{rounded.kartu}"
    padding: "1rem"
  input:
    backgroundColor: "{colors.permukaan-2}"
    textColor: "{colors.arang}"
    rounded: "{rounded.kontrol}"
    padding: "0 1rem"
    height: "3rem"
  tab-active:
    backgroundColor: "{colors.biru-tinta}"
    textColor: "{colors.permukaan}"
    rounded: "{rounded.penuh}"
    height: "2.75rem"
  status-pill-siap:
    backgroundColor: "{colors.hijau-siap-lembut}"
    textColor: "{colors.hijau-siap}"
    rounded: "{rounded.penuh}"
    padding: "0.25rem 0.625rem"
  money-card:
    backgroundColor: "{colors.biru-tinta}"
    textColor: "{colors.permukaan}"
    rounded: "{rounded.kartu}"
    padding: "1.5rem"
---

# Design System: Jaminin

Dokumen ini diambil dari kode yang sudah disetujui Haidar (Desember 2026), bukan rancangan baru. Token di bagian atas adalah acuan; uraian di bawahnya menjelaskan cara memakainya. Sumber kebenaran tetap `src/styles.css` dan `src/components/ui.tsx`.

## Overview

**Creative North Star: "Jam Ambil di Depan"**

Setiap layar Jaminin menjawab "siap jam berapa" sebelum harga, deskripsi, atau hiasan apa pun. Pembeli membuka aplikasi di sela kelas yang hanya sekitar 20 menit, jadi jam tercepat, sisa kuota, dan kode ambil harus terbaca dalam sekali lihat. Penjual membaca pesanan per jam ambil dari jarak lengan, dengan tangan sibuk di balik konter.

Rupanya mengikuti konvensi superapp pesan makanan seperti GoFood dan GrabFood, dikerjakan rapi dan membulat seperti Apple dan Gojek, tanpa dunia visual bertema. Tiga arah bertema (mading kampus, papan keberangkatan, karcis antrean) ditolak Haidar karena tidak terasa seperti aplikasi sungguhan. Warna datang dari slide presentasi kelompok: biru tinta, kuning tiket, dan arang. Kuning dipakai hemat, sehingga saat muncul matanya langsung tertuju ke jam atau kode.

iPad dan laptop bukan HP yang diperlebar. Layar lebar memakai menu samping, dua kolom, ukuran dasar huruf yang ikut membesar, dan tata letak yang simetris tanpa ruang kosong sia-sia. Jumlah kolom di dalam kartu ditentukan lebar kartu itu sendiri (container query), bukan lebar layar, karena menu samping berlabel memakan sekitar 290 px di laptop 1280 sampai 1440 px. Pemeriksa tata letak menolak teks tiga kata atau lebih yang terlipat satu kata per baris.

**Key Characteristics:**
- Jam ambil dan kode ambil selalu yang paling menonjol di layar pembeli.
- Biru tinta untuk struktur dan aksi utama, kuning tiket hanya untuk jam tercepat, kode ambil, dan keadaan aktif.
- Kartu putih berlapis tipis di atas kanvas abu kebiruan; kedalaman halus, bukan bayangan tebal.
- Tombol, chip, dan tab bulat penuh dengan target sentuh minimal 44 px.
- Kaca bening hanya di menu bawah HP dan tombol bulat di atas foto.
- Tema terang dan gelap, mengikuti perangkat dengan tombol ganti.

## Colors

Palet dua warna merek di atas dasar netral kebiruan, ditambah tiga warna status yang selalu disertai teks.

### Primary
- **Biru Tinta** (#27323f): kepala biru di halaman utama HP, tombol utama, tab aktif, kartu nilai transaksi tim, panel halaman masuk. Di tema gelap, peran aksi utama diambil alih kuning tiket karena biru tinta tidak cukup kontras di atas arang.
- **Biru Tinta Dalam** (#1f2833): ujung bawah gradasi `--brand-shade` pada bidang biru tinta yang luas, supaya bidang itu tidak terasa datar.

### Secondary
- **Kuning Tiket** (#ffef4d): jam tercepat, tiket kode ambil, batang jam teramai di grafik, titik kabar baru di tombol ganti akun, warna sorot teks, dan cincin fokus di atas biru tinta. Teks di atasnya selalu arang (#1a212b).

### Neutral
- **Arang** (#1a212b): teks utama di tema terang, teks di atas kuning tiket, dan kartu di tema gelap.
- **Kanvas** (#e7ebf0): latar halaman di tema terang, sedikit lebih gelap supaya kartu putih jelas terangkat. Gelap: #07090d.
- **Permukaan** (#ffffff): kartu dan lembar. Gelap: #1a212b.
- **Permukaan 2** (#eef1f5): kolom isian, tombol sekunder, wadah tab. Gelap: #212b37.
- **Abu Teks** (#5b6673): teks kedua, keterangan, label statistik. Gelap: #a3adb9.
- **Abu Garis** (#7a8591): garis kontrol yang perlu kontras 3:1 di atas kanvas, misalnya sakelar mati. Garis kartu memakai arang 6% (`--c-line-soft`).
- **Biru Lembut** (#e8ebef): latar ikon di baris pengaturan dan bidang aktif yang tenang.

### Status
- **Hijau Siap** (#0d7043, lembut #e3f4ea): pesanan siap diambil, tenant aktif, sakelar nyala. Gelap: #5fd69a di atas #16352a.
- **Merah Batal** (#b42318, lembut #fdecea): batal, tolak, galat. Gelap: #ff8a7a di atas #3a1f1b.
- **Kuning Peringatan** (latar #fff6d6, teks #8a5a00): laporan baru, pendaftar menunggu, tutup sementara. Gelap: #f5cf5c di atas #2e2814.

### Named Rules
**Aturan Kuning Hemat.** Kuning tiket hanya untuk jam tercepat, kode ambil, dan keadaan aktif. Bidang kuning besar paling banyak satu per layar; kalau semuanya kuning, tidak ada yang tercepat.

**Aturan Status Bertulisan.** Warna status tidak pernah berdiri sendiri: selalu ada teks ("Siap diambil", "Aktif", "Ditolak") atau ikon yang menyertainya.

## Typography

**Display Font:** Bricolage Grotesque Variable (dengan Plus Jakarta Sans Variable sebagai cadangan)
**Body Font:** Plus Jakarta Sans Variable (dengan system-ui, -apple-system, Segoe UI, Roboto)

**Character:** Plus Jakarta Sans memberi isi yang bersih dan ramah ala aplikasi Indonesia; Bricolage Grotesque memberi judul besar dan logo sedikit karakter tanpa terasa bertema. Angka besar memakai Plus Jakarta Sans tebal 800, bukan Bricolage, atas keputusan Haidar pada 5 Desember 2026 setelah membandingkan keduanya di kode ambil, jam, total, kode bayar, dan nilai transaksi. Keduanya disimpan di aplikasi lewat Fontsource sehingga tetap tampil tanpa sinyal.

Ukuran dasar huruf cair: `clamp(100%, 87.5% + 0.4vw, 112.5%)`, sekitar 16 px di HP (juga HP mendatar). Di layar mulai 600 px lebar dan tinggi, ukurannya sekitar 18,5 px di iPad tegak, 19 px di 1024 px, dan 20 px mulai 1280 px (keputusan Haidar 7 Desember). Mulai 1600 px naik sebanding lebar layar, `clamp(125%, 0.7292vw + 0.5208rem, 243.75%)`: 27 px (150%) di 2560 px dan paling besar 39 px di 3840 px. Semua ukuran berbasis rem, termasuk ikon, ikut membesar, kecuali kepala biru Beranda di layar lebar yang tetap memakai satuan 18 px (kelas `kepala-beranda`) dan jarak menu samping ke isi yang 27 px di laptop.

### Hierarchy
- **Display** (Bricolage 700, 2 sampai 3rem): judul besar seperti sapaan beranda dan judul halaman masuk.
- **Numeral** (Plus Jakarta Sans 800, 1.125 sampai 3rem, tinggi baris 1): angka besar seperti nilai transaksi, jam ambil, total, kode bayar, dan kode ambil. Selalu angka tabular, tidak pernah memakai huruf tampilan.
- **Headline** (700, 1.5rem): judul halaman (`h1` lewat `PageHeader`).
- **Title** (700, 1.125rem): judul bagian (`h2`) dan nama di kepala toko.
- **Body** (400, 1rem, tinggi baris 1.5): isi, nama menu, baris daftar. Paragraf memakai `text-wrap: pretty`, judul `balance`.
- **Label** (600, 0.875rem): label kolom, label statistik, tombol kecil, label tab.
- **Pill** (600, 0.75rem): label status bulat seperti "Aktif" dan "Baru". Batas terkecil di seluruh aplikasi; tidak ada teks di bawah 11,5 px, termasuk label menu bawah 12,5 px.

### Named Rules
**Aturan Angka Tabular.** Jam, harga, jumlah, dan kode memakai `font-variant-numeric: tabular-nums` (kelas `.tabular`) supaya kolom angka rata dan tidak bergoyang saat berubah.

**Aturan Judul Kecil Tetap Isi.** `h2` yang diberi `text-sm` atau `text-xs` tetap memakai huruf isi; huruf tampilan hanya untuk teks besar.

## Layout

- **Wadah:** isi halaman `max-w-6xl` di tengah, tepi 1rem di HP dan 2rem mulai 768 px.
- **Navigasi:** HP memakai menu bawah kaca di halaman utama tiap peran; halaman dalam (tenant, checkout, bayar, detail pesanan) tanpa menu bawah, cukup tombol kembali dan tombol aksi yang menempel di bawah. Mulai 768 px menu pindah ke samping kiri (rel 6rem, menjadi 16rem berlabel mulai 1024 px), kecuali checkout dan bayar yang memakai alur tertutup dengan logo saja.
- **Kolom:** satu kolom di HP; dua kolom dengan kartu sejajar di iPad; panel kanan lekat (`sticky`) di laptop, misalnya keranjang di halaman tenant dan alat dapur di papan penjual. Papan penjual memakai kolom koran `columns-[16rem]` supaya urutan jam ambil tetap terbaca dari atas ke bawah.
- **Ritme:** jarak antarbagian 1.5rem, antarkartu 1rem, isi kartu 1rem (1.25rem mulai 768 px). Bilah melayang selalu diberi ruang dasar (`pb-32` sampai `pb-44`) supaya isi terakhir tidak tertutup.
- **Simetri:** bidang lebar yang menempel ke satu tepi layar harus menempel juga ke tepi lainnya. Pemeriksa otomatis di `tests/e2e/periksa-tata-letak.ts` menangkap pelanggaran ini, bersama teks terpotong, keluar kartu, mepet tepi, dan target sentuh di bawah 44 px.
- **Kartu yang menyesuaikan diri:** kartu yang isinya bisa menyempit di layar lebar (kartu nilai transaksi, kolom balasan laporan) memakai container query (`@container`, `@lg:`, `@sm:`) sehingga menata ulang isinya mengikuti lebar kartu, bukan lebar layar.

## Elevation & Depth

Kedalaman berlapis tiga tingkat: kartu duduk tipis di atas kanvas, yang terangkat sedikit lebih tinggi, dan yang melayang (lembar, jendela, bilah) paling dalam. Di tema gelap kedalaman datang dari tingkat permukaan dan sorot tipis di tepi atas, bukan bayangan tebal.

### Shadow Vocabulary
- **Kartu** (`0 1px 2px rgb(16 24 40 / 0.04), 0 2px 6px -2px rgb(16 24 40 / 0.06)`): semua kartu lewat utilitas `kartu`, bersama garis 1 px arang 8%.
- **Terangkat** (`0 2px 4px -1px rgb(16 24 40 / 0.06), 0 8px 20px -6px rgb(16 24 40 / 0.12)`): bidang yang menimpa bidang lain, seperti kepala tenant yang menumpuk di atas foto dan penghitung jumlah ringkas di kartu menu.
- **Melayang** (`0 18px 40px -14px rgb(16 24 40 / 0.32), 0 4px 12px -4px rgb(16 24 40 / 0.12)`): jendela, lembar bawah, bilah keranjang.
- **Tombol** (`inset 0 1px 0 rgb(255 255 255 / 0.14), 0 1px 2px rgb(16 24 40 / 0.16)`): tombol utama, tombol kuning, dan tab aktif.
- **Tiket** (`drop-shadow` ganda lewat `.tiket-bayang`): tiket kode ambil memakai filter karena mask sobekannya memotong `box-shadow`.

### Lapisan volume (disetujui Haidar 13 Desember, butir 108)
Haidar menilai tampilan masih datar di bagian UI, bukan di teks atau data. Empat lapisan halus ditambahkan, masing-masing disetujui lewat foto satu per satu, dengan syarat tidak berlebihan dan teks tetap lebih menonjol daripada tombol. Semua gradasi berupa lapisan tembus pandang di atas warna latar, jadi warna sorot (hover) tetap terlihat.
- **Latar bercahaya** (`--kanvas-cahaya`, `--kanvas-atas`, di `html`): cahaya biru lembut dari atas yang memudar ke warna kanvas biasa sekitar 34rem ke bawah. Di tema gelap cahayanya lebih terasa karena kanvas hampir hitam.
- **Kartu bervolume** (`--kartu-kilap`, hanya `.kartu.bg-surface`): permukaan kartu sedikit lebih gelap ke bawah, seperti diterangi dari atas. Kartu biru dan kuning tetap memakai gradasinya sendiri.
- **Tombol timbul tipis** (`--tombol-kilap`, `--tombol-timbul`, `button.bg-surface-2` dan `a.bg-surface-2`): sorot satu tingkat di atas dan bayangan 1 px. Sengaja lebih halus dari usulan pertama, sesuai syarat Haidar.
- **Kotak ikon timbul** (kelas `kotak-ikon`): kotak ikon di kiri baris daftar (Akun, pengaturan, pengingat, pilihan akun di Masuk) memakai timbul yang sama halusnya dengan tombol.
- Usulan sumur (kolom isian cekung) tidak dipakai, keputusan Haidar 13 Desember.

### Named Rules
**Aturan Kaca Satu Lapis.** Kaca glisse (blur 4 px, kaca putih 50%, gelap 58%) hanya di menu bawah HP dan tombol bulat di atas foto. Elemen kaca tidak boleh berada di dalam elemen yang punya `view-transition-name`, karena backdrop-nya jadi tidak bisa memburamkan isi halaman. Saat pengguna memilih kurangi transparansi, atau browser tidak mendukung blur, kacanya dibuat pekat.

## Shapes

Bentuk bersih dan membulat: semakin interaktif dan kecil, semakin bulat. Tombol, chip, tab, sakelar, dan label status bulat penuh. Kolom isian, foto, dan sakelar berbaris bersudut 0.75rem. Kotak pemberitahuan 1rem. Kartu 1.5rem. Lembar bawah dan jendela 2rem di atas. Tanda khas Jaminin adalah tiket kuning kode ambil dengan sobekan setengah lingkaran dan garis putus-putus (`.tiket`, lebar potongan diatur `--sobek`).

## Motion

Gerak kaya tapi cepat dan tidak mengganggu: tiap pindah halaman hanya punya satu arah gerak, dan tidak ada yang muncul tiba-tiba di akhir.

- **Token (pilihan Haidar lewat Video 65):** empat durasi, `--gerak-kilat` 120 ms, `--gerak-cepat` 200 ms, `--gerak-sedang` 320 ms, dan `--gerak-lambat` 420 ms, dengan empat kurva. `--kurva-pegas` (pegas tanpa pantulan yang terlihat, sama dengan menu bawah) untuk yang masuk atau berpindah, `--kurva-keluar` `cubic-bezier(0.4, 0, 1, 1)` untuk yang keluar layar, `--kurva-pudar` `cubic-bezier(0.22, 1, 0.36, 1)` untuk yang hanya memudar dan untuk efek tekan, dan `--kurva-pantul` `cubic-bezier(0.34, 1.56, 0.64, 1)` hanya untuk denyut keranjang dan stepper. Nilai yang sama ada di `src/lib/gerak.ts` untuk Motion dan Web Animations, dan uji `tests/unit/gerak.test.ts` menolak durasi atau kurva lepas di CSS.
- **Pengecualian yang disengaja:** jeda kecil antarbagian (40, 80, dan 150 ms jeda morf), bilah hitung mundur bayar yang mengikuti jam (1 detik, linear), tepi deret geser yang mengikuti posisi geser, dan dua kurva lintasan foto yang terbang ke keranjang (durasinya tetap token lambat).
- **Pindah halaman:** View Transitions. Halaman yang pergi tetap pekat di bawah selama halaman baru masuk, jadi latar kosong tidak pernah terlihat. Antartab pudar silang: halaman lama 120 ms, halaman baru 200 ms setelah jeda 60 ms. Di HP maju mendorong halaman baru dari kanan dan mundur menariknya ke kanan, keduanya 320 ms dengan pegas, dengan kepala biru dan menu bawah ikut halamannya. Di layar lebar halaman baru memudar sambil bergeser 1.75rem. Arahnya ditentukan `src/lib/arah.ts` dari kedalaman alamat.
- **Foto tenant:** foto kartu yang diketuk membesar menjadi foto halaman tenant dalam 320 ms dan mengecil kembali saat mundur. Semua bagian yang menyusul diatur selesai tepat saat foto mendarat. Di kartu "Paling cepat diambil", kotak, gradasi, dan teks ikut diberi nama, jadi memudar saat foto mulai bergerak dan muncul tepat saat foto mendarat.
- **Angka:** angka yang berubah bergulir seperti odometer (`AngkaGulir`), hanya digit yang berubah.
- **Karcis:** kode ambil keluar seperti dicetak, sekali saja setelah tombol Bayar sekarang.
- **Memuat:** logo piring jam di layar awal dan keadaan Memuat bergerak seperti jam: garpu (jarum menit) satu putaran tiap `--gerak-ulang` 1,8 detik, linear, dan sendok (jarum jam) enam kali lebih lambat. Diam kalau Kurangi gerak menyala.
- **Lembar dan jendela:** lembar bawah naik dalam 320 ms di HP dan turun dalam 200 ms. Jendela di layar lebar memudar naik dalam 200 ms dan hilang dalam 120 ms.
- **Kurangi gerak:** semua gerak di atas mati, dan pindah halaman cukup pudar silang 120 ms (token kilat) tanpa celah.

### Named Rules
**Aturan Tanpa Celah.** Menimpa animasi View Transition ikut membuang campuran `plus-lighter` bawaannya, sehingga dua lapisan yang sama-sama setengah tembus memperlihatkan latar kosong. Satu lapisan harus tetap pekat selama lapisan lain bergerak.

**Aturan Satu Gerak.** Isi halaman tidak dianimasikan lagi di dalam pindah halaman, misalnya daftar yang muncul satu per satu, karena terasa patah-patah dan memberatkan render (video 40, ditolak Haidar).

## Components

### Buttons
- **Shape:** bulat penuh (9999px), tinggi 3rem; versi kecil 2.75rem; versi besar 3.5rem untuk layar dapur.
- **Primary:** biru tinta dengan teks putih di tema terang, kuning tiket dengan teks arang di tema gelap; bayangan tombol.
- **Kuning:** untuk aksi paling penting di atas kartu terang yang berkaitan dengan jam atau kode.
- **Secondary:** permukaan 2 dengan garis tipis. **Danger:** merah lembut dengan teks merah. **Quiet:** tanpa latar, garis bawah saat diarahkan.
- **Interaksi:** menyusut ke 97% saat ditekan, terang 10% saat diarahkan, transisi 120 ms (token kilat) dengan kurva pudar. Tombol nonaktif 60% tanpa efek tekan.

### Chips dan Tabs
- **Tabs:** wadah bulat permukaan 2; tab aktif biru tinta (kuning di tema gelap) dengan bayangan tombol; tab lain abu teks. Tinggi 2.75rem.
- **Tabs sebagai pilihan:** pilihan tunggal pendek di luar pengaturan (Urutkan, Makan di mana, Status laporan) memakai Tabs yang sama dengan peran grup radio; di formulir selebar wadahnya dengan segmen dibagi rata.
- **Segmented:** kontrol bersegmen kaca hanya untuk pengaturan di Akun seperti Tema, tetap radio sungguhan.
- **Sakelar:** sakelar kaca hanya untuk pengaturan di Akun (Efek suara). Sakelar di luar pengaturan (menu tersedia di halaman penjual) memakai sakelar ringkas: jalur 44 x 26 px, tombol putih 20 px berbayang, nyala hijau, mati permukaan 2 bergaris Abu Garis, bidang sentuh 56 x 44 px. Pilihan ya atau tidak di formulir (Minta alat makan) memakai kotak centang yang sama dengan daftar pilihan (keputusan Haidar 7 Desember).
- **Ubin jam:** pilihan berupa jam atau menit (menit jam ambil, jam pengingat pesanan, pengingat bawaan di Akun) memakai ubin bersudut 1rem di permukaan 2 dengan angka tebal 800 di atas keterangan kecil; ubin terpilih memakai warna aksi dengan bayangan tombol. Pilihan Haidar 7 Desember (versi C), menggantikan daftar radio.
- **Daftar pilihan:** pilihan berupa teks (metode bayar, pilihan menu seperti suhu dan gula, kategori laporan) memakai daftar berkelompok `ChoiceGroup`: satu wadah permukaan 2 bersudut 1rem dengan garis pemisah, tanda di kanan (titik untuk pilih satu, kotak centang untuk pilih beberapa) berwarna aksi, dan baris terpilih bersemu kuning tipis dengan teks tebal. Radio bawaan browser dan kotak berbingkai kuning tidak dipakai lagi (keputusan Haidar 7 Desember).
- **Chip waktu beranda:** "Secepatnya" dan jam jeda kuliah, tinggi minimal 3rem, bulat penuh.
- **Pemilih jam ambil:** dua langkah, jam dulu lalu menit tiap 5 menit dengan sisa kuotanya (`SlotPicker`).

### Cards / Containers
- **Corner Style:** 1.5rem.
- **Background:** permukaan; kartu uang tim memakai biru tinta dengan gradasi `--brand-shade`.
- **Shadow Strategy:** tingkat Kartu (lihat Elevation & Depth).
- **Border:** 1 px arang 8%.
- **Internal Padding:** 1rem, 1.25rem mulai 768 px.

### Inputs / Fields
- **Style:** permukaan 2, garis tipis, sudut 0.75rem, tinggi 3rem, teks 1rem.
- **Focus:** garis berubah ke warna aksi dan latar menjadi permukaan; cincin fokus 2 px berjarak 2 px di semua kontrol.
- **Error / Disabled:** garis merah dengan pesan teks di bawah kolom; nonaktif 60%.
- **Pilihan singkat (urutan, status laporan):** pil meluncur yang sama dengan tab Hari ini dan Besok, berperan grup radio. Kotak pilihan bawaan browser tidak dipakai lagi karena tampil sebagai kolom formulir di luar design system (permintaan Haidar, 7 Desember).

### Status Pill
- **Style:** bulat penuh, teks 0.75rem tebal 600, jarak dalam 0.25rem atas-bawah dan 0.625rem samping. Warna dari pasangan status (hijau siap, merah batal, kuning peringatan, permukaan 2 untuk info).

### Kartu Catatan
- **Style:** latar lembut sesuai nada (info, peringatan, galat, berhasil) dengan garis tipis senada, sudut 1rem, jarak dalam 0.625rem atas-bawah dan 0.875rem samping, teks 0.875rem dengan baris diseimbangkan (`text-pretty`), ikon 18 px di kiri supaya nada tidak dibedakan warna saja.
- **Lebar:** mengikuti panjang teks dan paling lebar selebar wadahnya. Catatan pendek tidak dibentangkan selebar kartu (keputusan Haidar, foto 45 dan 46).
- **Galat bayar di HP:** tampil di bilah bayar yang menempel, dekat tombol yang baru diketuk, bukan di ringkasan bawah.

### Navigation
- **Menu bawah HP:** kaca glisse selebar layar (paling lebar 30rem) dengan pil biru tinta di tab aktif, tinggi tab 56 px, ikon 26 px, label 12,5 px tebal 600 tanpa halo. Empat tab membagi rata lebar bilah. Sejak 9 Desember pembeli juga empat tab (Beranda, Pesanan, Tanya, Akun; tab Tanya pilihan Haidar). Aturan tiga tab tetap ada di CSS: tiap tab 1,12 kali lebar tab empat, jadi bilah sedikit lebih sempit dari layar dan tetap di tengah (pilihan Haidar 5 Desember). Saat pil menu pembeli berdampingan dengan pil keranjang, tab pil menyempit seperlunya (36 sampai 52 px) supaya keduanya muat dengan tepi 12 px. Titik merah kecil menimpa ikon untuk kabar belum dibaca.
- **Tanya Jaminin per perangkat (pilihan Haidar 9 Desember):** HP memakai tab Tanya yang membuka lembar dari bawah, bisa diperbesar menjadi satu layar lewat tombol Perbesar di kepala lembar. iPad memakai ikon bulat 56 px (hanya ikon) di pojok kanan bawah Beranda dan panel 24rem yang melayang tepat di atasnya. Laptop memakai item Tanya di menu samping dan panel kanan setinggi layar selebar 25rem. Panel iPad dan laptop tidak menggelapkan halaman, sehingga halaman tetap bisa digulir; Esc menutupnya. Kepala lembar memuat tombol kecil "Chat CS" (ikon dan teks 12 px, area ketuk 44 px, di bawah 360 px hanya ikon). Kotak tanya selalu paling bawah, catatan "Dijawab AI, bisa keliru." di tengah di bawahnya.
- **Menu samping:** rel ikon saja (tanpa teks) di iPad tegak dan saat diciutkan, menu berlabel saat dilebarkan di laptop. Nama menu di rel tetap dibaca pembaca layar dan muncul sebagai tooltip (permintaan Haidar, 7 Desember). Menu samping menandai bagian aktif termasuk halaman dalamnya. Isi halaman berjarak 1,5rem dari tepi kanan menu samping, lebih rapat daripada jarak isi ke tepi kanan layar (2rem), supaya isi mendapat ruang lebih lebar (keputusan Haidar, foto 26).
- **Tombol ganti akun:** di HP cukup ikon peran dan panah kecil, tanpa kaca, dengan titik kuning saat akun lain punya kabar.

### Tiket Kode Ambil (komponen khas)
Bidang kuning tiket dengan kode 4 karakter berhuruf Bricolage Grotesque tebal 800 dan angka tabular, sobekan di sisi kanan, dan QR. Selalu yang paling menonjol di detail pesanan. Permukaannya seperti karcis kertas tebal (keputusan Haidar 7 Desember): gradasi kuning tipis dari atas ke bawah, sorot putih di tepi atas, bayangan dalam di tepi bawah, potongan kanan sedikit lebih gelap, dan QR di kotak putih yang terangkat dengan tulisan kecil "Ketuk untuk perbesar", tanpa ikon perbesar. Tanggal ambil pendek ("13 Des") kecil di atas QR, menggantikan "hari ini" di samping jam (keputusan Haidar 13 Desember). Layar Tunjukkan ke penjual memakai tiket yang sama dalam posisi tegak: sobekan mendatar memisahkan tempat dan judul dari QR dan kode.

### Kartu Pesanan Berjalan
Kartu di halaman Pesanan: foto tenant, nama dengan nomor pesanan, jam ambil, dan kode ambil kuning di kanan. Di layar di bawah 380 px kode ambil turun ke bawah jam ambil supaya nama dan jam tetap satu baris (foto 30 dan 31, pilihan B). Di bawahnya ada empat garis langkah dan status.

### Kartu Jam Tercepat (foto sorot)
Kartu sudut 3xl di beranda pembeli dengan foto tenant memenuhi kartu. Tirai gelap kebiruan dari warna merek (rgb 14 20 28, 95% di bawah, 80% di tengah, hilang di 90%) menjaga teks putih minimal 4,5:1 di atas foto apa pun. Kiri bawah: label "Paling cepat diambil" dan nama tenant tebal sampai dua baris. Kanan bawah: "Mulai" atau "Besok" di atas jam putih 2rem tebal 800. Tidak memakai kuning. Saat jam dipilih, latarnya biru merek dengan tumpukan foto bulat tenant yang masih bisa melayani dan jam samar di pojok. Rasio 4:3 di HP di bawah 380 px, 16:9 di HP, 5:2 di iPad tegak, dan 16:9 di kolom kanan kepala biru (24rem) saat isi selebar 50rem atau lebih. Fotonya dimuat segera karena ada di layar pertama. Desain ini pilihan Haidar pada 5 Desember 2026 (foto 23, versi A), menggantikan kapsul bilah ringkas yang dinilai terlalu kecil dan tidak serasi dengan bentuk kartu lain. Deret "Siap paling cepat" di bawahnya mulai dari tenant kedua supaya foto tenant tercepat tidak tampil dua kali, dan deret itu disembunyikan kalau sisanya kurang dari dua tenant (keputusan Haidar, foto 24). Di layar di bawah 360 px nama turun ke 18 px dan jam ke 26 px supaya nama tenant tidak terpotong (foto 29, pilihan B).

### Tanda Promo
Label kecil hijau (`TandaPromo`: latar ok-soft, teks ok, sudut 6 px, huruf 12 px tebal 700, angka tabular) berisi potongan promo jam sepi seperti "−10%" atau "−Rp2.000". Kontras 5,39:1 di tema terang dan 7,34:1 di tema gelap. Dipakai di baris menit roda jam ambil (keterangan sisa dipendekkan menjadi "sisa 3" supaya muat di HP 320 px), di bawah ringkasan jam ambil, dan sebaris dengan teks penjelas. Di halaman tenant promo tampil sebagai chip hijau kedua sesudah jam siap. Hijau dipilih karena berarti hemat; kuning tetap khusus untuk kode ambil dan jam terpilih.

### Grafik Laporan Penjual
Halaman Laporan (pilihan Haidar 9 Desember, menggantikan Setoran) memakai tab Harian, Bulanan, dan Tahunan selebar maksimal 28rem dengan tombol periode sebelumnya dan berikutnya 44 px. Grafik batang satu seri dan satu warna: aksen terang #27323f, gelap #ffef4d. Lebar batang paling besar 24 px dengan ujung atas membulat 4 px, garis bantu tipis di 0, setengah, dan nilai tertinggi dengan angka ringkas (rb, jt), dan hanya puncak yang diberi angka. Angka batang terpilih tampil di satu baris baca di atas grafik, bukan di tooltip melayang, dan batang lain meredup ke 30%. Ketuk sekali memilih, ketuk lagi membuka rincian (Bulanan ke Harian, Tahunan ke Bulanan); papan ketik: panah kiri dan kanan, Enter, Esc. Data contoh di bulan sebelumnya memakai arsiran miring (`.batang-contoh`) dan keterangan, hanya kalau bercampur dengan data pesanan demo. Daftar Rincian berfungsi sebagai tampilan tabel grafik: 8 baris lalu tombol Tampilkan semua.

## Do's and Don'ts

### Do:
- **Do** jawab "siap jam berapa" lebih dulu di setiap kartu tenant, menu, dan pesanan.
- **Do** pakai token warna (`bg-brand`, `bg-kuning`, `text-muted`, `bg-surface-2`) dan utilitas `kartu`, bukan nilai warna langsung.
- **Do** jaga target sentuh minimal 44 px dan kontras teks WCAG AA di tema terang dan gelap.
- **Do** beri ukuran ikon dalam rem lewat komponen `Icon` supaya ikut ukuran dasar huruf.
- **Do** jalankan pemeriksa tata letak (`tests/e2e/tata-letak.spec.ts`) setelah mengubah tampilan, dan bandingkan lewat foto di 390x844, 820x1180, 1180x820, serta 1440x900 sebelum meminta persetujuan Haidar.
- **Do** biarkan tombol berlabel pendek tetap satu baris; kalau lebar tidak cukup, tumpuk tombolnya, jangan lipat labelnya.

### Don't:
- **Don't** menambah banner promo, rating bintang, atau kategori ikon ala beranda superapp generik.
- **Don't** memakai kuning tiket untuk hiasan atau lebih dari satu bidang kuning besar per layar.
- **Don't** memasang kaca di luar menu bawah dan tombol bulat di atas foto, atau di dalam elemen yang punya `view-transition-name`.
- **Don't** memberi `text-shadow` atau halo pada label kaca; glisse menggambar label tiga lapis sehingga huruf jadi kabur.
- **Don't** menampilkan menu bawah dan kepala biru di halaman dalam.
- **Don't** membuat teks keluar kartu, tertutup bilah, mepet tepi, atau lebih kecil dari 11,5 px.
- **Don't** menyampaikan status hanya dengan warna.
