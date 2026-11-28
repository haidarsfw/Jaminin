import { expect, test } from '@playwright/test'
import { login, noHorizontalScroll, watchErrors } from './bantuan'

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
  await page.getByRole('link', { name: 'Pilih jam ambil' }).click()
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
  await page.getByRole('button', { name: /^Chicken Katsu/ }).click()
  await page.getByRole('dialog', { name: 'Chicken Katsu' }).getByRole('button', { name: /^Tambah ke keranjang/ }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await page.getByRole('link', { name: 'Pilih jam ambil' }).click()

  // Data contoh: Mama Bento penuh pukul 11.30 dan 11.35 (offset +40 dan +45 dari 10.50).
  const jam = page.getByRole('combobox', { name: 'Jam ambil' })
  await jam.selectOption({ label: '11.30 · penuh' })
  await expect(page.getByText('Jam 11.30 penuh. Jam berikutnya yang masih ada, 11.40, sudah dipilih.')).toBeVisible()
  await expect(jam).toHaveValue(String(11 * 60 + 40))
  expect(errors, errors.join('\n')).toEqual([])
})
