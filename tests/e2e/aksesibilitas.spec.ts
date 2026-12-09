import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { login, noHorizontalScroll, openTenant } from './bantuan'

// Pemeriksaan otomatis WCAG 2.2 AA dengan axe untuk halaman utama tiap peran, di tema terang dan gelap.
const PAGES: { path: string; akun: string }[] = [
  { path: '/masuk', akun: '' },
  { path: '/daftar-mitra', akun: '' },
  { path: '/', akun: 'pembeli' },
  { path: '/tenant/mama-bento', akun: 'pembeli' },
  { path: '/checkout', akun: 'pembeli' },
  { path: '/pesanan', akun: 'pembeli' },
  { path: '/akun', akun: 'pembeli' },
  { path: '/penjual', akun: 'penjual' },
  { path: '/penjual/menu', akun: 'penjual' },
  { path: '/penjual/laporan', akun: 'penjual' },
  { path: '/tim', akun: 'tim' },
  { path: '/tim/penjual', akun: 'tim' },
  { path: '/tim/laporan', akun: 'tim' },
]

// WebKit di container sesekali menolak navigasi penuh ke server dev dengan "WebKit encountered an internal error"
// (tidak terulang dalam 100 percobaan di luar runner). Navigasi diulang sekali hanya untuk galat itu.
async function buka(page: Page, url: string) {
  try {
    await page.goto(url)
  } catch (e) {
    if (!String(e).includes('WebKit encountered an internal error')) throw e
    await page.goto(url)
  }
}

async function seriousViolations(page: Page, where: string) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const serious = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  return serious.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`)
}

for (const scheme of ['light', 'dark'] as const) {
  test(`axe: pesanan berjalan di beranda dan detail pesanan (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await login(page, 'Pembeli')
    await openTenant(page, 'Mama Bento')
    await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
    await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
    await page.getByRole('button', { name: /^Bayar Rp/ }).click()
    await page.getByRole('button', { name: /^Bayar sekarang/ }).click()
    await expect(page.getByText('Kode ambil', { exact: true })).toBeVisible()
    await page.waitForTimeout(300)
    expect(await seriousViolations(page, 'detail pesanan')).toEqual([])
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Pesanan berjalan' })).toBeVisible()
    await page.waitForTimeout(300)
    expect(await seriousViolations(page, 'beranda')).toEqual([])
  })

  test(`axe WCAG AA tanpa pelanggaran serius (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    for (const { path, akun } of PAGES) {
      await buka(page, akun ? `${path}?akun=${akun}` : path)
      await expect(page.locator('main h1, main h2').first()).toBeVisible()
      await tungguGerak(page)
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      const serious = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(serious.map((v) => `${path}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`), `${path} ${scheme}`).toEqual([])
    }
  })
}

// Teks diperbesar 200% di HP setara lebar 320 piksel: tidak boleh ada geser ke samping (WCAG 1.4.10).
test('tata letak tetap utuh di lebar 320 piksel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const { path, akun } of PAGES) {
    await page.goto(akun ? `${path}?akun=${akun}` : path)
    await page.waitForTimeout(200)
    await noHorizontalScroll(page)
  }
})

// Fokus papan ketik terlihat dan bisa mencapai kartu tenant dari awal halaman.
test('papan ketik: fokus terlihat sampai kartu tenant', async ({ page }) => {
  await page.goto('/?akun=pembeli')
  await expect(page.getByRole('heading', { name: 'Mau makan apa di jeda nanti?' })).toBeVisible()
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab')
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el) return null
      const style = getComputedStyle(el)
      return { href: el.getAttribute('href'), outline: style.outlineStyle, width: style.outlineWidth }
    })
    expect(info?.outline, `fokus ke-${i + 1}`).not.toBe('none')
    if (info?.href?.startsWith('/tenant/')) return
  }
  throw new Error('kartu tenant tidak tercapai dengan Tab')
})

// Kontras diperiksa setelah gerak masuk selesai (misalnya daftar menu yang memudar masuk berurutan), bukan di tengahnya.
// Animasi dibaca dari body, bukan document, karena WebKit 26 mogok saat document.getAnimations() dipanggil di tengah
// transisi pindah halaman.
async function tungguGerak(page: Page) {
  await page.waitForTimeout(300)
  await page.waitForFunction(() => !CSS.supports('selector(:active-view-transition)') || !document.documentElement.matches(':active-view-transition'))
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document.body
          .getAnimations({ subtree: true })
          .filter((a) => a.timeline === document.timeline && Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
          .map((a) => a.finished.catch(() => undefined)),
      ),
      new Promise((r) => setTimeout(r, 2000)),
    ]),
  )
}
