import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as engine from '../../src/demo/engine'
import { canBuyerCancel, DemoError, earliestPickup, firstAvailable, nextOpenSlot, orderMoney, priceLine, slotsFor } from '../../src/demo/rules'
import { freshState } from '../../src/demo/seed'
import { clockLabel, MINUTE, wibDate, wibMinutes, wibToMs } from '../../src/demo/time'
import type { DemoState } from '../../src/demo/types'

// Selasa, 1 Desember 2026, 10.47 WIB.
const NOW = wibToMs('2026-12-01', 10 * 60 + 47)

function state(now = NOW): DemoState {
  const s = freshState(now)
  // Mulai bersih untuk uji aturan: tanpa pesanan contoh.
  s.orders = []
  s.counters = {}
  return s
}

const katsu = 'rustic-grill-bbq--nasi-ayam-katsu'
const katsuLevel1 = 'rustic-grill-bbq--nasi-ayam-katsu--g0o1'
const rustic = 'rustic-grill-bbq'

function order(s: DemoState, minutes: number, now = NOW, date = '2026-12-01') {
  return engine.createOrder(
    s,
    { tenantId: rustic, pickupDate: date, pickupMinutes: minutes, lines: [{ itemId: katsu, optionIds: [katsuLevel1], quantity: 1 }], pickupName: 'Uji', dining: 'bungkus', cutlery: false, note: '' },
    now,
  )
}

function code(err: unknown): string {
  return err instanceof DemoError ? err.code : String(err)
}

describe('jam ambil', () => {
  it('mengikuti contoh PRD: 10.47 + 5 + 5 + 12 = 11.09, dibulatkan ke 11.10', () => {
    expect(clockLabel(wibMinutes(earliestPickup(NOW, 5, 12)))).toBe('11.10')
  })

  it('tepat di kelipatan 5 menit tidak dibulatkan lagi', () => {
    const now = wibToMs('2026-12-01', 10 * 60 + 48)
    expect(clockLabel(wibMinutes(earliestPickup(now, 5, 12)))).toBe('11.10')
    expect(clockLabel(wibMinutes(earliestPickup(now + 1000, 5, 12)))).toBe('11.15')
  })

  it('menandai jam sebelum jam tercepat sebagai lewat, dan jam terakhir 23.50', () => {
    const s = state()
    const slots = slotsFor(s.tenants.find((t) => t.id === rustic)!, s.orders, '2026-12-01', 12, NOW)
    expect(slots.find((x) => x.minutes === 11 * 60 + 5)?.status).toBe('lewat')
    expect(slots.find((x) => x.minutes === 11 * 60 + 10)?.status).toBe('tersedia')
    expect(clockLabel(slots[slots.length - 1].minutes)).toBe('23.50')
  })

  it('hanya hari ini dan besok', () => {
    const s = state()
    const tenant = s.tenants.find((t) => t.id === rustic)!
    expect(slotsFor(tenant, s.orders, '2026-12-02', 0, NOW).length).toBeGreaterThan(0)
    expect(slotsFor(tenant, s.orders, '2026-12-03', 0, NOW)).toEqual([])
  })

  it('jam tercepat pindah ke besok mendekati tengah malam', () => {
    const s = state()
    const late = wibToMs('2026-12-01', 23 * 60 + 40)
    expect(firstAvailable(s.tenants.find((t) => t.id === rustic)!, s.orders, 12, late)).toEqual({ date: '2026-12-02', minutes: 5 })
  })
})

describe('kuota', () => {
  it('penuh setelah 3 pesanan, dan pesanan ke-4 di jam yang sama ditolak', () => {
    const s = state()
    for (let i = 0; i < 3; i += 1) {
      const o = order(s, 12 * 60)
      engine.payOrder(s, o.id, NOW)
    }
    const slot = slotsFor(s.tenants.find((t) => t.id === rustic)!, s.orders, '2026-12-01', 12, NOW).find((x) => x.minutes === 12 * 60)
    expect(slot).toMatchObject({ status: 'penuh', remaining: 0 })
    expect(() => order(s, 12 * 60)).toThrow(DemoError)
    try {
      order(s, 12 * 60)
    } catch (e) {
      expect(code(e)).toBe('slot_full')
    }
  })

  it('pesanan kedaluwarsa dan batal melepas kuotanya', () => {
    const s = state()
    const a = order(s, 12 * 60)
    engine.tick(s, a.payDeadline + 1000)
    expect(a.status).toBe('kedaluwarsa')
    const b = order(s, 12 * 60, a.payDeadline + 2000)
    engine.payOrder(s, b.id, a.payDeadline + 3000)
    engine.cancelOrder(s, b.id, a.payDeadline + 4000)
    const slot = slotsFor(s.tenants.find((t) => t.id === rustic)!, s.orders, '2026-12-01', 12, NOW).find((x) => x.minutes === 12 * 60)
    expect(slot?.remaining).toBe(3)
  })
})

describe('membuat pesanan', () => {
  it('menolak jam yang terlalu cepat', () => {
    const s = state()
    expect(() => order(s, 11 * 60 + 5)).toThrow('slot_too_soon')
  })

  it('hanya satu pesanan menunggu bayar per pembeli', () => {
    const s = state()
    order(s, 12 * 60)
    expect(() => order(s, 12 * 60 + 5)).toThrow('unpaid_order_exists')
  })

  it('menolak menu habis dan pilihan wajib yang kosong', () => {
    const s = state()
    engine.setItemAvailable(s, katsu, false)
    expect(() => order(s, 12 * 60)).toThrow('item_sold_out')
    const item = s.tenants.find((t) => t.id === rustic)!.items.find((i) => i.id === katsu)!
    expect(() => priceLine(item, [], 1)).toThrow('invalid_option_count')
  })

  it('menghitung harga dengan pilihan berbayar dan biaya layanan', () => {
    const s = state()
    const extraKeju = 'rustic-grill-bbq--nasi-ayam-katsu--g1o0'
    const o = engine.createOrder(
      s,
      { tenantId: rustic, pickupDate: '2026-12-01', pickupMinutes: 12 * 60, lines: [{ itemId: katsu, optionIds: [katsuLevel1, extraKeju], quantity: 2 }], pickupName: 'Uji', dining: 'di_sini', cutlery: true, note: 'Tanpa sayur' },
      NOW,
    )
    expect(o.subtotal).toBe(2 * 28000)
    expect(o.total).toBe(56000 + 1000)
    expect(o.payDeadline - o.createdAt).toBe(5 * MINUTE)
  })
})

describe('bayar', () => {
  it('memberi nomor urut per tenant per tanggal ambil dan kode ambil 4 karakter', () => {
    const s = state()
    const a = order(s, 12 * 60)
    engine.payOrder(s, a.id, NOW + 1000)
    const b = order(s, 12 * 60 + 5, NOW + 2000)
    engine.payOrder(s, b.id, NOW + 3000)
    expect([a.number, b.number]).toEqual([1, 2])
    expect(a.status).toBe('diterima')
    expect(a.pickupCode).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{4}$/)
    expect(s.notices.some((n) => n.to === 'penjual' && n.kind === 'pesanan_baru' && n.orderId === a.id)).toBe(true)
  })

  it('lewat 5 menit pesanan gugur', () => {
    const s = state()
    const a = order(s, 12 * 60)
    expect(() => engine.payOrder(s, a.id, a.payDeadline + 1)).toThrow('payment_expired')
    expect(a.status).toBe('kedaluwarsa')
  })
})

describe('batal dan uang kembali', () => {
  it('sebelum disiapkan: uang kembali penuh termasuk biaya layanan, tanpa potongan penjual', () => {
    const s = state()
    const a = order(s, 12 * 60)
    engine.payOrder(s, a.id, NOW)
    engine.cancelOrder(s, a.id, NOW + MINUTE)
    expect(a.status).toBe('dibatalkan')
    expect(a.refunded).toBe(a.total)
    expect(orderMoney(a)).toEqual({ buyerPaid: 0, sellerGets: 0, jamininGets: 0 })
  })

  it('sedang disiapkan: tidak bisa batal sebelum jam ambil, boleh batal mulai jam ambil kalau belum siap', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    engine.sellerSetStatus(s, a.id, 'disiapkan', NOW + MINUTE)
    expect(canBuyerCancel(a, NOW + 2 * MINUTE)).toBe(false)
    expect(() => engine.cancelOrder(s, a.id, NOW + 2 * MINUTE)).toThrow('cannot_cancel')
    const atPickup = wibToMs('2026-12-01', 11 * 60 + 15)
    engine.cancelOrder(s, a.id, atPickup)
    expect(a.endReason).toBe('belum_siap_jam_ambil')
    expect(a.refunded).toBe(a.total)
  })

  it('belum dibayar: batal tanpa biaya', () => {
    const s = state()
    const a = order(s, 12 * 60)
    engine.cancelOrder(s, a.id, NOW)
    expect(a).toMatchObject({ status: 'kedaluwarsa', endReason: 'dibatalkan_pembeli', refunded: 0 })
  })
})

describe('penjual', () => {
  it('menyiapkan hanya di hari ambil, lalu menyerahkan dengan kode yang benar', () => {
    const s = state()
    const besok = order(s, 9 * 60, NOW, '2026-12-02')
    engine.payOrder(s, besok.id, NOW)
    expect(() => engine.sellerSetStatus(s, besok.id, 'disiapkan', NOW)).toThrow('not_pickup_day')

    const a = order(s, 12 * 60)
    engine.payOrder(s, a.id, NOW)
    engine.sellerSetStatus(s, a.id, 'disiapkan', NOW)
    engine.sellerSetStatus(s, a.id, 'siap', NOW)
    expect(() => engine.handover(s, a.id, 'XXXX', NOW)).toThrow('wrong_pickup_code')
    expect(engine.findByCode(s, rustic, a.pickupCode!.toLowerCase(), NOW)?.id).toBe(a.id)
    engine.handover(s, a.id, a.pickupCode!, NOW)
    expect(a.status).toBe('selesai')
    expect(orderMoney(a)).toEqual({ buyerPaid: a.total, sellerGets: a.subtotal - 1000, jamininGets: 2000 })
  })

  it('tahap sekaligus per jam ambil', () => {
    const s = state()
    const a = order(s, 12 * 60)
    engine.payOrder(s, a.id, NOW)
    const b = order(s, 12 * 60, NOW + 1000)
    engine.payOrder(s, b.id, NOW + 1000)
    expect(engine.sellerSetSlot(s, rustic, '2026-12-01', 12 * 60, 'siap', NOW + 2000)).toBe(2)
    expect([a.status, b.status]).toEqual(['siap', 'siap'])
  })
})

describe('pengingat jam ambil', () => {
  it('memberi tahu pembeli sekali saat jam ambil tiba dan pesanan belum siap', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    const atPickup = wibToMs('2026-12-01', 11 * 60 + 15)
    engine.tick(s, atPickup)
    engine.tick(s, atPickup + 1000)
    expect(s.notices.filter((n) => n.kind === 'belum_siap_boleh_batal')).toHaveLength(1)
  })

  it('mengingatkan pembeli sekali, 5 menit sebelum jam ambil, dengan kode ambil', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    const paid = engine.payOrder(s, a.id, NOW)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 9))
    expect(s.notices.filter((n) => n.kind === 'pengingat_jam_ambil')).toHaveLength(0)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 10))
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 12))
    const reminders = s.notices.filter((n) => n.kind === 'pengingat_jam_ambil')
    expect(reminders).toHaveLength(1)
    expect(reminders[0].body).toContain(paid.pickupCode!)
  })

  it('tidak mengingatkan pesanan yang dibayar setelah jam ambil lewat', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 16))
    expect(s.notices.filter((n) => n.kind === 'pengingat_jam_ambil')).toHaveLength(0)
  })
})

describe('jam penuh', () => {
  it('menawarkan jam tersedia berikutnya sesudah jam yang penuh', () => {
    const s = state()
    for (let i = 0; i < 3; i++) {
      const o = order(s, 11 * 60 + 20)
      engine.payOrder(s, o.id, NOW)
    }
    const slots = slotsFor(s.tenants.find((t) => t.id === rustic)!, s.orders, '2026-12-01', 12, NOW)
    expect(slots.find((x) => x.minutes === 11 * 60 + 20)?.status).toBe('penuh')
    expect(clockLabel(nextOpenSlot(slots, 11 * 60 + 20)!.minutes)).toBe('11.25')
  })

  it('data contoh punya jam penuh di Mama Bento untuk demo', () => {
    const s = freshState(NOW)
    const mama = s.tenants.find((t) => t.id === 'mama-bento')!
    const full = slotsFor(mama, s.orders, wibDate(NOW), 0, NOW).filter((x) => x.status === 'penuh')
    expect(full.length).toBeGreaterThanOrEqual(2)
  })
})

describe('pesan lagi', () => {
  it('baris pesanan menyimpan id pilihan supaya keranjang bisa dikembalikan', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    expect(a.lines[0].options.map((o) => o.id)).toEqual([katsuLevel1])
  })
})

describe('data contoh', () => {
  it('8 tenant disetujui, satu pendaftar menunggu, kuota tidak terlampaui', () => {
    const s = freshState(NOW)
    expect(s.tenants.filter((t) => t.status === 'disetujui')).toHaveLength(8)
    expect(s.tenants.filter((t) => t.status === 'menunggu')).toHaveLength(1)
    const perSlot = new Map<string, number>()
    for (const o of s.orders) {
      const k = `${o.tenantId}|${o.pickupDate}|${o.pickupMinutes}`
      perSlot.set(k, (perSlot.get(k) ?? 0) + 1)
    }
    expect(Math.max(...perSlot.values())).toBeLessThanOrEqual(3)
    expect(s.orders.filter((o) => o.status === 'diterima').every((o) => wibToMs(o.pickupDate, o.pickupMinutes) > NOW)).toBe(true)
    expect(s.orders.some((o) => o.pickupDate === wibDate(NOW) && o.status === 'siap')).toBe(true)
  })

  it('tetap sah saat dibuat lewat tengah malam', () => {
    const s = freshState(wibToMs('2026-12-01', 0 * 60 + 20))
    expect(s.orders.every((o) => o.number && o.pickupCode)).toBe(true)
  })
})

describe('geser jam ambil', () => {
  it('sekali saja, sebelum disiapkan, dan melepas kuota jam lama', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    const tenant = s.tenants.find((t) => t.id === rustic)!
    engine.rescheduleOrder(s, a.id, '2026-12-01', 11 * 60 + 30, NOW)
    expect(s.orders[0].pickupMinutes).toBe(11 * 60 + 30)
    expect(slotsFor(tenant, s.orders, '2026-12-01', 12, NOW).find((x) => x.minutes === 11 * 60 + 15)?.remaining).toBe(3)
    expect(s.notices.some((n) => n.kind === 'pesanan_digeser' && n.to === 'penjual')).toBe(true)
    expect(code(tryRun(() => engine.rescheduleOrder(s, a.id, '2026-12-01', 11 * 60 + 40, NOW)))).toBe('cannot_reschedule')
  })

  it('ditolak setelah penjual mulai menyiapkan atau ke jam yang penuh', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    for (let i = 0; i < 3; i++) engine.payOrder(s, order(s, 11 * 60 + 45).id, NOW)
    expect(code(tryRun(() => engine.rescheduleOrder(s, a.id, '2026-12-01', 11 * 60 + 45, NOW)))).toBe('slot_full')
    engine.sellerSetStatus(s, a.id, 'disiapkan', NOW)
    expect(code(tryRun(() => engine.rescheduleOrder(s, a.id, '2026-12-01', 12 * 60, NOW)))).toBe('cannot_reschedule')
  })

  it('pindah ke besok memberi nomor urut baru di tanggal itu', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    const b = order(s, 9 * 60, NOW, '2026-12-02')
    engine.payOrder(s, b.id, NOW)
    engine.rescheduleOrder(s, a.id, '2026-12-02', 9 * 60 + 5, NOW)
    expect(s.orders.find((o) => o.id === a.id)!.number).toBe(2)
  })
})

describe('penjual mengatur toko', () => {
  it('tutup sementara menolak pesanan baru tapi pesanan lama tetap jalan', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    engine.setPaused(s, rustic, true)
    expect(code(tryRun(() => order(s, 11 * 60 + 30)))).toBe('tenant_paused')
    expect(firstAvailable(s.tenants.find((t) => t.id === rustic)!, s.orders, 6, NOW)).toBeNull()
    engine.sellerSetStatus(s, a.id, 'siap', NOW)
    expect(s.orders[0].status).toBe('siap')
  })

  it('kuota dan batas waktu pesan mengubah jam yang ditawarkan, dalam batas yang aman', () => {
    const s = state()
    engine.updateTenantSettings(s, rustic, { quota: 1, cutoffMinutes: 15 })
    const tenant = s.tenants.find((t) => t.id === rustic)!
    expect(clockLabel(wibMinutes(earliestPickup(NOW, tenant.cutoffMinutes, 12)))).toBe('11.20')
    engine.payOrder(s, order(s, 11 * 60 + 20).id, NOW)
    expect(slotsFor(tenant, s.orders, '2026-12-01', 12, NOW).find((x) => x.minutes === 11 * 60 + 20)?.status).toBe('penuh')
    expect(code(tryRun(() => engine.updateTenantSettings(s, rustic, { quota: 0 })))).toBe('invalid_setting')
    expect(code(tryRun(() => engine.updateTenantSettings(s, rustic, { cutoffMinutes: 45 })))).toBe('invalid_setting')
  })
})

describe('kabar antarperan', () => {
  it('pembeli menandai sudah diterima: penjual diberi tahu', () => {
    const s = state()
    const a = order(s, 11 * 60 + 15)
    engine.payOrder(s, a.id, NOW)
    engine.sellerSetStatus(s, a.id, 'siap', NOW)
    engine.confirmReceived(s, a.id, NOW)
    expect(s.notices.some((n) => n.kind === 'diterima_pembeli' && n.to === 'penjual')).toBe(true)
  })

  it('pendaftaran ditolak: penjual menerima alasannya', () => {
    const s = state()
    engine.reviewTenant(s, 'dapur-bu-rini', false, 'Foto menu belum ada', NOW)
    expect(s.notices.find((n) => n.kind === 'pendaftaran_ditolak')?.body).toContain('Foto menu belum ada')
  })

  it('pengingat mengikuti pilihan menit pembeli', () => {
    const s = state()
    engine.setProfile(s, { reminderMinutes: 15 })
    const a = order(s, 11 * 60 + 30)
    engine.payOrder(s, a.id, NOW)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 15))
    expect(s.notices.filter((n) => n.kind === 'pengingat_jam_ambil')).toHaveLength(1)
  })
})

describe('foto contoh', () => {
  it('setiap menu dan tenant punya foto yang ada di public/foto', () => {
    const s = freshState(NOW)
    const files = new Set(readdirSync(new URL('../../public/foto', import.meta.url)))
    for (const t of s.tenants) {
      expect(files.has(t.photo!.replace('/foto/', '')), t.name).toBe(true)
      for (const i of t.items) expect(files.has(i.photo!.replace('/foto/', '')), i.name).toBe(true)
    }
  })
})

function tryRun(fn: () => unknown): unknown {
  try {
    fn()
    return null
  } catch (e) {
    return e
  }
}
