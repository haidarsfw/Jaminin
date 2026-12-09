import { describe, expect, it } from 'vitest'
import { bacaQr, isiQr } from '../../src/lib/qrPesanan'
import type { Order } from '../../src/demo/types'

const order = {
  id: 'o-1a',
  tenantId: 'mama-bento',
  number: 3,
  pickupCode: 'J4M1',
  pickupName: 'Haidar "H" | Bani',
  pickupDate: '2026-12-09',
  pickupMinutes: 11 * 60 + 10,
  lines: [
    { itemId: 'a', name: 'Chicken Katsu', quantity: 2, unitPrice: 25000, prepMinutes: 8, options: [] },
    { itemId: 'b', name: 'Mie Rebus Tek Tek', quantity: 1, unitPrice: 18000, prepMinutes: 8, options: [{ id: 'x', group: 'Level', name: 'Level 2', priceDelta: 0 }] },
  ],
} as unknown as Order

describe('isi QR kode ambil (I3)', () => {
  it('memuat kode dan ringkasan pesanan, dan terbaca kembali utuh', () => {
    const text = isiQr(order)
    expect(text.startsWith('JMN2{')).toBe(true)
    expect(bacaQr(text)).toEqual({
      code: 'J4M1',
      id: 'o-1a',
      ringkasan: {
        id: 'o-1a',
        code: 'J4M1',
        tenantId: 'mama-bento',
        number: 3,
        name: 'Haidar "H" | Bani',
        date: '2026-12-09',
        minutes: 670,
        lines: [
          { quantity: 2, name: 'Chicken Katsu' },
          { quantity: 1, name: 'Mie Rebus Tek Tek (Level 2)' },
        ],
      },
    })
  })

  it('tetap membaca QR lama dan kode polos', () => {
    expect(bacaQr('JMN1:o-1a:J4M1')).toEqual({ id: 'o-1a', code: 'J4M1' })
    expect(bacaQr(' j4m1 ')).toEqual({ code: 'J4M1' })
  })

  it('menolak QR lain dan isi yang rusak', () => {
    expect(bacaQr('https://contoh.id')).toBeNull()
    expect(bacaQr('JMNPAY:J4M1')).toBeNull()
    expect(bacaQr('JMN2{rusak')).toBeNull()
    expect(bacaQr('JMN2{"i":"o-1","c":"ab","t":"x","a":"A","d":"2026-12-09","m":600,"l":[]}')).toBeNull()
  })
})
