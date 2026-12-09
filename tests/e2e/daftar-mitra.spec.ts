import { expect, test } from '@playwright/test'
import { login, switchAccount, watchErrors } from './bantuan'

test('daftar jadi mitra: isian diperiksa, tim menyetujui, tenant tampil di beranda', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/masuk')
  await page.getByRole('link', { name: 'Daftar jadi mitra' }).click()
  await expect(page.getByRole('heading', { name: 'Daftar jadi mitra' })).toBeVisible()

  await page.getByLabel('Nama tenant').fill('Kedai Senja')
  await page.getByLabel('Nomor HP').fill('0812')
  await page.getByLabel('Harga (Rp)').fill('15200')
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click()
  await expect(page.getByText('Nomor HP harus diawali 08 atau 62, 10 sampai 14 angka.')).toBeVisible()
  await expect(page.getByText('Harga harus Rp1.000 sampai Rp500.000, kelipatan Rp500.')).toBeVisible()
  await expect(page.getByLabel('Nama pemilik')).toBeFocused()

  await page.getByText('Minuman', { exact: true }).click()
  await page.getByLabel('Nama pemilik').fill('Bu Sari')
  await page.getByLabel('Nomor HP').fill('0812 3456 7890')
  await page.getByLabel('Nama menu').fill('Es Kopi Susu')
  await page.getByLabel('Harga (Rp)').fill('15000')
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click()
  await expect(page.getByRole('heading', { name: 'Pendaftaran terkirim' })).toBeFocused()

  await page.getByRole('button', { name: 'Periksa sebagai Tim Jaminin' }).click()
  await expect(page).toHaveURL(/\/tim\/penjual$/)
  const kartu = page.locator('section', { hasText: 'Kedai Senja' }).last()
  await expect(kartu.getByText('0812-3456-7890')).toBeVisible()
  await kartu.getByRole('button', { name: 'Setujui' }).click()
  await expect(page.getByText('Kedai Senja disetujui dan sudah tampil di beranda pembeli.')).toBeVisible()

  await switchAccount(page, 'Pembeli')
  await page.getByRole('link', { name: /^Kedai Senja/ }).last().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Kedai Senja' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tambah Es Kopi Susu' })).toBeVisible()
  expect(errors).toEqual([])
})

test('nama tenant yang sudah dipakai ditolak', async ({ page }) => {
  await login(page, 'Pembeli')
  await page.goto('/daftar-mitra')
  await page.getByLabel('Nama tenant').fill('mama bento')
  await page.getByLabel('Nama pemilik').fill('Pak Budi')
  await page.getByLabel('Nomor HP').fill('6281234567890')
  await page.getByLabel('Nama menu').fill('Nasi Ayam')
  await page.getByLabel('Harga (Rp)').fill('20000')
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click()
  await expect(page.getByText('Nama tenant itu sudah dipakai. Pilih nama lain.')).toBeVisible()
  await expect(page.getByLabel('Nama tenant')).toBeFocused()
})
