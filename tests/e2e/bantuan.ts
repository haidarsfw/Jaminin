import { expect, type Locator, type Page } from '@playwright/test'

// WebKit di container sesekali gagal memuat berkas dari server dev dengan galat ini, sehingga aplikasi tidak tampil.
// Itu galat container, bukan galat aplikasi; tidak terjadi di Safari sungguhan.
const GALAT_WEBKIT = 'WebKit encountered an internal error'

// Galat console dicatat; uji gagal kalau ada satu pun.
export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes(GALAT_WEBKIT)) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

// page.goto yang diulang sekali kalau WebKit container gagal memuat halaman atau berkasnya.
export async function buka(page: Page, url: string): Promise<void> {
  let galat = false
  const catat = (m: { text(): string }) => {
    if (m.text().includes(GALAT_WEBKIT)) galat = true
  }
  page.on('console', catat)
  try {
    const berhasil = await page.goto(url).then(
      () => true,
      (e) => {
        if (!String(e).includes(GALAT_WEBKIT)) throw e
        return false
      },
    )
    // Navigasi gagal: halaman lama masih tampil. Navigasi jalan tetapi berkasnya gagal: layar pembuka tidak pernah hilang.
    const tampil = berhasil && (await page.locator('#isi').waitFor({ timeout: 10_000 }).then(() => true, () => false))
    if (!berhasil || (!tampil && galat)) await page.goto(url)
  } finally {
    page.off('console', catat)
  }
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

// Mengetuk Bayar di checkout sampai layar Bayar pesanan terbuka. Uji ini memakai jam nyata (jam palsu menahan animasi
// keluar Motion), jadi kalau jam melewati batas 5 menit selagi checkout terbuka, aplikasi menawarkan jam berikutnya dan
// uji menerimanya seperti pembeli.
export async function ketukBayar(page: Page, tombol: Locator): Promise<void> {
  await tombol.click()
  const bayar = page.getByRole('heading', { name: 'Bayar pesanan' })
  const pindah = page.getByRole('button', { name: 'Ya, pindah' })
  await expect(bayar.or(pindah)).toBeVisible()
  if (await pindah.isVisible()) await pindah.click()
  await expect(bayar).toBeVisible()
}
