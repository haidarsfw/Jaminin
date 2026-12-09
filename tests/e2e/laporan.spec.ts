import { expect, test } from '@playwright/test'
import { login, noHorizontalScroll, watchErrors } from './bantuan'

const SIANG = new Date('2026-12-09T13:10:00+07:00')

// Laporan penjual (I10): Harian, Bulanan, Tahunan, ketuk batang untuk rincian, dan unduh PDF serta Excel.
// Alamat lama Setoran dialihkan ke Laporan.
test('laporan penjual: periode, rincian batang, dan unduhan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: SIANG })
  await login(page, 'Penjual')
  await page.goto('/penjual/setoran')
  await expect(page).toHaveURL(/\/penjual\/laporan$/)
  await expect(page.getByRole('heading', { name: 'Laporan', level: 1 })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Harian', selected: true })).toBeVisible()
  await noHorizontalScroll(page)

  // Bulan lalu memakai data contoh berlabel.
  await page.getByRole('tab', { name: 'Bulanan' }).click()
  await page.getByRole('button', { name: 'Periode sebelumnya' }).click()
  await expect(page.getByText('November 2026', { exact: true })).toBeVisible()
  await expect(page.getByText(/^Data contoh\./)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Menu terlaris' })).toBeVisible()
  await noHorizontalScroll(page)

  // Pilih batang dari keyboard, lalu Enter membuka Harian hari itu.
  const grafik = page.getByRole('group', { name: /^Penjualan per hari/ })
  await grafik.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(grafik.locator('..').getByText(/^Senin, 2 November · \d+ pesanan · data contoh$|^Senin, 2 November · \d+ pesanan$/)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('tab', { name: 'Harian', selected: true })).toBeVisible()
  await expect(page.getByText('Senin, 2 November', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Rincian per jam' })).toBeVisible()

  // Unduh laporan tahunan: PDF dan Excel.
  await page.getByRole('tab', { name: 'Tahunan' }).click()
  await expect(page.getByText('Pesanan demo', { exact: true })).toBeVisible()
  for (const [tombol, ext] of [['Unduh PDF', 'pdf'], ['Unduh Excel', 'xlsx']] as const) {
    const [unduhan] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: tombol }).click()])
    expect(unduhan.suggestedFilename()).toMatch(new RegExp(`^laporan-[a-z-]+-tahunan-2026\\.${ext}$`))
  }
  expect(errors).toEqual([])
})
