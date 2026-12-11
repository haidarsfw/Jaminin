# Jaminin

Demo prototipe aplikasi pesan makanan dan minuman dari tenant kantin BINUS @Bekasi. Pembeli memilih jam ambil tiap 5 menit, membayar di muka (simulasi), lalu mengambil sendiri dengan kode tanpa antre. Penjual menerima pesanan per jam ambil, dan tim Jaminin menyetujui penjual baru serta menangani laporan.

Acuan produk ada di `docs/PRD.md`. Hasil audit sistem dan alur ada di `docs/audit-sistem.md`. Catatan serah terima untuk agen atau pengembang berikutnya ada di `HANDOFF.md`.

## Cara kerja demo

- Tanpa server dan tanpa database. Semua aturan berjalan di browser, dan data demo disimpan di perangkat (localStorage).
- Data contoh dibuat ulang setiap hari. Pesanan Pembeli yang sudah dibayar untuk hari ini atau besok ikut terbawa. Tombol Reset demo ada di halaman Akun.
- Tiga akun demo dipilih di halaman Masuk dan bisa diganti sekali ketuk: Pembeli, Penjual, dan Tim Jaminin.
- Pembayaran memakai QR dan kode bertanda simulasi dengan tombol Bayar sekarang. Tidak ada uang sungguhan.
- Setelah dibuka sekali, aplikasi tetap jalan tanpa sinyal, termasuk foto menu.

## Menjalankan di laptop

Butuh Node.js 22.12 atau lebih baru dan Git.

```bash
git clone https://github.com/haidarsfw/Jaminin.git
cd Jaminin
git checkout claude/adoring-brown-y5df83
npm install
npm run dev
```

Buka http://localhost:5173. Untuk melihat tampilan HP di laptop, buka DevTools di Chrome (F12, atau Cmd+Option+I di Mac), tekan Toggle device toolbar (Ctrl+Shift+M, atau Cmd+Shift+M di Mac), lalu pilih ukuran 390 x 844.

## Perintah lain

- `npm run typecheck`, `npm run lint`, `npm test`: pemeriksaan kode dan uji unit aturan.
- `npm run test:e2e`: uji ujung ke ujung di ukuran HP, iPad, dan laptop.
- `npm run build`, lalu `npx vite preview`: mencoba hasil build, termasuk PWA.

## Deploy

Versi online: https://jaminin-demo.vercel.app (proyek Vercel `jaminin-demo`). Setiap push ke cabang `claude/adoring-brown-y5df83` otomatis memperbarui situs.

Vercel membaca `vercel.json`: build `npm run build`, keluaran `dist`, dan semua alamat diarahkan ke `index.html`. Kabar di luar aplikasi dan pemasangan ke layar utama HP butuh alamat HTTPS, jadi dicoba di versi online.

## Foto

Foto menu adalah foto stok berlisensi bebas dari Unsplash dan Pexels, ditambah foto domain publik (CC0) dari StockSnap, Flickr, rawpixel, dan WordPress Photo Directory untuk menu tambahan Desember. Bukan foto asli tenant. Foto Telur Balado oleh Gary Soup di Flickr memakai lisensi CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/). Nama fotografer dan tautan semua foto ada di `src/demo/photos.ts`.
