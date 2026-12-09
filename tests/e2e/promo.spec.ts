import { expect, test } from '@playwright/test'
import { login, openTenant, switchAccount, watchErrors } from './bantuan'

// Promo jam sepi (I4). 13.10 WIB, jadi jam promo Pizzario 14.00 sampai 15.00 masih bisa dipilih.
const SIANG = new Date('2026-12-01T13:10:00+07:00')

test('promo jam sepi: tanda di roda, potongan di ringkasan dan pesanan, penjual bisa mematikan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: SIANG })
  await login(page, 'Pembeli')
  await openTenant(page, 'Pizzario')
  await expect(page.getByText('Promo −10% jam 14.00 sampai 15.00')).toBeVisible()
  await page.getByRole('button', { name: 'Tambah Triple Cheese' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()

  await page.getByRole('button', { name: /Ganti jam$/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Pilih jam ambil' })
  await lembar.getByRole('listbox', { name: 'Jam' }).getByRole('option', { name: '14' }).click()
  await lembar.getByRole('option', { name: '14.05, sisa 3 pesanan, promo −10%' }).click()
  await lembar.getByRole('button', { name: 'Pakai jam 14.05' }).click()
  await expect(lembar).toBeHidden()
  // Rp16.000 dikurangi 10%, ditambah biaya layanan Rp1.000.
  await expect(page.getByText('Promo jam sepi (−10%)')).toBeVisible()
  await page.getByRole('button', { name: 'Bayar Rp15.400' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp15.400' }).click()
  await expect(page.getByTestId('kode-ambil')).toBeVisible()
  await expect(page.getByText('−Rp1.600')).toBeVisible()

  await switchAccount(page, 'Penjual')
  await page.goto('/penjual?tenant=pizzario-1-pizza')
  await page.getByRole('link', { name: 'Menu', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Menu dan pengaturan' })).toBeVisible()
  await page.getByLabel('Promo jam sepi aktif').click()
  await expect(page.getByText('setelah promo dinyalakan')).toBeVisible()

  await switchAccount(page, 'Pembeli')
  await openTenant(page, 'Pizzario')
  await expect(page.getByText(/^Promo −/)).toBeHidden()
  expect(errors).toEqual([])
})
