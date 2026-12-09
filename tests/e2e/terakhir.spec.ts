import { expect, test } from '@playwright/test'
import { login, noHorizontalScroll, openTenant, watchErrors } from './bantuan'

const PAGI = new Date('2026-12-01T10:47:00+07:00')

// Permintaan 57: pesanan berikutnya memakai jam ambil, pilihan menu, dan catatan dari pesanan terakhir.
// Bungkus atau makan di sini dan alat makan tidak diingat.
test('pilihan terakhir: jam, pilihan menu, dan catatan diingat; bungkus dan alat makan tidak', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await openTenant(page, 'Good Moments Coffee')
  await page.getByRole('button', { name: /^Kopi Susu/ }).click()
  let dialog = page.getByRole('dialog', { name: 'Kopi Susu' })
  await expect(dialog.getByText('Pilihan terakhirmu sudah terpilih.')).toBeHidden()
  await dialog.getByText('Dingin', { exact: true }).click()
  await dialog.getByText('Kurang manis', { exact: true }).click()
  await dialog.getByText('Extra shot', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp23.000' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()

  await page.getByRole('button', { name: /Ganti jam$/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Pilih jam ambil' })
  await lembar.getByRole('option', { name: /^11\.40, sisa/ }).click()
  await lembar.getByRole('button', { name: 'Pakai jam 11.40' }).click()
  await expect(lembar).toBeHidden()
  await expect(page.getByRole('radio', { name: 'Makan di sini' })).toBeChecked()
  await page.getByRole('radio', { name: 'Bungkus' }).click()
  // Biaya bungkus bawaan Rp1.000 sekali per pesanan (I2).
  await expect(page.getByText('Biaya bungkus')).toBeVisible()
  await page.getByText('Minta alat makan').click()
  await page.getByLabel(/Catatan untuk penjual/).fill('Es dipisah')
  await page.getByRole('button', { name: 'Bayar Rp25.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp25.000' }).click()
  await expect(page.getByTestId('kode-ambil')).toBeVisible()

  await page.goto('/')
  await openTenant(page, 'Good Moments Coffee')
  await page.getByRole('button', { name: /^Kopi Susu/ }).click()
  dialog = page.getByRole('dialog', { name: 'Kopi Susu' })
  await expect(dialog.getByText('Pilihan terakhirmu sudah terpilih.')).toBeVisible()
  await expect(dialog.getByRole('radio', { name: 'Dingin' })).toBeChecked()
  await expect(dialog.getByRole('radio', { name: 'Kurang manis' })).toBeChecked()
  await expect(dialog.getByRole('checkbox', { name: /Extra shot/ })).toBeChecked()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp23.000' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()

  await expect(page.getByRole('button', { name: /Ganti jam$/ })).toHaveAccessibleName(/^Hari ini 11\.40, sisa \d dari \d pesanan/)
  await expect(page.getByText('Sama dengan jam pesanan terakhirmu.')).toBeVisible()
  await expect(page.getByLabel(/Catatan untuk penjual/)).toHaveValue('Es dipisah')
  await expect(page.getByRole('radio', { name: 'Makan di sini' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: /Minta alat makan/ })).not.toBeChecked()
  await noHorizontalScroll(page)

  // Tenant lain tidak memakai catatan tenant ini.
  await page.goto('/')
  await openTenant(page, 'Mama Bento')
  await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
  await page.getByRole('button', { name: 'Ya, lanjutkan' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await expect(page.getByLabel(/Catatan untuk penjual/)).toHaveValue('')

  // Reset demo menghapus pesanan, jadi pilihan terakhir dari pesanan itu ikut hilang.
  await page.goto('/akun')
  await page.getByRole('button', { name: /^Reset demo/ }).click()
  await page.getByRole('button', { name: 'Ya, lanjutkan' }).click()
  await expect(page.getByText('Data demo sudah kembali ke awal.')).toBeVisible()
  await page.goto('/')
  await openTenant(page, 'Good Moments Coffee')
  await page.getByRole('button', { name: /^Kopi Susu/ }).click()
  dialog = page.getByRole('dialog', { name: 'Kopi Susu' })
  await expect(dialog.getByRole('radio', { name: 'Dingin' })).not.toBeChecked()
  await expect(dialog.getByText('Pilihan terakhirmu sudah terpilih.')).toBeHidden()
  expect(errors, errors.join('\n')).toEqual([])
})
