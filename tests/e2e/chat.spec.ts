import { expect, test } from '@playwright/test'
import { buka, login, noHorizontalScroll, openTenant, switchAccount, watchErrors } from './bantuan'

const PAGI = new Date('2026-12-01T10:47:00+07:00')

// Chat simulasi per pesanan (I7, I11): pembeli mengirim balasan cepat dan teks bebas, penjual melihat pratinjau di kartu,
// membalas, lalu pembeli menerima notifikasi. Setelah pesanan selesai, chat tertutup.
test('chat pembeli dan penjual selama pesanan berjalan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  await login(page, 'Pembeli')
  await openTenant(page, 'Mama Bento')
  await page.getByRole('button', { name: /^Chicken Katsu/ }).click()
  await page.getByRole('dialog', { name: 'Chicken Katsu' }).getByRole('button', { name: /^Tambah ke keranjang/ }).click()
  await page.getByRole('link', { name: /Keranjang \(1\)/ }).click()
  await page.getByLabel('Nama pengambil').fill('Haidar')
  await page.getByRole('button', { name: /^Bayar Rp/ }).click()
  await page.getByRole('button', { name: /^Bayar sekarang/ }).click()
  const kode = (await page.getByTestId('kode-ambil').textContent())!.trim()
  const halamanPesanan = new URL(page.url()).pathname

  await page.getByRole('button', { name: 'Chat penjual' }).click()
  const chat = page.getByRole('dialog', { name: 'Chat Mama Bento' })
  await expect(chat.getByText('Belum ada pesan.')).toBeVisible()
  await chat.getByRole('button', { name: 'Saya terlambat 5 menit' }).click()
  await expect(chat.getByRole('button', { name: 'Kirim pesan' })).toBeDisabled()
  await chat.getByLabel('Tulis pesan').fill('Nasinya sedikit saja')
  await chat.getByLabel('Tulis pesan').press('Enter')
  await expect(chat.getByRole('list', { name: 'Pesan' }).getByRole('listitem')).toHaveCount(2)
  await expect(chat.getByLabel('Tulis pesan')).toHaveValue('')
  await noHorizontalScroll(page)
  await chat.getByRole('button', { name: 'Tutup' }).click()

  await switchAccount(page, 'Penjual')
  await buka(page, '/penjual?tenant=mama-bento')
  const kartu = page.locator('article', { hasText: 'Haidar' }).filter({ visible: true }).first()
  await expect(kartu.getByText('2 pesan baru dari pembeli')).toBeVisible()
  await expect(kartu.getByText('Nasinya sedikit saja')).toBeVisible()
  await kartu.getByRole('button', { name: 'Chat 2 pesan baru' }).click()
  const chatPenjual = page.getByRole('dialog', { name: 'Chat Haidar' })
  await expect(chatPenjual.getByText('Saya terlambat 5 menit')).toBeVisible()
  await chatPenjual.getByRole('button', { name: 'Pesanan siap, silakan ambil' }).click()
  await chatPenjual.getByRole('button', { name: 'Tutup' }).click()
  // Sudah dibaca: pratinjau dan jumlah di tombol hilang.
  await expect(kartu.getByText('2 pesan baru dari pembeli')).toBeHidden()
  await expect(kartu.getByRole('button', { name: 'Chat', exact: true })).toBeVisible()

  await switchAccount(page, 'Pembeli')
  await buka(page, '/notifikasi')
  // Notifikasi membuka halaman pesanan di dalam aplikasi.
  await page.getByText('Pesan dari Mama Bento').click()
  await page.waitForURL((u) => u.pathname === halamanPesanan)
  await page.getByRole('button', { name: 'Chat penjual 1 pesan baru' }).click()
  await expect(page.getByRole('dialog', { name: 'Chat Mama Bento' }).getByText('Pesanan siap, silakan ambil')).toBeVisible()
  await page.getByRole('dialog', { name: 'Chat Mama Bento' }).getByRole('button', { name: 'Tutup' }).click()
  await expect(page.getByRole('button', { name: 'Chat penjual', exact: true })).toBeVisible()

  // Pesanan selesai: tombol chat hilang di kedua sisi.
  await switchAccount(page, 'Penjual')
  await buka(page, '/penjual?tenant=mama-bento')
  await page.getByRole('button', { name: 'Serahkan kode' }).filter({ visible: true }).click()
  const serah = page.getByRole('dialog', { name: 'Serahkan dengan kode' })
  await serah.getByLabel('Kode ambil').fill(kode)
  await serah.getByRole('button', { name: 'Cari pesanan' }).click()
  await serah.getByRole('button', { name: 'Serahkan', exact: true }).click()
  await expect(serah.getByText(/atas nama Haidar selesai/)).toBeVisible()
  await serah.getByRole('button', { name: 'Tutup' }).last().click()
  await expect(serah).toBeHidden()
  await switchAccount(page, 'Pembeli')
  await buka(page, halamanPesanan)
  await expect(page.getByRole('button', { name: /^Chat penjual/ })).toHaveCount(0)
  expect(errors, errors.join('\n')).toEqual([])
})
