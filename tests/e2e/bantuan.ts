import { expect, type Page } from '@playwright/test'

// Galat console dicatat; uji gagal kalau ada satu pun.
export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

export async function noHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow, 'halaman tidak boleh bergeser ke samping').toBeLessThanOrEqual(0)
}

export async function login(page: Page, account: 'Pembeli' | 'Penjual' | 'Tim Jaminin'): Promise<void> {
  await page.goto('/masuk')
  await page.getByRole('button', { name: new RegExp(`^${account}`) }).click()
  // Tunggu aplikasi selesai pindah dari halaman Masuk, supaya page.goto berikutnya tidak bertabrakan (Firefox).
  await page.waitForURL((url) => url.pathname !== '/masuk')
  await page.locator('main h1, main h2').first().waitFor()
  await page.waitForLoadState('networkidle')
}

export async function switchAccount(page: Page, account: 'Pembeli' | 'Penjual' | 'Tim Jaminin'): Promise<void> {
  const pill = page.getByRole('button', { name: /^(Pembeli|Penjual|Tim Jaminin)/, exact: false }).first()
  // Di HP, halaman dalam tidak punya kepala dengan tombol ganti akun; pindah dulu ke Akun yang selalu punya kepala.
  if (!(await pill.isVisible())) await page.goto('/akun')
  await pill.click()
  await page.getByRole('dialog', { name: 'Ganti akun' }).getByRole('button', { name: new RegExp(`^${account}`) }).click()
  // Tunggu aplikasi selesai pindah ke halaman utama akun baru, supaya page.goto berikutnya tidak bertabrakan (Firefox).
  const home = account === 'Pembeli' ? /\/$|\/\?/ : account === 'Penjual' ? /\/penjual/ : /\/tim/
  await page.waitForURL(home)
  await expect(page.getByRole('dialog', { name: 'Ganti akun' })).toBeHidden()
  // Tunggu judul halaman akun baru: selama potongan kodenya masih diunduh, Firefox membatalkan page.goto berikutnya.
  // waitForLoadState('networkidle') tidak membantu karena hanya berlaku untuk pemuatan dokumen, bukan pindah di dalam aplikasi.
  const title = account === 'Pembeli' ? 'Mau makan apa di jeda nanti?' : account === 'Penjual' ? 'Pesanan' : 'Ringkasan hari ini'
  await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
}

// Kartu tenant di daftar "Semua tenant" (nama yang sama juga muncul di kartu kuning dan karusel di atasnya).
export async function openTenant(page: Page, name: string): Promise<void> {
  await page.getByRole('link', { name: new RegExp(`^${name}`) }).last().click()
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
}
