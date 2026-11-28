import { expect, test } from '@playwright/test'
import { login, noHorizontalScroll, switchAccount, watchErrors } from './bantuan'

// Jam palsu supaya batas bayar dan jam penuh di data contoh bisa diuji tanpa menunggu. 10.47 WIB seperti contoh PRD.
const PAGI = new Date('2026-12-01T10:47:00+07:00')

test('waktu bayar habis: isi keranjang kembali dan pembeli memilih jam lagi', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await page.getByRole('link', { name: /Good Moments Coffee/ }).click()
  await page.getByRole('button', { name: /^Kopi Susu/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Kopi Susu' })
  await dialog.getByText('Dingin', { exact: true }).click()
  await dialog.getByText('Kurang manis', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp18.000' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await page.getByRole('button', { name: 'Bayar Rp19.000' }).click()
  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()

  await page.clock.fastForward('05:01')
  await expect(page.getByRole('heading', { name: 'Waktu bayar habis' })).toBeVisible()
  await expect(page.getByText('Jam ambilnya sudah dilepas untuk pembeli lain.')).toBeVisible()
  await page.getByRole('button', { name: 'Pilih jam lagi' }).click()

  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
  await expect(page.getByText('Dingin, Kurang manis')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bayar Rp19.000' })).toBeEnabled()
  await noHorizontalScroll(page)
  expect(errors, errors.join('\n')).toEqual([])
})

test('jam penuh: aplikasi menawarkan jam berikutnya', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await page.getByRole('link', { name: /Mama Bento/ }).click()
  // Menu tanpa pilihan langsung masuk keranjang dari daftar.
  await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()

  // Data contoh: Mama Bento penuh pukul 11.30 dan 11.35 (offset +40 dan +45 dari 10.50).
  await page.getByRole('radio', { name: '11.30, penuh' }).click()
  await expect(page.getByText('Jam 11.30 penuh. Jam berikutnya yang masih ada, 11.40, sudah dipilih.')).toBeVisible()
  await expect(page.getByRole('radio', { name: '11.40, sisa 3' })).toHaveAttribute('aria-checked', 'true')
  expect(errors, errors.join('\n')).toEqual([])
})

test('beranda: tombol jeda kuliah, pencarian menu, lalu geser jam ambil sekali', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await page.getByRole('button', { name: '11.05' }).click()
  await expect(page.getByRole('button', { name: '11.05' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('searchbox', { name: 'Cari menu atau tenant' }).fill('bakso')
  await page.getByRole('link', { name: /Bakso Malang Bakso Malang Mahkota/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Bakso Malang' })
  await dialog.getByRole('button', { name: /^Tambah ke keranjang/ }).click()
  await expect(dialog.getByText('Pilih pilihan mi dulu.')).toBeVisible()
  await dialog.getByText('Bihun', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp20.000' }).click()

  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await expect(page.getByRole('radiogroup', { name: /^Jam ambil pukul/ }).getByRole('radio', { checked: true })).toHaveAccessibleName(/^11\.05, sisa \d$/)
  await page.getByRole('button', { name: 'Bayar Rp21.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp21.000' }).click()

  await page.getByRole('button', { name: 'Geser jam ambil' }).click()
  const move = page.getByRole('dialog', { name: 'Geser jam ambil' })
  await move.getByRole('radio', { name: '11.20, sisa 3' }).click()
  await move.getByRole('button', { name: 'Geser ke 11.20' }).click()
  await expect(page.getByText('Digeser dari 11.05')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Geser jam ambil' })).toHaveCount(0)
  await noHorizontalScroll(page)
  expect(errors, errors.join('\n')).toEqual([])
})

test('penjual menutup sementara: pembeli melihat tutup dan tidak bisa memesan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Penjual')
  await page.getByRole('combobox', { name: 'Tenant yang dikelola' }).selectOption('warung-nusantara')
  await page.getByText('Terima pesanan baru').click()
  await expect(page.getByText('Tutup sementara. Pesanan yang sudah masuk tetap dikerjakan.')).toBeVisible()
  await switchAccount(page, 'Pembeli')
  await expect(page.getByRole('link', { name: /Warung Nusantara.*Tutup sementara/ })).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})
