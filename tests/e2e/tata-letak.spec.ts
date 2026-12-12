import { expect, test, type Page } from '@playwright/test'
import fs from 'node:fs'
import { login, openTenant } from './bantuan'
import { periksaDasar, periksaTataLetak, type Temuan } from './periksa-tata-letak'

// Keterbacaan di semua halaman utama: teks tidak terpotong, tidak keluar kartu, tidak mepet tepi, tidak saling
// menimpa, huruf minimal 12 px, target sentuh minimal 24 px, dan isi terakhir tidak tertutup bilah melayang.
async function kunjungi(page: Page, hasil: Record<string, Temuan[]>, nama: string) {
  await page.waitForTimeout(500)
  // Transisi pindah halaman ditunggu selesai dulu. Animasi dibaca dari body, bukan document: WebKit 26 mogok kalau
  // document.getAnimations() dipanggil selagi atau sesaat setelah transisi pindah halaman (animasi ::view-transition).
  await page.waitForFunction(() => !CSS.supports('selector(:active-view-transition)') || !document.documentElement.matches(':active-view-transition'))
  // Gerak yang masih berjalan (misalnya denyut lencana keranjang) ditunggu selesai, supaya yang diukur posisi akhirnya.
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
  const temuan = [...(await periksaTataLetak(page)), ...(await periksaDasar(page))]
  if (temuan.length) hasil[nama] = temuan
  await page.evaluate(() => window.scrollTo(0, 0))
}

for (const scheme of ['light', 'dark'] as const) {
  for (const lebar of [0, 320, 1280]) {
    test(`tata letak rapi di semua halaman (${scheme}${lebar ? `, ${lebar} px` : ''})`, async ({ page }, info) => {
      test.skip(lebar === 320 && !info.project.name.startsWith('hp'), 'Lebar 320 px cukup diuji di proyek HP')
      test.skip(lebar === 1280 && !info.project.name.startsWith('laptop'), 'Laptop kecil 1280 px dengan menu samping lebar cukup diuji di proyek laptop')
      test.setTimeout(120_000)
      if (lebar) await page.setViewportSize({ width: lebar, height: lebar === 320 ? 640 : 800 })
      await page.emulateMedia({ colorScheme: scheme })
      // Tanpa jam palsu: di bawah page.clock animasi keluar motion tersangkut dan bar keranjang tidak hilang.
      const hasil: Record<string, Temuan[]> = {}

      await page.goto('/masuk')
      await kunjungi(page, hasil, 'masuk')
      await page.goto('/daftar-mitra')
      await page.getByRole('heading', { name: 'Daftar jadi mitra' }).waitFor()
      await kunjungi(page, hasil, 'daftar jadi mitra')
      await login(page, 'Pembeli')
      await expect(page.getByRole('heading', { name: 'Mau makan apa di jeda nanti?' })).toBeVisible()
      await kunjungi(page, hasil, 'beranda')
      await openTenant(page, 'Good Moments Coffee')
      await kunjungi(page, hasil, 'tenant')
      await page.getByRole('button', { name: /^Kopi Susu/ }).click()
      await kunjungi(page, hasil, 'rincian menu')
      await page.keyboard.press('Escape')
      await page.goto('/tenant/mama-bento')
      await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
      await kunjungi(page, hasil, 'tenant dengan keranjang')
      await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
      await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
      await kunjungi(page, hasil, 'checkout')
      await page.getByRole('button', { name: /^Bayar Rp/ }).first().click()
      // Tes memakai jam nyata. Kalau tes melewati batas 5 menit, jam ambil jadi mepet dan aplikasi menawarkan pindah.
      const bayar = page.getByRole('heading', { name: 'Bayar pesanan' })
      const pindah = page.getByRole('button', { name: 'Ya, pindah' })
      await expect(bayar.or(pindah)).toBeVisible()
      if (await pindah.isVisible()) await pindah.click()
      await expect(bayar).toBeVisible()
      await kunjungi(page, hasil, 'bayar')
      await page.getByRole('button', { name: /^Bayar sekarang/ }).click()
      await expect(page.getByText('Kode ambil', { exact: true })).toBeVisible()
      await kunjungi(page, hasil, 'detail pesanan')
      for (const [path, nama] of [['/', 'beranda dengan pesanan'], ['/pesanan', 'daftar pesanan'], ['/notifikasi', 'notifikasi pembeli'], ['/akun', 'akun']] as const) {
        await page.goto(path)
        await page.locator('main h1, main h2').first().waitFor()
        await kunjungi(page, hasil, nama)
      }
      for (const [path, nama] of [['/penjual?akun=penjual', 'papan penjual'], ['/penjual/menu', 'menu penjual'], ['/penjual/laporan', 'laporan penjual'], ['/tim?akun=tim', 'ringkasan tim'], ['/tim/penjual', 'tim penjual'], ['/tim/laporan', 'tim laporan']] as const) {
        await page.goto(path)
        await page.locator('main h1, main h2').first().waitFor()
        await kunjungi(page, hasil, nama)
      }

      fs.mkdirSync('test-results/tata-letak', { recursive: true })
      fs.writeFileSync(`test-results/tata-letak/${info.project.name}-${scheme}-${lebar || 'bawaan'}.json`, JSON.stringify(hasil, null, 1))
      expect(hasil, JSON.stringify(hasil, null, 1)).toEqual({})
    })
  }
}
