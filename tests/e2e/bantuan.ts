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
}

export async function switchAccount(page: Page, account: 'Pembeli' | 'Penjual' | 'Tim Jaminin'): Promise<void> {
  await page.getByRole('button', { name: /^(Pembeli|Penjual|Tim Jaminin)/, exact: false }).first().click()
  await page.getByRole('dialog', { name: 'Ganti akun' }).getByRole('button', { name: new RegExp(`^${account}`) }).click()
}
