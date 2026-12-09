# Jaminin

Aplikasi web untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi: pilih jam ambil tiap 5 menit, bayar di muka, ambil sendiri tanpa antre. Proyek Kelompok 2 (Haidar Shofwan Bani, Abdul Azis, Dafi Ardian Pasha, Muhammad Evan Maulana Rifqi). Demo prototipe: Selasa pagi, 1 Desember 2026.

Acuan utama: `docs/PRD.md`. Kalau ada yang tidak tercakup PRD, tanyakan ke Haidar.

## Status

- Sejak 28 November 2026, atas keputusan Haidar, Jaminin menjadi demo prototipe tanpa server dan tanpa database. Semua aturan berjalan di browser (`src/demo`), data disimpan di localStorage, dibuat ulang tiap hari dengan pesanan Pembeli yang masih berjalan ikut terbawa, dan bisa di-reset dari halaman Akun.
- Urutan kerja yang diminta Haidar: sistem, alur, dan semua hal selain tampilan diaudit dan dirapikan dulu (`docs/audit-sistem.md`), baru perombakan tampilan gaya superapp. Keputusan desain tercatat di `PRODUCT.md` dan `docs/usulan/`.
- Hosting: Vercel (`vercel.json`) sebagai PWA statis. Proyek Supabase dan Cloudflare lama tidak dipakai lagi oleh aplikasi.
- Posisi terakhir: lihat `HANDOFF.md` bagian "Posisi kerja terakhir" dan riwayat commit.

## Aturan kerja

1. Selalu bertanya, jangan berasumsi, sekecil apa pun. Pakai kotak pertanyaan pilihan dengan rekomendasi di urutan pertama, dan sertakan pratinjau atau foto untuk setiap pertanyaan tentang tampilan. Keputusan kecil yang terpaksa diambil ditandai "Usulan, perlu persetujuan" di dokumen.
2. Bahasa percakapan dan dokumen: Indonesia. Pesan commit: Indonesia.
3. Plan file dan dokumen ditulis dengan kalimat utuh, tidak dalam gaya "caveman".
4. Semua layanan harus gratis, kecuali domain. Tanyakan dulu sebelum menambah layanan apa pun yang berbayar atau bisa menimbulkan tagihan.
5. Fungsi lebih dulu dengan tampilan rapi dan sederhana. Haidar sendiri yang memoles tampilan setelah semua fungsi benar. Tampilan ditandai "Draf tampilan".
6. Prioritas: P0 wajib sempurna sebelum P1 dikerjakan. Urutan P1 ada di `docs/PRD.md` bagian 22.
7. HP lebih dulu, lalu iPad, lalu laptop, dengan kenyamanan yang sama di ketiganya.
   Browser yang diuji hanya Chrome, Safari, dan browser berbasis Chromium (keputusan Haidar, 5 Desember 2026). Firefox tidak perlu diuji.
8. Commit sesering mungkin setelah setiap bagian selesai, karena container sesi bisa dimulai ulang.

## Skill

- Skill antislop (`antislop`, `antislop-copywriting`, `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, `antislop-code`) dipakai otomatis sesuai jenis pekerjaan, tanpa bertanya mode. Laporan PASS/FAIL Delivery Gate hanya ditampilkan untuk hasil website, aplikasi, atau UI.
- Skill desain dipakai bersamaan. Kalau bertentangan, urutan yang menang: antislop, lalu `impeccable`, lalu `design-taste-frontend` (taste-skill), lalu `frontend-design`. `redesign-existing-projects` dipakai saat tampilan dirombak.
- Database dan Supabase (`supabase`, `supabase-postgres-best-practices`): tidak dipakai di demo tanpa database.
- React: `vercel-react-best-practices` dan `vercel-composition-patterns`. Tinjauan UI: `web-design-guidelines`.
- Hosting: Vercel (konektor Vercel). Skill `cloudflare`, `wrangler`, dan `workers-best-practices` tidak dipakai lagi.
- Uji di browser: `webapp-testing` (butuh paket Python `playwright`; Chromium tersedia di `/opt/pw-browsers`).
- Dokumentasi pustaka: Context7 lewat `npx ctx7@latest library` dan `npx ctx7@latest docs` (aturan di `.claude/rules/context7.md`). Jangan mengandalkan ingatan untuk API pustaka.
- Daftar sumber dan hash skill ada di `skills-lock.json`.

## Rahasia dan akun

- Tidak ada kunci rahasia di repo atau di kode aplikasi: service role atau secret key Supabase, kunci VAPID privat, Sandi Aplikasi Gmail, Client Secret Google, token, dan API key.
- Konfigurasi publik (URL Supabase, publishable key, kunci VAPID publik, DSN Sentry) boleh di-commit di file env.
- Jangan pernah meminta pengguna menempel kunci di chat. Rahasia disimpan sebagai rahasia lingkungan sesi cloud: `CONTEXT7_API_KEY`, dan kalau konektor Supabase tidak tersedia, `SUPABASE_ACCESS_TOKEN` serta `SUPABASE_DB_PASSWORD`.
- Semua akun layanan dimiliki Gmail khusus Jaminin. Panduannya di `docs/PANDUAN-AKUN.md`.
- Email pribadi tidak ditulis di repo. Admin pertama dipasang lewat perintah sekali jalan di database.

## GitHub

- Branch kerja dan branch utama: `claude/adoring-brown-y5df83`. Tidak membuat Pull Request kecuali diminta.
- Push: `git push -u origin claude/adoring-brown-y5df83`, ulangi dengan jeda 2, 4, 8, 16 detik kalau gagal karena jaringan.
- Di container cloud, `GH_TOKEN` dan `GITHUB_TOKEN` ditolak API publik GitHub. Untuk mengunduh dari GitHub publik, jalankan perintah tanpa variabel itu, contoh `env -u GH_TOKEN -u GITHUB_TOKEN <perintah>`.

## Techstack

Vite 8, React 19, TypeScript 6.0.3 (bukan 7, karena typescript-eslint belum mendukung), TanStack Router, Tailwind CSS 4, vite-plugin-pwa (service worker sendiri di `src/sw.ts`, semua berkas dan foto disimpan untuk tanpa sinyal), Motion, qrcode.react, glisse 0.6.0 (menu bawah dan tombol kaca), ikon khusus Jaminin di `src/components/icons.tsx`, huruf Plus Jakarta Sans untuk isi dan Bricolage Grotesque untuk judul serta angka besar (keduanya lewat Fontsource, versi dikunci). Mesin aturan murni TypeScript di `src/demo` (`rules.ts`, `engine.ts`, `store.ts`, `seed.ts`). Uji: Vitest (`tests/unit`) dan Playwright (`tests/e2e`, ukuran HP, iPad, laptop). Rincian lama berbasis Supabase di `docs/PRD.md` bagian 16 tidak berlaku untuk demo ini.

## Aturan domain yang paling mudah salah

- Semua aturan jam memakai WIB. Jam ambil tiap 5 menit, hanya hari ini atau besok.
- Jam tercepat = sekarang + 5 menit batas bayar + batas waktu pesan penjual + lama menyiapkan menu terlama, dibulatkan ke kelipatan 5 menit berikutnya.
- Kuota per pesanan per jam ambil, dikunci di database saat pesanan dibuat.
- Status lunas hanya berubah lewat simulasi bayar di mesin demo (`payOrder`), tidak pernah ditandai oleh penjual.
- Uang dalam rupiah bulat. Biaya layanan Rp1.000 dari pembeli, potongan Rp1.000 dari penjual, keduanya tidak berlaku untuk pesanan batal.
- Biaya bungkus diatur tiap tenant (Rp0 sampai Rp5.000, bawaan Rp1.000), ditagih sekali per pesanan Bungkus, masuk ke bagian penjual, dan dikunci di pesanan saat dibuat.
- Promo jam sepi: satu per tenant, persen atau rupiah, untuk jam ambil dari jam mulai sampai sebelum jam selesai. Potongan ditanggung penjual, dikunci di pesanan saat dibuat, dan tidak berubah saat jam ambil digeser.

## Menjalankan proyek

- `npm install`, lalu `npm run dev`, buka http://localhost:5173. Tidak perlu `.env`, Docker, atau akun layanan apa pun.
- Pemeriksaan: `npm run typecheck`, `npm run lint`, `npm test` (uji unit), `npm run test:e2e` (uji ujung ke ujung di HP, iPad, laptop, masing-masing di Chrome dan Safari). Satu mesin saja: `--project=hp --project=ipad --project=laptop` untuk Chrome, `--project=hp-safari --project=ipad-safari --project=laptop-safari` untuk Safari.
- Build dan cek PWA: `npm run build`, lalu `npx vite preview`.
- Deploy: Vercel membaca `vercel.json` (build `npm run build`, keluaran `dist`, semua alamat diarahkan ke `index.html`).

## Catatan lingkungan

- Di container cloud Claude, Chromium bawaan Playwright tidak cocok versinya. Jalankan uji dengan `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test --trace off`.
- WebKit (mesin Safari) di container cocok dengan Playwright proyek (1.56.1, `/opt/pw-browsers/webkit-2215`), jadi proyek `*-safari` jalan tanpa pengaturan tambahan. Untuk skrip lepas, pakai `require('/home/user/Jaminin/node_modules/playwright')`, bukan Playwright global.
- WebKit 26 mogok kalau `document.getAnimations()` dipanggil selagi atau sesaat setelah transisi pindah halaman. Di uji dan kode aplikasi, baca animasi lewat elemen (`document.body.getAnimations({ subtree: true })`).
- Jangan menjalankan `npm audit fix --omit=dev`: perintah itu ikut membuang paket pengembangan dari `node_modules`. Pakai `npm audit fix` biasa lalu `npm install`.
