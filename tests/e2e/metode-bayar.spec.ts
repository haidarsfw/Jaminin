import { expect, test, type Page } from '@playwright/test'
import { login, noHorizontalScroll, openTenant, watchErrors } from './bantuan'

async function pesanWaffle(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Mau makan apa di jeda nanti?' })).toBeVisible()
  await openTenant(page, 'Mamadora Sweet & Savoury')
  await page.getByRole('button', { name: 'Tambah Waffle Choco Milky' }).click()
  await page.goto('/checkout')
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
}

async function gantiMetode(page: Page, nama: string) {
  await page.getByRole('button', { name: /^Ganti metode bayar/ }).filter({ visible: true }).click()
  const lembar = page.getByRole('dialog', { name: 'Metode pembayaran' })
  await lembar.getByText(nama, { exact: true }).click()
  await expect(lembar).toBeHidden()
}

// Metode bayar simulasi: dompet digital ditolak lalu disetujui, kartu ditolak bank, lalu virtual account.
test('pilih metode bayar, gagal, coba lagi, dan ganti metode', async ({ page }) => {
  const errors = watchErrors(page)
  await login(page, 'Pembeli')
  await pesanWaffle(page)
  await expect(page.getByRole('button', { name: /^Ganti metode bayar, sekarang QRIS/ }).filter({ visible: true })).toBeVisible()
  await gantiMetode(page, 'GoPay')
  await expect(page.getByRole('button', { name: /^Ganti metode bayar, sekarang GoPay/ }).filter({ visible: true })).toBeVisible()
  await noHorizontalScroll(page)
  await page.getByRole('button', { name: 'Bayar Rp16.000' }).filter({ visible: true }).click()

  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()
  await page.getByRole('button', { name: 'Buka GoPay' }).click()
  await page.getByRole('button', { name: 'Tolak' }).click()
  await expect(page.getByRole('alert').getByText('Pembayaran belum masuk')).toBeVisible()
  await page.getByRole('button', { name: 'Coba lagi' }).click()
  await page.getByRole('button', { name: 'Buka GoPay' }).click()
  await page.getByRole('button', { name: 'Setujui Rp16.000' }).click()
  await expect(page.getByTestId('kode-ambil')).toHaveText(/^[A-Z2-9]{4}$/)
  await expect(page.getByText('GoPay (simulasi)')).toBeVisible()

  // Pesanan kedua: GoPay diingat, lalu kartu uji yang ditolak, lalu virtual account.
  await pesanWaffle(page)
  await expect(page.getByRole('button', { name: /^Ganti metode bayar, sekarang GoPay/ }).filter({ visible: true })).toBeVisible()
  await page.getByRole('button', { name: /^Ganti metode bayar/ }).filter({ visible: true }).click()
  await page.getByRole('dialog', { name: 'Metode pembayaran' }).getByRole('button', { name: 'Tambah kartu' }).click()
  const kartu = page.getByRole('dialog', { name: 'Tambah kartu' })
  await kartu.getByLabel('Nomor kartu').fill('4242424242424241')
  await kartu.getByLabel('Masa berlaku').fill('1229')
  await expect(kartu.getByText('Nomor kartu tidak valid, periksa lagi digitnya.')).toBeVisible()
  await expect(kartu.getByLabel('Masa berlaku')).toHaveValue('12/29')
  await kartu.getByLabel('Nomor kartu').fill('4000000000000002')
  await expect(kartu.getByLabel('Nomor kartu')).toHaveValue('4000 0000 0000 0002')
  await kartu.getByLabel('CVV').fill('123')
  await kartu.getByRole('button', { name: 'Simpan dan pakai' }).click()
  await expect(kartu).toBeHidden()
  await expect(page.getByRole('button', { name: /^Ganti metode bayar, sekarang Visa •••• 0002/ }).filter({ visible: true })).toBeVisible()
  await page.getByRole('button', { name: 'Bayar Rp16.000' }).filter({ visible: true }).click()
  await page.getByRole('button', { name: 'Bayar Rp16.000' }).click()
  await expect(page.getByRole('alert').getByText(/Bank menolak kartu ini/)).toBeVisible()
  await gantiMetode(page, 'BCA')
  await expect(page.getByText('Nomor virtual account')).toBeVisible()
  await noHorizontalScroll(page)
  await page.getByRole('button', { name: 'Saya sudah transfer' }).click()
  await expect(page.getByTestId('kode-ambil')).toHaveText(/^[A-Z2-9]{4}$/)
  await expect(page.getByText('Virtual account BCA (simulasi)')).toBeVisible()
  expect(errors).toEqual([])
})
