import { expect, test } from '@playwright/test'
import { login, noHorizontalScroll, watchErrors } from './bantuan'

const PAGI = new Date('2026-12-01T10:47:00+07:00')

type Kiriman = { pertanyaan: string; waktu: string; menu: { id: string; harga: number; jam: string | null }[]; faq: unknown[] }

// Tanya Jaminin (I5/I6). Jawaban DeepSeek ditiru di sini, jadi uji tidak memakai saldo API. Yang diuji: data yang
// dikirim aplikasi, kartu saran dari data Jaminin sendiri, dan pesan saat layanan tidak tersedia.
test('Tanya Jaminin menyarankan menu yang ada dan membuka rinciannya', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.install({ time: PAGI })
  let kiriman: Kiriman | undefined
  await page.route('**/api/tanya', async (route) => {
    kiriman = route.request().postDataJSON() as Kiriman
    // Id kedua tidak ada di daftar menu, jadi tidak boleh tampil sebagai kartu.
    await route.fulfill({ json: { jawaban: 'Mi Ayam cocok untukmu, harganya Rp18.000.', menu: ['mie-ayam-bangka-asen--mi-ayam', 'menu-karangan'] } })
  })
  await login(page, 'Pembeli')
  await page.getByRole('button', { name: /^Tanya Jaminin/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Tanya Jaminin' })
  await expect(lembar.getByText('Dijawab AI, bisa keliru.')).toBeVisible()
  await lembar.getByRole('button', { name: 'Makan berat di bawah Rp20.000' }).click()

  await expect(lembar.getByText('Mi Ayam cocok untukmu, harganya Rp18.000.')).toBeVisible()
  const saran = lembar.getByRole('list', { name: 'Menu yang disarankan' }).getByRole('link')
  await expect(saran).toHaveCount(1)
  await expect(saran.first()).toContainText('Mie Ayam Bangka Asen')
  expect(kiriman?.pertanyaan).toBe('Makan berat di bawah Rp20.000')
  expect(kiriman?.waktu).toContain('10.47 WIB')
  expect(kiriman?.menu.find((m) => m.id === 'mie-ayam-bangka-asen--mi-ayam')?.harga).toBe(18000)
  expect(kiriman?.faq.length).toBeGreaterThan(0)
  await noHorizontalScroll(page)

  await saran.first().click()
  await expect(page.getByRole('dialog', { name: 'Mi Ayam' })).toBeVisible()
  expect(errors).toEqual([])
})

test('Tanya Jaminin menampilkan pesan saat layanan tidak tersedia', async ({ page }) => {
  const errors = watchErrors(page)
  await page.route('**/api/tanya', (route) => route.fulfill({ status: 503, json: { galat: 'tidak_tersedia' } }))
  await login(page, 'Pembeli')
  await page.getByRole('button', { name: /^Tanya Jaminin/ }).click()
  const lembar = page.getByRole('dialog', { name: 'Tanya Jaminin' })
  await lembar.getByLabel('Pertanyaan untuk Tanya Jaminin').fill('Ada nasi pedas?')
  await lembar.getByLabel('Pertanyaan untuk Tanya Jaminin').press('Enter')
  await expect(lembar.getByText('Tanya Jaminin sedang tidak tersedia.')).toBeVisible()
  await expect(lembar.getByText('Ada nasi pedas?')).toBeVisible()
  await expect(lembar.getByLabel('Pertanyaan untuk Tanya Jaminin')).toHaveValue('')
  // Browser mencatat respons 503 sebagai galat konsol; itu memang yang diuji di sini.
  expect(errors.filter((e) => !e.includes('503'))).toEqual([])
})
