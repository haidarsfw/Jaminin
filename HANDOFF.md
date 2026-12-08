# Serah terima Jaminin

Dokumen ini untuk agen AI atau pengembang yang melanjutkan Jaminin. Diperbarui Rabu, 2 Desember 2026. Baca sampai habis sebelum menyentuh kode. Bagian 8 berisi posisi kerja terakhir.

## 1. Urutan membaca

1. Berkas ini.
2. `CLAUDE.md`: aturan kerja Haidar, perintah, catatan lingkungan.
3. `PRODUCT.md`: pengguna, tujuan, dan keputusan merek (dipakai skill impeccable).
4. `docs/audit-sistem.md`: hasil audit sistem dan alur, perbandingan dengan aplikasi besar, dan apa yang sengaja tidak masuk demo.
5. `docs/PRD.md`: acuan produk lengkap. Bagian yang paling sering dibutuhkan: 5 (aturan inti), 9 (tabel masalah), 10 (status pesanan), 13 (fitur dan kriteria terima), 18 (naskah demo 10 menit).
6. `git log --oneline`: posisi terakhir yang sudah di-push.

## 2. Proyek dalam satu halaman

- Jaminin adalah PWA untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi. Pembeli memilih jam ambil tiap 5 menit untuk hari ini atau besok, membayar di muka, lalu mengambil sendiri dengan kode 4 karakter atau QR tanpa antre.
- Masalah yang dijawab: jeda antarkelas sekitar 20 menit habis untuk antre. 8 dari 10 responden wawancara pernah tidak makan, menunda makan, atau melewatkan makanan berat karenanya.
- Tim: Kelompok 2. Haidar Shofwan Bani (pemberi keputusan), Abdul Azis, Dafi Ardian Pasha, Muhammad Evan Maulana Rifqi. Haidar bukan orang teknis: jelaskan dengan bahasa awam dan beri pilihan dengan rekomendasi di urutan pertama.
- Tenggat: demo prototipe Selasa pagi, 1 Desember 2026.

## 3. Keputusan Haidar sejak 28 November 2026

- Demo tanpa server dan tanpa database. Semua aturan di browser, data di localStorage, ringan dan cepat.
- Satu perangkat cukup untuk seluruh alur. Akun demo dipilih di halaman Masuk (Pembeli, Penjual, Tim Jaminin) dan diganti sekali ketuk.
- Pembayaran: halaman bayar dengan QR dan kode bertanda simulasi, plus tombol Bayar sekarang. Simulator Bayar di perangkat lain tidak dipakai.
- Tenant buka 24 jam selama demo, waktu WIB asli. Delapan tenant asli kantin dengan menu dan harga contoh. Satu pendaftar rekaan (Dapur Bu Rini) untuk demo persetujuan.
- Aturan bisnis persis PRD. Bahasa Indonesia saja. Tema mengikuti perangkat dengan tombol ganti.
- Nama pengambilan bawaan akun Pembeli: Haidar.
- Sistem dan alur diaudit dan dirapikan dulu sampai tuntas, baru tampilan. Untuk tampilan: gaya superapp seperti GoFood dan GrabFood, warna dari slide (biru tua #27323F, kuning #FFEF4D, kartu gelap #1A212B), logo A "Piring jam" dengan tulisan "jaminin" huruf kecil, huruf Plus Jakarta Sans untuk logo dan isi, ikon khusus Jaminin, foto stok disimpan di aplikasi, HP dengan navigasi bawah serta iPad dan laptop dengan navigasi kiri, slogan "Pesan dulu, ambil tanpa antre." Glisse (Liquid Glass) dibandingkan dulu dengan versi datar, lalu Haidar memilih.
- Hosting Vercel sebagai PWA.

## 3a. Keputusan tampilan yang sudah disetujui Haidar

- Kaca "A · Bening": menu bawah dan tombol kaca memakai glisse dengan blur 4 px, kaca 50% di tema terang dan 58% di tema gelap, label menu 12 px tebal tanpa halo. Elemen kaca tidak boleh berada di dalam elemen yang punya `view-transition-name`, karena backdrop jadi tidak bisa memburamkan isi halaman.
- Menu bawah dan kepala biru tua hanya tampil di halaman utama (seperti Gojek). Halaman dalam, checkout, dan bayar tanpa menu bawah. iPad dan laptop memakai menu samping, kecuali di checkout dan bayar.
- Tombol ganti akun di HP: ikon peran dan panah kecil, tanpa kaca. Titik kuning menandai kabar baru.
- Lencana notifikasi berupa titik merah kecil yang menimpa ikon.
- Huruf: Plus Jakarta Sans untuk isi, Bricolage Grotesque untuk judul dan angka besar.
- Kartu "Paling cepat" di beranda versi V2 (bukan bentuk tiket), tanpa kata yatim.
- Halaman masuk: panel biru tua berbentuk kartu dengan tiket contoh J4M1 selebar teks, simetris di iPad dan laptop.
- iPad dan laptop tidak boleh terlihat seperti HP yang diperlebar: dua kolom di layar lebar, ukuran dasar huruf cair, tidak ada ruang kosong sia-sia, dan tata letak simetris.
- Target sentuh minimal 44 px. Teks tidak boleh keluar kartu, tertutup, menutupi, atau mepet tepi. Pemeriksa otomatis di `tests/e2e/periksa-tata-letak.ts` menangkap semua itu, termasuk simetri.
- Halaman penjual dan tim disetujui per kelompok setelah dibandingkan lewat foto sebelum dan sesudah.

## 4. Aturan kerja yang wajib dipatuhi

1. Tanyakan setiap keputusan yang belum diambil Haidar, sekecil apa pun, dengan pilihan dan rekomendasi di urutan pertama.
2. Bahasa percakapan, dokumen, dan pesan commit: Indonesia, kalimat utuh.
3. Semua layanan gratis, kecuali domain.
4. HP dulu (390x844), lalu iPad (820x1180), lalu laptop (1440x900), dengan kenyamanan yang sama.
5. Commit dan push sesering mungkin ke `claude/adoring-brown-y5df83`. Jangan membuat Pull Request.
6. Skill antislop dipakai otomatis sesuai jenis pekerjaan. Laporan PASS/FAIL Delivery Gate hanya untuk hasil tampilan.
7. Dokumentasi pustaka dicek lewat Context7 (`npx ctx7@latest library` lalu `npx ctx7@latest docs`).
8. Tidak ada kunci rahasia di repo. Jangan meminta kunci atau sandi di chat.

## 5. Peta repo

- `src/demo/time.ts`: jam WIB (UTC+7 tetap), kelipatan 5 menit, label hari.
- `src/demo/rules.ts`: aturan murni: jam tercepat, kuota per jam ambil, harga, batal, geser jam, uang per pesanan.
- `src/demo/engine.ts`: semua perubahan data: buat pesanan, bayar, batal, geser jam, tahap penjual, serahkan dengan kode, menu habis setelah dibayar, laporan, uang kembali manual, tutup sementara, pengaturan toko, persetujuan penjual, dan `tick` tiap detik (gugur bayar, pengingat, belum siap, penyelesaian otomatis menu habis).
- `src/demo/seed.ts`: tenant, menu, foto, pesanan contoh relatif terhadap jam sekarang, dan `rolloverState` untuk pergantian hari.
- `src/demo/store.ts`: penyimpanan di localStorage, sinkron antartab, validasi data, dan aksi `demo.*` untuk halaman.
- `src/demo/photos.ts`: kredit foto stok di `public/foto`.
- `src/routes`: halaman (berkas TanStack Router). Pembeli: `index`, `tenant.$slug`, `checkout` (keranjang menyatu di sini), `bayar.$orderId`, `pesanan.*`. Penjual: `penjual.*`. Tim: `tim.*` termasuk `tim.laporan`. Bersama: `masuk`, `akun`, `notifikasi`.
- `src/components`: kerangka aplikasi, pemilih jam, komponen dasar. `src/features`: alarm penjual, pesan lagi, daftar siap-masak.
- `src/lib`: keranjang, pesan galat, format rupiah, kabar perangkat, pasang aplikasi, tema.
- `src/sw.ts`: service worker (simpan semua berkas untuk tanpa sinyal, buka halaman dari kabar).
- `tests/unit`: uji aturan. `tests/e2e`: uji ujung ke ujung di ukuran HP, iPad, dan laptop.
- `docs/usulan`: usulan tampilan, logo, huruf, dan ikon yang sudah dipilih Haidar.
- `.claude/skills`: skill proyek (impeccable, unslop, antislop, dan lainnya). `.impeccable/surfaces`: kontrak arah tampilan.

## 6. Menjalankan dan menguji

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck
npm run lint
npm test             # uji unit
npm run test:e2e     # uji ujung ke ujung, HP, iPad, laptop, di Chrome dan Safari
npm run build && npx vite preview
```

Di container cloud Claude, jalankan uji ujung ke ujung dengan `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test --trace off`.

## 7. Fitur yang ada

- Pembeli: beranda dengan enam tombol jeda kuliah, pencarian menu atau tenant, jam siap tercepat per tenant; halaman tenant dengan tombol Tambah cepat; checkout satu halaman dengan pemilih jam dua langkah, tawaran jam berikutnya, alat makan, catatan; bayar simulasi 5 menit; status dengan kode ambil, QR, hitung mundur, bagikan kode, geser jam sekali, batal dengan uang kembali penuh, pilihan menu habis, laporan masalah, pesan lagi; notifikasi; akun dengan nama pengambilan, pengingat 5/10/15 menit, kabar perangkat, pasang aplikasi, tema, reset demo.
- Penjual: papan pesanan per jam ambil untuk hari ini dan besok dengan bunyi pesanan baru, tutup sementara, tanda mulai siapkan dan lewat jam ambil, siapkan sekaligus, serahkan dengan kode, tandai menu habis di pesanan, daftar siap-masak, pengaturan kuota dan batas waktu pesan, menu habis, setoran dengan potongan dan uang kembali yang dibebankan.
- Tim: ringkasan hari ini berlabel data contoh, persetujuan penjual baru dengan alasan penolakan, laporan dengan balasan, status, dan uang kembali manual.
- Yang sengaja tidak masuk demo beserta alasannya ada di `docs/audit-sistem.md` bagian "Yang sengaja belum masuk demo".

## 8. Posisi kerja terakhir

- 8 Desember 2026 (pagi, butir 100, ditanyakan satu per satu): kartu pesanan berjalan bernapas dan kini sama di Beranda dan Pesanan (`src/components/KartuBerjalan.tsx`), ikon menu bawah melenting, titik Buka penjual memancar, dan kilau tombol Bayar lewat sekali; keempatnya disetujui Haidar. Sorotan menu bawah berpindah lewat `translate`, bukan `left`, dan efek tekan yang melompat diperbaiki. Usulan, perlu persetujuan: daftar menu tenant dan hasil cari muncul berurutan (`.muncul-urut`), dan halaman kosong memakai ikon di lingkaran kuning (`EmptyState`). Uji axe kini menunggu gerak masuk selesai. Uji Chrome HP, Safari HP, dan laptop sebelum perubahan daftar dan halaman kosong: 87 lulus, 6 dilewati. Sesudahnya, aksesibilitas, aturan, tata letak, dan alur demo di HP Chrome dan Safari: 54 lulus, 4 dilewati.
- 8 Desember 2026 (pagi, butir 94 sampai 99): menu bawah tidak mengecil saat pindah tab (lompatan gulir 400 ms pertama diabaikan di `useScrolledDown`), PWA hanya memuat ulang versi baru dalam 10 detik pertama setelah dibuka (`src/lib/pembaruan.ts`), jarak menu samping 27 px, teks berulang dihapus di semua halaman (chip status di bawah nama toko, label status di kartu papan penjual, Tersedia, Aktif, dan lainnya; rincian di butir 98), dan efek suara memakai berkas earshot di `public/suara` dengan suara buatan lama sebagai cadangan (`PAKAI_BERKAS` di `src/lib/sound.ts`). Uji Chrome dan Safari sebelum perubahan teks: masing-masing 85 lulus, 8 dilewati. Checklist cek Haidar: `docs/CHECKLIST-DEMO.md`.
- 7 Desember 2026 (malam, butir 90): ambang container query di papan penjual, daftar Pesanan, beranda, menu tenant, Setoran, dan daftar penjual tim diturunkan sebanding dengan kenaikan skala huruf, supaya jumlah kolom di iPad dan laptop sama seperti tata letak yang sudah disetujui. Kalau skala huruf diubah lagi, bandingkan struktur kolom sebelum dan sesudah di semua halaman.
- 7 Desember 2026 (malam, butir 88 dan 89): kartu tenant di HP satu kolom setinggi isinya, dan kepala biru beranda selalu dua kolom mulai 1024 px sehingga foto Paling cepat diambil tidak pernah turun ke bawah judul, baik menu samping terbuka maupun ciut (`quickInHead` dan prop `kepala` di `src/routes/index.tsx`).
- 7 Desember 2026 (malam, jawaban Haidar; butir 82 sampai 87): versi baru PWA langsung dipasang saat Jaminin dibuka atau dimuat ulang (`src/lib/pembaruan.ts`), deskripsi tenant sekitar 45 huruf dengan lebar 12em sehingga selalu dua baris (`src/demo/seed.ts`, `segarkanTeksTenant` memperbarui data hari ini), Atome dihapus dari PayLater, layar Pembayaran berhasil 1,5 detik lalu larut lewat View Transition jenis `berhasil` (`tandaiBerhasil` di `src/lib/arah.ts`), menu samping laptop 14rem.
- 7 Desember 2026 (malam, setelah Haidar mencoba di MacBook; butir 75 sampai 81 di `docs/usulan/daftar-permintaan-desember.md`): ukuran dasar huruf naik di iPad dan laptop (sekitar 18,5 px di iPad tegak, 19 px di 1024 px, 20 px mulai 1280 px, HP dan HP mendatar tetap 16 px; aturan di awal `src/styles.css`). Aturan huruf global (`text-wrap`) dipindah ke `@layer base` karena sebelumnya mengalahkan `truncate` Tailwind di seluruh aplikasi. Beranda: deskripsi tenant selalu dua baris dan Urutkan menjadi tombol ikon kecil dengan menu (`MenuIkon` di `src/components/ui.tsx`). Detail pesanan: bilah langkah paling atas dengan keterangan tahap, tiket memuat jam ambil, sisa waktu, nama, dan nomor pesanan, kartu Ambil di menggantikan kartu jam ambil, dan pesanan yang belum dibayar, kedaluwarsa, selesai, atau batal memakai ringkasan berfoto (`RingkasStatus`) yang setinggi rincian di laptop. Pembayaran berhasil kini hanya tampil sekitar 1 detik di layar bayar (`layar-berhasil`), lalu langsung ke kode ambil. Riwayat di halaman Pesanan memakai kartu selebar halaman seperti daftar transaksi Tokopedia (`HistoryCard`). PayLater menampilkan logo SPayLater, Kredivo, Akulaku, dan Atome (Atome menggantikan GoPayLater, Usulan, perlu persetujuan). Kotak pemberitahuan di Ringkasan tim selebar halaman kalau hanya satu.
- 8 Desember 2026 (dini hari, pemeriksaan ringan sebelum demo): 78 uji unit lulus; `tata-letak.spec.ts` dan `aksesibilitas.spec.ts` di Chrome (HP, iPad, laptop) 28 lulus dan 8 dilewati. Uji ujung ke ujung lain dan Safari tidak dijalankan atas permintaan Haidar; Haidar memeriksa sendiri di akhir.
- 7 Desember 2026 (larut malam, butir 92 dan 93, disetujui Haidar): kepala biru Beranda di layar lebar memakai satuan 18 px lewat kelas `kepala-beranda` di `src/styles.css` (variabel `--u`, `--spacing`, `--text-*`, `--container-xl`, `--radius-3xl` setempat), jadi ukurannya sama seperti sebelum skala iPad dan laptop dinaikkan, sementara bagian lain halaman tetap memakai skala baru. Batas lebar di kepala itu ditulis dalam px (720, 792, 828, 880) karena rem kini lebih besar. Kartu tenant memakai container query bernama `kartu`: isi kartu minimal 24,25rem membuat deskripsi satu baris utuh dengan foto 4,5rem; lebih sempit dari itu deskripsi dua baris (12em) dengan foto 6rem, 5rem di HP 360 px, dan 4rem di HP 320 px. Foto selalu di tengah tinggi kartu. Kalau deskripsi tenant diganti, ukur ulang yang terpanjang (kini 18,7rem) supaya tetap muat di ambang itu.
- 7 Desember 2026 (larut malam, laporan Haidar bahwa perubahan baru tampil setelah muat ulang paksa): PWA kini `registerType: 'autoUpdate'`. Service worker memanggil `skipWaiting` saat dipasang, dan `src/lib/pembaruan.ts` memuat ulang halaman sekali saat pengendali berganti, mengecek versi baru tiap 60 detik selama layar terbuka serta saat kembali dibuka. Tombol Pasang versi baru di Akun dihapus. Akibatnya, deploy selama demo membuat perangkat yang terbuka memuat ulang sendiri.
- 7 Desember 2026 (malam, audit sebelum demo): menu samping yang diciutkan dan rel iPad tegak hanya menampilkan ikon (nama menu tetap dibaca pembaca layar dan muncul sebagai tooltip). Urutkan di Beranda dan Status di laporan tim memakai pil `Tabs peran="radio"`, jadi tidak ada lagi kotak pilihan bawaan browser. Audit 30 potret (checkout, Akun, menu penjual, laporan tim, Beranda; HP, iPad, laptop; terang dan gelap) tidak menemukan masalah baru. Uji asap situs produksi di Chrome dan Safari ukuran HP lulus: masuk sebagai Pembeli, Beranda tampil, tanpa galat konsol, service worker terdaftar. Hasil uji: 78 uji unit lulus; ujung ke ujung Chrome (HP, iPad, laptop) 84 lulus dan 8 dilewati, dengan satu uji lintas tiga akun yang macet saat container dibebani pekerjaan lain bersamaan lalu lulus 6 dari 6 saat diulang sendirian di HP Chrome dan Safari; Safari (HP, iPad, Mac) 85 lulus dan 8 dilewati. Sebelum demo, ikuti bagian "Sebelum demo (pagi 8 Desember)" di `docs/CHECKLIST-DEMO.md`: perbarui PWA (lihat butir pertama bagian itu), lalu Reset demo.
- 7 Desember 2026 (sore): Minta alat makan memakai kotak centang (`Centang`), menu tersedia di halaman penjual memakai sakelar ringkas (`Sakelar`), sakelar kaca (`Toggle`) hanya di Akun. "Makan di mana?" memakai pil meluncur `Tabs peran="radio" penuh`. Fitur pilihan terakhir (permintaan 57): mesin menyimpan `profile.terakhir` saat pesanan dibuat (jam ambil, id pilihan per menu, catatan per tenant; bungkus dan alat makan tidak). Checkout memakai jam yang sama atau jam terdekat sesudahnya (setelah jam dari beranda, sebelum jam tercepat), catatan tenant itu terisi, dan lembar menu memilih ulang pilihan yang masih ada lewat `pilihanAwal` di `src/demo/rules.ts`. Logo memuat: `LogoMark putar` di `LoadingState` dan layar awal `index.html`, garpu berputar tiap 1,8 detik, sendok enam kali lebih lambat. Reset demo ikut menghapus `profile.terakhir` (Usulan, perlu persetujuan). Uji: `tests/unit/terakhir.test.ts`, `tests/e2e/terakhir.spec.ts`.
- 7 Desember 2026 (malam, permintaan Haidar lewat foto): kedip blur saat kembali dari detail pesanan dan saat klik Bayar sekarang di iPad dan laptop diperbaiki. Menu samping tidak lagi memakai `backdrop-filter` (elemen bernama View Transitions yang buram tergambar berbeda di potret transisi), isi halaman hanya menganimasikan `padding` saat menu samping diciutkan (`data-geser-samping`), dan halaman baru masuk setelah halaman lama mulai pudar sehingga keduanya tidak tumpang tindih. Baris Siap di kartu tenant dan harga di kartu menu kini sejajar di semua kartu (`auto-rows-fr` dan `mt-auto`). Gaya pembuka di `index.html` dibungkus `:where()` karena sebelumnya menimpa kanvas arang tema gelap dari `styles.css`. Tiket kode ambil dan layar Tunjukkan ke penjual dibuat seperti karcis kertas (disetujui Haidar, foto `docs/usulan/tiket-sebelum-sesudah.png`), tanpa ikon perbesar.
- 7 Desember 2026 (lanjutan kerja mandiri, masih "Usulan, perlu persetujuan"): gerak papan penjual, Beranda, dan checkout memakai FLIP lewat Web Animations di `src/lib/geserPapan.ts`, bukan View Transitions, karena elemen bernama View Transitions tergambar di atas kepala biru dan menu bawah serta membuat kaca menu bawah kehilangan buramnya selama transisi. Elemen yang ikut bergerak ditandai `data-vt` (dan `data-vt-ganti` untuk isi yang berganti di tempat); kartu yang pergi digantikan tiruan yang memudar di leluhur terdekat yang masih tampak. Ganti hari, ganti kolom status di HP, memilih jam di Beranda, dan mengurutkan tenant memakai mode `saring` (memudar di tempat). Bug lama diperbaiki: urutan A sampai Z di Beranda dulu ikut mengganti kartu Paling cepat diambil. Audit ulang 204 potret (tiga peran, HP, iPad, laptop, terang dan gelap, Chrome dan Safari) menemukan kartu menu penjual dan kartu tenant tim lebih sempit dari HP di iPad tegak; kolomnya kini ditentukan kueri wadah (`@container`, dua kolom mulai `@[40rem]`). Uji axe di Safari mengulang navigasi sekali kalau WebKit container menolak navigasi penuh dengan "internal error".
- 7 Desember 2026 (lanjutan kerja mandiri, semua masih "Usulan, perlu persetujuan" di `docs/usulan/daftar-permintaan-desember.md`): pengingat per pesanan di kartu jam ambil (butir 15, `setOrderReminder` di mesin), pemilih jam ambil dengan menit satu deret geser (butir 11), kartu Sedang berjalan bernuansa merek di halaman Pesanan (butir 21), bilah langkah bersama dengan kilau pada langkah yang sedang berjalan (butir 24, `src/components/Langkah.tsx`), lonceng penjual yang berayun bersama bunyinya, dan latar lembar yang memudar sejalan dengan turunnya lembar saat ditutup. Uji ujung ke ujung kini juga berjalan di Safari (`hp-safari`, `ipad-safari`, `laptop-safari`): 76 lulus, 8 dilewati. WebKit 26 mogok kalau `document.getAnimations()` dipanggil sesaat setelah pindah halaman, jadi uji membaca animasi dari `document.body`. WebKit di container tidak menggambar `backdrop-filter` walau mendukungnya, jadi kaca yang tidak buram di foto WebKit bukan galat aplikasi; buram kaca hanya bisa dicek di Safari sungguhan.
- 6 sampai 7 Desember 2026 (malam, dikerjakan mandiri saat Haidar tidur, semua keputusan kecil ditandai "Usulan, perlu persetujuan" di `docs/usulan/daftar-permintaan-desember.md`): lembar rincian menu kini turun keluar setelah Tambah sementara foto terbang di atasnya, semua lembar bawah bisa ditarik ke bawah untuk menutup (`src/lib/tarik.ts`), pindah tab tanpa layar kosong dengan posisi gulir per tab (`src/lib/pindahTab.ts`), buram tepi atas iOS 26 dihilangkan lewat status bar `default` dan pita tak terlihat `#tepi-atas` di `index.html` (ikon layar utama harus dipasang ulang), tarik untuk menyegarkan dengan logo jam (`src/components/TarikSegar.tsx`), dan kode ambil yang bisa diperbesar untuk ditunjukkan ke penjual (`src/components/KodeBesar.tsx`). Semua masih menunggu dicek Haidar di iPhone.
- 6 Desember 2026: bilah keranjang laptop di tengah (pilihan B), jam ambil gaya kuning lembut (`jam-lembut`), papan penjual "sekali lihat" (tab status besar, kartu besar, satu tombol utama, lembar Rincian), dan metode bayar simulasi (QRIS bawaan, dompet digital, virtual account, kartu, PayLater) beserta layar gagal "Pembayaran belum masuk". Keputusannya dicatat di `docs/usulan/perombakan-desember.md`. Berikutnya sesuai permintaan Haidar: efek suara (bawaan nyala, bisa dimatikan di Akun), layar berhasil, gerak hidup (buka-tutup menu, bilah progres, kartu yang bernapas), perbaikan kedip, dan latar yang tidak datar. Masing-masing ditunjukkan ke Haidar dengan foto atau video sebelum dianggap selesai.
- Selesai: mesin aturan, audit sistem dan alur, perombakan tampilan semua halaman pembeli, penjual, dan tim (disetujui Haidar lewat foto), pemeriksa tata letak otomatis, audit detektor impeccable di semua halaman.
- Perombakan Desember (`docs/usulan/perombakan-desember.md`), status 5 Desember 2026: navigasi (menu HP mengecil, lonceng, menu samping kaca yang bisa diciutkan, keranjang di samping), tata letak layar lebar, skala monitor besar 150% di 2560 px, angka besar Plus Jakarta Sans 800, kartu jam tercepat foto sorot, jarak menu samping 1,5rem, dan perbaikan teks terlipat per kata sudah selesai dan disetujui Haidar lewat foto 18 sampai 33. Gerak (video 35 sampai 41) juga sudah disetujui: pindah halaman versi 2 tanpa celah dengan dorong dan tarik di HP, foto tenant yang membesar dan mengecil bersama kartunya, karcis yang dicetak setelah bayar, dan angka bergulir. Aturannya ada di bagian Motion `DESIGN.md`. Jam ambil yang kemepetan saat checkout kini pindah sendiri ke jam berikutnya dan ditanyakan sebelum bayar (dialog "Pindah ke jam 11.15?", foto 43 pilihan A). Periksa ulang menyeluruh 5 Desember menemukan dan memperbaiki tiga celah (tenant tutup tepat saat Bayar, tombol Setujui tim tanpa penanganan galat, dan jam penuh di dialog Geser jam ambil; rinciannya di `docs/usulan/perombakan-desember.md`). Berikutnya: audit ulang penuh, termasuk sisa butir gerak (umpan balik tekan, menu samping, bilah langkah).
- Merekam gerak untuk Haidar: CPU container terlalu lambat untuk 60 fps di DPR 2, jadi animasi diperlambat empat kali lewat CDP `Animation.setPlaybackRate`, direkam dengan screencast CDP, lalu waktu tiap bingkai dibagi empat saat dirakit dengan ffmpeg. Komponen Motion (bilah keranjang) tidak ikut benar saat diperlambat, jadi isi keranjang dulu di kecepatan normal.
- Cara bertanya ke Haidar: selalu lewat kotak pertanyaan pilihan (pesan 7 Desember: "claude ask, always"), dengan pratinjau atau foto untuk setiap pertanyaan tentang tampilan; satu foto, satu pertanyaan, rekomendasi di urutan pertama, dan teks pertanyaan dibuat pendek karena Haidar sering membuka dari HP dan kotak pertanyaan panjang menutupi fotonya.
- Uji terakhir (5 Desember, periksa ulang menyeluruh): 51 uji unit, 73 uji ujung ke ujung lulus di Chromium (8 dilewati karena memang khusus satu ukuran), dan uji yang sama lulus di Safari (WebKit) HP, iPad, dan Mac pada build produksi. Browser yang diuji hanya Chrome, Safari, dan browser berbasis Chromium (keputusan Haidar, 5 Desember); Firefox tidak lagi diuji, pemeriksa tata letak bersih di HP, iPad, laptop, terang dan gelap, serta lebar 320 px dan laptop 1280 px. Pemeriksa kini juga menolak teks tiga kata atau lebih yang terlipat satu kata per baris.
- Online: https://jaminin-demo.vercel.app, proyek Vercel `jaminin-demo` yang tersambung ke GitHub. Setiap push ke `claude/adoring-brown-y5df83` otomatis menjadi versi produksi. Uji asap versi online lulus di HP, iPad, dan laptop: alur pesan sampai kode ambil, service worker aktif, dan buka ulang tanpa sinyal tetap jalan termasuk foto.
- Berikutnya: uji di HP sungguhan (pasang ke layar utama, kabar, tanpa sinyal).
- Cara mengambil foto pembanding: jalankan server dev, patok jam ke 10.47 WIB dengan `page.clock.install`, lalu foto di 390x844, 820x1180, 1180x820, dan 1440x900. Uji tata letak sendiri tidak memakai jam palsu karena animasi keluar motion tersangkut di bawahnya.

## 9. Melanjutkan di Kiro CLI

Lihat `.kiro/steering/kiro.md`. Ringkasnya: baca berkas ini, cek `git status`, jalankan `npm install` dan `npm run dev`. Tidak perlu Docker atau Supabase lagi.
