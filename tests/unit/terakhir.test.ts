import { describe, expect, it } from 'vitest'
import * as engine from '../../src/demo/engine'
import { pilihanAwal } from '../../src/demo/rules'
import { freshState } from '../../src/demo/seed'
import { wibToMs } from '../../src/demo/time'
import type { DemoState } from '../../src/demo/types'

const NOW = wibToMs('2026-12-01', 10 * 60 + 47)
const katsu = 'rustic-grill-bbq--nasi-ayam-katsu'
const level2 = `${katsu}--g0o2`
const keju = `${katsu}--g1o0`
const burger = 'rustic-grill-bbq--burger'

function state(): DemoState {
  const s = freshState(NOW)
  s.orders = []
  s.counters = {}
  return s
}

function pesan(s: DemoState, note: string, optionIds: string[], tenantId = 'rustic-grill-bbq', itemId = katsu) {
  const o = engine.createOrder(
    s,
    { tenantId, pickupDate: '2026-12-01', pickupMinutes: 12 * 60 + 15, lines: [{ itemId, optionIds, quantity: 1 }], pickupName: 'Uji', dining: 'di_sini', cutlery: true, note },
    NOW,
  )
  // Pesanan berikutnya hanya boleh dibuat kalau tidak ada yang menunggu bayar.
  engine.cancelOrder(s, o.id, NOW)
  return o
}

describe('pilihan terakhir pembeli', () => {
  it('pesanan menyimpan jam ambil, pilihan per menu, dan catatan per tenant', () => {
    const s = state()
    pesan(s, 'Sambal dipisah', [level2, keju])
    expect(s.profile.terakhir).toEqual({
      jam: 12 * 60 + 15,
      pilihan: { [katsu]: [level2, keju] },
      catatan: { 'rustic-grill-bbq': 'Sambal dipisah' },
    })
  })

  it('bungkus dan alat makan tidak ikut diingat', () => {
    const s = state()
    pesan(s, '', [level2])
    expect(Object.keys(s.profile.terakhir ?? {}).sort()).toEqual(['catatan', 'jam', 'pilihan'])
  })

  it('catatan kosong menghapus catatan lama tenant itu, tenant lain tidak tersentuh', () => {
    const s = state()
    pesan(s, 'Tanpa bawang', [level2])
    s.profile.terakhir!.catatan!['mama-bento'] = 'Nasi sedikit'
    pesan(s, '', [level2])
    expect(s.profile.terakhir?.catatan).toEqual({ 'mama-bento': 'Nasi sedikit' })
  })

  it('pilihan menu lain tetap tersimpan saat menu berbeda dipesan', () => {
    const s = state()
    pesan(s, '', [level2, keju])
    pesan(s, '', [], 'rustic-grill-bbq', burger)
    expect(s.profile.terakhir?.pilihan).toEqual({ [katsu]: [level2, keju], [burger]: [] })
  })

  it('pilihan awal di lembar menu hanya memakai pilihan yang masih ada dan sesuai batas', () => {
    const item = state().tenants.find((t) => t.id === 'rustic-grill-bbq')!.items.find((i) => i.id === katsu)!
    expect(pilihanAwal(item, [level2, keju])).toEqual({ [`${katsu}--g0`]: [level2], [`${katsu}--g1`]: [keju] })
    expect(pilihanAwal(item, ['hilang', `${katsu}--g0o1`, level2])).toEqual({ [`${katsu}--g0`]: [`${katsu}--g0o1`], [`${katsu}--g1`]: [] })
    expect(pilihanAwal(item)).toEqual({ [`${katsu}--g0`]: [], [`${katsu}--g1`]: [] })
  })
})
