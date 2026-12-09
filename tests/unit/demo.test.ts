import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as engine from '../../src/demo/engine'
import { canBuyerCancel, DemoError, earliestPickup, firstAvailable, jamTerdekat, nextOpenSlot, orderMoney, priceLine, promoDiscount, slotsFor } from '../../src/demo/rules'
import { freshState, rolloverState } from '../../src/demo/seed'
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

// Pesanan uji memakai makan di sini supaya angkanya tanpa biaya bungkus; biaya bungkus diuji tersendiri.
function order(s: DemoState, minutes: number, now = NOW, date = '2026-12-01') {
  return engine.createOrder(
    s,
    { tenantId: rustic, pickupDate: date, pickupMinutes: minutes, lines: [{ itemId: katsu, optionIds: [katsuLevel1], quantity: 1 }], pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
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

describe('batas porsi', () => {
  it('menolak lebih dari 10 porsi untuk satu menu, semua pilihan dijumlah', () => {
    const s = state()
    const level2 = 'rustic-grill-bbq--nasi-ayam-katsu--g0o2'
    const pesan = (a: number, b: number) =>
      engine.createOrder(
        s,
        { tenantId: rustic, pickupDate: '2026-12-01', pickupMinutes: 12 * 60, lines: [{ itemId: katsu, optionIds: [katsuLevel1], quantity: a }, { itemId: katsu, optionIds: [level2], quantity: b }], pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
        NOW,
      )
    let err: unknown
    try {
      pesan(6, 5)
    } catch (e) {
      err = e
    }
    expect(code(err)).toBe('invalid_quantity')
    expect(pesan(6, 4).lines.reduce((n, l) => n + l.quantity, 0)).toBe(10)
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

  it('jam terdekat: pilihan sendiri, lalu sesudahnya, lalu sebelumnya, tanpa jam yang dikecualikan', () => {
    const s = state()
    for (let i = 0; i < 3; i++) {
      const o = order(s, 11 * 60 + 20)
      engine.payOrder(s, o.id, NOW)
    }
    const slots = slotsFor(s.tenants.find((t) => t.id === rustic)!, s.orders, '2026-12-01', 12, NOW)
    const buka = slots.filter((x) => x.status === 'tersedia')
    expect(jamTerdekat(slots, null)).toBe(buka[0].minutes)
    expect(jamTerdekat(slots, 11 * 60 + 25)).toBe(11 * 60 + 25)
    expect(jamTerdekat(slots, 11 * 60 + 20)).toBe(11 * 60 + 25)
    expect(jamTerdekat(slots, 11 * 60 + 25, 11 * 60 + 25)).toBe(11 * 60 + 30)
    expect(jamTerdekat(slots, 24 * 60)).toBe(buka[buka.length - 1].minutes)
    expect(jamTerdekat([], 11 * 60)).toBeNull()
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

  it('pengingat per pesanan menggantikan pilihan di Akun, dan 0 mematikannya', () => {
    const s = state()
    const a = order(s, 11 * 60 + 30)
    engine.payOrder(s, a.id, NOW)
    engine.setOrderReminder(s, a.id, 15, NOW)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 15))
    expect(s.notices.filter((n) => n.kind === 'pengingat_jam_ambil')).toHaveLength(1)

    const b = order(s, 11 * 60 + 40)
    engine.payOrder(s, b.id, NOW)
    engine.setOrderReminder(s, b.id, 0, NOW)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 38))
    expect(s.notices.filter((n) => n.kind === 'pengingat_jam_ambil' && n.orderId === b.id)).toHaveLength(0)
  })

  it('pengingat per pesanan: waktu yang sudah lewat ditolak, yang masih nanti bisa diingatkan lagi', () => {
    const s = state()
    engine.setProfile(s, { reminderMinutes: 15 })
    const a = order(s, 11 * 60 + 30)
    engine.payOrder(s, a.id, NOW)
    const t = wibToMs('2026-12-01', 11 * 60 + 20)
    engine.tick(s, t)
    expect(() => engine.setOrderReminder(s, a.id, 15, t)).toThrow('reminder_passed')
    engine.setOrderReminder(s, a.id, 5, t)
    engine.tick(s, wibToMs('2026-12-01', 11 * 60 + 25))
    expect(s.notices.filter((n) => n.kind === 'pengingat_jam_ambil')).toHaveLength(2)
    expect(() => engine.setOrderReminder(s, a.id, 5, wibToMs('2026-12-01', 11 * 60 + 30))).toThrow('invalid_transition')
  })
})

describe('biaya bungkus (I2)', () => {
  // Dibayar langsung, karena pembeli hanya boleh punya satu pesanan yang belum dibayar.
  const pesan = (s: DemoState, dining: 'bungkus' | 'di_sini') => {
    const o = engine.createOrder(
      s,
      { tenantId: rustic, pickupDate: '2026-12-01', pickupMinutes: 12 * 60, lines: [{ itemId: katsu, optionIds: [katsuLevel1], quantity: 2 }], pickupName: 'Uji', dining, cutlery: false, note: '' },
      NOW,
    )
    return engine.payOrder(s, o.id, NOW)
  }

  it('sekali per pesanan Bungkus, bawaan Rp1.000, untuk tenant', () => {
    const s = state()
    const bungkus = pesan(s, 'bungkus')
    expect(bungkus.packagingFee).toBe(1000)
    expect(bungkus.total).toBe(50000 + 1000 + 1000)
    const diSini = pesan(s, 'di_sini')
    expect(diSini.packagingFee).toBeUndefined()
    expect(diSini.total).toBe(50000 + 1000)

    bungkus.status = 'selesai'
    expect(orderMoney(bungkus)).toEqual({ buyerPaid: 52000, sellerGets: 50000 + 1000 - 1000, jamininGets: 2000 })
  })

  it('penjual mengatur Rp0 sampai Rp5.000 dengan langkah Rp500, hanya untuk pesanan baru', () => {
    const s = state()
    const lama = pesan(s, 'bungkus')
    engine.updateTenantSettings(s, rustic, { packagingFee: 2500 })
    expect(pesan(s, 'bungkus').total).toBe(50000 + 1000 + 2500)
    expect(lama.total).toBe(52000)
    engine.updateTenantSettings(s, rustic, { packagingFee: 0 })
    const gratis = pesan(s, 'bungkus')
    expect(gratis.packagingFee).toBeUndefined()
    expect(gratis.total).toBe(51000)
    for (const salah of [-500, 5500, 750, 1.5]) {
      expect(() => engine.updateTenantSettings(s, rustic, { packagingFee: salah })).toThrow(DemoError)
    }
    expect(s.tenants.find((t) => t.id === rustic)?.packagingFee).toBe(0)
  })

  it('ikut dikembalikan kalau pesanan batal', () => {
    const s = state()
    const o = pesan(s, 'bungkus')
    engine.cancelOrder(s, o.id, NOW + MINUTE)
    expect(o.refunded).toBe(52000)
    expect(orderMoney(o)).toEqual({ buyerPaid: 0, sellerGets: 0, jamininGets: 0 })
  })

  it('data tenant lama tanpa pengaturan memakai bawaan Rp1.000', () => {
    const s = state()
    delete s.tenants.find((t) => t.id === rustic)!.packagingFee
    expect(pesan(s, 'bungkus').packagingFee).toBe(1000)
  })
})

describe('daftar jadi mitra', () => {
  const isian = { name: 'Kedai Senja', type: 'minuman' as const, ownerName: 'Bu Sari', phone: '0812-3456 7890', item: { name: 'Es Kopi Susu', price: 15000, prepMinutes: 4 } }

  it('pendaftar menunggu persetujuan dengan nilai bawaan, dan tim diberi tahu', () => {
    const s = state()
    const t = engine.registerTenant(s, isian, NOW)
    expect(t).toMatchObject({ slug: 'kedai-senja', status: 'menunggu', cutoffMinutes: 5, quota: 3, owner: { name: 'Bu Sari', phone: '081234567890' }, submittedAt: NOW })
    expect(t.items).toEqual([expect.objectContaining({ name: 'Es Kopi Susu', price: 15000, prepMinutes: 4, available: true })])
    expect(t.categories[0].name).toBe('Minuman')
    expect(s.notices[0]).toMatchObject({ to: 'tim', kind: 'pendaftaran_baru', tenantId: 'kedai-senja', url: '/tim/penjual' })
    expect(slotsFor(t, s.orders, wibDate(NOW), 4, NOW)).toEqual([])
  })

  it('setelah disetujui, tenant bisa dipesan', () => {
    const s = state()
    engine.registerTenant(s, isian, NOW)
    engine.reviewTenant(s, 'kedai-senja', true, '', NOW)
    const o = engine.createOrder(
      s,
      { tenantId: 'kedai-senja', pickupDate: '2026-12-01', pickupMinutes: 11 * 60 + 10, lines: [{ itemId: 'kedai-senja--es-kopi-susu', optionIds: [], quantity: 2 }], pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
      NOW,
    )
    expect(o.subtotal).toBe(30000)
  })

  it('menolak isian yang tidak sah dan nama yang sudah dipakai', () => {
    const s = state()
    const coba = (ubah: Partial<typeof isian>) => {
      try {
        engine.registerTenant(s, { ...isian, ...ubah }, NOW)
        return 'ok'
      } catch (e) {
        return code(e)
      }
    }
    expect(coba({ name: 'K' })).toBe('invalid_name')
    expect(coba({ ownerName: ' ' })).toBe('invalid_name')
    expect(coba({ phone: '12345' })).toBe('invalid_phone')
    expect(coba({ phone: '0812' })).toBe('invalid_phone')
    expect(coba({ item: { ...isian.item, price: 15200 } })).toBe('invalid_price')
    expect(coba({ item: { ...isian.item, prepMinutes: 0 } })).toBe('invalid_setting')
    expect(coba({ name: 'dapur bu rini' })).toBe('tenant_name_taken')
    expect(coba({ phone: '+62 812 3456 7890' })).toBe('ok')
    expect(coba({ name: 'KEDAI SENJA' })).toBe('tenant_name_taken')
  })

  it('pendaftar ikut terbawa saat hari berganti', () => {
    const s = state()
    engine.registerTenant(s, isian, NOW)
    const next = rolloverState(s, wibToMs('2026-12-02', 7 * 60))
    expect(next.tenants.find((t) => t.id === 'kedai-senja')?.status).toBe('menunggu')
    expect(next.notices.some((n) => n.kind === 'pendaftaran_baru' && n.tenantId === 'kedai-senja')).toBe(true)
  })
})

describe('promo jam sepi (I4)', () => {
  const pizza = 'pizzario-1-pizza'
  const cheese = 'pizzario-1-pizza--triple-cheese'
  const pepperoni = 'pizzario-1-pizza--pepperoni'
  const gmc = 'good-moments-coffee'
  const roti = 'good-moments-coffee--roti-mentega'
  const pesan = (s: DemoState, tenantId: string, minutes: number, lines: { itemId: string; quantity: number }[]) => {
    const o = engine.createOrder(
      s,
      { tenantId, pickupDate: '2026-12-01', pickupMinutes: minutes, lines: lines.map((l) => ({ ...l, optionIds: [] })), pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
      NOW,
    )
    return engine.payOrder(s, o.id, NOW)
  }

  it('Pizzario 10% hanya untuk jam ambil 14.00 sampai sebelum 15.00, ditandai di roda', () => {
    const s = state()
    const slots = slotsFor(s.tenants.find((t) => t.id === pizza)!, [], '2026-12-01', 8, NOW)
    const label = (m: number) => slots.find((x) => x.minutes === m)?.promo
    expect([label(13 * 60 + 55), label(14 * 60), label(14 * 60 + 55), label(15 * 60)]).toEqual([undefined, '\u221210%', '\u221210%', undefined])

    const o = pesan(s, pizza, 14 * 60, [{ itemId: cheese, quantity: 2 }])
    expect(o.discount).toBe(3200)
    expect(o.total).toBe(32000 - 3200 + 1000)
    expect(pesan(s, pizza, 15 * 60, [{ itemId: cheese, quantity: 2 }]).discount).toBeUndefined()
  })

  it('potongan ditanggung penjual, pendapatan Jaminin tetap Rp2.000', () => {
    const s = state()
    const o = pesan(s, pizza, 14 * 60 + 30, [{ itemId: cheese, quantity: 2 }])
    o.status = 'selesai'
    expect(orderMoney(o)).toEqual({ buyerPaid: 29800, sellerGets: 32000 - 3200 - 1000, jamininGets: 2000 })
  })

  it('Good Moments potongan Rp2.000, tidak pernah melebihi subtotal', () => {
    const s = state()
    const o = pesan(s, gmc, 15 * 60, [{ itemId: roti, quantity: 1 }])
    expect(o.total).toBe(12000 - 2000 + 1000)
    expect(promoDiscount({ kind: 'rupiah', amount: 2000 }, 1500)).toBe(1500)
    expect(promoDiscount({ kind: 'persen', amount: 15 }, 12345)).toBe(1851)
  })

  it('pengaturan penjual: jenis, besar, jam, sakelar; hanya untuk pesanan baru', () => {
    const s = state()
    const lama = pesan(s, pizza, 14 * 60, [{ itemId: cheese, quantity: 1 }])
    engine.updateTenantSettings(s, pizza, { promo: { kind: 'rupiah', amount: 3000, start: 13 * 60, end: 14 * 60 + 30, active: true } })
    expect(pesan(s, pizza, 13 * 60 + 30, [{ itemId: cheese, quantity: 1 }]).discount).toBe(3000)
    expect(lama.discount).toBe(1600)
    engine.updateTenantSettings(s, pizza, { promo: { kind: 'rupiah', amount: 3000, start: 13 * 60, end: 14 * 60 + 30, active: false } })
    expect(pesan(s, pizza, 13 * 60 + 30, [{ itemId: cheese, quantity: 1 }]).discount).toBeUndefined()
    const salah = [
      { kind: 'persen', amount: 55, start: 840, end: 900 },
      { kind: 'persen', amount: 7, start: 840, end: 900 },
      { kind: 'rupiah', amount: 750, start: 840, end: 900 },
      { kind: 'persen', amount: 10, start: 900, end: 900 },
      { kind: 'persen', amount: 10, start: 845, end: 900 },
    ] as const
    for (const p of salah) expect(() => engine.updateTenantSettings(s, pizza, { promo: { ...p, active: true } })).toThrow(DemoError)
  })

  it('menu habis dihapus: potongan dihitung ulang, uang kembali harga setelah promo', () => {
    const s = state()
    const o = pesan(s, pizza, 14 * 60, [
      { itemId: cheese, quantity: 1 },
      { itemId: pepperoni, quantity: 1 },
    ])
    expect(o.total).toBe(33000 - 3300 + 1000)
    engine.markLineSoldOut(s, o.id, pepperoni, NOW + MINUTE)
    engine.resolveSoldOut(s, o.id, pepperoni, null, NOW + 2 * MINUTE)
    expect(o.discount).toBe(1600)
    expect(o.refunded).toBe(17000 - 1700)
    expect(o.total).toBe(16000 - 1600 + 1000)
    engine.cancelOrder(s, o.id, NOW + 3 * MINUTE)
    expect(o.refunded).toBe(33000 - 3300 + 1000)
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

const mama = 'mama-bento'
const katsuMama = 'mama-bento--chicken-katsu'
const wings = 'mama-bento--chicken-wings'
const riceBowl = 'mama-bento--rice-bowl'

function mamaOrder(s: DemoState, lines: { itemId: string; quantity: number }[], minutes = 11 * 60 + 30) {
  const o = engine.createOrder(
    s,
    { tenantId: mama, pickupDate: '2026-12-01', pickupMinutes: minutes, lines: lines.map((l) => ({ ...l, optionIds: [] })), pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
    NOW,
  )
  return engine.payOrder(s, o.id, NOW)
}

describe('menu habis setelah dibayar', () => {
  it('ganti dengan menu lebih murah: selisih kembali, penjual diberi tahu, potongan tetap', () => {
    const s = state()
    const o = mamaOrder(s, [{ itemId: katsuMama, quantity: 2 }])
    engine.markLineSoldOut(s, o.id, katsuMama, NOW)
    expect(s.tenants.find((t) => t.id === mama)!.items.find((i) => i.id === katsuMama)!.available).toBe(false)
    expect(code(tryRun(() => engine.sellerSetStatus(s, o.id, 'siap', NOW)))).toBe('waiting_buyer_choice')
    expect(engine.replacementsFor(s, s.orders[0], katsuMama).map((i) => i.id)).toContain(wings)
    engine.resolveSoldOut(s, o.id, katsuMama, wings, NOW)
    const after = s.orders[0]
    expect(after.refunded).toBe(2 * 5000)
    expect(orderMoney(after)).toEqual({ buyerPaid: 51000 - 10000, sellerGets: 40000 - 1000, jamininGets: 2000 })
    expect(s.notices.some((n) => n.kind === 'pilihan_menu_habis' && n.to === 'penjual')).toBe(true)
    expect(after.soldOut).toBeUndefined()
  })

  it('tidak memilih sampai batas waktu: menu dihapus otomatis dan uangnya kembali', () => {
    const s = state()
    const o = mamaOrder(s, [
      { itemId: katsuMama, quantity: 1 },
      { itemId: riceBowl, quantity: 1 },
    ])
    engine.markLineSoldOut(s, o.id, riceBowl, NOW)
    expect(s.orders[0].soldOut!.deadline).toBe(NOW + 10 * MINUTE)
    engine.tick(s, NOW + 10 * MINUTE)
    expect(s.orders[0].lines.map((l) => l.itemId)).toEqual([katsuMama])
    expect(s.orders[0].refunded).toBe(22000)
    expect(s.notices.some((n) => n.kind === 'menu_habis_otomatis')).toBe(true)
  })

  it('semua menu habis lalu dihapus: pesanan batal dengan uang kembali penuh', () => {
    const s = state()
    const o = mamaOrder(s, [{ itemId: katsuMama, quantity: 1 }])
    engine.markLineSoldOut(s, o.id, katsuMama, NOW)
    engine.resolveSoldOut(s, o.id, katsuMama, null, NOW)
    expect(s.orders[0].status).toBe('dibatalkan')
    expect(s.orders[0].endReason).toBe('menu_habis')
    expect(s.orders[0].refunded).toBe(26000)
    expect(orderMoney(s.orders[0])).toEqual({ buyerPaid: 0, sellerGets: 0, jamininGets: 0 })
  })

  it('pembeli boleh batal walau pesanan sedang disiapkan, dan uangnya kembali penuh', () => {
    const s = state()
    const o = mamaOrder(s, [{ itemId: katsuMama, quantity: 1 }])
    engine.sellerSetStatus(s, o.id, 'disiapkan', NOW)
    engine.markLineSoldOut(s, o.id, katsuMama, NOW)
    engine.cancelOrder(s, o.id, NOW)
    expect(s.orders[0].refunded).toBe(26000)
    expect(s.orders[0].endReason).toBe('menu_habis')
  })

  it('pengganti yang lebih mahal ditolak', () => {
    const s = state()
    const o = mamaOrder(s, [{ itemId: wings, quantity: 1 }])
    engine.markLineSoldOut(s, o.id, wings, NOW)
    expect(code(tryRun(() => engine.resolveSoldOut(s, o.id, wings, katsuMama, NOW)))).toBe('invalid_replacement')
  })
})

describe('laporan dan uang kembali manual', () => {
  it('pembeli melapor, tim membalas, dan uang kembali sebagian dibebankan ke penjual', () => {
    const s = state()
    const o = mamaOrder(s, [{ itemId: katsuMama, quantity: 1 }])
    const r = engine.createReport(s, o.id, 'pesanan_salah', 'Sausnya tertukar', NOW)
    expect(s.notices.some((n) => n.kind === 'laporan_baru' && n.to === 'tim')).toBe(true)
    engine.updateReport(s, r.id, { reply: 'Maaf, kami kembalikan Rp5.000.', status: 'selesai' }, NOW)
    expect(s.reports[0].status).toBe('selesai')
    expect(s.notices.some((n) => n.kind === 'balasan_laporan' && n.to === 'pembeli')).toBe(true)
    engine.manualRefund(s, o.id, 5000, 'Saus tertukar', NOW)
    expect(orderMoney(s.orders[0])).toEqual({ buyerPaid: 21000, sellerGets: 25000 - 1000 - 5000, jamininGets: 2000 })
    expect(code(tryRun(() => engine.manualRefund(s, o.id, 30000, 'Terlalu banyak', NOW)))).toBe('invalid_amount')
    expect(code(tryRun(() => engine.manualRefund(s, o.id, 1000, ' ', NOW)))).toBe('reason_required')
    expect(code(tryRun(() => engine.createReport(s, o.id, 'lainnya', '   ', NOW)))).toBe('story_required')
  })
})

describe('pergantian hari', () => {
  it('pesanan pembeli untuk hari ini dan besok terbawa tanpa nomor atau id bentrok', () => {
    const s = state()
    const tomorrow = engine.createOrder(
      s,
      { tenantId: mama, pickupDate: '2026-12-02', pickupMinutes: 11 * 60 + 40, lines: [{ itemId: katsuMama, optionIds: [], quantity: 1 }], pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
      NOW,
    )
    engine.payOrder(s, tomorrow.id, NOW)
    engine.setProfile(s, { name: 'Haidar' })
    const next = rolloverState(s, wibToMs('2026-12-02', 7 * 60))
    const kept = next.orders.find((o) => o.id === tomorrow.id)!
    expect(kept.status).toBe('diterima')
    const sameDay = next.orders.filter((o) => o.tenantId === mama && o.pickupDate === '2026-12-02')
    expect(new Set(sameDay.map((o) => o.number)).size).toBe(sameDay.length)
    expect(new Set(sameDay.map((o) => o.pickupCode)).size).toBe(sameDay.length)
    expect(new Set(next.orders.map((o) => o.id)).size).toBe(next.orders.length)
    expect(next.profile.name).toBe('Haidar')
    expect(next.seedDate).toBe('2026-12-02')
  })
})

describe('pengaturan menu dan tutup berdurasi', () => {
  it('harga dan lama menyiapkan baru berlaku untuk pesanan baru dan jam tercepat', () => {
    const s = state()
    engine.updateItem(s, katsuMama, { price: 27000, prepMinutes: 20 })
    const o = mamaOrder(s, [{ itemId: katsuMama, quantity: 1 }], 12 * 60)
    expect(o.total).toBe(28000)
    const tenant = s.tenants.find((t) => t.id === mama)!
    expect(clockLabel(firstAvailable(tenant, s.orders, 20, NOW)!.minutes)).toBe('11.20')
    expect(code(tryRun(() => engine.updateItem(s, katsuMama, { price: 1234 })))).toBe('invalid_price')
  })

  it('tutup 30 menit lalu buka lagi otomatis', () => {
    const s = state()
    engine.setPaused(s, mama, true, 30, NOW)
    expect(s.tenants.find((t) => t.id === mama)!.paused).toBe(true)
    engine.tick(s, NOW + 30 * MINUTE)
    expect(s.tenants.find((t) => t.id === mama)!.paused).toBe(false)
  })
})

describe('setoran saat ganti hari', () => {
  it('penjual menerima kabar setoran hari sebelumnya', () => {
    const s = freshState(NOW)
    const next = rolloverState(s, wibToMs('2026-12-02', 7 * 60))
    const notice = next.notices.find((n) => n.kind === 'setoran_terkirim')
    expect(notice?.to).toBe('penjual')
    expect(notice?.body).toMatch(/^Setoran 2026-12-01 sebesar Rp[\d.]+ untuk \d tenant sudah dikirim\.$/)
  })
})

describe('putaran tinjauan ketiga', () => {
  it('uang kembali manual penuh tidak membuat setoran penjual minus', () => {
    const s = state()
    const o = mamaOrder(s, [{ itemId: katsuMama, quantity: 1 }])
    engine.manualRefund(s, o.id, 26000, 'Pesanan tidak sesuai', NOW)
    expect(orderMoney(s.orders[0])).toEqual({ buyerPaid: 0, sellerGets: 0, jamininGets: 0 })
  })

  it('menu habis ditandai di semua pesanan berjalan yang memuat menu itu', () => {
    const s = state()
    const a = mamaOrder(s, [{ itemId: katsuMama, quantity: 1 }])
    const b = mamaOrder(s, [{ itemId: katsuMama, quantity: 2 }], 11 * 60 + 45)
    engine.markLineSoldOut(s, a.id, katsuMama, NOW)
    expect(s.orders.find((o) => o.id === b.id)!.soldOut?.itemIds).toEqual([katsuMama])
  })

  it('alarm penjual tidak berbunyi lagi untuk pesanan yang terbawa ke hari berikutnya', () => {
    const s = state()
    const o = engine.createOrder(
      s,
      { tenantId: mama, pickupDate: '2026-12-02', pickupMinutes: 11 * 60, lines: [{ itemId: katsuMama, optionIds: [], quantity: 1 }], pickupName: 'Uji', dining: 'di_sini', cutlery: false, note: '' },
      NOW,
    )
    engine.payOrder(s, o.id, NOW)
    const next = rolloverState(s, wibToMs('2026-12-02', 7 * 60))
    expect(next.notices.some((n) => n.kind === 'pesanan_baru' && !n.read)).toBe(false)
    expect(next.notices.some((n) => n.kind === 'pesanan_diterima' && n.orderId === o.id)).toBe(true)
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
