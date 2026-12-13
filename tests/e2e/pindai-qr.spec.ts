import { expect, test, type Page } from '@playwright/test'
import { buka, ketukBayar, login, openTenant, switchAccount, watchErrors } from './bantuan'

// Pindai QR di Serahkan kode (I3). Browser uji tidak punya kamera, jadi QR dibaca lewat Pilih foto QR dari tangkapan
// layar tiket pembeli.
async function pesanDanFotoQr(page: Page): Promise<{ kode: string; foto: Buffer }> {
  await login(page, 'Pembeli')
  await openTenant(page, 'Mama Bento')
  await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await page.getByLabel('Nama pengambil').fill('Rani')
  await ketukBayar(page, page.getByRole('button', { name: /^Bayar Rp/ }).first())
  await page.getByRole('button', { name: /^Bayar sekarang/ }).click()
  const kode = (await page.getByTestId('kode-ambil').textContent())!.trim()
  await page.getByRole('button', { name: 'Perbesar kode ambil untuk ditunjukkan ke penjual' }).click()
  const besar = page.getByRole('dialog', { name: 'Tunjukkan ke penjual' })
  await expect(besar.getByTestId('kode-besar')).toHaveText(kode)
  await page.waitForTimeout(800)
  const foto = await besar.locator('.tiket-qr').screenshot()
  await page.keyboard.press('Escape')
  await expect(besar).toBeHidden()
  return { kode, foto }
}

async function bukaPemindai(page: Page) {
  await page.getByRole('button', { name: 'Serahkan kode' }).filter({ visible: true }).first().click()
  const lembar = page.getByRole('dialog', { name: 'Serahkan dengan kode' })
  await lembar.getByRole('button', { name: 'Pindai QR' }).click()
  await expect(lembar.getByText(/Kamera tidak bisa dibuka|Arahkan kamera/)).toBeVisible()
  return lembar
}

test('QR dari HP lain: penjual melihat ringkasan pesanan lalu menyerahkan', async ({ page, browser }, info) => {
  const { kode, foto } = await pesanDanFotoQr(page)
  // Perangkat penjual terpisah, tanpa pesanan pembeli ini.
  const ctx = await browser.newContext(info.project.use)
  const penjual = await ctx.newPage()
  const errors = watchErrors(penjual)
  await login(penjual, 'Penjual')
  await buka(penjual, '/penjual?tenant=mama-bento')
  const lembar = await bukaPemindai(penjual)
  await lembar.getByLabel('Foto QR').setInputFiles({ name: 'qr.png', mimeType: 'image/png', buffer: foto })
  await expect(lembar.getByText('Pesanan ini dibuat di HP lain.', { exact: false })).toBeVisible()
  await expect(lembar.getByText(`Kode ${kode}`, { exact: false })).toBeVisible()
  await expect(lembar.getByText('Rani')).toBeVisible()
  await expect(lembar.getByText('Chicken Katsu')).toBeVisible()
  await lembar.getByRole('button', { name: 'Serahkan' }).click()
  await expect(lembar.getByText(/^Pesanan #\d{3} atas nama Rani diserahkan\.$/)).toBeVisible()
  expect(errors).toEqual([])
  await ctx.close()
})

test('QR di perangkat yang sama: pesanan ditemukan dan diserahkan, QR tenant lain ditolak', async ({ page }) => {
  const errors = watchErrors(page)
  const { foto } = await pesanDanFotoQr(page)
  await switchAccount(page, 'Penjual')
  await buka(page, '/penjual?tenant=good-moments-coffee')
  let lembar = await bukaPemindai(page)
  await lembar.getByLabel('Foto QR').setInputFiles({ name: 'qr.png', mimeType: 'image/png', buffer: foto })
  await expect(lembar.getByText('QR itu untuk pesanan di Mama Bento.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(lembar).toBeHidden()

  await buka(page, '/penjual?tenant=mama-bento')
  lembar = await bukaPemindai(page)
  await lembar.getByLabel('Foto QR').setInputFiles({ name: 'qr.png', mimeType: 'image/png', buffer: foto })
  await expect(lembar.getByText('Rani')).toBeVisible()
  await expect(lembar.getByText('Pesanan ini dibuat di HP lain.', { exact: false })).toBeHidden()
  await lembar.getByRole('button', { name: 'Serahkan' }).click()
  await expect(lembar.getByText(/^Pesanan #\d{3} atas nama Rani selesai\.$/)).toBeVisible()
  expect(errors).toEqual([])
})
