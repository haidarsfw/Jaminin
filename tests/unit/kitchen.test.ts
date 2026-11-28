import { describe, expect, it } from 'vitest'
import { itemLabel, prepSummary } from '../../src/features/kitchen'

const line = (name: string, quantity: number, options: string[] = []) => ({ name, quantity, options: options.map((o) => ({ name: o })) })
const order = (id: string, pickupMinutes: number, status: string, lines: ReturnType<typeof line>[]) => ({ id, pickupMinutes, status, lines })

describe('daftar siap-masak', () => {
  it('menjumlahkan porsi yang sama per jam ambil, terbanyak lebih dulu', () => {
    const slots = prepSummary([
      order('a', 665, 'diterima', [line('Kopi Susu', 2, ['Dingin', 'Normal']), line('Matcha Latte', 1)]),
      order('b', 665, 'disiapkan', [line('Kopi Susu', 1, ['Dingin', 'Normal']), line('Matcha Latte', 1)]),
      order('c', 665, 'diterima', [line('Kopi Susu', 1, ['Panas', 'Normal'])]),
    ])
    expect(slots).toHaveLength(1)
    expect(slots[0].minutes).toBe(665)
    expect(slots[0].lines).toEqual([
      { label: 'Kopi Susu (Dingin, Normal)', quantity: 3 },
      { label: 'Matcha Latte', quantity: 2 },
      { label: 'Kopi Susu (Panas, Normal)', quantity: 1 },
    ])
    expect(slots[0].portions).toBe(6)
    expect(slots[0].orders.map((o) => o.id)).toEqual(['a', 'b', 'c'])
  })

  it('mengurutkan jam ambil dan melewati pesanan yang sudah siap, selesai, atau batal', () => {
    const slots = prepSummary([
      order('a', 720, 'diterima', [line('Teriyaki', 1)]),
      order('b', 690, 'disiapkan', [line('Chicken Katsu', 2)]),
      order('c', 690, 'siap', [line('Chicken Katsu', 5)]),
      order('d', 690, 'selesai', [line('Chicken Katsu', 5)]),
      order('e', 690, 'dibatalkan', [line('Chicken Katsu', 5)]),
    ])
    expect(slots.map((s) => s.minutes)).toEqual([690, 720])
    expect(slots[0].lines).toEqual([{ label: 'Chicken Katsu', quantity: 2 }])
  })

  it('menulis label menu dengan pilihannya', () => {
    expect(itemLabel(line('Mi Ayam', 1, ['Pangsit', 'Bakso']))).toBe('Mi Ayam (Pangsit, Bakso)')
    expect(itemLabel(line('Burger', 1))).toBe('Burger')
  })
})
