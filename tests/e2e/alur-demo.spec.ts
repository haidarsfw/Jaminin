import { expect, test } from '@playwright/test'
import { buka, login, noHorizontalScroll, openTenant, switchAccount, watchErrors } from './bantuan'

// Naskah demo di satu perangkat: pembeli memesan dan membayar, penjual menyiapkan dan menyerahkan dengan kode ambil,
// pembeli melihat pesanan selesai, lalu tim melihat ringkasan.
test('pesan, bayar, siapkan, serahkan dengan kode ambil', async ({ page }) => {
  const errors = watchErrors(page)
  await login(page, 'Pembeli')
  await expect(page.getByRole('heading', { name: 'Mau makan apa di jeda nanti?' })).toBeVisible()
  await noHorizontalScroll(page)

  await openTenant(page, 'Mama Bento')
  await page.getByRole('button', { name: /^Chicken Katsu/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Chicken Katsu' })
  await dialog.getByRole('button', { name: 'Tambah', exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp50.000' }).click()
  await noHorizontalScroll(page)

  await page.getByRole('link', { name: /Keranjang \(2\)/ }).click()
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
  await expect(page.getByText('Biaya layanan')).toBeVisible()
  await expect(page.getByRole('button', { name: /Ganti jam$/ })).toHaveAccessibleName(/^(Hari ini|Besok) \d\d\.\d\d, sisa \d dari \d pesanan\. Ganti jam$/)
  await page.getByText('Minta alat makan').click()
  await page.getByLabel('Nama pengambil').fill('Haidar')
  await page.getByLabel(/Catatan untuk penjual/).fill('Saus dipisah')
  await noHorizontalScroll(page)
  await page.getByRole('button', { name: 'Bayar Rp51.000' }).click()

  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()
  await expect(page.getByText('QR simulasi, bukan QRIS sungguhan.')).toBeVisible()
  await expect(page.getByRole('timer')).toContainText(/Sisa waktu bayar [45]:\d\d/)
  await page.getByRole('button', { name: 'Bayar sekarang Rp51.000' }).click()

  const kode = (await page.getByTestId('kode-ambil').textContent())!.trim()
  expect(kode).toMatch(/^[A-Z2-9]{4}$/)
  // Riwayat contoh juga berisi pesanan Mama Bento yang selesai, jadi pesanan ini dikenali dari nomornya.
  const nomor = (await page.getByRole('heading', { name: /^Mama Bento #\d{3}$/ }).textContent())!.match(/#\d{3}/)![0]
  await noHorizontalScroll(page)

  // Penjual: notifikasi pesanan baru ditandai titik di tombol akun.
  await switchAccount(page, 'Penjual')
  await expect(page.getByRole('alert').getByText('1 pesanan baru')).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Tenant yang dikelola' })).toHaveValue('mama-bento')
  await page.getByRole('alert').getByRole('button', { name: 'Lihat' }).click()
  await page.getByRole('button', { name: /Rekap masak/ }).filter({ visible: true }).click()
  await expect(page.getByRole('dialog', { name: 'Rekap masak' }).getByText(/Chicken Katsu/).first()).toBeVisible()
  await page.getByRole('dialog', { name: 'Rekap masak' }).getByRole('button', { name: 'Tutup' }).click()
  const kartu = page.locator('li', { hasText: 'Haidar' }).filter({ hasText: 'Chicken Katsu' }).filter({ visible: true }).first()
  await expect(kartu.getByText('Catatan: Saus dipisah')).toBeVisible()
  await kartu.getByRole('button', { name: 'Mulai siapkan' }).click()
  await kartu.getByRole('button', { name: 'Tandai siap' }).click()
  // Di layar sempit status dipilih lewat kartu tab; di layar lebar kolom Siap diambil sudah terlihat.
  const tabSiap = page.getByRole('button', { name: /^Siap diambil/, pressed: false })
  if (await tabSiap.isVisible()) await tabSiap.click()
  await kartu.getByRole('button', { name: 'Serahkan' }).click()
  const serah = page.getByRole('dialog', { name: /^Serahkan pesanan #\d{3}$/ })
  await serah.getByLabel('Kode ambil').fill('ZZZZ')
  await serah.getByRole('button', { name: 'Serahkan' }).click()
  await expect(serah.getByText('Kode ambil tidak cocok. Cek lagi kode di HP pembeli.')).toBeVisible()
  await serah.getByLabel('Kode ambil').fill(kode)
  await serah.getByRole('button', { name: 'Serahkan' }).click()
  await expect(serah.getByText('Pesanan Haidar selesai.')).toBeVisible()
  await serah.getByRole('button', { name: 'Tutup' }).first().click()
  await noHorizontalScroll(page)

  // Pembeli melihat pesanan selesai.
  await switchAccount(page, 'Pembeli')
  await page.goto('/pesanan')
  await expect(page.getByRole('link', { name: new RegExp(`Mama Bento ${nomor}.*Selesai`) })).toBeVisible()

  // Tim melihat ringkasan dan menyetujui penjual baru.
  await switchAccount(page, 'Tim Jaminin')
  await expect(page.getByRole('heading', { name: 'Ringkasan hari ini' })).toBeVisible()
  await page.getByRole('link', { name: /pendaftar penjual menunggu persetujuan/ }).click()
  await page.getByRole('button', { name: 'Setujui' }).click()
  await expect(page.getByText('Dapur Bu Rini disetujui dan sudah tampil di beranda pembeli.')).toBeVisible()
  await noHorizontalScroll(page)

  expect(errors, errors.join('\n')).toEqual([])
})

test('batal sebelum disiapkan: uang kembali penuh', async ({ page }) => {
  const errors = watchErrors(page)
  // Jam pagi tetap, supaya jam ambil tercepat tidak jatuh di jam promo Good Moments (15.00 sampai 16.00).
  await page.clock.install({ time: new Date('2026-12-01T10:47:00+07:00') })
  await login(page, 'Pembeli')
  await openTenant(page, 'Good Moments Coffee')
  await page.getByRole('button', { name: /^Kopi Susu/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Kopi Susu' })
  await dialog.getByRole('button', { name: /^Tambah ke keranjang/ }).click()
  await expect(dialog.getByText('Pilih suhu dulu.')).toBeVisible()
  await dialog.getByText('Dingin', { exact: true }).click()
  await dialog.getByText('Normal', { exact: true }).click()
  await dialog.getByText('Extra shot', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp23.000' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await page.getByRole('button', { name: 'Bayar Rp24.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp24.000' }).click()
  await page.getByRole('button', { name: 'Batalkan pesanan' }).click()
  await page.getByRole('dialog', { name: 'Yakin?' }).getByRole('button', { name: 'Ya, lanjutkan' }).click()
  await expect(page.getByText('Uang kembali Rp24.000')).toBeVisible()
  await expect(page.getByText('Pesanan dibatalkan', { exact: true })).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('semua halaman utama tanpa geser ke samping', async ({ page }) => {
  const errors = watchErrors(page)
  await login(page, 'Pembeli')
  for (const path of ['/', '/tenant/rustic-grill-bbq', '/checkout', '/pesanan', '/notifikasi', '/akun']) {
    await page.goto(path)
    await expect(page.locator('main h1').first()).toBeVisible()
    await noHorizontalScroll(page)
    // Foto halaman ini selesai diunduh dulu; Firefox mencatat unduhan yang terputus karena pindah halaman sebagai galat.
    await page.waitForLoadState('networkidle')
  }
  await switchAccount(page, 'Penjual')
  for (const path of ['/penjual', '/penjual/menu', '/penjual/laporan']) {
    await page.goto(path)
    await expect(page.locator('main h1').first()).toBeVisible()
    await noHorizontalScroll(page)
    // Foto halaman ini selesai diunduh dulu; Firefox mencatat unduhan yang terputus karena pindah halaman sebagai galat.
    await page.waitForLoadState('networkidle')
  }
  await switchAccount(page, 'Tim Jaminin')
  for (const path of ['/tim', '/tim/penjual']) {
    await page.goto(path)
    await expect(page.locator('main h1').first()).toBeVisible()
    await noHorizontalScroll(page)
    // Foto halaman ini selesai diunduh dulu; Firefox mencatat unduhan yang terputus karena pindah halaman sebagai galat.
    await page.waitForLoadState('networkidle')
  }
  expect(errors, errors.join('\n')).toEqual([])
})

// Saat berpindah, halaman lama masih dirender sebentar. Halaman Akun tidak boleh ikut dirender tanpa akun.
test('buka akun sebelum masuk, lalu keluar, tanpa galat', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/akun')
  await expect(page).toHaveURL(/\/masuk\?next=%2Fakun$/)
  await page.getByRole('button', { name: /^Pembeli/ }).click()
  await expect(page).toHaveURL(/\/akun$/)
  await page.getByRole('button', { name: 'Keluar' }).click()
  await expect(page).toHaveURL(/\/masuk$/)
  await expect(page.getByRole('button', { name: /^Penjual/ })).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

// Halaman indeks /penjual dan /tim tercatat di router sebagai /penjual/ dan /tim/. Dulu penjaga akun mengira halaman
// masih berpindah dan tertahan di Memuat, misalnya saat menekan Kembali sesudah ganti akun.
test('halaman indeks peran lain menawarkan ganti akun, tanpa akun diarahkan ke Masuk', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/tim')
  await expect(page).toHaveURL(/\/masuk\?next=%2Ftim$/)
  // Alamat tujuan milik peran lain, jadi Pembeli dibawa ke Beranda.
  await page.getByRole('button', { name: /^Pembeli/ }).click()
  await expect(page.getByRole('heading', { name: 'Mau makan apa di jeda nanti?' })).toBeVisible()
  await buka(page, '/tim')
  await page.getByRole('button', { name: 'Ganti ke akun Tim Jaminin' }).click()
  await expect(page.getByRole('button', { name: /^Tim Jaminin, ganti akun/ }).filter({ visible: true }).first()).toBeVisible()
  await buka(page, '/penjual')
  await page.getByRole('button', { name: 'Ganti ke akun Penjual' }).click()
  await expect(page.getByRole('button', { name: /^Penjual, ganti akun/ }).filter({ visible: true }).first()).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})
