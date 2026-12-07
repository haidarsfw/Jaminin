# Checklist demo 8 Desember 2026

Urutan kerja: A dulu, lalu B, lalu C. Status: **Belum**, **Sedang**, atau **Siap dicek** (sudah lolos uji otomatis, tinggal dicek Haidar di HP).

## Sebelum demo (pagi 8 Desember)

- [ ] Perbarui PWA di setiap perangkat: buka Jaminin dan tunggu sekitar satu menit. Sejak 7 Desember malam, versi baru langsung aktif dan halaman dimuat ulang sendiri sekali, jadi tombol Pasang versi baru di Akun sudah tidak ada. Perangkat yang masih memakai kode sebelum perbaikan ini perlu sekali muat ulang paksa (atau tutup penuh aplikasinya lalu buka lagi). Jangan deploy selama demo berlangsung, karena perangkat yang terbuka akan memuat ulang sendiri saat versi baru masuk.
- [ ] Reset demo dari Akun supaya pesanan, keranjang, dan pilihan terakhir dari latihan hilang.

## A. Perbaikan dasar (prioritas)

- [ ] 1. Pindah tab Beranda, Pesanan, Akun mulus, tanpa kedip, posisi gulir tiap tab tetap. **Siap dicek** (pita biru langsung berganti, isi memudar masuk; tidak ada lagi dua halaman bertumpuk)
- [ ] 2. Kepala halaman tidak buram saat diam. **Sedang** (di PWA: hapus ikon Jaminin dari layar utama lalu pasang ulang dari Safari)
- [ ] 3. Foto cepat tampil, tidak lama kosong. **Sedang**
- [ ] 4. Semua animasi halus, tidak kaku, tidak patah (lembar, rincian menu, tombol, angka). **Belum**
- [ ] 5. Ketuk filter kategori di halaman tenant tidak memindahkan posisi layar. **Siap dicek** (chip kini menyaring di tempat, ada chip Semua)
- [ ] 6. Tombol back HP kembali tanpa memuat ulang, di posisi gulir terakhir. **Siap dicek** (gestur back tidak lagi memutar animasi kedua)
- [ ] 7. Kembali dari aplikasi lain ke PWA tanpa memuat ulang dan tanpa layar hitam. **Siap dicek** (kalau iOS tetap menutupnya karena memori penuh, layar awal biru tua dan posisi gulir dipulihkan)
- [ ] 8. Tidak bisa zoom, pilih teks, klik kanan, atau tahan foto. **Siap dicek**
- [ ] 9. Gulir sampai dasar halaman tidak memunculkan keranjang atau membesarkan menu. **Siap dicek**
- [ ] 10. Deploy Vercel selalu berhasil. **Dijaga tiap push**
- [ ] 22. iPad dan laptop: tidak ada kedip blur saat kembali dari detail pesanan atau saat klik Bayar sekarang. **Siap dicek** (menu samping tanpa blur, isi tidak bergeser, dua halaman tidak lagi tumpang tindih)
- [ ] 23. Baris Siap di kartu tenant dan harga di kartu menu sejajar di semua kartu. **Siap dicek**
- [ ] 24. Tema gelap: latar halaman kembali arang (#07090d) sesuai DESIGN.md, jadi kartu terangkat dan bilah chip tenant tidak lagi berupa pita hitam. **Siap dicek**
- [ ] 26. Menu samping yang diciutkan (dan rel iPad tegak) hanya ikon, tanpa teks. **Siap dicek**
- [ ] 27. Pilihan Urutkan di Beranda dan Status di laporan tim memakai pil meluncur, bukan kotak pilihan bawaan browser. **Siap dicek**

## Alur semua peran

- [ ] 11. Pembeli: tenant, menu, pilihan, keranjang, jam ambil, bayar, kode ambil, geser jam sekali, pengingat, Kalender. **Siap dicek**
- [ ] 12. Penjual: pesanan baru berbunyi, siapkan, siap diambil, serahkan dengan kode, tutup sementara, menu habis. **Siap dicek**
- [ ] 13. Tim: ringkasan, laporan, uang kembali. **Siap dicek**
- [ ] 14. Pasang PWA di iPhone, iPad, Mac, Windows, dan tetap jalan sebagai web biasa. **Siap dicek**
- [ ] 15. Teks jelas, tidak mepet, tidak terpotong di HP, iPad, laptop. **Siap dicek**
- [ ] 16. Chrome dan Safari, tema terang dan gelap. **Siap dicek**

## B. Visual (ditanya dulu dengan foto atau video)

- [ ] 17. Roda jam dua kolom di lembar Ganti jam. **Siap dicek**
- [ ] 18. Kotak centang untuk Minta alat makan, sakelar ringkas netral untuk sakelar biasa, kaca hanya untuk pengaturan. **Siap dicek**
- [ ] 19. Pertanyaan terbuka: ikon PayLater, kartu uji 0002. **Belum**
- [ ] 25. Tiket kode ambil dan layar Tunjukkan ke penjual seperti karcis kertas (disetujui Haidar 7 Desember, foto `docs/usulan/tiket-sebelum-sesudah.png`), tanpa ikon perbesar. **Siap dicek**

## C. Tambahan (setelah A dan B)

- [ ] 20. Pilihan terakhir: jam ambil, pilihan menu, catatan per tenant. Bungkus dan alat makan tidak diingat. **Siap dicek** (pesan sekali dengan pilihan dan catatan, lalu pesan lagi dari tenant yang sama)
- [ ] 21. Lebih banyak animasi, logo layar memuat dengan jarum jam berputar. **Logo memuat siap dicek** (layar awal saat PWA dibuka); animasi lain masih dikerjakan
