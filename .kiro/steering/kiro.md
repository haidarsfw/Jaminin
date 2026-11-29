# Jaminin di Kiro CLI

Berkas ini melengkapi `CLAUDE.md` (dimuat otomatis lewat `.kiro/steering/claude.md`) dan aturan Context7 (`.kiro/steering/aturan-claude/`). Isinya hanya hal yang berbeda saat Jaminin dikerjakan dengan Kiro CLI di laptop Haidar, bukan di container cloud Claude.

## Awal setiap sesi

1. Baca `HANDOFF.md` sampai habis sebelum menyentuh kode. Bagian 8 berisi posisi kerja terakhir.
2. Cek `git status` dan `git log --oneline -10`.
3. `npm install`, lalu `npm run dev`. Demo tidak memakai server, database, Docker, atau Supabase.

## Cara bekerja

- Selalu bertanya kalau ragu, jangan berasumsi (`CLAUDE.md` aturan 1). Pertanyaan berupa pilihan dengan rekomendasi di urutan pertama.
- Haidar mengizinkan eksekusi langsung untuk keputusan yang sudah tercatat. Tetap tanyakan dulu untuk hal yang bisa menimbulkan biaya, menghapus data sungguhan, atau mengubah aturan uang.
- Balasan chat: bahasa Indonesia, kalimat utuh, bahasa awam. Mode caveman Claude tidak dipakai.
- Alat yang dipakai hanya yang dibutuhkan Jaminin: skill proyek di `.kiro/skills`, antislop, Context7 lewat `npx ctx7`, git dan `gh`, serta MCP di `.kiro/settings/mcp.json`.

## Antislop

Dipakai otomatis sesuai jenis pekerjaan, tanpa menunggu diminta dan tanpa bertanya mode:

- Teks (dokumen, README, teks di halaman): antislop dan antislop-copywriting.
- Tampilan (halaman, komponen, gaya): antislop, antislop-ui, antislop-human, dan antislop-layoutmobile, ditambah antislop-copywriting untuk teksnya.
- Kode: antislop dan antislop-code, ditambah skill tampilan di atas kalau kodenya membuat tampilan.
- Pertanyaan singkat: cukup jawab tanpa pola tulisan AI seperti tanda pisah panjang, kata promosi kosong, dan basa-basi.

Laporan PASS/FAIL Delivery Gate hanya ditampilkan untuk hasil tampilan. Pasangan warna dicek dengan alat MCP `check_contrast` (server `antislop-contrast`), atau `python3 .kiro/skills/antislop-human/contrast-check.py "#FFFFFF" "#777777"`.

Di laptop Haidar, keenam skill antislop berupa tautan dari `.kiro/skills/antislop*` ke `~/.agents/skills`. Tautan itu dan `.kiro/settings/` tidak di-commit (dikecualikan lewat `.git/info/exclude`) karena menunjuk ke berkas di luar repo.

## Bagian `CLAUDE.md` dan `HANDOFF.md` yang tidak berlaku di laptop ini

- `GH_TOKEN`, `GITHUB_TOKEN`, dan `env -u GH_TOKEN -u GITHUB_TOKEN`: git dan `gh` memakai login akun haidarsfw di Keychain.
- Konektor Supabase dan Sentry tidak dipakai lagi oleh demo.

## Lingkungan lokal

- Chromium Playwright ada di `~/Library/Caches/ms-playwright` (bukan `/opt/pw-browsers`), jadi `PLAYWRIGHT_CHROMIUM_PATH` tidak perlu diisi. Paket Python `playwright` 1.56.0 terpasang untuk skill `webapp-testing`.
- Deploy ke Vercel lewat konektor Vercel atau `npx vercel` yang sudah login. Jangan menulis token di repo.

## Commit

Pesan commit bahasa Indonesia, diakhiri baris:

```
Dibuat-dengan: Kiro CLI (Claude Opus 5.5)
```
