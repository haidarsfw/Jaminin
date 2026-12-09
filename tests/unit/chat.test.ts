import { describe, expect, it } from 'vitest'
import * as engine from '../../src/demo/engine'
import { DemoError } from '../../src/demo/rules'
import { freshState } from '../../src/demo/seed'
import { wibToMs } from '../../src/demo/time'
import type { DemoState } from '../../src/demo/types'

const NOW = wibToMs('2026-12-01', 10 * 60 + 47)
const katsu = 'rustic-grill-bbq--nasi-ayam-katsu'
const level1 = `${katsu}--g0o1`

function state(): DemoState {
  const s = freshState(NOW)
  s.orders = []
  s.counters = {}
  s.notices = []
  return s
}

function pesanan(s: DemoState) {
  const o = engine.createOrder(
    s,
    { tenantId: 'rustic-grill-bbq', pickupDate: '2026-12-01', pickupMinutes: 12 * 60, lines: [{ itemId: katsu, optionIds: [level1], quantity: 1 }], pickupName: 'Uji', dining: 'bungkus', cutlery: false, note: '' },
    NOW,
  )
  return o
}

function code(fn: () => void): string {
  try {
    fn()
  } catch (e) {
    return e instanceof DemoError ? e.code : String(e)
  }
  return 'tidak gagal'
}

describe('chat pesanan', () => {
  it('hanya terbuka setelah dibayar dan selama pesanan berjalan', () => {
    const s = state()
    const o = pesanan(s)
    expect(engine.chatTerbuka(o)).toBe(false)
    expect(code(() => engine.sendChat(s, o.id, 'pembeli', 'Halo', NOW))).toBe('chat_closed')
    engine.payOrder(s, o.id, NOW)
    expect(engine.chatTerbuka(o)).toBe(true)
    engine.sellerSetStatus(s, o.id, 'disiapkan', NOW)
    engine.sellerSetStatus(s, o.id, 'siap', NOW)
    expect(engine.chatTerbuka(o)).toBe(true)
    engine.handover(s, o.id, o.pickupCode!, NOW)
    expect(engine.chatTerbuka(o)).toBe(false)
    expect(code(() => engine.sendChat(s, o.id, 'penjual', 'Terima kasih', NOW))).toBe('chat_closed')
  })

  it('pesanan pembeli contoh tidak punya chat', () => {
    const s = freshState(NOW)
    const contoh = s.orders.find((o) => o.buyer !== 'pembeli' && o.paidAt && o.status === 'diterima')
    expect(contoh).toBeDefined()
    expect(engine.chatTerbuka(contoh!)).toBe(false)
  })

  it('menolak pesan kosong dan pesan lebih dari 200 karakter, lalu merapikan spasi', () => {
    const s = state()
    const o = pesanan(s)
    engine.payOrder(s, o.id, NOW)
    expect(code(() => engine.sendChat(s, o.id, 'pembeli', '   ', NOW))).toBe('chat_empty')
    expect(code(() => engine.sendChat(s, o.id, 'pembeli', 'a'.repeat(engine.CHAT_LIMIT + 1), NOW))).toBe('chat_too_long')
    engine.sendChat(s, o.id, 'pembeli', `  ${'a'.repeat(engine.CHAT_LIMIT)}  `, NOW)
    expect(o.chat?.[0].text).toHaveLength(engine.CHAT_LIMIT)
  })

  it('menghitung pesan belum dibaca per pihak dan memberi notifikasi ke lawan bicara', () => {
    const s = state()
    const o = pesanan(s)
    engine.payOrder(s, o.id, NOW)
    s.notices = []
    engine.sendChat(s, o.id, 'pembeli', 'Saya terlambat 5 menit', NOW + 1000)
    engine.sendChat(s, o.id, 'pembeli', 'Tolong tanpa sambal', NOW + 2000)
    expect(engine.chatBelumDibaca(o, 'penjual')).toBe(2)
    expect(engine.chatBelumDibaca(o, 'pembeli')).toBe(0)
    expect(s.notices.filter((n) => n.to === 'penjual' && n.kind === 'pesan_baru' && n.orderId === o.id)).toHaveLength(2)

    engine.readChat(s, o.id, 'penjual', NOW + 3000)
    expect(engine.chatBelumDibaca(o, 'penjual')).toBe(0)

    // Membalas sekaligus menandai semua pesan lawan bicara sudah dibaca.
    engine.sendChat(s, o.id, 'pembeli', 'Terima kasih', NOW + 4000)
    engine.sendChat(s, o.id, 'penjual', 'Mohon tunggu sebentar', NOW + 5000)
    expect(engine.chatBelumDibaca(o, 'penjual')).toBe(0)
    expect(engine.chatBelumDibaca(o, 'pembeli')).toBe(1)
    expect(s.notices.some((n) => n.to === 'pembeli' && n.kind === 'pesan_baru' && n.title === 'Pesan dari Rustic Grill BBQ')).toBe(true)
  })

  it('membaca tanpa pesan baru tidak mengubah data', () => {
    const s = state()
    const o = pesanan(s)
    engine.payOrder(s, o.id, NOW)
    engine.readChat(s, o.id, 'pembeli', NOW)
    expect(o.chatRead).toBeUndefined()
  })
})
