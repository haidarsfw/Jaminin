import { addDays, ceilToSlot, clockLabel, MINUTE, SLOT_MINUTES, wibDate, wibMinutes, wibToMs } from './time'
import type { MenuItem, Order, OrderLine, OrderStatus, Promo, PromoKind, Tenant } from './types'

// Angka dari PRD dan slide model bisnis.
export const SERVICE_FEE = 1000
export const SELLER_FEE = 1000
// Biaya bungkus per tenant (I2): sekali per pesanan Bungkus, Rp0 sampai Rp5.000 dengan langkah Rp500.
export const PACKAGING_FEE_DEFAULT = 1000
// Batas isian Daftar jadi mitra.
export const NAME_LIMIT = { min: 2, max: 40 }
export const PREP_LIMIT = { min: 1, max: 60 }
export const PACKAGING_FEE_MAX = 5000
export const PACKAGING_FEE_STEP = 500
// Promo jam sepi (I4): persen 5% sampai 50% dengan langkah 5, atau Rp500 sampai Rp10.000 dengan langkah Rp500.
// Jam mulai dan selesai tiap 30 menit.
export const PROMO_LIMITS: Record<PromoKind, { min: number; max: number; step: number }> = {
  persen: { min: 5, max: 50, step: 5 },
  rupiah: { min: 500, max: 10000, step: 500 },
}
export const PROMO_TIME_STEP = 30
export const PAYMENT_WINDOW_MINUTES = 5
// Porsi paling banyak untuk tiap menu dalam satu pesanan, semua pilihan dijumlah (keputusan Haidar, 6 Desember malam).
export const MAX_QUANTITY = 10
export const NOTE_LIMIT = 200

// Pesanan yang memakai kuota jam ambil. Pesanan kedaluwarsa dan batal melepas kuotanya.
const HOLDS_QUOTA: ReadonlySet<OrderStatus> = new Set(['menunggu_bayar', 'diterima', 'disiapkan', 'siap', 'selesai'])
export const ACTIVE: ReadonlySet<OrderStatus> = new Set(['menunggu_bayar', 'diterima', 'disiapkan', 'siap'])
export const PAID_ACTIVE: ReadonlySet<OrderStatus> = new Set(['diterima', 'disiapkan', 'siap'])

export class DemoError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

// Jam tercepat = sekarang + batas bayar + batas waktu pesan + lama menyiapkan terlama, dibulatkan ke 5 menit berikutnya.
export function earliestPickup(nowMs: number, cutoffMinutes: number, maxPrepMinutes: number): number {
  return ceilToSlot(nowMs + (PAYMENT_WINDOW_MINUTES + cutoffMinutes + Math.max(0, maxPrepMinutes)) * MINUTE)
}

export type SlotStatus = 'tersedia' | 'penuh' | 'lewat' | 'tutup'
export type Slot = { minutes: number; status: SlotStatus; remaining: number; quota: number; promo?: string }

export function usedInSlot(orders: readonly Order[], tenantId: string, date: string, minutes: number): number {
  let used = 0
  for (const o of orders) {
    if (o.tenantId === tenantId && o.pickupDate === date && o.pickupMinutes === minutes && HOLDS_QUOTA.has(o.status)) used += 1
  }
  return used
}

// Jam ambil tiap 5 menit pada satu tanggal (hanya hari ini atau besok). Jam ambil terakhir 5 menit sebelum tutup.
export function slotsFor(tenant: Tenant, orders: readonly Order[], date: string, maxPrepMinutes: number, nowMs: number): Slot[] {
  const today = wibDate(nowMs)
  if (tenant.status !== 'disetujui' || (date !== today && date !== addDays(today, 1))) return []
  const earliest = earliestPickup(nowMs, tenant.cutoffMinutes, maxPrepMinutes)
  const slots: Slot[] = []
  for (const range of tenant.hours) {
    for (let t = Math.ceil(range.open / SLOT_MINUTES) * SLOT_MINUTES; t + SLOT_MINUTES <= range.close && t < 24 * 60; t += SLOT_MINUTES) {
      const used = usedInSlot(orders, tenant.id, date, t)
      const remaining = Math.max(tenant.quota - used, 0)
      const status: SlotStatus = wibToMs(date, t) < earliest ? 'lewat' : tenant.paused ? 'tutup' : remaining === 0 ? 'penuh' : 'tersedia'
      const promo = promoAt(tenant, t)
      slots.push({ minutes: t, status, remaining, quota: tenant.quota, ...(promo ? { promo: promoLabel(promo) } : {}) })
    }
  }
  return slots
}

// Jam tersedia pertama sesudah jam yang diminta. Dipakai untuk menawarkan jam berikutnya saat jam pilihan penuh.
export function nextOpenSlot(slots: readonly Slot[], minutes: number): Slot | null {
  return slots.find((x) => x.status === 'tersedia' && x.minutes > minutes) ?? null
}

// Jam yang dipilihkan untuk pembeli: jam pilihannya kalau masih tersedia, lalu jam tersedia terdekat sesudahnya,
// lalu jam tersedia terakhir sebelumnya. Tanpa pilihan, jam tersedia paling cepat. kecuali: jam yang tidak boleh
// dipilih, yaitu jam ambil sekarang saat pesanan digeser.
export function jamTerdekat(slots: readonly Slot[], minutes: number | null, kecuali?: number): number | null {
  const buka = slots.filter((s) => s.status === 'tersedia' && s.minutes !== kecuali)
  if (buka.length === 0) return null
  if (minutes === null) return buka[0].minutes
  return (buka.find((s) => s.minutes >= minutes) ?? buka[buka.length - 1]).minutes
}

// Jam ambil tersedia paling cepat, hari ini lalu besok.
export function firstAvailable(tenant: Tenant, orders: readonly Order[], maxPrepMinutes: number, nowMs: number): { date: string; minutes: number } | null {
  const today = wibDate(nowMs)
  for (const date of [today, addDays(today, 1)]) {
    const slot = slotsFor(tenant, orders, date, maxPrepMinutes, nowMs).find((s) => s.status === 'tersedia')
    if (slot) return { date, minutes: slot.minutes }
  }
  return null
}

export function isOpenNow(tenant: Tenant, nowMs: number): boolean {
  const m = wibMinutes(nowMs)
  return tenant.status === 'disetujui' && tenant.hours.some((r) => r.open <= m && m < r.close)
}

export function fastestPrep(tenant: Tenant): number | null {
  const preps = tenant.items.filter((i) => i.available).map((i) => i.prepMinutes)
  return preps.length > 0 ? Math.min(...preps) : null
}

// Harga satu menu beserta pilihan. Gagal kalau pilihan tidak sesuai aturan minimal dan maksimal tiap kelompok.
export function priceLine(item: MenuItem, optionIds: readonly string[], quantity: number): OrderLine {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) throw new DemoError('invalid_quantity')
  const chosen = new Set(optionIds)
  const known = new Set(item.optionGroups.flatMap((g) => g.options.map((o) => o.id)))
  for (const id of chosen) if (!known.has(id)) throw new DemoError('invalid_option')
  const options: OrderLine['options'] = []
  for (const group of item.optionGroups) {
    const picked = group.options.filter((o) => chosen.has(o.id))
    if (picked.length < group.minSelect || picked.length > group.maxSelect) throw new DemoError('invalid_option_count')
    for (const o of picked) options.push({ id: o.id, group: group.name, name: o.name, priceDelta: o.priceDelta })
  }
  const unitPrice = item.price + options.reduce((sum, o) => sum + o.priceDelta, 0)
  return { itemId: item.id, name: item.name, quantity, unitPrice, prepMinutes: item.prepMinutes, options }
}

// Pilihan awal di lembar menu dari pilihan terakhir: id yang sudah tidak ada di menu dibuang dan tiap kelompok
// dipotong ke batas maksimalnya, jadi hasilnya selalu sah untuk priceLine.
export function pilihanAwal(item: MenuItem, ingat: readonly string[] = []): Record<string, string[]> {
  const set = new Set(ingat)
  return Object.fromEntries(item.optionGroups.map((g) => [g.id, g.options.filter((o) => set.has(o.id)).slice(0, g.maxSelect).map((o) => o.id)]))
}

export function lineTotal(line: Pick<OrderLine, 'unitPrice' | 'quantity'>): number {
  return line.unitPrice * line.quantity
}

export function linesSubtotal(lines: readonly OrderLine[]): number {
  return lines.reduce((sum, l) => sum + lineTotal(l), 0)
}

export function pickupMs(order: Pick<Order, 'pickupDate' | 'pickupMinutes'>): number {
  return wibToMs(order.pickupDate, order.pickupMinutes)
}

// Pembeli boleh membatalkan sebelum pesanan disiapkan, mulai tepat jam ambil kalau pesanan belum siap, atau saat
// penjual menandai ada menu yang habis (PRD 9).
export function canBuyerCancel(order: Order, nowMs: number): boolean {
  if (order.status === 'menunggu_bayar' || order.status === 'diterima') return true
  if (order.soldOut && (order.status === 'disiapkan' || order.status === 'siap')) return true
  return order.status === 'disiapkan' && nowMs >= pickupMs(order)
}

// Geser jam ambil: sekali per pesanan, selama penjual belum mulai menyiapkan.
export function canBuyerReschedule(order: Order): boolean {
  return order.buyer === 'pembeli' && order.status === 'diterima' && !order.rescheduledFrom
}

export function packagingFeeOf(tenant: Pick<Tenant, 'packagingFee'>): number {
  return tenant.packagingFee ?? PACKAGING_FEE_DEFAULT
}

export function orderPackaging(order: Pick<Order, 'packagingFee'>): number {
  return order.packagingFee ?? 0
}

// Promo yang berlaku untuk jam ambil ini, berapa pun tanggalnya (hari ini atau besok).
export function promoAt(tenant: Pick<Tenant, 'promo'>, minutes: number): Promo | null {
  const p = tenant.promo
  return p && p.active && minutes >= p.start && minutes < p.end ? p : null
}

// Potongan dalam rupiah bulat, tidak pernah melebihi subtotal.
export function promoDiscount(promo: { kind: PromoKind; amount: number }, subtotal: number): number {
  const d = promo.kind === 'persen' ? Math.floor((subtotal * promo.amount) / 100) : promo.amount
  return Math.max(0, Math.min(d, subtotal))
}

export function promoLabel(promo: { kind: PromoKind; amount: number }): string {
  return promo.kind === 'persen' ? `\u2212${promo.amount}%` : `\u2212Rp${promo.amount.toLocaleString('id-ID')}`
}

export function promoJam(promo: Pick<Promo, 'start' | 'end'>): string {
  return `${clockLabel(promo.start)} sampai ${clockLabel(promo.end)}`
}

export function orderDiscount(order: Pick<Order, 'discount'>): number {
  return order.discount ?? 0
}

// Bagian makanan yang menjadi hak penjual sebelum potongan Jaminin: subtotal dikurangi promo, ditambah biaya bungkus.
export function sellerSales(order: Pick<Order, 'subtotal' | 'discount' | 'packagingFee'>): number {
  return order.subtotal - orderDiscount(order) + orderPackaging(order)
}

export function paidAmount(order: Order): number {
  return order.paidAt ? (order.paidTotal ?? order.total) : 0
}

export function manualRefundTotal(order: Order): number {
  return (order.manualRefunds ?? []).reduce((sum, r) => sum + r.amount, 0)
}

// Bagian penjual dan Jaminin per pesanan. Pesanan batal tidak dikenai biaya layanan maupun potongan penjual.
// Biaya bungkus milik tenant, jadi ikut bagian penjual dan ikut dikembalikan kalau pesanan batal. Potongan promo
// ditanggung penjual (I4).
// Menu yang dihapus karena habis sudah mengurangi subtotal; uang kembali manual dari tim dibebankan ke penjual (U10).
// Bagian uang kembali manual yang dibebankan ke penjual: paling banyak bagian penjual itu sendiri. Sisanya
// (misalnya biaya layanan yang ikut dikembalikan) ditanggung Jaminin, supaya setoran tidak pernah minus.
export function chargedToSeller(order: Order): number {
  return Math.min(manualRefundTotal(order), Math.max(0, sellerSales(order) - order.sellerFee))
}

export function orderMoney(order: Order): { buyerPaid: number; sellerGets: number; jamininGets: number } {
  const buyerPaid = paidAmount(order) - order.refunded
  if (!order.paidAt || order.status === 'dibatalkan') return { buyerPaid: Math.max(0, buyerPaid), sellerGets: 0, jamininGets: 0 }
  const charged = chargedToSeller(order)
  return {
    buyerPaid,
    sellerGets: sellerSales(order) - order.sellerFee - charged,
    jamininGets: order.serviceFee + order.sellerFee - (manualRefundTotal(order) - charged),
  }
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

// Kode tanpa huruf atau angka yang mirip (0/O, 1/I/L).
export function randomCode(length: number, random: () => number = Math.random): string {
  let out = ''
  for (let i = 0; i < length; i += 1) out += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]
  return out
}

export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

// Nomor HP Indonesia: 08… atau 62… (boleh +62), spasi dan tanda hubung diabaikan. Hasilnya angka saja, atau null.
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s-]/g, '').replace(/^\+/, '')
  return /^(?:08\d{8,11}|628\d{8,11})$/.test(digits) ? digits : null
}
