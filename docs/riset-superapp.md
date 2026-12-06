# Riset: Membuat Jaminin Terasa Hidup Seperti Superapp

Tanggal riset: 6 Desember 2026. Ditulis untuk tim Jaminin (PWA pesan makanan kantin BINUS @Bekasi). Tumpukan teknologi yang menjadi acuan: React 19, Vite, Tailwind CSS 4, Motion (motion.dev), TanStack Router dengan View Transitions API, merek navy gelap (#27323F) dan kuning (#FFEF4D), huruf Plus Jakarta Sans dan Bricolage Grotesque.

Semua angka di dokumen ini adalah usulan berbasis sumber. Setiap keputusan yang mengubah tampilan atau perilaku tetap berstatus "Usulan, perlu persetujuan" sampai Haidar menyetujuinya, sesuai aturan kerja proyek.

## Cara membaca dokumen ini

Setiap bagian berisi tiga hal: temuan beserta sumbernya, rekomendasi konkret untuk Jaminin (durasi, kurva, pegas), dan hal yang harus dihindari. Bagian 0 berisi satu set token gerak yang bisa dipakai di seluruh aplikasi supaya semua animasi terasa satu keluarga. Bagian 3 berisi dugaan penyebab kedip (flicker) yang ditemukan langsung di kode Jaminin saat ini, karena keluhan kedip adalah masalah yang paling mendesak.

Catatan jujur tentang sumber: Gojek, Grab, dan Shopee hampir tidak menerbitkan spesifikasi gerak publik dengan angka. Sumber resmi Gojek yang ditemukan hanya prinsip gerak Asphalt dan studi kasus Lottie. Karena itu angka konkret diambil dari sumber yang lebih terbuka (Material Design 3, Apple HIG, Nielsen Norman Group, Emil Kowalski, motion.dev, Baymard), lalu disesuaikan dengan karakter Gojek. Hal yang hanya berasal dari pengamatan umum aplikasi ditandai "perlu dicek langsung di aplikasi".

---

## 0. Token gerak yang diusulkan untuk seluruh Jaminin

Temuan dasar yang menjadi pegangan:

- Nielsen Norman Group: umpan balik sederhana sekitar 100 ms, animasi antarmuka umumnya 100 sampai 400 ms, perubahan layar besar 200 sampai 300 ms, dan 500 ms ke atas biasanya terasa lambat. Animasi masuk sebaiknya sedikit lebih lama daripada animasi keluar, misalnya muncul 300 ms dan hilang 200 sampai 250 ms. Sumber: https://www.nngroup.com/articles/animation-duration/
- Emil Kowalski: animasi antarmuka di bawah 300 ms kecuali laci dan modal, keluar 20 sampai 30 persen lebih cepat daripada masuk, jangan pernah mulai dari scale(0), mulai dari 0.9 sampai 0.97, tekan tombol scale 0.95 sampai 0.98 selama 100 sampai 160 ms, dan jangan pakai ease-in untuk antarmuka. Kurva yang dianjurkan: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`. Sumber: https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md dan https://emilkowal.ski/ui/7-practical-animation-tips
- Material Design 3: token durasi short1 sampai 4 = 50, 100, 150, 200 ms; medium1 sampai 4 = 250, 300, 350, 400 ms; long1 sampai 4 = 450, 500, 550, 600 ms. Kurva standar `cubic-bezier(0.2, 0, 0, 1)`, emphasized decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)`, emphasized accelerate `cubic-bezier(0.3, 0, 0.8, 0.15)`. Token pegas: spatial default damping 0.9 stiffness 700, spatial fast 0.9 / 1400, effects (opacity dan warna) damping 1 supaya tidak memantul. Sumber: https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
- Apple WWDC23 "Animate with springs": pegas cukup diatur dengan durasi dan bounce. Bounce sekitar 0.15 belum terasa memantul, 0.3 mulai jelas memantul, dan pegas tanpa bounce adalah bawaan yang baik untuk sebagian besar antarmuka. Sumber: https://developer.apple.com/videos/play/wwdc2023/10158/
- motion.dev: pegas dengan `visualDuration` tetap membawa kecepatan dari gerakan sebelumnya (bisa disela), sedangkan pegas `duration` plus `bounce` selalu berlangsung tepat sesuai durasinya. Bawaan bounce adalah 0.25. Sumber: https://motion.dev/docs/react-transitions

### Tabel token (Usulan, perlu persetujuan)

| Nama token | Dipakai untuk | Masuk | Keluar | Kurva atau pegas |
|---|---|---|---|---|
| `tekan` | Semua elemen yang bisa diketuk | scale 0.97, 100 ms | lepas 160 ms | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `mikro` | Centang, toggle, lencana, angka | 150 sampai 200 ms | 120 ms | ease-out di atas |
| `lencana-loncat` | Lencana keranjang bertambah | pegas visualDuration 0.35 s, bounce 0.3 | tidak ada | `{ type: 'spring', visualDuration: 0.35, bounce: 0.3 }` |
| `menu-kecil` | Dropdown, popover, menu titik tiga | 180 ms dari scale 0.96 + opacity, asal dari pemicu | 120 ms opacity saja | ease-out |
| `dialog` | Dialog tengah | 220 ms dari scale 0.96 + opacity | 150 ms opacity | ease-out |
| `lembar` | Bottom sheet | 420 sampai 500 ms translateY(100%) ke 0 | 280 ms | `cubic-bezier(0.32, 0.72, 0, 1)` |
| `latar` | Scrim di belakang lembar atau dialog | 200 ms | 150 ms | linear atau ease |
| `toast` | Pemberitahuan singkat | 300 ms dari y -12 px | 150 ms | ease-out |
| `dorong` | Pindah halaman maju atau mundur di HP | 320 sampai 340 ms | 300 ms | `cubic-bezier(0.32, 0.72, 0, 1)` |
| `ganti-tab` | Pindah antartab utama | 160 sampai 200 ms, halaman lama ditahan pekat | 0 ms | ease-out |
| `morf` | Kartu membesar menjadi halaman | 330 sampai 380 ms | 300 ms | `cubic-bezier(0.2, 0, 0, 1)` |
| `isi-bertahap` | Daftar kartu muncul pertama kali | jeda 30 sampai 50 ms per item, maksimal 6 item | tidak ada | ease-out 220 ms |
| `isi-progres` | Bilah status pesanan terisi saat status berubah | 600 sampai 700 ms sekali jalan | tidak ada | `cubic-bezier(0.77, 0, 0.175, 1)` |
| `denyut` | Titik langkah status yang sedang berjalan | periode 2000 ms, berulang | berhenti saat selesai | ease-out |
| `kilau` | Kerangka pemuatan (skeleton) | sapuan 1500 ms, berulang | tidak ada | linear |

Kode Jaminin sekarang sudah memakai `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` dan pegas `stiffness 520, damping 40, mass 0.8` (rasio redaman sekitar 0.98, artinya hampir tanpa pantulan). Keduanya sejalan dengan tabel di atas dan tidak perlu diganti. Yang perlu ditambahkan adalah variasi yang sengaja sedikit memantul untuk momen "hidup" (lencana, tombol Tambah, centang sukses), karena aplikasi yang semua geraknya tanpa pantulan memang cenderung terasa datar.

---

## 1. Mikrointeraksi Gojek, GoFood, GrabFood, ShopeeFood, Tokopedia

### Temuan dan sumber

- Prinsip gerak resmi Gojek (Asphalt): Candid (gerak terasa manusiawi dan menyentuh emosi), Contextual ("Show, don't tell": gerak memberi umpan balik yang sesuai interaksi dan menyorot data penting), dan Witty/Playful (mencerminkan kepribadian merek yang jenaka). Halaman itu tidak mencantumkan durasi atau kurva. Sumber: https://asphalt.gojek.io/pages/foundations_motion.html
- Gojek memakai Lottie untuk tombol suka berbentuk hati di GoFood (keterlibatan dan jumlah suka naik setelah diluncurkan), animasi latar beranda yang memberi sapaan personal, dan hampir setiap halaman GoClub. Tujuan mereka adalah "menyelaraskan gerak dengan perasaan pengguna". Sumber: https://lottiefiles.com/case-studies/gojek
- Gojek kemudian pindah dari Lottie JSON ke dotLottie: file sampai 89 persen lebih kecil (contoh animasi Safe Trip Plus dari 844 KB menjadi 107 KB), fluktuasi memori turun, dan aplikasi lebih ringan di HP spesifikasi rendah. Lebih dari 20 produk Gojek punya set animasinya sendiri. Sumber: https://lottiefiles.com/case-studies/gojekdev
- Gojek menambahkan gerak ke komponen Android Asphalt yang sudah berjalan (kontrol pilihan, peringatan) dengan animated vector drawable, supaya gerak menjadi bagian sistem desain dan bukan tempelan per layar. Sumber: https://blog.gojek.io/setting-the-superapp-world-in-motion
- Sistem gerak Swiggy (aplikasi pesan antar India, pola serupa GoFood): durasi HP 100 sampai 300 ms disesuaikan luas dan jarak objek, rumus t = (luas objek / luas layar × 200) + 100 ms, elemen yang pergi bergerak lebih dulu dan paling singkat, elemen yang datang sedikit belakangan dan sedikit lebih lama, elemen yang tetap ada berubah paling lama. Animasi pemuatan dan perayaan dipisah sebagai pustaka Lottie. Sumber: https://contra.com/p/WcRlLgZF-motion-design-system-at-swiggy
- Baymard (riset belanja bahan makanan): tombol "Tambah" sebaiknya berubah menjadi pengatur jumlah (minus, angka, plus) setelah item ditambahkan. Perubahan bentuk itu sendiri menjadi konfirmasi, mengurangi tambah ganda yang tidak sengaja, dan label kecil seperti "4 di keranjang" sering terlewat di HP. Sumber: https://baymard.com/blog/grocery-add-to-cart-buttons
- Animasi terbang ke keranjang tidak punya durasi baku. Praktik yang aman: putar hanya setelah penambahan benar-benar berhasil, jaga konsisten, dan hormati pengaturan kurangi gerak. Sumber: https://apps.shopify.com/cartmotion, https://tympanus.net/codrops/2024/11/21/from-product-to-cart-adding-guiding-animations-to-the-shopping-experience/, https://www.nngroup.com/articles/animation-duration/
- Kerangka pemuatan: kilau yang menyapu kiri ke kanan terasa lebih singkat daripada denyut opacity, dan gerak lambat dan stabil terasa lebih singkat daripada gerak cepat. Praktik umum sekitar 1,5 detik. Studi Viget 2017 mengingatkan bahwa kerangka bukan obat mujarab. Sumber: https://uxdesign.cc/what-you-should-know-about-skeleton-screens-a820c45a571a dan https://www.nngroup.com/articles/skeleton-screens/
- Pelacakan pesanan: status sebaiknya hanya maju saat peristiwa nyata terjadi, bukan dipalsukan dengan animasi maju sendiri. Sumber: https://dev.to/divyakush/dont-fake-the-rider-on-the-map-3o7o. Just Eat Takeaway membagi layar pelacakan menjadi kira-kira tiga bagian dan menonjolkan perkiraan waktu. Sumber: https://medium.com/jetux/redesigning-our-global-order-tracking-experience-1f0fd7c91418
- Fitur Pickup GoFood (paling mirip dengan Jaminin): pembeli memilih Pickup, membayar, menunggu status siap, lalu di restoran menggeser tombol "Swipe to complete order" dan memasukkan PIN dari restoran. Waktu ambil 1 jam, setelah itu pesanan otomatis selesai. Sumber: https://www.gojek.com/help/gofood/cara-pakai-fitur-pickup-di-gofood/
- Status kosong (empty state): ilustrasi tidak pernah tampil tanpa pesan, judul memberi alasan, deskripsi maksimal tiga baris, dan paling banyak satu tombol bila ada langkah jelas. Sumber: https://www.sap.com/design-system/fiori-design-web/v1-139/foundations/best-practices/global-patterns/designing-for-empty-states dan https://mobbin.com/glossary/empty-state

### Apa yang membuat Gojek terasa "hidup"

Dari sumber di atas dan pola umum superapp, rasa hidup datang dari empat hal, bukan dari banyaknya animasi:

1. Setiap ketukan dibalas dalam 100 ms (tombol mengecil sedikit, warna berubah), sehingga aplikasi terasa responsif.
2. Benda berpindah tempat secara fisik, bukan muncul dan hilang. Tombol Tambah berubah bentuk menjadi pengatur jumlah, bilah keranjang naik dari bawah, lencana meloncat kecil saat angkanya bertambah.
3. Ada momen perayaan yang jarang tetapi kuat: pembayaran berhasil, pesanan siap. Di sinilah ilustrasi atau Lottie dipakai, bukan di setiap layar.
4. Ada konten yang berubah sesuai waktu dan konteks (sapaan pagi atau siang, status pesanan berjalan di beranda). Ini terasa hidup tanpa perlu animasi berulang.

### Rekomendasi konkret untuk Jaminin

1. Tombol Tambah menjadi pengatur jumlah (Usulan, perlu persetujuan). Saat diketuk pertama kali, tombol "Tambah" melebar menjadi `[ − 1 + ]` memakai `layout` Motion atau `layoutId` yang sama, pegas `{ type: 'spring', visualDuration: 0.3, bounce: 0.15 }`. Angka berganti dengan gulir vertikal 200 ms (Jaminin sudah punya `AngkaGulir`). Tombol minus pada jumlah 1 berganti ikon tempat sampah supaya jelas artinya menghapus.
2. Umpan balik tambah ke keranjang tanpa terbang jauh. Pilihan yang direkomendasikan: lencana jumlah di bilah keranjang meloncat (scale 1 ke 1.25 ke 1, pegas bounce 0.3, sekitar 350 ms) dan total harga bergulir. Pilihan kedua: titik kecil berwarna kuning terbang dari tombol ke bilah keranjang dalam 450 sampai 550 ms dengan lintasan melengkung, hanya translate dan scale, lalu lencana meloncat saat titik tiba. Terbang ke keranjang sebaiknya hanya dipakai untuk item pertama di keranjang (saat bilah keranjang baru muncul), karena pada item berikutnya gerakan itu cepat terasa mengganggu.
3. Bilah keranjang melayang naik dari bawah 320 ms dengan `cubic-bezier(0.32, 0.72, 0, 1)` saat item pertama masuk, dan turun 200 ms saat keranjang kosong. Ini sudah ada di Jaminin; pertahankan.
4. Pengatur jumlah di halaman keranjang: tombol minus dan plus minimal 44 × 44 px, angka di tengah memakai angka tabular supaya lebar tidak berubah, dan total di bawah ikut bergulir. Jangan pakai dialog konfirmasi saat jumlah menjadi nol; hapus langsung dan tawarkan "Urungkan" (lihat bagian 6).
5. Bilah progres status pesanan. Pakai 4 langkah (Dibayar, Disiapkan, Siap diambil, Selesai). Segmen yang selesai terisi dengan `transform: scaleX()` dari kiri, 600 sampai 700 ms, hanya saat status berubah, bukan berulang. Titik langkah yang sedang berjalan punya cincin yang berdenyut pelan: cincin pseudo-element dari scale 1 ke 1.8 dan opacity 0.5 ke 0, periode 2000 ms. Hanya satu elemen di layar yang boleh berdenyut, dan denyut dihentikan saat status final, saat tab tidak terlihat, dan saat kurangi gerak menyala.
6. Kerangka pemuatan. Jaminin adalah demo tanpa server sehingga data langsung tersedia; kerangka hampir tidak dibutuhkan. Pakai hanya untuk foto yang belum termuat: latar `surface-2` diam, dengan kilau pseudo-element yang digeser memakai `transform: translateX()` selama 1500 ms linear, bukan `background-position` (yang memicu paint ulang). Kilau berhenti di bawah kurangi gerak.
7. Tarik untuk memuat ulang (pull to refresh) tidak direkomendasikan. Data demo bersifat lokal sehingga tidak ada yang perlu diambil ulang, dan di Safari iOS `overscroll-behavior` tidak bisa mematikan tarik bawaan secara andal, apalagi di PWA layar utama. Sumber: https://developer.chrome.com/blog/overscroll-behavior dan https://bugs.webkit.org/show_bug.cgi?id=275947
8. Layar sukses perayaan. Lihat bagian 6: centang yang tergambar sekitar 700 ms, kode ambil muncul seperti karcis tercetak (sudah ada di Jaminin), satu bunyi pendek, dan getar singkat di Android. Konfeti tidak direkomendasikan untuk pembayaran rutin.
9. Status kosong. Ilustrasi kecil bergaya ikon Jaminin (garis, navy dan kuning), judul yang memberi alasan ("Belum ada pesanan hari ini"), satu kalimat penjelas, dan satu tombol ("Lihat tenant"). Ilustrasi boleh punya gerak masuk sekali (naik 8 px dan memudar 300 ms), tidak berulang.
10. Lottie. Untuk demo ini direkomendasikan tidak menambah Lottie. Pemutar dotLottie web memuat mesin WASM sekitar 500 KB terkompresi dari CDN saat pemutar pertama dibuat, yang bertentangan dengan tujuan PWA tanpa sinyal dan menambah beban HP murah. Sumber: https://unpkg.com/@lottiefiles/dotlottie-web@0.81.0/README.md. Centang sukses, lencana, dan ilustrasi cukup dibuat dengan SVG dan Motion. Kalau Haidar tetap ingin Lottie untuk satu momen (misalnya pesanan siap), simpan sebagai file lokal yang ikut di-cache service worker dan muat secara malas hanya di halaman itu.
11. Konten yang hidup tanpa animasi. Sapaan sesuai jam WIB di beranda ("Selamat siang, mau makan apa?"), kartu pesanan berjalan di atas beranda dengan hitung mundur ke jam ambil, dan label "Tercepat 11.25" yang diperbarui tiap menit. Ini memberi rasa hidup yang paling murah.

### Hal yang harus dihindari

- Animasi pada tindakan yang diulang puluhan kali sehari (gulir daftar menu, ganti filter) selain umpan balik tekan. Sumber: STANDARDS.md Emil Kowalski di atas.
- Elemen yang berdenyut atau berkilau terus menerus di banyak tempat sekaligus. Ini termasuk ciri tampilan buatan AI yang paling mudah dikenali, dan membuat mata lelah.
- Bilah progres yang maju sendiri tanpa perubahan status nyata.
- Terbang ke keranjang yang menunda pengguna atau diputar sebelum penambahan berhasil.
- Lottie berat atau GIF di banyak layar.
- Pantulan (bounce) di atas 0.3, karena mulai terasa seperti mainan dan bukan aplikasi transaksi.

---

## 2. Animasi buka dan tutup menu, lembar, dropdown, panel samping, serta transisi elemen bersama

### Temuan dan sumber

- Elemen yang masuk atau keluar layar memakai ease-out. Keluar 20 sampai 30 persen lebih cepat (contoh masuk 250 ms, keluar 180 ms) karena pengguna sudah memutuskan pergi. Dropdown 150 sampai 250 ms. Sumber: https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md
- Dropdown dan popover membesar dari titik pemicunya (`transform-origin` mengikuti posisi tombol). Modal dikecualikan dan tetap dari tengah. Sumber: https://emilkowal.ski/ui/origin-aware-animations
- Laci gaya iOS (Vaul): 500 ms dengan `cubic-bezier(0.32, 0.72, 0, 1)`, kurva yang mendekati lembar iOS. Saat diseret, posisi ditulis langsung ke `transform` elemen tanpa render ulang React. Memakai variabel CSS untuk `translateY` membuat patah-patah pada lebih dari 20 item karena variabel diwariskan ke semua anak. Penutupan bisa dipicu kecepatan sentakan, bukan hanya jarak. Sumber: https://emilkowal.ski/ui/building-a-drawer-component
- Tutup berdasarkan kecepatan: tutup bila jarak dibagi waktu lebih dari sekitar 0.11 px per ms, beri redaman saat diseret melewati batas, dan pakai pointer capture. Sumber: STANDARDS.md di atas.
- Transisi CSS bisa diarahkan ulang di tengah jalan, sedangkan keyframe selalu mulai dari nol. Untuk elemen yang sering dibuka tutup cepat, transisi lebih baik daripada keyframe. Sumber: sama.
- Teks yang tampak gepeng atau melar saat transisi elemen bersama terjadi karena rasio aspek kotak berubah. Perbaikan untuk teks sederhana: beri `width: fit-content` supaya kotaknya sama di kedua halaman. Untuk kotak yang memang berubah ukuran, pisahkan nama kotak dan nama teks, lalu atur `::view-transition-old(teks), ::view-transition-new(teks) { height: 100%; width: auto; }` dan `::view-transition-group(teks) { overflow: clip; }`. Padding dipindah ke kotak luar. Sumber: https://jakearchibald.com/2024/view-transitions-handling-aspect-ratio-changes/ dan https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- Gambar lama dan gambar baru pada pasangan transisi dicampur dengan `mix-blend-mode: plus-lighter` di dalam grup terisolasi. Ini hanya benar kalau jumlah opacity keduanya selalu 1 (pudar silang bawaan). Kalau animasi dibuat sendiri dengan waktu berbeda, campuran ini menyebabkan kilatan terang atau celah gelap. Matikan dengan `isolation: auto` pada image-pair dan `mix-blend-mode: normal` pada old dan new. Sumber: https://dev.to/thomas_sweet/my-zero-js-page-transitions-flashed-white-two-bugs-two-causes-one-blend-mode-id-never-heard-of-5g77
- Container transform Material (kartu menjadi halaman) dipasangkan dengan pola "Hold": layar yang ditinggalkan ditahan diam dan pekat di bawah, bukan ikut memudar. Durasi masuk 300 ms, keluar 250 ms. Sumber: https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
- Arah balik: pakai jenis transisi (`types`) seperti maju dan mundur, lalu gaya berdasarkan `:active-view-transition-type()`. Sumber: https://developer.chrome.com/docs/web-platform/view-transitions/same-document dan https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_types
- React 19.3 punya komponen `<ViewTransition>` dengan prop `name` untuk elemen bersama dan menunggu data, stylesheet, serta sampai 500 ms untuk huruf dan gambar yang terlihat sebelum animasi dimulai, supaya isi tidak muncul belakangan. Tetapi React tidak menganimasikan popstate lama (tombol kembali browser) kecuali memakai Navigation API, dan React meminta agar tidak ada pihak lain yang memanggil `startViewTransition` sendiri. Sumber: https://react.dev/reference/react/ViewTransition
- TanStack Router memanggil `document.startViewTransition({ update, types })` saat `defaultViewTransition` aktif, dan `types` boleh berupa fungsi yang mengembalikan `false` untuk melewati transisi. Sumber: dokumentasi TanStack Router lewat Context7 (`/tanstack/router`, ViewTransitionOptions).

### Rekomendasi konkret untuk Jaminin

1. Bottom sheet (pilih jam, pilih metode bayar, catatan): masuk 420 sampai 500 ms `translateY(100%)` ke 0 dengan `cubic-bezier(0.32, 0.72, 0, 1)`; keluar 260 sampai 300 ms dengan kurva yang sama. Scrim masuk 200 ms, keluar 150 ms. Pegangan seret di atas, tutup kalau kecepatan seret ke bawah lebih dari 0.11 px/ms atau jarak lebih dari 30 persen tinggi lembar. Jaminin sekarang memakai `<dialog>` dengan keyframe `lembar-masuk`; keyframe tidak bisa disela, jadi untuk lembar yang bisa diseret pertimbangkan transisi atau Motion `animate`.
2. Penutupan harus beranimasi juga. `<dialog>` yang ditutup dengan `close()` langsung hilang tanpa animasi keluar, sehingga terasa patah. Pilihan yang direkomendasikan: jalankan animasi keluar dulu (WAAPI `el.animate(...)`, 260 ms), tunggu `finished`, lalu panggil `close()`. Pilihan kedua: CSS `transition` dengan `allow-discrete` pada `display` dan `overlay` plus `@starting-style` (didukung Chrome dan Safari 18 ke atas; Firefox tidak perlu diuji sesuai keputusan Haidar).
3. Dropdown dan menu titik tiga: masuk 180 ms dari `scale(0.96)` dan opacity 0, `transform-origin` di sudut tombol pemicunya; keluar 120 ms hanya opacity.
4. Menu samping kaca di iPad dan laptop: buka 300 ms translateX dari -16 px plus opacity, ease-out; tutup 200 ms. Jangan menganimasikan lebar panel; animasikan transform isi dan biarkan tata letak berpindah sekali.
5. Kartu tenant membesar menjadi halaman tenant (sudah ada, tipe `foto`). Pertahankan pola yang sudah benar di kode: hanya foto yang dimorf, teks kartu memudar keluar 100 ms di awal dan teks halaman baru muncul setelah foto mendarat. Tambahan yang disarankan: judul tenant beri `width: fit-content` kalau ingin judulnya juga ikut berpindah, atau jangan beri nama sama sekali (lebih aman). Teks yang tampak janggal saat kembali hampir selalu karena teks ikut diskalakan bersama kotak yang berubah rasio, atau karena teks lama dan baru tampil setengah tembus bersamaan.
6. Saat kembali (mundur), urutannya dibalik secara sengaja: isi halaman tenant hilang dulu dalam 80 sampai 120 ms, foto mengecil 300 ms ke kartunya, teks kartu baru muncul tepat saat foto mendarat (mulai sekitar 200 ms, 120 ms). Kode Jaminin sudah melakukan ini.
7. Pindah halaman maju di HP: dorong dari kanan 320 sampai 340 ms, halaman lama bergeser 25 persen ke kiri dan ditahan pekat. Ini sudah ada dan sesuai pola iOS.
8. Pindah antartab utama: jangan memakai pudar lewat (fade through) yang membuat kedua halaman sempat transparan bersamaan. Pakai "tahan lalu tutup": halaman lama tetap pekat, halaman baru memudar masuk di atasnya 160 sampai 200 ms (lihat bagian 3 untuk alasannya dan contoh CSS).

### Hal yang harus dihindari

- Membuka dari `scale(0)` atau dari tengah layar untuk menu yang dipicu tombol di pojok.
- Durasi tutup sama panjang dengan buka.
- Menganimasikan `height`, `width`, `top`, atau `left` panel.
- Memberi `view-transition-name` yang sama ke dua elemen sekaligus (gagal diam-diam) atau memberi nama ke banyak elemen kecil.
- Teks yang diberi nama transisi padahal ukuran kotaknya berubah tanpa perlakuan `height: 100%; width: auto` atau `fit-content`.
- Memanggil `startViewTransition` dari dua tempat (router dan komponen) untuk satu perpindahan.

---

## 3. Penyebab umum kedip (flicker) di aplikasi React + View Transitions + Motion, dan perbaikannya

### Temuan umum dan sumber

1. Campuran `plus-lighter` bawaan pada pasangan transisi. Kalau animasi lama dan baru tidak berjumlah opacity 1 di setiap saat, hasilnya kilatan terang (tema terang) atau celah yang memperlihatkan latar di belakang (tema gelap). Perbaikan: `isolation: auto` dan `mix-blend-mode: normal`. Sumber: https://dev.to/thomas_sweet/my-zero-js-page-transitions-flashed-white-two-bugs-two-causes-one-blend-mode-id-never-heard-of-5g77
2. Pudar lewat yang membuat celah. Saat halaman lama hilang lebih dulu dan halaman baru baru muncul belakangan, ada beberapa frame ketika keduanya hampir transparan, sehingga yang terlihat adalah warna kanvas di belakangnya. Kalau kanvas berbeda warna dengan kepala halaman atau kartu, ini terbaca sebagai kedip. Perbaikan: pola Hold Material, halaman lama tetap pekat di bawah.
3. Animasi masuk CSS atau Motion di dalam halaman baru. `::view-transition-new()` adalah tampilan langsung (live) dari halaman baru, bukan foto diam. Kalau isi halaman baru punya animasi masuk sendiri (misalnya `initial={{ opacity: 0 }}` Motion atau kelas pudar masuk), animasi itu berjalan di dalam snapshot baru dan bertumpuk dengan pudar transisi. Hasilnya pudar ganda atau isi tampak kosong lalu muncul. Perbaikan: matikan animasi masuk isi halaman saat perpindahan datang dari rute (Jaminin sudah melakukan ini untuk bilah keranjang dengan `usePresenceData`), atau pakai hanya salah satu. Sumber: https://developer.mozilla.org/en-US/docs/Web/CSS/::view-transition-new dan https://www.w3.org/TR/css-view-transitions/
4. Nama transisi yang diubah terlambat, ganda, atau tidak dibersihkan. Snapshot lama diambil saat `startViewTransition` dipanggil, jadi nama harus dipasang sebelum itu. Nama ganda membuat pasangan gagal diam-diam. Sumber: https://piccalil.li/blog/why-are-my-view-transitions-blinking
5. Remount rute dan `AnimatePresence`. `initial={false}` hanya mencegah animasi masuk saat render pertama `AnimatePresence`, tidak mencegah kedip pada remount karena kunci berubah. Elemen dengan `layoutId` di dalam `AnimatePresence` dilaporkan berkedip saat masuk dan keluar. Sumber: https://motion.dev/docs/react-animate-presence dan https://github.com/framer/motion/issues/2023
6. Animasi tata letak Motion (`layout`) memakai transform skala; anak elemen ikut terdistorsi kecuali diberi `layout` juga, dan border tampak melar. Scrollbar yang muncul bisa memicu animasi tata letak tak diinginkan; pakai `scrollbar-gutter: stable`. Sumber: https://motion.dev/docs/react-layout-animations
7. `backdrop-filter` dan akar latar (backdrop root). Induk dengan opacity kurang dari 1, filter, atau `view-transition-name` menjadi akar latar, sehingga kaca di dalamnya hanya memburamkan isi di dalam induk itu dan tampak tidak buram. Selama elemen kaca dipudarkan lewat induknya, buram hilang lalu muncul tiba-tiba di akhir animasi. Perbaikan: pudarkan anak atau pseudo-element, bukan induk yang membungkus kaca, atau ganti kaca dengan warna pekat selama animasi. Sumber: https://developer.mozilla.org/docs/Web/CSS/backdrop-filter, https://www.w3.org/TR/filter-effects-2/, https://chromium.googlesource.com/chromium/src/+/215ae65e0c42972ad3fea4b24022316d793882e4%5E%21/
8. Bug Safari khusus View Transitions:
   - WebKit 302256 (Safari 26, masih terbuka per Agustus 2026): `backdrop-filter: blur` tidak diterapkan selama view transition berjalan. Sumber: https://bugs.webkit.org/show_bug.cgi?id=302256
   - WebKit 299091: elemen dengan latar gradasi atau pola berkedip selama view transition. Diperbaiki di WebKit main pada 2 Oktober 2025; rilis Safari yang memuatnya tidak disebutkan. Pengganti sementara pelapor: latar warna polos. Laporan kedip putih saat membuka dan menutup panel (300877) ditandai duplikat bug ini. Sumber: https://bugs.webkit.org/show_bug.cgi?id=299091 dan https://bugs.webkit.org/show_bug.cgi?id=300877
   - WebKit 303217: dialog berkedip di Safari 26 ke atas, tidak di Safari 18. Sumber: https://bugs.webkit.org/show_bug.cgi?id=303217
   - Elemen bernama tampil di atas elemen fixed selama transisi; atur urutan dengan `z-index` pada grup. Sumber: https://lists.w3.org/Archives/Public/public-css-archive/2025Sep/0811.html
9. Klik terblokir dan elemen fixed tertutup. Pseudo-element `::view-transition` menutupi seluruh layar dan menelan sentuhan selama transisi. Elemen fixed dan popover tertutup selama transisi tingkat dokumen. Sumber: https://master.dev/blog/view-transitions-careful-not-to-make-stuff-unclickable/ dan https://developer.chrome.com/docs/css-ui/view-transitions/element-scoped-view-transitions
10. Penggantian huruf (font swap). Dengan `font-display: swap`, teks tampil dulu dengan huruf cadangan lalu berganti, sehingga tata letak bergeser. Perbaikan: muat huruf sebelum render pertama, atau atur huruf cadangan dengan `size-adjust`, `ascent-override`, `descent-override`. Sumber: https://web.dev/learn/performance/optimize-web-fonts dan https://developer.chrome.com/blog/font-fallbacks
11. Dekode gambar. Chrome dan Safari secara bawaan mendekode sinkron, dan gambar baru yang dimasukkan ke DOM bisa tampil kosong sekejap. `img.decode()` menunda penyisipan sampai gambar siap. Sumber: https://developer.mozilla.org/docs/Web/API/HTMLImageElement/decode dan https://developer.mozilla.org/docs/Web/API/HTMLImageElement/decoding
12. Chrome 140 mengubah callback `finished` supaya tidak lagi menunggu satu frame, untuk menghindari kedip saat skrip mengubah gaya di akhir transisi. Browser lama masih bisa menunjukkan satu frame aneh di akhir. Sumber: https://developer.chrome.com/blog/view-transitions-in-2025
13. Mode Strict React di pengembangan memasang, melepas, lalu memasang ulang komponen, sehingga animasi `initial` bisa tampak berjalan dua kali hanya di `npm run dev`. Kedip harus selalu dinilai di build produksi (`npm run build` lalu `npx vite preview`).

### Dugaan penyebab kedip di kode Jaminin saat ini (perlu diverifikasi di perangkat)

Pemeriksaan baca saja terhadap `src/styles.css`, `src/components/AppShell.tsx`, `src/main.tsx`, dan `src/lib/arah.ts` (tidak ada berkas yang diubah):

1. Pindah antartab memakai pudar lewat dengan celah, ditambah campuran `plus-lighter`. Aturan bawaan di `src/styles.css` sekitar baris 543 sampai 549: halaman lama memudar habis dalam 90 ms, halaman baru baru mulai di 60 ms selama 210 ms. Antara sekitar 50 dan 110 ms, jumlah opacity keduanya jauh di bawah 1, dan pasangan `root` masih memakai campuran bawaan `plus-lighter` (hanya `foto-tenant` yang diberi `mix-blend-mode: normal`). Akibatnya selama beberapa frame layar memperlihatkan kanvas `--c-canvas: #07090d` (hampir hitam) di belakang kepala navy dan kartu. Di layar ini terbaca sebagai kedip gelap setiap pindah tab. Hal yang sama berlaku di layar lebar untuk tipe `maju` (halaman lama memakai pudar 90 ms bawaan, halaman baru 260 ms tanpa jeda). Ini kandidat terkuat untuk keluhan kedip.
   Usulan perbaikan (Usulan, perlu persetujuan):

   ```css
   ::view-transition-image-pair(root) { isolation: auto; }
   ::view-transition-old(root),
   ::view-transition-new(root) { mix-blend-mode: normal; }

   /* Antartab: halaman lama ditahan pekat, halaman baru menutupnya. */
   ::view-transition-old(root) { animation: none; }
   ::view-transition-new(root) { animation: 180ms var(--vt-masuk) both tembus-masuk; }
   ```

   Pastikan aturan maju dan mundur yang lebih spesifik tetap menimpa ini.
2. Kaca kehilangan buram selama transisi. Menu bawah (`.bilah-menu`), menu samping (`.samping-kaca`), dan bilah keranjang diberi `view-transition-name` hanya selama transisi. Komentar di kode sudah mengakui bahwa elemen bernama menjadi batas latar sehingga kacanya tidak bisa memburamkan isi. Di Safari ada bug terbuka 302256 yang mematikan buram selama transisi. Hasilnya panel kaca berubah tampilan selama 200 sampai 340 ms lalu buramnya muncul lagi, terbaca sebagai kedip di atas dan bawah layar. Usulan: selama `:active-view-transition`, ganti kaca dengan warna pekat yang mirip hasil buramnya (misalnya `rgb(26 33 43 / 0.97)` yang sudah dipakai sebagai cadangan), supaya tidak ada perubahan saat transisi selesai.
3. Kaca di dalam induk yang dipudarkan Motion. Di `BottomNav`, `GlassTabBar` dibungkus `m.div` yang menganimasikan `opacity` dan `scale` saat menu mengecil dan membesar. Selama opacity induk di bawah 1, induk itu menjadi akar latar dan buram kaca hilang, lalu kembali di akhir. Usulan: animasikan hanya `scale` dan `x` pada induk, dan pudarkan isi di dalam kaca atau pakai `clip-path`, bukan opacity induk.
4. Latar gradasi saat transisi di Safari. `--brand-shade` dan `--brand-shade-sambung` memakai beberapa `radial-gradient` dan `linear-gradient`. Bug WebKit 299091 (gradasi berkedip selama view transition) sudah diperbaiki di WebKit, tetapi HP penguji yang belum diperbarui mungkin masih terdampak. Kalau kedip hanya terlihat di iPhone, uji dengan gradasi diganti warna polos sementara untuk memastikan.
5. Foto halaman tenant yang belum terdekode. Kalau foto besar di halaman tenant memakai URL atau ukuran yang berbeda dari foto kartu, snapshot baru bisa diambil sebelum foto siap, sehingga area foto kosong sekejap. Usulan: pakai berkas foto yang sama, atau panggil `img.decode()` untuk foto tujuan saat kartu disentuh (`pointerdown`) sebelum navigasi.
6. Huruf. `@fontsource-variable` memakai `font-display: swap`. Karena berkas huruf dibundel dan di-cache service worker, risikonya kecil, tetapi pada kunjungan pertama bisa ada pergantian huruf. Kalau perlu, tambahkan `<link rel="preload" as="font" type="font/woff2" crossorigin>` untuk berkas huruf utama.

### Rekomendasi umum

- Satu sumber kebenaran untuk perpindahan halaman: View Transitions lewat router. Motion hanya untuk perubahan di dalam halaman yang sama. Jaminin sudah mengikuti prinsip ini; jangan menambah `AnimatePresence` pembungkus rute.
- Selalu matikan `plus-lighter` begitu animasi pasangan dibuat sendiri.
- Untuk setiap transisi, pastikan setiap piksel tertutup sesuatu yang pekat di setiap frame. Cara cepat memeriksa: perlambat animasi 5 kali di panel Animations DevTools Chrome, lalu lihat apakah kanvas sempat terlihat.
- Uji kedip di build produksi, di iPhone dengan Safari, dan di HP Android murah, karena tiga lingkungan itu paling sering berbeda.

### Hal yang harus dihindari

- Pudar lewat untuk perpindahan antara dua halaman yang punya kepala atau latar sama.
- Animasi masuk isi halaman yang bertumpuk dengan transisi halaman.
- Menganimasikan opacity induk yang berisi `backdrop-filter`.
- Memberi `view-transition-name` permanen lewat CSS ke elemen kaca.

---

## 4. Efek suara (SFX) dan getar

### Temuan dan sumber

- Material Sound: diam juga alat desain; setiap bunyi mencerminkan tingkat kepentingannya dalam hierarki antarmuka. Sumber: https://m2.material.io/design/sound/applying-sound-to-ui.html dan https://m2.material.io/design/sound/sound-choreography.html
- Windows UX: pakai bunyi hanya bila jelas membantu; kalau ragu, jangan pakai bunyi. Sumber: https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound
- Toptal: bunyi transisi atau mikrointeraksi tidak boleh lebih dari 0,3 detik lebih panjang daripada animasinya; makin sering bunyi terdengar, makin halus, pendek, dan hangat bunyinya; bunyi naik untuk hal positif dan turun untuk hal negatif (contoh Discord). Sumber: https://www.toptal.com/designers/ux/ux-sounds-guide
- Josh W. Comeau (use-sound): potong hening di awal berkas supaya bunyi langsung terdengar, samakan kenyaringan semua bunyi (contoh volume 0.25 sampai 0.5), sediakan tombol bisu yang bisa dijangkau papan ketik, dan situs harus tetap 100 persen bisa dipakai tanpa bunyi. Sumber: https://www.joshwcomeau.com/react/announcing-use-sound-react-hook/
- Duolingo: bunyi jawaban benar menjadi isyarat kemajuan karena selalu konsisten, dan berbeda jelas dari bunyi salah yang menurun. Sumber: https://uxplanet.org/analyzing-duolingo-from-product-design-perspective-after-400-days-of-non-stop-practice-c4d4809bdb37 dan https://design.duolingo.com/writing/voice
- Apple HIG Playing audio: saat HP dalam mode senyap, orang ingin bunyi tidak penting (efek suara, klik) juga diam; volume sistem selalu menguasai keluaran; kategori Ambient mematuhi sakelar senyap, kategori Playback tidak. Variasikan sedikit nada dan volume bunyi yang sering berulang supaya tidak membosankan. Sumber: https://developer.apple.com/design/human-interface-guidelines/playing-audio
- Apple HIG Playing haptics: pakai pola sesuai makna (Success, Warning, Error), konsisten, singkat untuk peristiwa diskret, jangan berlebihan, dan selalu bisa dimatikan. Getar sebaiknya selaras dengan intensitas animasi dan bunyinya. Sumber: https://developer.apple.com/design/human-interface-guidelines/playing-haptics
- Kebijakan autoplay: bunyi diblokir sampai pengguna berinteraksi dengan situs; `play()` menolak dengan `NotAllowedError`; `navigator.getAutoplayPolicy('audiocontext')` bisa dicek. Sumber: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- Safari iOS: Web Audio harus dipicu tindakan pengguna (ketukan), dan menurut laporan pembukaan kunci di `touchstart` gagal sedangkan `touchend` atau `click` berhasil. Web Audio dibisukan saat sakelar senyap aktif, sedangkan elemen `<audio>` tetap berbunyi. AudioContext berhenti saat halaman masuk latar belakang. Sumber: https://bugs.webkit.org/show_bug.cgi?id=237322, https://github.com/feross/unmute-ios-audio, https://bugs.webkit.org/show_bug.cgi?id=251532
- `navigator.audioSession.type` (hanya Safari): `transient` untuk bunyi notifikasi tetapi dipetakan ke kategori ambient sehingga ikut dibisukan sakelar senyap; `playback` mengabaikan sakelar untuk seluruh halaman. Sumber: https://developer.mozilla.org/docs/Web/API/AudioSession/type dan https://bugs.webkit.org/show_bug.cgi?id=264473
- Getar: `navigator.vibrate()` tidak didukung Safari iOS sama sekali. Ada trik `<input type="checkbox" switch>` yang memicu getar sistem di iOS 17.4 ke atas, tetapi satu sumber menyebut Apple menambalnya di iOS 26.5, dan pemakaiannya bisa dianggap penyalahgunaan. Sumber: https://npmjs.com/package/ios-haptics dan https://lists.webkit.org/pipermail/webkit-changes/2023-December/294748.html
- Kenyaringan: tidak ada standar resmi untuk bunyi antarmuka. Acuan praktis sekitar -16 sampai -18 LUFS dan puncak tidak lebih dari -2 dBFS, lalu kalibrasi terhadap bunyi sistem. Sumber: https://developers.google.com/assistant/tools/audio-loudness dan https://developer.amazon.com/docs/flashbriefing/normalizing-the-loudness-of-audio-content.html
- Aplikasi mitra pesan antar: tablet DoorDash punya pilihan peringatan pesanan baru "Loud" atau "Silent", dan aplikasi Uber Eats Orders memberi bunyi dan lampu hijau berkedip untuk setiap pesanan baru. Bunyi pesanan masuk GoFood Merchant (dulu GoBiz) tidak terdokumentasi publik, hanya disebut bahwa notifikasi harus aktif supaya pesanan diterima (perlu dicek langsung di aplikasi). Sumber: https://help.doordash.com/merchants/s/article/Tablet-Order-Manager-Overview, https://merchants.ubereats.com/au/en/academy/orders, https://economy.okezone.com/read/2026/08/03/11/3233952/pusat-bantuan-gofood-merchant-untuk-berbagai-kendala-merchant?page=all

### Peristiwa yang layak diberi bunyi (Usulan, perlu persetujuan)

| Peristiwa | Peran | Bunyi | Durasi | Getar (Android) |
|---|---|---|---|---|
| Tambah ke keranjang | Pembeli | "pop" lembut, satu nada naik | 60 sampai 100 ms | 10 ms |
| Pembayaran berhasil | Pembeli | dua nada naik (misalnya C6 lalu G6) | 300 sampai 450 ms | `[15, 60, 25]` |
| Pembayaran gagal atau waktu habis | Pembeli | dua nada turun, lembut, bukan dengung keras | 200 sampai 300 ms | `[30, 40, 30, 40, 30]` |
| Pesanan siap diambil | Pembeli | tiga nada naik, sedikit lebih menonjol | 400 sampai 600 ms | `[20, 80, 20, 80, 40]` |
| Pesanan baru masuk | Penjual | dering pendek yang jelas berbeda | 0,8 sampai 1,2 detik, diulang tiap 4 sampai 5 detik sampai dibuka, maksimal 60 detik | `[200, 100, 200]` tiap ulangan |
| Pesanan diserahkan | Penjual | satu nada konfirmasi | 120 ms | 10 ms |

Tidak diberi bunyi: ketukan biasa, pindah tab, buka lembar, gulir, ketik, pilih jam. Bunyi pada setiap ketukan cepat melelahkan dan membuat orang mematikan semua bunyi.

### Rekomendasi konkret untuk Jaminin

1. Bawaan. Rekomendasi pertama: bunyi Pembeli mati sebagai bawaan dengan sakelar "Bunyi" di halaman Akun, dan bunyi Penjual menyala setelah Penjual menekan tombol "Nyalakan bunyi pesanan" sekali (ketukan itu sekaligus membuka kunci AudioContext). Pilihan kedua: semua peran menyala bawaan tetapi baru berbunyi setelah ketukan pertama di halaman. Pilihan ketiga: semua mati bawaan. Pilihan disimpan di localStorage per perangkat.
2. Sintesis Web Audio, bukan berkas. Untuk demo PWA tanpa sinyal, sintesis tidak menambah berkas, selalu tersedia offline, dan kenyaringannya mudah disamakan. Satu `AudioContext` dibuat malas pada ketukan pertama, lalu dipakai ulang. Contoh fungsi:

   ```ts
   let ctx: AudioContext | null = null
   export function bukaKunciAudio() {
     ctx ??= new AudioContext()
     if (ctx.state === 'suspended') void ctx.resume()
   }
   function nada(frek: number, mulai: number, lama: number, kuat = 0.12) {
     if (!ctx) return
     const t = ctx.currentTime + mulai
     const osc = ctx.createOscillator()
     const g = ctx.createGain()
     osc.type = 'sine'
     osc.frequency.setValueAtTime(frek, t)
     g.gain.setValueAtTime(0, t)
     g.gain.linearRampToValueAtTime(kuat, t + 0.008)
     g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
     osc.connect(g).connect(ctx.destination)
     osc.start(t)
     osc.stop(t + lama + 0.02)
   }
   export const bunyi = {
     tambah: () => nada(740, 0, 0.09, 0.08),
     berhasil: () => { nada(1047, 0, 0.18); nada(1568, 0.12, 0.3) },
     gagal: () => { nada(440, 0, 0.16, 0.1); nada(330, 0.12, 0.22, 0.1) },
   }
   ```

   Panggil `bukaKunciAudio()` di handler `click` (bukan `touchstart`) pada ketukan pertama, misalnya di tombol masuk akun demo. Kalau ingin timbre lebih kaya, berkas `.m4a` atau `.mp3` kecil (di bawah 10 KB per bunyi) yang di-precache service worker juga boleh, didekode sekali ke `AudioBuffer`.
3. Bunyi pesanan baru Penjual. Karena tidak ada server dan push notification, bunyi hanya bisa terdengar saat aplikasi Penjual terbuka di layar dan AudioContext sudah dibuka kuncinya. Tampilkan juga peringatan visual penuh (bagian 7) sehingga tidak bergantung pada bunyi. Saat demo, beri label jujur di pengaturan: "Bunyi hanya terdengar saat aplikasi terbuka. Di iPhone, matikan mode senyap."
4. Mode senyap iPhone. Ikuti Apple: biarkan Web Audio mematuhi sakelar senyap (kategori bawaan). Untuk peringatan pesanan baru, `navigator.audioSession.type = 'playback'` bisa dipertimbangkan karena bunyinya penting bagi pekerjaan Penjual, tetapi itu berlaku untuk seluruh halaman, jadi hanya aktifkan di halaman Penjual dan hanya bila sakelar bunyi Penjual menyala. Ini keputusan yang perlu persetujuan Haidar.
5. Getar. Pakai `navigator.vibrate` hanya bila tersedia (Android Chrome), selalu dalam handler ketukan atau peristiwa yang sama dengan bunyi, dan ikut sakelar Bunyi. Jangan memakai trik sakelar iOS.
6. Variasi kecil. Untuk "tambah" yang bisa diketuk beruntun, naikkan frekuensi 3 sampai 5 persen setiap ketukan dalam 1 detik (seperti tombol suka di use-sound), lalu kembali normal. Ini memberi rasa hidup tanpa menambah bunyi.
7. Aksesibilitas. Setiap bunyi selalu didampingi perubahan visual dan teks (misalnya toast atau status), karena tunarungu dan orang yang membisukan HP tidak boleh kehilangan informasi.

### Hal yang harus dihindari

- Bunyi pada setiap ketukan atau pindah halaman.
- Bunyi yang diputar sebelum pengguna pernah mengetuk (pasti diblokir, dan mengejutkan).
- Bunyi lebih panjang dari 0,3 detik di atas animasinya untuk umpan balik biasa.
- Dering Penjual yang tidak bisa dihentikan atau terus berulang tanpa batas.
- Menyimpulkan iPhone bisa bergetar lewat web.

---

## 5. Pemilihan metode pembayaran di aplikasi Indonesia

Catatan 6 Desember 2026: Haidar memutuskan memakai logo resmi berformat SVG untuk setiap metode, menggantikan saran ikon generik di bagian ini. Sumber dan batas pemakaiannya dicatat di `docs/usulan/perombakan-desember.md`.

### Temuan dan sumber

- Pangsa dompet digital berbeda tergantung survei. Ipsos (Februari 2026): pemakaian 3 bulan terakhir ShopeePay 91 persen, GoPay 67 persen, DANA 67 persen, OVO 44 persen. MarkPlus 2026: QRIS dan transfer mendominasi penggunaan dompet digital. Volume transaksi QRIS naik 163 persen tahunan per Juli 2025 menurut Bank Indonesia. Sumber: https://www.ipsos.com/en-id/mapping-digital-wallet-landscape-2026-which-platform-leads-users-preferred-choice-according-ipsos, https://finansial.bisnis.com/read/20260227/563/1956444/survei-persaingan-ketat-shopeepay-dana-gopay-ovo, https://www.fortuneidn.com/finance/riset-markplus-2026-qris-dan-transfer-dominasi-penggunaan-dompet-digital-00-my5jv-8svt70
- QRIS adalah standar QR Bank Indonesia dan ASPI berbasis EMVCo. QRIS dinamis memuat nominal dan hanya berlaku untuk satu transaksi. Pembeli dianjurkan mencocokkan nama merchant di aplikasinya dengan nama di label QRIS. Sumber: https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/qris/default.aspx dan https://www.bca.co.id/id/bisnis/produk/penerimaan-bisnis/qris-bisnis
- Midtrans Snap: daftar metode dibatasi dengan `enabled_payments`; GoPay bisa lewat QRIS atau deeplink; alur di HP dan desktop berbeda; virtual account tersedia untuk BCA, BNI, BRI, Permata, CIMB, dan lain-lain, dibayar lewat ATM, m-banking, atau internet banking. Sumber: https://docs.midtrans.com/reference/gopay dan https://docs.midtrans.com/reference/supported-payment-methods
- GoFood: GoPay dan PayLater dipilih sebelum konfirmasi pesanan, bisa dikombinasi dengan tunai, pengembalian dana ke metode asal. Sumber: https://www.gojek.com/help/gofood/kombinasi-gopay-gopaylater-uang-tunai
- Riset Tokopedia (studi pengguna independen): biaya kanal minimarket baru terlihat setelah metode dipilih, padahal seharusnya diberitahukan sedini mungkin. Sumber: https://uxdesign.cc/redesign-top-up-purchase-on-tokopedias-app-59699cd72050
- Baymard Payment UX: kelompokkan metode secara logis, tampilkan yang paling umum di pasar, sembunyikan yang jarang di balik "metode lain"; pilih metode paling umum secara bawaan; jangan alihkan ke pihak ketiga tanpa memberi tahu, ubah label tombol utama sesuai metode; jangan hapus data setelah galat; pesan galat spesifik per kolom. Sumber: https://baymard.com/learn/payment-ux
- Formulir kartu: deteksi jenis kartu otomatis (72 persen situs tidak melakukannya), format spasi otomatis 4-4-4-4 (Amex 4-6-5), validasi Luhn di depan (53 persen situs tidak), tanggal kedaluwarsa format MM/YY seperti di kartu, petunjuk letak CVV. Sumber: https://baymard.com/blog/credit-card-patterns, https://baymard.com/research-articles/credit-card-field-auto-format-spaces, https://baymard.com/blog/credit-card-form-ux-llbean
- Lembar bawah menjaga pengguna tetap dalam konteks; lembar modal cocok bila pengguna harus memilih sebelum melanjutkan. Sumber: https://www.eleken.co/blog-posts/bottom-sheet-ui

### Rekomendasi konkret untuk Jaminin

1. Satu baris "Metode pembayaran" di halaman checkout: ikon metode, nama ("QRIS"), satu baris keterangan ("Bisa dibayar dengan semua dompet digital dan m-banking"), dan tautan "Ganti" di kanan. Baris ini berada tepat di atas ringkasan biaya dan tombol bayar. Pola ini umum di GoFood, Grab, dan Tokopedia (perlu dicek langsung di aplikasi untuk detail tampilannya).
2. "Ganti" membuka lembar bawah dengan pengelompokan:
   - Disarankan: QRIS (bawaan, karena satu QR bisa dibayar semua dompet dan m-banking).
   - Dompet digital: GoPay, OVO, DANA, ShopeePay, LinkAja.
   - Transfer virtual account: BCA, Mandiri, BNI, BRI.
   - Kartu debit atau kredit: kartu tersimpan, lalu "Tambah kartu".
   Setiap baris berupa pilihan radio penuh selebar baris (tinggi minimal 56 px), dengan biaya tambahan atau batas waktu ditulis langsung di baris itu, bukan sesudah dipilih. Metode yang tidak tersedia tetap tampil dengan alasan ("Saldo simulasi tidak cukup"), bukan disembunyikan.
3. Tombol utama mengikuti metode: "Bayar dengan QRIS", "Lanjut ke GoPay (simulasi)", "Lihat nomor virtual account". Ini memenuhi saran Baymard agar pengguna tahu apa yang terjadi berikutnya.
4. "Bayar di kasir" bertentangan dengan aturan PRD "bayar di muka" dan status lunas yang hanya berubah lewat `payOrder`. Jangan ditambahkan tanpa keputusan Haidar. Kalau tetap diinginkan, perlakukan sebagai metode yang membuat pesanan berstatus "Menunggu bayar di kasir" dan tidak masuk antrean penjual sampai dibayar.
5. Alur per metode di demo:
   - QRIS: QR, nominal besar, nama merchant (nama tenant), hitung mundur 5 menit, tombol "Simpan QR" dan "Saya sudah bayar (simulasi)". Sudah ada di Jaminin dengan label "QR simulasi, bukan QRIS sungguhan".
   - Dompet digital: halaman perantara "Membuka GoPay..." yang jujur ("Ini simulasi. Di aplikasi asli kamu akan diarahkan ke GoPay."), lalu tombol "Setujui pembayaran (simulasi)".
   - Virtual account: nomor VA dengan tombol "Salin" (umpan balik "Tersalin" 1,5 detik), langkah bayar per kanal (ATM, m-banking) dalam bagian yang bisa dilipat, hitung mundur.
   - Kartu: formulir di bawah.
6. Formulir tambah kartu (simulasi):
   - Nomor kartu: `inputmode="numeric"`, `autocomplete="cc-number"`, format spasi otomatis saat mengetik, ikon jenis kartu muncul dari 1 sampai 6 digit pertama (Visa diawali 4; Mastercard 51 sampai 55 atau 2221 sampai 2720; Amex 34 atau 37; JCB 3528 sampai 3589).
   - Validasi Luhn saat kolom ditinggalkan, pesan spesifik "Nomor kartu tidak valid, periksa lagi digitnya".
   - Masa berlaku MM/YY dengan `autocomplete="cc-exp"`, CVV `autocomplete="cc-csc"` dengan petunjuk "3 digit di belakang kartu".
   - Simpan hanya merek dan 4 digit terakhir ("Visa •••• 4242"), jangan pernah menyimpan nomor lengkap atau CVV, walau hanya di localStorage demo.
   - Fungsi Luhn singkat:

   ```ts
   export function luhnValid(nomor: string) {
     const d = nomor.replace(/\D/g, '')
     if (d.length < 12 || d.length > 19) return false
     let jumlah = 0
     for (let i = 0; i < d.length; i++) {
       let n = Number(d[d.length - 1 - i])
       if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9 }
       jumlah += n
     }
     return jumlah % 10 === 0
   }
   ```
7. Label jujur untuk demo. Lencana "Simulasi" di judul lembar metode bayar dan di setiap layar bayar, plus satu kalimat tetap: "Demo: tidak ada uang yang ditarik dan tidak ada data kartu yang dikirim ke mana pun." Gunakan nama metode dalam teks dengan ikon generik buatan Jaminin, bukan logo resmi GoPay, OVO, DANA, ShopeePay, bank, atau QRIS. Logo resmi bisa memberi kesan Jaminin bermitra dengan layanan itu, dan penggunaan logo QRIS diatur oleh BI dan ASPI.
8. Animasi lembar metode: lembar standar dari bagian 2. Saat pilihan berganti, titik radio mengisi dengan scale 0.6 ke 1 selama 150 ms, dan baris terpilih mendapat latar tonal (kuning 12 sampai 16 persen) yang berpindah dengan `layoutId` pegas `visualDuration 0.25, bounce 0`.

### Hal yang harus dihindari

- Deretan logo panjang mendatar tanpa pengelompokan.
- Biaya yang baru muncul setelah metode dipilih.
- Mengalihkan ke halaman "pihak ketiga" palsu tanpa memberi tahu bahwa itu simulasi.
- Menyimpan nomor kartu lengkap atau CVV.
- Menghapus isian formulir saat ada galat.
- QR yang tampak seperti QRIS asli tanpa label simulasi.

---

## 6. Layar hasil dan konfirmasi: berhasil, gagal, menunggu, dibatalkan

### Temuan dan sumber

- Stripe: halaman pembayaran berhasil harus terbaca sekilas, menegaskan pembayaran masuk, memberi nomor referensi, didukung tanda visual seperti centang atau animasi singkat, lalu beralih dari "transaksi selesai" ke "ini yang terjadi berikutnya". Tombol besar, satu kolom. Sumber: https://stripe.com/resources/more/payment-successful-pages
- Baymard: pengguna ragu meninggalkan halaman konfirmasi sampai yakin pesanan tercatat, jadi halaman itu harus menjawab kecemasan tersebut. Sumber: https://baymard.com/mcommerce-usability/benchmark/mobile-page-types/receipt
- Animasi centang SVG: `pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset` 1 ke 0. Pola umum: lingkaran sekitar 400 sampai 600 ms, lalu centang sekitar 300 sampai 400 ms mulai saat lingkaran hampir selesai. Di bawah kurangi gerak, centang langsung tergambar penuh. Sumber: https://css-tricks.com/svg-line-animation-works/, https://codeshack.io/animated-success-checkmark-svg-css/, https://motion.dev/docs/svg-animation
- NN/g: dialog konfirmasi hanya untuk tindakan yang merusak hasil kerja, memakan biaya besar, atau tidak bisa dibatalkan. Pakai label tombol spesifik ("Batalkan pesanan", "Jangan batalkan") bukan Ya atau Tidak, jangan pilih tombol konfirmasi secara bawaan, dan urungkan (undo) lebih baik daripada konfirmasi bila memungkinkan. Sumber: https://www.nngroup.com/articles/confirmation-dialog/
- Snackbar Material: tawarkan "Urungkan" untuk pilihan yang bisa diubah; snackbar dengan aksi boleh tampil lebih lama; untuk pembaca layar, snackbar dengan aksi sebaiknya tidak hilang terlalu cepat. Sumber: https://m2.material.io/components/snackbars dan https://material.angular.io/components/snack-bar
- Status kosong dan status galat sebaiknya tidak terasa negatif dan selalu memberi langkah berikutnya. Sumber: https://www.sap.com/design-system/fiori-design-web/v1-139/foundations/best-practices/global-patterns/designing-for-empty-states

### Pilihan wadah: layar penuh, toast, atau di tempat

| Situasi | Wadah | Alasan |
|---|---|---|
| Hasil pembayaran (berhasil, gagal, kedaluwarsa) | Layar penuh atau bagian atas halaman detail pesanan | Akhir alur bernilai uang, butuh kepastian |
| Pesanan siap diambil | Toast di dalam aplikasi plus kartu status di beranda | Penting tetapi pengguna mungkin sedang di halaman lain |
| Tambah ke keranjang, salin nomor, simpan pengaturan | Umpan balik di tempat (tombol berubah, lencana loncat) atau toast singkat | Rutin, tidak boleh menyela |
| Galat isian formulir | Di tempat, di bawah kolom | Pengguna perlu melihat letak masalahnya |
| Hapus item dari keranjang | Toast dengan "Urungkan" | Bisa dibatalkan, jadi tidak perlu dialog |
| Batalkan pesanan yang sudah dibayar, Penjual menolak pesanan, hapus menu, reset data demo | Dialog konfirmasi | Tidak bisa dibatalkan atau berdampak ke orang lain |

### Rekomendasi konkret untuk Jaminin

1. Berhasil (Pembeli setelah `payOrder`): lingkaran kuning tergambar 400 ms, centang 280 ms mulai di 300 ms, lalu lingkaran meloncat kecil scale 1 ke 1.06 ke 1 (pegas bounce 0.3). Total sekitar 700 ms. Bunyi "berhasil" diputar saat centang mulai, getar `[15, 60, 25]` di Android. Teks: "Pembayaran berhasil", nominal, kode ambil besar (karcis yang sudah ada), jam ambil, tenant. Tombol utama "Lihat pesanan", tombol kedua "Kembali ke beranda". Sesuai pola GoFood, layar ini boleh langsung menyatu dengan halaman detail pesanan (karcis tercetak di atasnya), sehingga tidak ada layar tambahan yang harus ditutup.
2. Gagal: ikon silang dengan dua garis tergambar 200 ms masing-masing, tanpa guncangan besar (paling jauh geser kiri kanan 4 px dua kali dalam 300 ms, atau tanpa guncangan sama sekali). Warna bahaya yang lembut, bukan merah menyala. Teks menjelaskan sebab dengan bahasa biasa dan menenangkan: "Pembayaran belum masuk. Saldo simulasi kamu tidak terpotong." Tombol utama "Coba lagi", tombol kedua "Ganti metode".
3. Menunggu: ikon jam atau QR dengan hitung mundur besar (angka tabular, Bricolage Grotesque), teks "Selesaikan pembayaran sebelum 11.32", instruksi singkat. Hitung mundur berubah warna menjadi peringatan di 1 menit terakhir, tanpa berkedip.
4. Kedaluwarsa atau dibatalkan: warna netral abu, bukan merah. "Waktu bayar habis. Kuota jam 11.40 sudah dilepas." Tombol "Pesan lagi" yang mengisi ulang keranjang yang sama.
5. Urungkan: hapus item keranjang, ubah jumlah ke nol, dan Penjual menandai "Siap" (karena salah ketuk sering terjadi saat ramai). Toast "Ditandai siap. Urungkan" bertahan 5 detik untuk aksi biasa, dan bila pembaca layar aktif, jangan hilang otomatis. Untuk "Tandai siap", tunda pemberitahuan ke Pembeli sampai 5 detik itu lewat.
6. Dialog konfirmasi: judul berupa pertanyaan spesifik ("Batalkan pesanan Nasi Goreng?"), satu kalimat akibat ("Kuota jam 11.40 dilepas dan uang dikembalikan ke saldo simulasi."), tombol "Batalkan pesanan" (gaya bahaya) dan "Jangan batalkan" (gaya netral), tanpa pilihan bawaan pada tombol bahaya.

### Hal yang harus dihindari

- Toast untuk hasil pembayaran.
- Dialog "Apakah Anda yakin?" untuk tindakan rutin.
- Tombol Ya dan Tidak.
- Animasi sukses lebih dari 1 detik atau konfeti di setiap transaksi.
- Layar gagal yang hanya berkata "Terjadi kesalahan".

---

## 7. Pengelolaan pesanan di aplikasi penjual (GoBiz atau GoFood Merchant, GrabMerchant, ShopeePartner)

### Temuan dan sumber

- GoBiz berganti nama menjadi GoFood Merchant dengan tampilan baru (Juni 2025). Fitur Kelola Pegawai memungkinkan kasir atau manajer mengelola pesanan sementara laporan penjualan hanya untuk pemilik. Rincian layar pesanan tidak terdokumentasi publik (perlu dicek langsung di aplikasi). Sumber: https://www.indotelko.com/read/1749077981/gojek-hadirkan-gofood-merchant-wajah-baru dan https://gizmologi.id/news/gobiz-fitur-kelola-pegawai/
- GrabMerchant: status toko di bagian atas tab Pesanan (Normal, Busy untuk menambah waktu siap, Jeda sampai 30 hari), dan tombol "Ready" saat pesanan selesai disiapkan. Sumber: https://merchant.grab.com/en-my/grabacademy/default/start-receiving-orders-heres-how dan https://merchant.grab.com/en-ph/guides/all/keep-track-of-orders-by-marking-them-as-ready
- Uber Eats Orders: pesanan dikelompokkan per status dalam tab Baru, Sedang disiapkan, Siap diambil. Bunyi dan lampu hijau berkedip untuk setiap pesanan baru. Ketuk layar untuk membuka, Konfirmasi memindahkan ke Sedang disiapkan, lalu "Ready for pick-up". Mode Sibuk menambah waktu siap. Sumber: https://merchants.ubereats.com/au/en/academy/orders
- DoorDash tablet: tab "Needs Action" dan "Active", satu tombol utama per tiket yang berubah dari "Confirm" menjadi "Ready for pickup", Auto-confirm yang bisa dinyalakan atau dimatikan, waktu siap diubah per 5 menit, peringatan pesanan baru Loud atau Silent. Sumber: https://help.doordash.com/merchants/s/article/Tablet-Order-Manager-Overview
- Integrasi POS untuk Grab menunjukkan pola terima otomatis: semua pesanan langsung berstatus "Accepted", lalu "Order Prepared" saat siap. Sumber: https://support.mosaic-solutions.com/knowledge/accepting-and-processing-grabfood-orders
- Fitur Pickup GoFood: pembeli memasukkan PIN dari restoran saat mengambil. Sumber: https://www.gojek.com/help/gofood/cara-pakai-fitur-pickup-di-gofood/

### Prinsip "sekali lihat, sekali ketuk"

Semua aplikasi penjual di atas punya pola sama: daftar dipisah per status, setiap kartu hanya punya satu tombol utama yang memajukan status, dan rincian disembunyikan sampai dibuka. Penjual sedang memasak, tangannya sibuk, dan melihat layar dari jarak setengah meter.

### Rekomendasi konkret untuk Jaminin (Usulan, perlu persetujuan)

1. Karena Jaminin bayar di muka dan jam ambil sudah dipilih, pesanan lunas langsung diterima (setara Auto-confirm). Tidak ada langkah Terima atau Tolak kecuali PRD menyatakan sebaliknya.
2. Tab atau segmen di atas: "Perlu disiapkan (3)", "Siap diambil (2)", "Selesai". Urutkan berdasarkan jam ambil terdekat, bukan waktu pesanan masuk, karena yang penting bagi penjual pre-order adalah kapan makanan harus siap.
3. Isi kartu pada pandangan pertama, dari yang paling penting:
   - Jam ambil besar ("11.40") dengan sisa waktu ("18 mnt lagi"), berubah warna peringatan di bawah 10 menit dan bahaya bila lewat.
   - Kode ambil besar (huruf atau angka pendek) untuk dicocokkan saat penyerahan.
   - Daftar item dengan jumlah tebal ("2× Nasi Goreng"), maksimal 3 baris lalu "+2 item lagi".
   - Catatan pembeli disorot latar peringatan ("Tanpa sambal").
   - Satu tombol utama selebar kartu di bawah, tinggi minimal 48 px: "Mulai siapkan", lalu "Tandai siap", lalu "Serahkan".
4. Disembunyikan sampai kartu dibuka: nama pembeli, rincian harga, potongan Rp1.000, waktu pesanan dibuat, riwayat status.
5. Pesanan baru masuk: lembar atas atau layar penuh "Pesanan baru untuk 11.40" dengan ringkasan item dan satu tombol "Lihat pesanan". Dering diulang tiap 4 sampai 5 detik sampai tombol ditekan, berhenti otomatis setelah 60 detik, dan lencana hitungan di tab tetap menyala. Masuk dengan lembar dari atas 350 ms, kartu baru di daftar menyisip dengan animasi tata letak (`layout`, pegas `visualDuration 0.35, bounce 0.15`) dan latar sorot kuning tipis yang memudar dalam 2 detik.
6. Penyerahan: tombol "Serahkan" membuka lembar kecil untuk mencocokkan kode ambil (atau pindai QR pembeli). Setelah cocok, kartu bergeser keluar ke kanan 250 ms dan daftar merapat dengan animasi tata letak. Toast "Diserahkan. Urungkan" 5 detik.
7. Status toko di bagian atas seperti GrabMerchant: "Buka", "Penuh untuk 30 menit", "Tutup". Ini berdampak ke jam tercepat Pembeli, jadi selaras dengan aturan batas waktu pesan penjual.
8. iPad mendatar: tiga kolom (Perlu disiapkan, Siap diambil, Selesai) seperti papan dapur, kartu berpindah kolom dengan `layoutId`. Ini sesuai pola tablet DoorDash dan Uber Eats.

### Hal yang harus dihindari

- Dua tombol sama kuat di satu kartu.
- Rincian harga dan nama pembeli memenuhi kartu.
- Peringatan pesanan baru yang hanya berupa bunyi tanpa tanda visual.
- Mengurutkan berdasarkan waktu masuk untuk pesanan pre-order.
- Status lunas yang bisa diubah penjual (melanggar aturan domain Jaminin).

---

## 8. Latar dan kedalaman untuk antarmuka gelap tanpa klise AI

### Temuan dan sumber

- Material Design 2 tema gelap: permukaan dasar abu tua #121212, bukan hitam murni. Permukaan yang lebih tinggi tampak lebih terang lewat lapisan putih transparan yang makin kuat seiring elevasi. Permukaan bisa diwarnai merek dengan lapisan warna utama berkadar rendah (contoh #121212 plus 8 persen warna utama menjadi #1F1B24). Teks penekanan tinggi putih 87 persen, sedang 60 persen, nonaktif 38 persen. Warna jenuh "bergetar" di atas latar gelap, jadi pakai nada yang lebih terang dan kurang jenuh. Sumber: https://m2.material.io/design/color/dark-theme.html dan https://codelabs.developers.google.com/codelabs/design-material-darktheme/index.html
- Material 3 mengganti lapisan elevasi dengan warna permukaan berbasis nada (surface container). Sumber: https://material.io/blog/tone-based-surface-color-m3
- Bayangan hampir tidak terlihat di tema gelap; kedalaman dibangun dengan anak tangga permukaan yang makin terang (sekitar 5 sampai 7 persen per tingkat), abu yang diwarnai merek (geser hue abu ke warna merek), dan garis tepi tipis terang. Latar polos tunggal membuat elemen menyatu. Sumber: https://blog.logrocket.com/ux-design/dark-mode-ui-design-best-practices-and-examples/ dan https://uxplanet.org/8-tips-for-dark-theme-design-8dfc2f8f7ab6
- Butiran (grain) dengan SVG `feTurbulence`: tipe `fractalNoise`, `baseFrequency` tinggi, `numOctaves` 3 sampai 4 (lebih dari itu mahal tanpa beda terlihat), didesaturasi dengan `feColorMatrix`, opacity rendah dan lebih rendah lagi di tema gelap karena butiran lebih terlihat. Sumber: https://frontendmasters.com/blog/grainy-gradients/ dan https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/
- Gojek: GoTo menyebut aplikasi GoPay punya pilihan tampilan terang dan gelap mengikuti standar kontras WCAG, sedangkan aplikasi Gojek menambahkan mode kontras tinggi untuk buta warna total (versi 4.79.0). Tokopedia punya mode gelap. Tidak ditemukan sumber publik tentang mode gelap aplikasi Gojek utama atau Grab. Sumber: https://www.thejakartapost.com/business/2023/11/30/goto-group-pioneers-inclusive-digital-platform-with-color-blind-friendly-features dan https://www.gotocompany.com/en/news/press/group-goto-pioneers-inclusive-digital-platform-with-color-vision-impairment-friendly-features
- Pengalaman Uber memasang mode gelap di Android: perlu token warna semantik di sistem desain, bukan menimpa warna per layar. Sumber: https://eng.uber.com/blog/from-light-to-dark-the-story-behind-dark-mode/

### Rekomendasi konkret untuk Jaminin

1. Anak tangga permukaan navy (Usulan, perlu persetujuan). Kanvas Jaminin sekarang `#07090d` hampir hitam murni, sehingga kartu `#17202a` melompat jauh dan kanvas terasa seperti lubang. Usulan tangga dengan hue sekitar 212 derajat, kenaikan kecerahan kira-kira sama:
   - kanvas `#0c1117`
   - permukaan 1 (kartu) `#141b23`
   - permukaan 2 (kartu di atas kartu, pilihan terpilih netral) `#1b242e`
   - permukaan 3 (lembar, dialog, menu) `#222c38`
   - kepala merek `#27323f` (warna merek asli)
   Periksa ulang kontras teks `#eef1f5` dan `#a3adb9` di setiap tingkat dengan pemeriksa kontras antislop.
2. Kedalaman lewat cahaya, bukan bayangan. Pertahankan sorot tipis di tepi atas (`inset 0 1px 0 rgb(255 255 255 / 0.06 sampai 0.1)`) yang sudah dipakai, dan kurangi bayangan hitam pekat 0.9 sampai 0.95 yang hampir tidak terlihat di atas kanvas gelap.
3. Gradasi merek yang struktural. Gradasi hanya hidup di kepala halaman dan kartu pahlawan, terkait dengan bentuknya (misalnya cahaya kuning 6 sampai 10 persen dari sudut kanan atas kepala, seolah lampu kantin), bukan bulatan buram yang melayang di tengah latar. `--brand-shade` sekarang sudah ke arah ini; turunkan kuning dari 12 persen ke sekitar 8 persen dan pastikan pusatnya di tepi wadah, tidak di dalam area isi.
4. Butiran halus hanya di kepala merek. SVG `feTurbulence` (`baseFrequency 0.85`, `numOctaves 3`, didesaturasi) dirender sekali sebagai gambar latar data URI atau ubin PNG 128 px, opacity 3 sampai 5 persen, `background-blend-mode: overlay` atau `soft-light`. Jangan sebagai lapisan fixed selayar penuh di atas isi yang digulir.
5. Foto sebagai warna utama. Di GoFood, warna datang dari foto makanan, bukan dari latar. Kepala halaman tenant memakai foto penuh dengan gradasi gelap di bawah (hitam 0 ke 60 persen) supaya teks terbaca. Kartu tenant di beranda menonjolkan foto besar. Latar aplikasi tetap tenang supaya foto yang bicara.
6. Ilustrasi. Untuk status kosong dan layar berhasil, ilustrasi datar dua warna (navy terang dan kuning) dengan ketebalan garis yang sama dengan ikon Jaminin. Satu gaya untuk semua.
7. Kuning `#FFEF4D` hanya untuk tombol utama, pilihan terpilih, dan sorot penting. Kuning sangat terang di atas navy, jadi area luas berwarna kuning cepat melelahkan. Untuk latar terpilih, pakai kuning transparan 12 sampai 16 persen dengan teks kuning.

### Hal yang harus dihindari

- Gradasi ungu atau biru ke ungu, bulatan buram acak, kilau neon, teks bergradasi.
- Hitam murni sebagai kanvas.
- Kaca buram di mana-mana (mahal dan berkedip saat transisi, lihat bagian 3).
- Lapisan butiran fixed selayar penuh yang memaksa paint ulang saat digulir.
- Mengandalkan bayangan untuk memisahkan kartu di tema gelap.

---

## 9. Chip jam ambil

### Temuan dan sumber

- NN/g: konten gulir mendatar mudah terlewat; isyarat terkuat adalah ilusi kesinambungan (item terakhir terpotong di tepi) dan panah. Jangan terlalu banyak item dalam satu baris gulir. Di desktop gulir mendatar jauh lebih lemah karena pengguna tidak terbiasa. Sumber: https://www.nngroup.com/articles/mobile-carousels/ dan https://www.nngroup.com/articles/horizontal-scrolling/
- Baymard: pengguna kesulitan membedakan jam yang tersedia di tanggal berbeda bila disajikan dalam satu daftar tanpa susunan; solusi terbaik adalah hierarki visual yang jelas antara tanggal dan jam. Sumber: https://baymard.com/guidelines/1944-designing-the-date-and-time-selector dan https://baymard.com/ecommerce-design-examples/time-booking-interface
- Pemilih berbentuk ubin umum di aplikasi pengantaran dan langsung menunjukkan jam yang bisa dan tidak bisa dipilih. Sumber: https://mobbin.com/glossary/time-picker
- Chip filter Material: tanda centang di depan saat terpilih; chip filter mengubah sudut dari 12 dp ke bulat penuh saat terpilih; satu kelompok chip hanya pilihan tunggal atau ganda, jangan dicampur. Sumber: https://developer.android.com/reference/kotlin/androidx/compose/material3/FilterChip.composable dan https://www.sap.com/design-system/fiori-design-android/v25-4/components/input-and-selection/chips/usage
- Memilih otomatis slot berikutnya yang tersedia menghemat gulir. Sumber: https://www.eleken.co/blog-posts/time-picker-ux

### Gulir mendatar satu baris atau dibungkus (wrap)

Jam ambil Jaminin tiap 5 menit untuk hari ini dan besok, jadi bisa ada puluhan pilihan. Satu baris gulir mendatar cocok bila pilihan sedikit (sampai sekitar 8). Untuk puluhan pilihan, satu baris membuat pengguna menggulir jauh tanpa gambaran keseluruhan dan sulit membandingkan.

Rekomendasi pertama (Usulan, perlu persetujuan): dua tingkat.
- Tingkat 1: segmen "Hari ini" dan "Besok".
- Tingkat 2: jam dikelompokkan per jam ("11.00", "12.00") dengan judul kecil, dan chip dibungkus dalam grid 4 kolom di HP (6 di iPad, 8 di laptop). Hanya dua kelompok jam pertama yang terbuka, sisanya di balik "Tampilkan jam lain".
- Chip pertama yang tersedia sudah terpilih dan diberi label "Tercepat".

Pilihan kedua: satu baris gulir mendatar berisi jam bulat ("11.00", "11.30", "12.00") sebagai lompatan, dan di bawahnya grid 5 menit untuk jam yang dipilih.

Pilihan ketiga: satu baris gulir mendatar penuh tiap 5 menit dengan `scroll-snap-type: x proximity`, chip terakhir sengaja terpotong, dan chip terpilih digulir ke tengah. Ini paling mirip superapp tetapi paling lemah untuk puluhan pilihan.

### Gaya terpilih selain pil kuning pekat

| Gaya | Rupa | Kelebihan | Catatan |
|---|---|---|---|
| A. Tonal + centang (direkomendasikan) | Latar kuning 14 persen, garis kuning 1.5 px, teks kuning, ikon centang di depan | Jelas, tetap tenang di layar gelap, tidak bergantung warna saja karena ada centang | Periksa kontras teks kuning di atas latar tonal |
| B. Garis tebal | Latar tetap permukaan, garis kuning 2 px, teks putih tebal | Paling hemat warna | Kurang menonjol dari kejauhan |
| C. Sorot berpindah | Satu sorot tonal yang meluncur dari chip lama ke chip baru (`layoutId`, pegas `visualDuration 0.25, bounce 0`) | Terasa hidup tanpa berlebihan | Hanya mulus bila chip lama dan baru di baris yang sama |
| D. Titik penanda | Latar permukaan 2, titik kuning 6 px di kiri teks | Minimalis | Kurang terbaca bagi buta warna tanpa tanda lain |

Gaya A ditambah perpindahan C di dalam satu baris memberi rasa hidup tanpa pil kuning pekat yang menyilaukan.

### Rincian lain

- Tinggi chip minimal 44 px, jarak antarchip 8 px, angka tabular supaya semua chip sama lebar.
- Chip penuh tetap tampil dengan teks redup dan label kecil "Penuh", bukan hanya diredupkan, dan tidak bisa diketuk. Pembaca layar membacakan "11.40, penuh".
- Saat jam tercepat bergeser karena waktu berjalan, chip yang sudah lewat memudar keluar 200 ms dan grid merapat dengan animasi tata letak; kalau chip terpilih ikut lewat, tampilkan toast yang menjelaskan jam dipindah ke jam tercepat berikutnya (Jaminin sudah punya dialog Geser jam ambil).
- Ketukan chip: tekan scale 0.96 100 ms, centang muncul dengan scale 0.5 ke 1 selama 150 ms.

### Hal yang harus dihindari

- Puluhan chip dalam satu baris gulir tanpa pengelompokan.
- Pil kuning pekat besar untuk setiap pilihan di grid (menyilaukan dan bersaing dengan tombol bayar).
- Menandai terpilih hanya dengan warna.
- Mencampur jam hari ini dan besok dalam satu daftar.

---

## 10. Pagar pengaman performa

### Temuan dan sumber

- Tingkat performa animasi (motion.dev): tingkat S adalah `transform`, `opacity`, `filter`, `clip-path` yang bisa berjalan seluruhnya di thread compositor; `filter: blur()` mahal pada radius besar (peringatan di atas 10 px). Animasi tata letak Motion (`layout`) tingkat B karena mengukur sekali lalu menganimasikan transform di main thread. `background-color`, `border-radius`, gradasi, dan perubahan variabel CSS memicu paint (tingkat C). `width`, `height`, `margin`, `top` memicu tata letak (tingkat D). Variabel CSS global yang dianimasikan dan diwariskan adalah tingkat F. Motion menyerahkan animasi transform ke WAAPI sehingga berjalan di compositor. Sumber: https://motion.dev/magazine/web-animation-performance-tier-list
- `will-change` adalah jalan terakhir, bukan pencegahan; pasang dari skrip sesaat sebelum berubah dan lepas sesudahnya; jangan pada elemen besar seperti body; nilai yang membuat stacking context dibuat sejak awal. Sumber: https://developer.mozilla.org/en-US/docs/Web/CSS/will-change dan https://web.dev/articles/animations-guide
- Periksa dengan panel Performance, Paint flashing di tab Rendering, dan paint profiler Chrome. Sumber: https://web.dev/articles/animations-guide
- Kurangi gerak: parallax, zoom, dan gerak besar memicu gangguan vestibular. Motion `MotionConfig reducedMotion="user"` otomatis mematikan animasi transform dan tata letak tetapi mempertahankan opacity dan warna; `useReducedMotion()` untuk kasus khusus. Kurangi gerak berarti lebih sedikit dan lebih lembut, bukan tanpa umpan balik. Sumber: https://web.dev/articles/prefers-reduced-motion, https://motion.dev/docs/react-accessibility, https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- `backdrop-filter` di atas konten yang digulir bisa membuat seluruh layar dipaint ulang setiap gulir, terutama di GPU Android tertentu. Sumber: https://bugzilla.mozilla.org/show_bug.cgi?id=1891831 dan https://bugzilla.mozilla.org/show_bug.cgi?id=1732817
- Kilau kerangka dengan `background-position` pada banyak elemen memaksa paint ulang. Sumber: https://dev.to/raxxostudios/loading-skeletons-that-dont-lie-5-patterns-for-honest-perceived-performance-283p

### Rekomendasi konkret untuk Jaminin

1. Hanya `transform` dan `opacity` untuk animasi berulang dan animasi di daftar. `clip-path` boleh untuk efek buka tutup. `height` hanya untuk lipat buka bagian kecil, dan sebaiknya lewat Motion `layout` atau `grid-template-rows: 0fr` ke `1fr` pada satu elemen saja.
2. Bayangan dianimasikan lewat opacity pseudo-element yang sudah berbayangan, bukan dengan mengubah `box-shadow`.
3. `backdrop-filter`: maksimal dua elemen kecil yang fixed (menu bawah dan menu samping), radius tidak lebih dari 16 sampai 24 px, tidak pernah dianimasikan radiusnya, tidak di dalam induk yang dipudarkan, dan diganti warna pekat selama view transition.
4. `will-change`: tidak dipasang di stylesheet kecuali untuk satu elemen yang memang terus bergerak (misalnya lembar yang sedang diseret), dan dilepas setelah selesai. Motion sudah mengatur ini sendiri untuk animasi tata letak.
5. Jangan menganimasikan variabel CSS yang diwariskan ke banyak anak. Tulis `transform` langsung ke elemen (pelajaran dari Vaul).
6. Kurangi gerak: bungkus aplikasi dengan `MotionConfig reducedMotion="user"` (Jaminin sudah memakai `MotionConfig`; pastikan nilainya `user`), pertahankan pudar 120 sampai 150 ms untuk perpindahan halaman supaya pergantian tetap terbaca, matikan denyut, kilau, terbang ke keranjang, dan morf foto. Aturan CSS Jaminin yang menyetel semua `animation-duration` menjadi 0.01 ms sudah benar, dengan pengecualian pudar 120 ms untuk view transition.
7. Target 60 fps di Android murah. Uji dengan DevTools CPU throttling 6 kali lebih lambat dan profil jaringan lambat, buka Paint flashing saat menggulir beranda dan saat pindah halaman, dan pastikan tidak ada area hijau besar setiap frame. Uji juga di HP Android kelas bawah nyata bila ada, karena GPU berbeda jauh.
8. Hentikan animasi berulang yang tidak terlihat: denyut dan kilau dimatikan saat `document.visibilityState` bukan `visible`, dan elemen di luar layar tidak dianimasikan (IntersectionObserver).
9. Daftar panjang (menu tenant, riwayat pesanan): `content-visibility: auto` dengan `contain-intrinsic-size` pada kartu di luar layar boleh dicoba, tetapi uji dulu bersama view transition karena elemen yang dilewati render tidak ikut dalam snapshot.
10. Gambar: `width` dan `height` eksplisit (atau `aspect-ratio`) supaya tidak ada geseran tata letak, `loading="lazy"` untuk foto di bawah lipatan, `decoding="async"` untuk foto di daftar, dan `img.decode()` untuk foto yang akan dipakai sebagai tujuan transisi elemen bersama.

### Hal yang harus dihindari

- Menganimasikan `backdrop-filter`, `filter: blur()` besar, `box-shadow`, `width`, `height`, `top`, `left`.
- `will-change` massal atau di body.
- Animasi berulang tanpa batas di banyak elemen.
- Menilai performa hanya di laptop atau di mode pengembangan.

---

## 11. Urutan pengerjaan yang disarankan

Urutan ini mengikuti aturan proyek: sistem dan alur lebih dulu, lalu tampilan. Semua butir berstatus "Usulan, perlu persetujuan".

1. Perbaiki kedip pindah tab: matikan `plus-lighter` pada pasangan `root` dan ganti pudar lewat dengan pola tahan lalu tutup (bagian 3, dugaan 1). Uji di Chrome HP dan Safari iPhone dengan build produksi.
2. Ganti kaca dengan warna pekat selama view transition, dan jangan pudarkan induk yang berisi kaca (bagian 3, dugaan 2 dan 3).
3. Tetapkan token gerak bersama di `styles.css` dan satu berkas konstanta Motion (bagian 0), supaya semua komponen memakai angka yang sama.
4. Tombol Tambah menjadi pengatur jumlah, lencana keranjang meloncat, dan "Urungkan" saat item dihapus (bagian 1 dan 6).
5. Animasi tutup untuk semua lembar dan dialog (bagian 2).
6. Lembar metode pembayaran dengan label simulasi yang jujur dan formulir kartu dengan Luhn (bagian 5), setelah Haidar memutuskan metode mana saja yang ditampilkan dan apakah "Bayar di kasir" diperlukan.
7. Layar hasil bayar: berhasil, gagal, menunggu, kedaluwarsa (bagian 6).
8. Kartu pesanan penjual sekali lihat sekali ketuk, peringatan pesanan baru, dan urungkan "Tandai siap" (bagian 7).
9. Bunyi dan getar dengan sakelar di Akun (bagian 4).
10. Chip jam dua tingkat dengan gaya terpilih tonal (bagian 9).
11. Anak tangga permukaan navy, gradasi struktural, dan butiran halus di kepala (bagian 8). Ini bagian yang paling bersifat tampilan, jadi diserahkan ke Haidar untuk dipoles.

---

## Daftar sumber utama

- Asphalt Gojek, prinsip gerak: https://asphalt.gojek.io/pages/foundations_motion.html
- Gojek Tech, gerak di komponen Asphalt: https://blog.gojek.io/setting-the-superapp-world-in-motion
- LottieFiles, studi kasus Gojek: https://lottiefiles.com/case-studies/gojek dan https://lottiefiles.com/case-studies/gojekdev
- Sistem gerak Swiggy: https://contra.com/p/WcRlLgZF-motion-design-system-at-swiggy
- Nielsen Norman Group, durasi animasi: https://www.nngroup.com/articles/animation-duration/
- Nielsen Norman Group, dialog konfirmasi: https://www.nngroup.com/articles/confirmation-dialog/
- Nielsen Norman Group, karosel HP dan gulir mendatar: https://www.nngroup.com/articles/mobile-carousels/ dan https://www.nngroup.com/articles/horizontal-scrolling/
- Emil Kowalski: https://emilkowal.ski/ui/7-practical-animation-tips, https://emilkowal.ski/ui/origin-aware-animations, https://emilkowal.ski/ui/building-a-drawer-component, https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md
- Material motion (token, pegas, transisi): https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
- Material tema gelap: https://m2.material.io/design/color/dark-theme.html dan https://codelabs.developers.google.com/codelabs/design-material-darktheme/index.html
- Material bunyi: https://m2.material.io/design/sound/applying-sound-to-ui.html
- Apple HIG: https://developer.apple.com/design/human-interface-guidelines/playing-audio dan https://developer.apple.com/design/human-interface-guidelines/playing-haptics
- Apple WWDC23 Animate with springs: https://developer.apple.com/videos/play/wwdc2023/10158/
- motion.dev: https://motion.dev/docs/react-transitions, https://motion.dev/docs/react-animate-presence, https://motion.dev/docs/react-layout-animations, https://motion.dev/docs/react-accessibility, https://motion.dev/magazine/web-animation-performance-tier-list
- React ViewTransition: https://react.dev/reference/react/ViewTransition
- Chrome View Transitions: https://developer.chrome.com/docs/web-platform/view-transitions/same-document dan https://developer.chrome.com/blog/view-transitions-in-2025
- Jake Archibald, rasio aspek di view transitions: https://jakearchibald.com/2024/view-transitions-handling-aspect-ratio-changes/
- Kedip view transitions: https://piccalil.li/blog/why-are-my-view-transitions-blinking dan https://dev.to/thomas_sweet/my-zero-js-page-transitions-flashed-white-two-bugs-two-causes-one-blend-mode-id-never-heard-of-5g77
- Bug WebKit: https://bugs.webkit.org/show_bug.cgi?id=302256, https://bugs.webkit.org/show_bug.cgi?id=299091, https://bugs.webkit.org/show_bug.cgi?id=300877, https://bugs.webkit.org/show_bug.cgi?id=303217, https://bugs.webkit.org/show_bug.cgi?id=275947, https://bugs.webkit.org/show_bug.cgi?id=237322, https://bugs.webkit.org/show_bug.cgi?id=264473
- Klik terblokir saat view transition: https://master.dev/blog/view-transitions-careful-not-to-make-stuff-unclickable/
- Akar latar backdrop-filter: https://www.w3.org/TR/filter-effects-2/ dan https://developer.mozilla.org/docs/Web/CSS/backdrop-filter
- MDN: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay, https://developer.mozilla.org/en-US/docs/Web/CSS/will-change, https://developer.mozilla.org/docs/Web/API/HTMLImageElement/decode, https://developer.mozilla.org/docs/Web/API/AudioSession/type
- web.dev: https://web.dev/articles/animations-guide, https://web.dev/articles/prefers-reduced-motion, https://web.dev/learn/performance/optimize-web-fonts
- Toptal, panduan bunyi UX: https://www.toptal.com/designers/ux/ux-sounds-guide
- Josh W. Comeau, use-sound: https://www.joshwcomeau.com/react/announcing-use-sound-react-hook/
- Baymard: https://baymard.com/learn/payment-ux, https://baymard.com/blog/credit-card-patterns, https://baymard.com/blog/grocery-add-to-cart-buttons, https://baymard.com/guidelines/1944-designing-the-date-and-time-selector
- Stripe, halaman pembayaran berhasil: https://stripe.com/resources/more/payment-successful-pages
- Midtrans: https://docs.midtrans.com/reference/gopay dan https://docs.midtrans.com/reference/supported-payment-methods
- Bank Indonesia, QRIS: https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/qris/default.aspx
- Survei dompet digital: https://www.ipsos.com/en-id/mapping-digital-wallet-landscape-2026-which-platform-leads-users-preferred-choice-according-ipsos
- Gojek bantuan GoFood Pickup dan kombinasi pembayaran: https://www.gojek.com/help/gofood/cara-pakai-fitur-pickup-di-gofood/ dan https://www.gojek.com/help/gofood/kombinasi-gopay-gopaylater-uang-tunai
- Aplikasi mitra: https://merchant.grab.com/en-my/grabacademy/default/start-receiving-orders-heres-how, https://merchants.ubereats.com/au/en/academy/orders, https://help.doordash.com/merchants/s/article/Tablet-Order-Manager-Overview
- GoTo, aksesibilitas dan mode tampilan: https://www.gotocompany.com/en/news/press/group-goto-pioneers-inclusive-digital-platform-with-color-vision-impairment-friendly-features
- Status kosong: https://www.sap.com/design-system/fiori-design-web/v1-139/foundations/best-practices/global-patterns/designing-for-empty-states
- Butiran SVG: https://frontendmasters.com/blog/grainy-gradients/
- TanStack Router ViewTransitionOptions: diambil lewat Context7 (`/tanstack/router`), sumber asli https://github.com/tanstack/router/blob/main/docs/router/api/router/ViewTransitionOptionsType.md
