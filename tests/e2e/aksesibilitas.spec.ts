import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { noHorizontalScroll } from './bantuan'

// Pemeriksaan otomatis WCAG 2.2 AA dengan axe untuk halaman utama tiap peran, di tema terang dan gelap.
const PAGES: { path: string; akun: string }[] = [
  { path: '/masuk', akun: '' },
  { path: '/', akun: 'pembeli' },
  { path: '/tenant/mama-bento', akun: 'pembeli' },
  { path: '/checkout', akun: 'pembeli' },
  { path: '/pesanan', akun: 'pembeli' },
  { path: '/akun', akun: 'pembeli' },
  { path: '/penjual', akun: 'penjual' },
  { path: '/penjual/menu', akun: 'penjual' },
  { path: '/penjual/setoran', akun: 'penjual' },
  { path: '/tim', akun: 'tim' },
  { path: '/tim/penjual', akun: 'tim' },
  { path: '/tim/laporan', akun: 'tim' },
]

for (const scheme of ['light', 'dark'] as const) {
  test(`axe WCAG AA tanpa pelanggaran serius (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    for (const { path, akun } of PAGES) {
      await page.goto(akun ? `${path}?akun=${akun}` : path)
      await expect(page.locator('main h1, main h2').first()).toBeVisible()
      await page.waitForTimeout(300)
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
