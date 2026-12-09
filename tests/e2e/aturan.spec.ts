import { expect, test, type Page } from '@playwright/test'
import { login, noHorizontalScroll, openTenant, switchAccount, watchErrors } from './bantuan'

// Jam palsu supaya batas bayar dan jam penuh di data contoh bisa diuji tanpa menunggu. 10.47 WIB seperti contoh PRD.
const PAGI = new Date('2026-12-01T10:47:00+07:00')

test('waktu bayar habis: isi keranjang kembali dan pembeli memilih jam lagi', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await openTenant(page, 'Good Moments Coffee')
  await page.getByRole('button', { name: /^Kopi Susu/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Kopi Susu' })
  await dialog.getByText('Dingin', { exact: true }).click()
  await dialog.getByText('Kurang manis', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp18.000' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await page.getByRole('button', { name: 'Bayar Rp19.000' }).click()
  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()

  await page.clock.fastForward('05:01')
  await expect(page.getByRole('heading', { name: 'Waktu bayar habis' })).toBeVisible()
  await expect(page.getByText('Jam ambilnya sudah dilepas untuk pembeli lain.')).toBeVisible()
  await page.getByRole('button', { name: 'Pilih jam lagi' }).click()

  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
  await expect(page.getByText('Dingin, Kurang manis')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bayar Rp19.000' })).toBeEnabled()
  await noHorizontalScroll(page)
  expect(errors, errors.join('\n')).toEqual([])
})

test('jam penuh: aplikasi menawarkan jam berikutnya', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await openTenant(page, 'Mama Bento')
  // Menu tanpa pilihan langsung masuk keranjang dari daftar.
  await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()

  // Data contoh: Mama Bento penuh pukul 11.30 dan 11.35 (offset +40 dan +45 dari 10.50).
  await page.getByRole('button', { name: /Ganti jam$/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Pilih jam ambil' })
  await lembar.getByRole('option', { name: '11.30, penuh' }).click()
  // Roda tidak berhenti di jam penuh: meluncur ke jam berikutnya yang masih ada.
  await expect(lembar.getByRole('option', { name: '11.40, sisa 3 pesanan' })).toHaveAttribute('aria-selected', 'true')
  await expect(lembar.getByText('11.30 penuh, dipindah ke 11.40.')).toBeVisible()
  await lembar.getByRole('button', { name: 'Pakai jam 11.40' }).click()
  await expect(lembar).toBeHidden()
  await expect(page.getByRole('button', { name: /Ganti jam$/ })).toHaveAccessibleName(/^Hari ini 11\.40, sisa 3 dari 3 pesanan/)
  expect(errors, errors.join('\n')).toEqual([])
})

async function checkoutMamaBento(page: Page): Promise<void> {
  await login(page, 'Pembeli')
  await openTenant(page, 'Mama Bento')
  await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
}

test('jam ambil kemepetan selagi checkout: pilihan bergeser dan ditanya sebelum bayar', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await checkoutMamaBento(page)
  // 10.47 + 5 menit bayar + 5 menit batas pesan + 10 menit siap = 11.07, dibulatkan ke 11.10.
  const jam = page.getByRole('button', { name: /Ganti jam$/ })
  await expect(jam).toHaveAccessibleName(/^Hari ini 11\.10, sisa 3 dari 3 pesanan/)

  await page.clock.fastForward('05:00')
  await expect(page.getByText('Jam 11.10 terlalu mepet, pesananmu tidak sempat disiapkan. Jam 11.15 sudah dipilih.')).toBeVisible()
  await expect(jam).toHaveAccessibleName(/^Hari ini 11\.15, sisa 2 dari 3 pesanan/)

  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  const dialog = page.getByRole('dialog', { name: 'Pindah ke jam 11.15?' })
  await expect(dialog.getByText('Jam 11.10 terlalu mepet, pesananmu tidak sempat disiapkan.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Pilih jam lain' }).click()
  await expect(dialog).toBeHidden()
  await expect(jam).toBeInViewport()

  // Pembeli sudah melihat jamnya, jadi ketukan berikutnya langsung membuat pesanan.
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()
  await expect(page.getByText('Mama Bento · ambil hari ini 11.15')).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('jam ambil kemepetan tepat saat Bayar diketuk: pindah lalu lanjut bayar', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await checkoutMamaBento(page)
  // Jam berganti tanpa layar sempat menghitung ulang, seperti ketukan di detik yang sama.
  await page.clock.setSystemTime(new Date(PAGI.getTime() + 5 * 60_000))
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  const dialog = page.getByRole('dialog', { name: 'Pindah ke jam 11.15?' })
  await dialog.getByRole('button', { name: 'Ya, pindah' }).click()
  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()
  await expect(page.getByText('Mama Bento · ambil hari ini 11.15')).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('jam terakhir hari ini lewat saat Bayar: galat terlihat di dekat tombol', async ({ page }) => {
  const errors = watchErrors(page)
  // Jam ambil terakhir 23.50. Pukul 23.28 masih terkejar, pukul 23.33 sudah tidak.
  await page.clock.install({ time: new Date('2026-12-01T23:28:00+07:00') })
  await checkoutMamaBento(page)
  await page.clock.setSystemTime(new Date('2026-12-01T23:33:00+07:00'))
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  const alert = page.getByRole('alert').filter({ hasText: 'Jam 23.50 sudah tidak bisa dipilih, dan hari ini tidak ada jam lain lagi. Pilih jam besok.' })
  await expect(alert).toBeVisible()
  await expect(alert).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Pilih jam dulu' })).toBeDisabled()
  expect(errors, errors.join('\n')).toEqual([])
})

test('jam terakhir penuh dari tab lain: pindah ke jam lebih awal yang masih ada, lalu ditanya', async ({ page, baseURL }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: new Date('2026-12-01T21:58:00+07:00') })
  await checkoutMamaBento(page)
  await page.getByRole('button', { name: /Ganti jam$/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Pilih jam ambil' })
  await lembar.getByRole('listbox', { name: 'Jam' }).getByRole('option', { name: '23' }).click()
  await lembar.getByRole('option', { name: '23.50, sisa 3 pesanan' }).click()
  await lembar.getByRole('button', { name: 'Pakai jam 23.50' }).click()
  await expect(lembar).toBeHidden()

  // Tab lain di browser yang sama menghabiskan kuota 23.50 (pembeli lain membayar tiga pesanan).
  const tabLain = await page.context().newPage()
  await tabLain.goto(`${baseURL}/favicon.svg`)
  await tabLain.evaluate(() => {
    const key = 'jaminin:demo'
    const s = JSON.parse(localStorage.getItem(key)!)
    const contoh = s.orders.find((o: { tenantId: string; status: string }) => o.tenantId === s.tenants.find((t: { slug: string }) => t.slug === 'mama-bento').id && o.status === 'diterima')
    for (let i = 0; i < 3; i++) s.orders.push({ ...contoh, id: `lain-${i}`, pickupDate: '2026-12-01', pickupMinutes: 23 * 60 + 50 })
    localStorage.setItem(key, JSON.stringify(s))
  })
  await tabLain.close()

  await expect(page.getByText('Jam 23.50 penuh. Jam lain yang masih ada, 22.20, sudah dipilih.')).toBeVisible()
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  const dialog = page.getByRole('dialog', { name: 'Pindah ke jam 22.20?' })
  await expect(dialog.getByText('Jam 23.50 baru saja penuh dipesan orang lain.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Ya, pindah' }).click()
  await expect(page.getByRole('heading', { name: 'Bayar pesanan' })).toBeVisible()
  await expect(page.getByText('Mama Bento · ambil hari ini 22.20')).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('tenant tutup tepat saat Bayar diketuk: galat jelas dan tidak ada pesanan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await checkoutMamaBento(page)
  // Penjual menutup tenant di tab lain dan pembeli mengetuk Bayar sebelum layar sempat diperbarui.
  await page.evaluate(() => {
    const key = 'jaminin:demo'
    const s = JSON.parse(localStorage.getItem(key)!)
    s.tenants.find((t: { slug: string }) => t.slug === 'mama-bento').paused = true
    const nilai = JSON.stringify(s)
    localStorage.setItem(key, nilai)
    window.dispatchEvent(new StorageEvent('storage', { key, newValue: nilai }))
    const tombol = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && /^Bayar Rp/.test(b.textContent!.trim()))
    tombol[0].click()
  })
  await expect(page.getByRole('alert').filter({ hasText: 'Mama Bento baru saja tutup sementara. Isi keranjang tetap tersimpan.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tenant tutup sementara' }).filter({ visible: true })).toBeDisabled()
  await expect(page).toHaveURL(/\/checkout$/)
  expect(errors, errors.join('\n')).toEqual([])
})

test('beranda: tombol jeda kuliah, pencarian menu, lalu geser jam ambil sekali', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await page.getByRole('button', { name: '11.05' }).click()
  await expect(page.getByRole('button', { name: '11.05' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('searchbox', { name: 'Cari menu atau tenant' }).fill('bakso')
  await page.getByRole('link', { name: /Bakso Malang Bakso Malang Mahkota/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Bakso Malang' })
  await dialog.getByRole('button', { name: /^Tambah ke keranjang/ }).click()
  await expect(dialog.getByText('Pilih pilihan mi dulu.')).toBeVisible()
  await dialog.getByText('Bihun', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Tambah ke keranjang, Rp20.000' }).click()

  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await expect(page.getByRole('button', { name: /Ganti jam$/ })).toHaveAccessibleName(/^Hari ini 11\.05, sisa \d dari \d pesanan/)
  await page.getByRole('button', { name: 'Bayar Rp21.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp21.000' }).click()

  await page.getByRole('button', { name: 'Geser jam ambil' }).click()
  const move = page.getByRole('dialog', { name: 'Geser jam ambil' })
  await move.getByRole('option', { name: '11.20, sisa 3 pesanan' }).click()
  await move.getByRole('button', { name: 'Geser ke 11.20' }).click()
  await expect(page.getByText('Digeser dari 11.05')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Geser jam ambil' })).toHaveCount(0)
  await noHorizontalScroll(page)
  expect(errors, errors.join('\n')).toEqual([])
})

test('beranda: urutan A sampai Z hanya mengubah daftar tenant, bukan kartu dan deret tercepat', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  const kartu = page.getByRole('link', { name: /^Paling cepat diambil/ })
  const deret = page.getByRole('region', { name: 'Siap paling cepat' })
  const kartuAwal = await kartu.textContent()
  const deretAwal = await deret.textContent()

  await page.getByRole('button', { name: 'Urutkan: Paling cepat' }).click()
  await page.getByRole('menu', { name: 'Urutkan' }).getByRole('menuitemradio', { name: 'A sampai Z' }).click()
  await expect(page.getByRole('menu', { name: 'Urutkan' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Urutkan: A sampai Z' })).toBeFocused()
  const semua = page.getByRole('region', { name: 'Semua tenant' })
  await expect(semua.getByRole('listitem').first()).toContainText('Bakso Malang Mahkota')
  const nama = await semua.getByRole('listitem').evaluateAll((li) => li.map((x) => x.querySelector('p')?.textContent ?? ''))
  expect(nama).toEqual([...nama].sort((a, b) => a.localeCompare(b, 'id')))
  await expect(kartu).toHaveText(kartuAwal!)
  await expect(deret).toHaveText(deretAwal!)
  expect(errors, errors.join('\n')).toEqual([])
})

test('geser jam ambil ke jam penuh: jam berikutnya yang masih ada dipilihkan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await checkoutMamaBento(page)
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp26.000' }).click()

  await page.getByRole('button', { name: 'Geser jam ambil' }).click()
  const move = page.getByRole('dialog', { name: 'Geser jam ambil' })
  // Jam terdekat sesudah jam ambil sekarang (11.10) langsung terpilih.
  await expect(move.getByRole('button', { name: 'Geser ke 11.15' })).toBeEnabled()
  // Jam yang dipilih terlewat selagi dialog terbuka: jam terdekat sesudahnya dipilihkan dan diberitahukan.
  await move.getByRole('option', { name: /^11\.25, sisa/ }).click()
  await expect(move.getByRole('button', { name: 'Geser ke 11.25' })).toBeEnabled()
  await page.clock.fastForward('20:00')
  await expect(move.getByText(/^Jam 11\.25 terlalu mepet, pesananmu tidak sempat disiapkan\. Jam 11\.40 sudah dipilih\.$/)).toBeVisible()
  // Data contoh: Mama Bento penuh pukul 11.30 dan 11.35. Roda tidak berhenti di jam penuh.
  await move.getByRole('option', { name: '11.35, penuh' }).click()
  await expect(move.getByRole('option', { name: '11.40, sisa 3 pesanan' })).toHaveAttribute('aria-selected', 'true')
  await expect(move.getByText('11.35 penuh, dipindah ke 11.40.')).toBeVisible()
  await move.getByRole('button', { name: 'Geser ke 11.40' }).click()
  await expect(page.getByText('Digeser dari 11.10')).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('pengingat pesanan: ubin jam dipilih, lalu jam ambil dan alarmnya disimpan ke kalender', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await checkoutMamaBento(page)
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp26.000' }).click()

  await page.getByRole('button', { name: /^Ingatkan pukul 11\.05/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Ingatkan aku' })
  await expect(lembar.getByRole('radio', { name: 'Pukul 11.05, 5 menit sebelum jam ambil' })).toHaveAttribute('aria-checked', 'true')
  await lembar.getByRole('radio', { name: 'Pukul 11.00, 10 menit sebelum jam ambil' }).click()
  await expect(lembar).toBeHidden()
  await expect(page.getByRole('button', { name: /^Ingatkan pukul 11\.00/ })).toBeVisible()

  await page.getByRole('button', { name: /^Ingatkan pukul 11\.00/ }).click()
  const unduhan = page.waitForEvent('download')
  await lembar.getByRole('button', { name: /^Simpan ke Kalender/ }).click()
  const berkas = await unduhan
  expect(berkas.suggestedFilename()).toMatch(/^jaminin-\d+\.ics$/)
  const isi = await (await berkas.createReadStream()).toArray().then((b) => Buffer.concat(b).toString('utf8'))
  // Jam ambil 11.10 WIB = 04.10 UTC, alarm 10 menit sebelumnya.
  expect(isi).toContain('DTSTART:20261201T041000Z')
  expect(isi).toContain('TRIGGER:-PT10M')
  expect(isi).toContain('SUMMARY:Ambil pesanan Mama Bento #')
  expect(errors, errors.join('\n')).toEqual([])
})

test('penjual menutup sementara: pembeli melihat tutup dan tidak bisa memesan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Penjual')
  await page.getByRole('combobox', { name: 'Tenant yang dikelola' }).selectOption('warung-nusantara')
  await page.getByRole('switch', { name: 'Terima pesanan baru' }).click()
  await page.getByRole('dialog', { name: 'Tutup sementara' }).getByRole('button', { name: '30 menit' }).click()
  await expect(page.getByText('Tutup sampai 11.17', { exact: true })).toBeVisible()
  await switchAccount(page, 'Pembeli')
  await expect(page.getByRole('link', { name: /Warung Nusantara.*Tutup sementara/ })).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('menu habis setelah dibayar, laporan, dan uang kembali manual lintas tiga akun', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await openTenant(page, 'Mama Bento')
  await page.getByRole('button', { name: 'Tambah Chicken Katsu' }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await expect(page.getByLabel('Nama pengambil')).toHaveValue('Haidar')
  await page.getByRole('button', { name: 'Bayar Rp26.000' }).click()
  await page.getByRole('button', { name: 'Bayar sekarang Rp26.000' }).click()
  await expect(page.getByText('Kode ambil', { exact: true })).toBeVisible()
  const orderUrl = page.url()

  await switchAccount(page, 'Penjual')
  await page.getByRole('alert').getByRole('button', { name: 'Lihat' }).click()
  const kartu = page.locator('li', { hasText: 'Haidar' }).filter({ hasText: 'Chicken Katsu' }).filter({ visible: true }).first()
  await kartu.getByRole('button', { name: 'Rincian' }).click()
  await page.getByRole('dialog', { name: /^Pesanan #\d{3}$/ }).getByRole('button', { name: 'Habis' }).click()
  await page.getByRole('dialog', { name: 'Yakin?' }).getByRole('button', { name: 'Ya, lanjutkan' }).click()
  await expect(page.getByRole('dialog', { name: /^Pesanan #\d{3}$/ }).getByText('Habis, menunggu pilihan pembeli')).toBeVisible()
  await page.getByRole('dialog', { name: /^Pesanan #\d{3}$/ }).getByRole('button', { name: 'Tutup' }).click()
  await expect(kartu.getByText('Habis, menunggu pilihan pembeli')).toBeVisible()

  await switchAccount(page, 'Pembeli')
  await page.goto(orderUrl)
  await expect(page.getByText(/Ada menu yang habis/)).toBeVisible()
  await page.getByRole('button', { name: 'Chicken Wings, Rp20.000 (kembali Rp5.000)' }).click()
  await expect(page.getByText(/Ada menu yang habis/)).toHaveCount(0)
  await expect(page.getByText('1x Chicken Wings')).toBeVisible()

  await page.getByRole('button', { name: 'Laporkan masalah' }).click()
  const lapor = page.getByRole('dialog', { name: 'Laporkan masalah' })
  await lapor.getByLabel('Ceritakan').fill('Sausnya kurang')
  await lapor.getByRole('button', { name: 'Kirim laporan' }).click()
  await expect(lapor.getByText(/Laporan terkirim/)).toBeVisible()
  await lapor.getByRole('button', { name: 'Tutup' }).first().click()

  await switchAccount(page, 'Tim Jaminin')
  await page.getByRole('link', { name: '1 laporan baru dari pembeli' }).click()
  await page.getByLabel(/Balasan untuk pembeli/).fill('Maaf, kami kembalikan Rp2.000.')
  await page.getByRole('radiogroup', { name: 'Status' }).getByRole('radio', { name: 'Diproses' }).click()
  await expect(page.getByRole('radio', { name: 'Diproses' })).toBeChecked()
  await page.getByRole('button', { name: 'Simpan' }).click()
  await page.getByRole('button', { name: 'Uang kembali' }).click()
  await page.getByLabel('Jumlah (Rp)').fill('2000')
  await page.getByLabel('Alasan', { exact: true }).fill('Saus kurang')
  await page.getByRole('button', { name: 'Kembalikan Rp2.000' }).click()
  await noHorizontalScroll(page)

  await switchAccount(page, 'Pembeli')
  await page.goto(orderUrl)
  await expect(page.getByText('Maaf, kami kembalikan Rp2.000.')).toBeVisible()
  await expect(page.getByText('Rp2.000 dari tim Jaminin: Saus kurang')).toBeVisible()
  await expect(page.getByText('Rp7.000', { exact: true })).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})
