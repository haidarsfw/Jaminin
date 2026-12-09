# Handoff Feedback Kelas Jaminin untuk Claude Code

Ditulis Rabu, 9 Desember 2026, oleh Claude Chat atas permintaan Haidar. Dokumen ini adalah balasan untuk `HANDOFF-CLAUDE-CHAT.md` yang kamu (Claude Code) tulis pada hari yang sama. Nomor bagian yang disebut "handoff-mu" merujuk ke dokumen itu.

Isinya: hasil uji Jaminin di kelas pada Selasa, 8 Desember 2026, yang sudah dirapikan dan dikonfirmasi Haidar butir demi butir, lalu dipetakan ke keadaan aplikasi sekarang. Semua 41 poin feedback wajib ditangani. Keputusan tiap poin tetap milik Haidar.

## Daftar isi

1. Aturan kerja (wajib dibaca dulu)
2. Situasi dan tenggat
3. Arahan dosen
4. Siapa yang menguji
5. Ringkasan temuan
6. Daftar kerja berurutan prioritas
7. Catatan khusus FAQ
8. Batasan yang tidak boleh dilanggar
9. Bahan yang perlu dikirim balik ke Claude Chat
10. Urutan kerja yang disarankan
11. Daftar periksa akhir
12. Lampiran: poin yang dibuang dari grid

## 1. Aturan kerja (wajib dibaca dulu)

Aturan ini datang dari Haidar dan berlaku untuk seluruh pekerjaan di dokumen ini, ditambah aturan di bagian 19 handoff-mu.

- **Selalu tanya, jangan berasumsi.** Haidar meminta: *always ask, never assume, always re-ask, recheck, reconfirm.* Hal sekecil apa pun yang belum jelas ditanyakan dulu.
- Tanyakan lewat kotak pilihan dengan rekomendasi di urutan pertama. Pertanyaan tentang tampilan disertai foto atau pratinjau, satu foto untuk satu pertanyaan, ditanyakan satu per satu.
- **Semua 41 poin wajib dibahas dengan Haidar.** Untuk tiap poin, tanyakan: dikerjakan sekarang, ditunda ke versi sungguhan, atau tidak dikerjakan. Tidak ada poin yang boleh dilewati diam-diam.
- Urutan prioritas di bagian 6 berstatus **"Usulan, perlu persetujuan"**. Haidar boleh mengubahnya.
- Bug diperbaiki tanpa perlu ditanya (aturan lama Haidar). Pengecualian: kalau setelah direproduksi ternyata yang dikeluhkan adalah perilaku yang memang dirancang, tanyakan dulu (lihat poin D2).
- Fungsi lebih dulu, tampilan sesudahnya. HP lebih dulu, lalu iPad, lalu laptop.
- Semua layanan harus gratis, kecuali domain. Layanan berbayar harus ditanyakan dulu.
- Jangan mengarang data: menu, harga, nomor WhatsApp, angka pengguna, testimoni. Kalau butuh data asli, minta ke Haidar.
- Bahasa percakapan, dokumen, catatan perubahan, dan teks aplikasi: Indonesia. Tanpa tanda pisah panjang (em dash).
- Tidak boleh ada pengunggahan versi baru selama presentasi. Tanyakan ke Haidar kapan batas akhir unggah sebelum Selasa, 15 Desember 2026.

## 2. Situasi dan tenggat

- **Selasa, 8 Desember 2026:** uji Jaminin di kelas. Teman sekelas dan dosen mencoba https://jaminin-demo.vercel.app, lalu memberi feedback.
- **Rabu, 9 Desember 2026:** feedback dirapikan di Claude Chat menjadi Feedback Grid 4 kuadran. Hasilnya dua berkas PNG dan PDF (versi warna contoh dosen dan versi warna Jaminin), masing-masing 2 halaman: grid dan daftar lengkap. Grid ini untuk pengumpulan tugas dan kemungkinan ditampilkan juga di slide presentasi expert.
- **Selasa, 15 Desember 2026:** presentasi Jaminin ke expert (Week 12, Expert Session). Sisa waktu kerja sekitar 6 hari.
- Sesudah pekerjaanmu selesai, Claude Chat akan membuat slide presentasi expert all in one. Bahan yang dibutuhkan ada di bagian 9.

**Komitmen yang sudah tertulis di grid.** Banner bawah grid berbunyi: *"4 dari 6 bertanya soal uang dan sisi tenant, dan semuanya kami jawab lisan. Perbaiki itu dulu: jawabannya harus ada di aplikasi, lewat FAQ."* Haidar sudah menyetujui kalimat ini. Artinya FAQ di aplikasi diharapkan sudah ada sebelum presentasi. Kalau Haidar akhirnya memutuskan FAQ tidak dibuat, ingatkan bahwa banner grid perlu diubah juga.

## 3. Arahan dosen

### 3.1 Feedback Grid (slide dosen "4 Kuadran")

Semua omongan hasil tester masuk ke salah satu kotak. Tulis kata-kata mereka, bukan kata "kita".

| Kuadran | Pertanyaan |
|---|---|
| LIKE | Apa yang mereka suka? (*What worked?*) |
| DISLIKE | Apa yang nggak jalan? (*What didn't work?*) |
| QUESTIONS | Apa yang bikin bingung? (*What was not understood?*) |
| IDEAS | Apa usul mereka? (*What new ideas?*) |

Dosen juga meminta feedback dikelompokkan **per kelompok**, bukan per individu. Contoh dari dosen menampilkan tiap kutipan dengan titik frekuensi ("3 dari 5 orang") dan satu kesimpulan di bawah: temuan yang paling sering disebut, lalu apa yang diperbaiki lebih dulu.

### 3.2 Presentasi ke expert (Week 12, maksimal 5 menit)

| Bagian | Waktu | Isi yang diminta dosen |
|---|---|---|
| Ide bisnis | sekitar 1 menit | Siapa customer-nya, apa masalahnya, apa solusi kalian |
| Prototype | sekitar 2 menit | Tunjukkan barangnya, peragakan cara pakainya, sebut fungsi dasarnya |
| Feedback grid | sekitar 2 menit | Dites ke siapa saja, apa yang paling sering disebut, **apa yang sudah diubah** |

Butir "apa yang sudah diubah" bergantung pada pekerjaanmu minggu ini. Karena itu setiap perubahan perlu dicatat dengan nomor poin feedback-nya.

### 3.3 Catatan arahan dosen untuk minggu depan (pesan tertulis, disampaikan Haidar)

Isi pesannya, dirapikan ejaannya saja:

- Maksimal 5 menit di depan expert. Jangan melebar, presentasikan poin-poinnya saja.
- **1 menit pertama:** jelaskan customer-nya siapa, masalah yang ada apa, dan solusi dari produk kita apa.
- **2 menit selanjutnya:** keluarkan prototipenya. Tunjukkan barangnya, tunjukkan cara pakainya, dan kasih tahu fiturnya apa saja.
- **Selanjutnya:** kasih tahu datanya, bahwa produk diambil dari data, dan data diambil dalam bentuk template. Jadi expert tinggal tanya-tanya saja.
- **Slide dibuat interaktif**, dipakai untuk presentasi, dan juga dikumpulkan sebagai assignment.

Dampaknya untuk pekerjaanmu:

- Peragaan prototipe harus muat sekitar 2 menit dan memperlihatkan fitur-fiturnya. Aplikasi harus stabil dan mudah diperagakan pada hari itu.
- Bagian data akan memakai bahan yang sudah ada: wawancara 10 mahasiswa (§16.1), template mata kuliah yang sudah diisi kelompok, dan Feedback Grid. Kalau di repo ada data atau template yang belum disebut di handoff-mu, laporkan (bagian 9).
- Slide expert yang interaktif akan dibuat Claude Chat. Kalau slide itu perlu menautkan atau menampilkan aplikasi langsung, alamat situs dan alur peragaannya harus sudah pasti sebelum presentasi.

## 4. Siapa yang menguji

Feedback diambil dari transkrip suara (speech-to-text, bercampur suara tim yang memandu) dan catatan ketikan. Tidak ada rekaman video. Setiap butir di dokumen ini sudah dikonfirmasi Haidar.

| Unit | Anggota | Catatan |
|---|---|---|
| Kelompok A | Farras, Fauziah, Wanda | |
| Kelompok B | Alex, Hanif, Axel, Ethel, Shelin | Alex dan Shelin ikut mencoba, tetapi tidak ada kutipan atas nama mereka |
| Kelompok C | Fathan, Ardo, Atmam | |
| Kelompok D | Justin, Lidwina | |
| Kelompok E | Kayleena | Mencoba sendiri |
| Dosen | Pak Rendy (Rendy Sumara) | Dosen Creativity and Innovation kelas LF86 |

Total 15 orang: 14 mahasiswa dan 1 dosen, dihitung sebagai **6 unit** (5 kelompok dan dosen). Label huruf A sampai E bersifat sementara karena nomor kelompok aslinya belum diketahui.

Penulisan di daftar: kutipan dalam tanda petik adalah kata-kata penguji apa adanya. Teks bertanda *(diringkas tim)* adalah ringkasan Haidar dari ingatan, karena kata-kata aslinya tidak tercatat.

## 5. Ringkasan temuan

Hitungan memakai unit dari 6 (A sampai E dan Dosen).

| Tema | Kuadran | Hitungan | Unit |
|---|---|---|---|
| Gampang atau praktis dipakai | LIKE | 4 dari 6 | A, B, C, D |
| Pertanyaan soal uang (cara batal, uang kembali, biaya admin, bayar cash) | QUESTIONS | 4 dari 6 | A, B, C, E |
| Pertanyaan soal sisi tenant (kantin tahu, versi pegawai, tenant baru, tutup jam 7, menu habis, mau kerja sama) | QUESTIONS | 4 dari 6 | A, B, C, E |
| Tidak perlu antre | LIKE | 2 dari 6 | A, D |
| Canggih atau otomatis | LIKE | 2 dari 6 | B, E |
| Eksekusi ke depan dan izin BINUS | QUESTIONS | 2 dari 6 | A, Dosen |
| Bantuan di aplikasi (FAQ, CS ke WA, chat, rekomendasi menu lewat AI) | IDEAS | 2 dari 6 | E, Dosen |
| Bug pemilihan jam | DISLIKE | 1 dari 6 | C |
| Menu masih sedikit | DISLIKE | 1 dari 6 | A |

Semua 16 pertanyaan sudah dijawab tim secara lisan di tempat. Aplikasinya sendiri belum menjawab, dan itulah alasan FAQ menjadi perbaikan pertama di banner grid.

## 6. Daftar kerja berurutan prioritas

Status: **Usulan, perlu persetujuan.** Urutannya mengikuti arahan Haidar: yang krusial dulu (bug), lalu usulan (ideas), lalu pertanyaan, lalu hal yang perlu dijaga (likes). Rujukan "§" adalah bagian di handoff-mu.

### Prioritas 1. Bug dan hal yang tidak jalan

**D2. "masih bug pada bagian pemilihan jam"** (Fathan, Kel. C)

- Keterangan tambahan dari Haidar: jam yang terpilih tidak sesuai dengan jam yang dipilih di **roda gulir** (lembar Ganti jam, dua kolom jam dan menit, §6.3). Istilah "roda gulir" hanya untuk catatanmu dan tidak dipakai di grid.
- Perangkat dan browser Fathan belum diketahui. Tanyakan Haidar apakah bisa ditanyakan ke Fathan.
- Kemungkinan penyebab yang perlu dibedakan:
  1. Bug sungguhan di roda gulir, misalnya posisi berhenti setelah digulir tidak sama dengan nilai yang tersimpan.
  2. Perilaku yang memang dirancang di §6.3: kalau jam yang dipilih terlalu mepet atau baru saja penuh, pilihan pindah sendiri ke jam berikutnya. Bagi penguji, ini bisa terasa seperti bug.
- Langkah: reproduksi di Safari iPhone dan Chrome Android. Kalau penyebabnya nomor 1, perbaiki langsung. Kalau nomor 2, tanyakan Haidar apakah perpindahan otomatis itu perlu diberi penjelasan yang lebih jelas di layar.

**D1. Menu masih sedikit** (Farras, Kel. A, *diringkas tim*), digabung dengan **I1**

- Konteks: Farras memesan di Mie Ayam Bangka Asen dan protes, *"mie ayam masa ini doang? di bawah saya kan ada pangsit, ada bakso"*. Di demo, pangsit dan bakso hanya berupa tambahan pada Mi Ayam (§11).
- I1, Farras: *"oh ini ada nih pangsit bakso tapi tolong tambahin mas di sininya... biar kelihatan banyak dong menunya"*. Maksudnya: tambah menu.
- Menu di demo diambil dari foto papan menu (§11). Jangan menambah menu yang tidak ada di papan menu asli. Tanyakan Haidar:
  - apakah pangsit dan bakso dijual terpisah di kantin;
  - apakah ada foto papan menu yang lebih lengkap untuk tenant lain;
  - apakah menu tambahan cukup ditandai sebagai data contoh.

### Prioritas 2. Usulan (IDEAS)

**I8. Ada FAQ** (Pak Rendy, *diringkas tim*). **Komitmen banner grid, kerjakan lebih dulu.** Rinciannya di bagian 7.

**I9. Tombol customer support di aplikasi, bisa langsung ke WA** (Pak Rendy, *diringkas tim*)

- Butuh nomor WhatsApp tim yang asli. Minta nomornya ke Haidar. Jangan memakai nomor contoh yang terlihat asli.
- Ini berbeda dari "Tombol WhatsApp ke penjual" di PRD yang sengaja tidak dibuat (§14). Yang ini menuju tim Jaminin.
- Tanyakan letaknya: di Akun, di FAQ, di Laporkan masalah, atau di beberapa tempat.

**I7. Chat CS, chat AI, dan chat pembeli dengan penjual** (Pak Rendy, *diringkas tim*; catatan asli: "icon chat")
**I11. Chat pembeli dengan penjual** (Kayleena, Kel. E, *diringkas tim*)

- Chat per pesanan termasuk fitur P1 yang belum dibuat (§14).
- Tanpa server, chat tidak bisa sampai ke orang di perangkat lain. Pilihan yang bisa ditawarkan ke Haidar:
  - chat disimulasikan di satu perangkat, seperti peragaan ganti akun Pembeli dan Penjual;
  - tombol chat diarahkan ke WhatsApp (terkait I9);
  - ditunda ke versi sungguhan dan dijelaskan saat presentasi.
- Chat AI: lihat batasan AI di bagian 8.

**I5. Rekomendasi menu untuk pembeli** (Pak Rendy, *diringkas tim*; catatan asli: "suggestion menu")
**I6. AI di aplikasi menawarkan menu sesuai menu yang tersedia di jam itu dan rentang harga, lalu langsung mengarahkan ke menunya** (Pak Rendy, *diringkas tim*)

- Yang sudah ada dan mendekati: kartu "Paling cepat diambil", deret "Siap paling cepat", tombol jeda kuliah, dan pencarian (§6.1).
- Pilihan yang bisa ditawarkan:
  - rekomendasi berbasis aturan tanpa AI, misalnya menurut jam ambil dan batas harga;
  - AI sungguhan, yang butuh layanan berbayar dan server.
- Lihat batasan AI di bagian 8. Rekomendasi tanpa AI tidak boleh diberi label AI.

**I10. Dashboard penjual: cashflow, laporan harian, bulanan, tahunan, dan ekspor laporan yang rapi** (Pak Rendy; catatan asli: "dashboard buat penjual untuk laporan cashflow dll", rinciannya *diringkas tim*)

- Yang sudah ada: Setoran hari ini dan hari-hari sebelumnya, dengan rincian penjualan, potongan, uang kembali, dan jumlah diterima (§7.3).
- Laporan bulanan dan tahunan butuh data contoh yang lebih panjang. Semua angkanya wajib berlabel data contoh (§11) dan tidak boleh dipakai sebagai data asli di presentasi.
- Tanyakan Haidar: format ekspor (PDF, Excel, atau CSV) dan isi laporan yang diinginkan.

**I2. "biaya bungkusan disesuaiin lagi deh. biasanya kan tambah seribu biaya bungkusan"** (Kayleena, Kel. E)

- Sekarang pilihan Makan di sini atau Bungkus tidak mengubah harga (§6.3).
- Ini mengubah aturan uang (§10). Tanyakan Haidar:
  - besarnya (Rp1.000 atau ditentukan tiap tenant);
  - siapa yang menerima (tenant atau Jaminin);
  - apakah ikut dikembalikan saat batal;
  - bagaimana tampil di ringkasan checkout dan di Setoran.

**I3. "kode ini kenapa nggak pakai qr aja biar lebih gampang gitu?"** (Kayleena, Kel. E). Maksudnya: penjual memindai QR pembeli saat pesanan diambil.

- PRD sempat memuat fitur ini, lalu diganti mengetik kode karena demo dijalankan di satu perangkat (§14).
- Karena data tersimpan di masing-masing perangkat (§15), pemindaian dari perangkat lain tidak akan menemukan pesanannya.
- Pilihan yang bisa ditawarkan ke Haidar:
  - tombol Pindai QR yang mengisi kode secara otomatis, dengan penjelasan batasannya;
  - tetap mengetik kode, lalu dijelaskan sebagai fitur versi sungguhan.

**I4. "tambahkan promo atau voucher"** (Justin, Kel. D)

- "Promo jam sepi" termasuk P1 yang belum dibuat (§14).
- Ini menyentuh aturan uang. Tanyakan Haidar:
  - jenis promonya;
  - siapa yang menanggung potongannya;
  - apakah cukup sebagai peragaan.

**I1. Tambah menu** (Farras, Kel. A): dibahas bersama D1 di Prioritas 1.

### Prioritas 3. Pertanyaan (QUESTIONS)

Semua pertanyaan di bawah sudah dijawab tim secara lisan di tempat. Isi jawaban lisannya tidak dicatat. Kolom "Arah" berisi usulan penanganan. Kalau arahnya FAQ, jawabannya ditanyakan ke Haidar (bagian 7).

| No | Kutipan | Siapa | Keadaan di aplikasi | Arah (usulan) |
|---|---|---|---|---|
| Q1 | "kenapa ada kuota tiap menu?" | Pak Rendy, Dosen | Kuota berlaku per jam ambil per tenant (3 pesanan), bukan per menu (§9.3). Dosen salah menangkap artinya, jadi teks "sisa X" di Beranda dan roda gulir kurang jelas. | Perjelas teks kuota di layar dan masukkan ke FAQ. Tanyakan Haidar bunyi teksnya. |
| Q2 | "kalau misalkan batalin pesanan, gimana?" | Wanda, Kel. A | Sudah ada: Batalkan pesanan selama penjual belum mulai menyiapkan (§6.5, §9.5). | FAQ. |
| Q3 | "uangnya kembali ke mana? gimana cara mas tahu kalau rekening saya?" | Kayleena, Kel. E | Di demo, pembayaran dan uang kembali hanya simulasi. Untuk versi sungguhan, jalur uang kembali bergantung pada penyedia pembayaran dan belum diputuskan (§17). | FAQ, dengan jawaban jujur dari Haidar. |
| Q4 | "biaya admin nya gmn?" | Hanif, Kel. B | Biaya layanan Rp1.000 tampil di ringkasan checkout (§6.3, §10). | FAQ. Tanyakan apakah biaya ini perlu tampil lebih awal. |
| Q5 | "apakah bisa pake cash?" | Atmam, Kel. C | Tidak ada pembayaran tunai; bayar di muka adalah inti alurnya. | FAQ. Jawaban dari Haidar. |
| Q6 | "menu yang sudah abis disuatu tenant apakah bakal langsung ke update?" | Atmam, Kel. C | Sudah ada: tanda Habis dan pilihan menu habis setelah dibayar (§6.2, §6.5, §7.1). Di demo hanya berlaku di satu perangkat (§15). | FAQ. |
| Q7 | "nanti kira-kira yang punya kantin bakal tahu gak, bakal ada sistem begini?" | Fauziah, Kel. A | Sudah ada: akun Penjual dengan bunyi pesanan baru (§7.1). | FAQ. Pertimbangkan memperagakan sisi Penjual lebih awal saat demo. |
| Q8 | "lu gak ada website versi buat pegawainya? si yang di kantin" | Kayleena, Kel. E | Sudah ada: akun Penjual (§5). | FAQ. Tanyakan apakah tiga peran di halaman Masuk perlu dijelaskan lebih jelas. |
| Q9 | "apakah tenant yang baru bisa pake jaminin?" | Hanif, Kel. B | Sebagian ada: Tim Jaminin menyetujui pendaftar (§8), tetapi formulir pendaftaran oleh penjual belum ada (§14). | FAQ. Tanyakan apakah perlu jalur "Daftar jadi penjual". |
| Q10 | "gimana tenant yg jam 7 sudah tutup" | Ethel, Kel. B | Di demo, tenant buka 24 jam atas keputusan Haidar (§9.1). PRD memuat jadwal buka mingguan (§14). | FAQ. Tanyakan apakah jam buka per tenant perlu ditampilkan. |
| Q11 | "paling kerja sama sama si stand-nya ini, mau apa enggak" | Wanda, Kel. A | Soal bisnis. Belum ada tenant yang diwawancarai (§16.1, §17). | Bahan jawaban presentasi. Tanyakan apakah perlu masuk FAQ. |
| Q12 | "izin sama binus-nya, boleh apa enggak" | Wanda, Kel. A | Soal bisnis. Izin pengelola dan kampus belum ada (§17). | Bahan jawaban presentasi. |
| Q13 | "skeptis nya cara jalan nya kedepannya gmn" | Pak Rendy, Dosen | Soal kelayakan eksekusi. Kemungkinan besar juga ditanyakan expert. | Bahan jawaban presentasi. |
| Q14 | "apakah bisa nyambung ke vending machine" | Axel, Kel. B | Di luar lingkup. | Dijawab lisan. Tanyakan Haidar apakah perlu disebut di FAQ. |
| Q15 | "ini kira-kira nanti mahasiswa doang atau dosen bisa?" | Wanda, Kel. A | Sudah ada: akun Pembeli untuk mahasiswa, dosen, dan staf (§5). | FAQ. |
| Q16 | "terus kalau misalkan terlalu ketumpuk gimana?" | Wanda, Kel. A | Sudah ada: kuota per jam ambil dan tutup sementara (§7.1, §9.3). | FAQ. |

### Prioritas 4. Yang disukai dan harus dijaga (LIKE)

Bagian ini tidak perlu dikerjakan, tetapi setiap perubahan di atas **tidak boleh merusaknya**. Kalau sebuah perubahan berisiko membuat aplikasi lebih rumit, tanyakan Haidar dulu.

| No | Kutipan | Siapa | Yang dijaga |
|---|---|---|---|
| L1 | "praktis, instan, tidak perlu antri" | Justin, Kel. D | Alur pesan yang singkat (5 ketukan, §16.3) |
| L2 | "praktis" | Lidwina, Kel. D | Sama |
| L3 | "kayak ini gampang sih... tinggal ngambil kan" | Wanda, Kel. A | Alur ambil dengan kode |
| L4 | "bagus penggunaan interaktif dan gampang" | Atmam, Kel. C | Interaksi dan gerak yang halus |
| L5 | "sudah jadi apps jadi gampang penggunaan" | Ethel, Kel. B | Rasa aplikasi sungguhan (PWA) |
| L6 | "namanya kayak pre-order gitu... jadi kita udah reserve tempat, karena takut ngantri" | Wanda, Kel. A | Konsep pesan dulu, ambil tanpa antre |
| L7 | "bayar lengkap. lengkap pakai qris, ovo, dana, shopee pay, pay later" | Wanda, Kel. A | Daftar metode bayar |
| L8 | "jadi semua udah otomatis seamless" | Kayleena, Kel. E | Pesanan langsung diterima tanpa campur tangan |
| L9 | "suka, gue sudah bagus dan sukses" | Fathan, Kel. C | Keadaan umum |
| L10 | "ada notif pesanan sudah bisa di ambil" | Ardo, Kel. C | Kabar "Siap diambil" |
| L11 | "canggih bgt jujurr" | Hanif, Kel. B | Keadaan umum |
| L12 | Suka tampilan keseluruhan: clean, rapi (*diringkas tim*) | Pak Rendy, Dosen | Tampilan yang bersih. Jangan menambah keramaian. |

## 7. Catatan khusus FAQ

- Haidar ingin FAQ yang benar-benar *frequently asked*: pertanyaan yang memang sering muncul, bukan pertanyaan yang langka. **Kamu yang mengusulkan daftar pertanyaannya, Haidar yang menjawab.**
- Jangan menulis jawaban sendiri. Tanyakan jawaban tiap pertanyaan ke Haidar, lalu tunjukkan teks finalnya untuk disetujui.
- Sumber usulan pertanyaan: kolom "Arah = FAQ" di Prioritas 3. Tema uang dan sisi tenant wajib tercakup, karena itu yang dijanjikan banner grid.
- Batasan demo (§15) perlu dijawab terus terang di FAQ, misalnya bahwa pembayaran masih simulasi. Bunyi kalimatnya tetap ditanyakan ke Haidar.
- Tanyakan juga ke Haidar: letak FAQ (Akun, Beranda, halaman Masuk, atau beberapa tempat), apakah FAQ juga tersedia untuk akun Penjual, dan hubungannya dengan tombol CS (I9).

## 8. Batasan yang tidak boleh dilanggar

- **Tanpa server (§15).** Data tersimpan di masing-masing perangkat. Fitur yang butuh orang lain di perangkat lain (chat sungguhan, pemindaian QR lintas perangkat, kuota bersama) berarti server lagi. Itu perubahan besar yang harus diputuskan Haidar, bukan perbaikan kecil untuk seminggu.
- **AI.** AI sungguhan butuh layanan berbayar dan server, yang bertentangan dengan aturan "semua layanan gratis" dan keputusan demo tanpa server. Tawarkan pilihan ke Haidar: tidak dibuat, dibuat versi aturan tanpa AI, atau Haidar menyetujui layanan berbayar. Apa pun pilihannya, **jangan memberi label AI pada fitur yang tidak memakai AI.**
- **Data contoh (§11).** Harga, lama menyiapkan, kuota, dan angka laporan adalah contoh dan harus tetap berlabel. Menu baru hanya dari sumber asli yang diberikan Haidar.
- **Aturan uang (§10).** Biaya bungkus, promo, dan perubahan biaya lain ditanyakan dulu. Setelah disetujui, pastikan uji aturan (78 uji di §18.1) diperbarui dan tetap lulus.
- **Pengunggahan.** Versi baru tidak boleh gagal dan tidak boleh diunggah selama presentasi (§13, §19).

## 9. Bahan yang perlu dikirim balik ke Claude Chat

Sesudah pekerjaan selesai, Claude Chat akan membuat slide presentasi expert all in one yang interaktif (ide bisnis, prototype, data dan feedback grid; lihat bagian 3.2 dan 3.3). Siapkan bahan berikut dalam satu berkas `LAPORAN-UNTUK-CLAUDE-CHAT.md`, ditambah satu folder foto layar. Tanyakan Haidar letak simpannya.

1. **Tabel perubahan per nomor poin (D1 sampai I11, Q1 sampai Q16):** dikerjakan, ditunda, atau tidak dikerjakan, beserta alasan singkat. Ini menjadi bahan butir "apa yang sudah diubah".
2. **Foto layar sebelum dan sesudah** untuk setiap perubahan yang terlihat, di ukuran HP. Paling penting: perbaikan pemilihan jam, FAQ, teks kuota, dan tombol CS kalau dibuat.
3. **Isi FAQ final** (pertanyaan dan jawaban yang disetujui Haidar).
4. **Usulan alur peragaan prototype sekitar 2 menit:** urutan layar, akun yang dipakai, dan kapan ganti akun. Tambahkan daftar fungsi dasar yang disebut saat peragaan.
5. **Foto layar terbaru tiap peran** di HP: Beranda, halaman tenant, Checkout, tiket kode ambil, papan pesanan Penjual, Setoran, dan Ringkasan Tim Jaminin. Tambahkan satu foto laptop atau iPad kalau ada.
6. **Alamat situs final**, waktu unggah terakhir, dan batas akhir unggah sebelum presentasi.
7. **Status butir yang belum terbukti** (§18.2) yang sudah dicek Haidar di perangkat asli.
8. **Hal yang sengaja tidak diubah beserta alasannya**, sebagai bahan menjawab pertanyaan expert (misalnya chat, AI, dan pembayaran sungguhan).
9. **Pilihan poster proyektor** (A atau B) kalau Haidar sudah memilih.
10. **Daftar fitur yang akan disebut saat peragaan**, dengan urutan yang sama seperti alur di nomor 4 (arahan dosen: "kasih tahu fiturnya apa saja").
11. **Data dan template yang menjadi dasar produk** dan ada di repo atau diketahui darimu: hasil wawancara 10 mahasiswa, PRD, dan berkas lain. Sebutkan letak berkasnya. Jangan membuat data baru (bagian 3.3).
12. **Bahan lain yang menurutmu dibutuhkan** untuk slide, misalnya logo dalam format gambar, kode warna, dan nama huruf. Tanyakan Haidar sebelum menyertakannya.

Jangan menyertakan angka pengguna, testimoni, atau data tenant yang tidak asli (§16.1).

## 10. Urutan kerja yang disarankan

Status: **Usulan, perlu persetujuan.**

1. Baca dokumen ini dan handoff-mu sendiri. Ringkas pemahamanmu ke Haidar, lalu tanyakan batas akhir unggah sebelum presentasi.
2. Bahas semua 41 poin dengan Haidar, mengikuti urutan prioritas di bagian 6. Catat keputusan tiap poin.
3. Perbaiki bug D2.
4. Tangani D1 dan I1 sesuai keputusan Haidar.
5. Buat FAQ (I8) dan tombol CS (I9) sesuai keputusan Haidar.
6. Kerjakan usulan lain yang disetujui.
7. Kerjakan perbaikan dari pertanyaan, misalnya teks kuota (Q1), kalau disetujui.
8. Uji ulang: uji aturan, uji ujung ke ujung di HP, iPad, dan laptop, lalu minta Haidar mengecek di perangkat asli.
9. Unggah sebelum batas akhir, lalu tidak ada unggahan lagi sampai presentasi selesai.
10. Susun bahan di bagian 9.

## 11. Daftar periksa akhir

- [ ] Semua 41 poin punya keputusan tertulis dari Haidar.
- [ ] Bug D2 sudah direproduksi, diketahui penyebabnya, dan diperbaiki atau dijelaskan.
- [ ] FAQ ada di aplikasi (atau Haidar sudah diingatkan bahwa banner grid perlu diubah).
- [ ] Tidak ada menu, harga, nomor, atau angka yang dikarang.
- [ ] Tidak ada fitur tanpa AI yang diberi label AI.
- [ ] Hal yang disukai penguji (Prioritas 4) tetap utuh.
- [ ] Uji aturan dan uji ujung ke ujung lulus.
- [ ] Versi final terunggah sebelum batas akhir.
- [ ] Bahan untuk Claude Chat (bagian 9) lengkap.

## 12. Lampiran: poin yang dibuang dari grid

Poin berikut ada di transkrip, tetapi dibuang dari grid atas keputusan Haidar. Dicatat di sini supaya tidak ada konteks yang hilang. Jangan dikerjakan kecuali Haidar meminta.

| Kutipan | Alasan dibuang |
|---|---|
| "ini maksudnya sisa tiga?" (Wanda) | Pertanyaan tanpa konteks saat mencoba demo |
| "kalau lu gak ada dijelasin tuh" | Diabaikan atas keputusan Haidar |
| "gak ada notifnya... masa saya harus pencet dulu?" | Bercanda |
| "gua mau pakai bca... gua buka bca ya, bentar" (Wanda) | Hanya mencoba; tim menjelaskan bahwa pembayaran masih simulasi |
| "oh ini buat admin ya?" | Bukan pertanyaan |
| "kayaknya punya kita paling niat deh" | Penguji membandingkan dengan proyek kelompoknya sendiri |
| "chat, chat, chat, chat" | Salah dengar dari speech-to-text |
