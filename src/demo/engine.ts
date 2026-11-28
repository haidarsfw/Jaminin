// Semua perubahan data demo. Setiap fungsi menerima salinan state yang boleh diubah dan waktu sekarang,
// sehingga aturan bisa diuji tanpa browser. Penyimpanan ke perangkat ada di store.ts.
import {
  canBuyerCancel,
  canBuyerReschedule,
  DemoError,
  linesSubtotal,
  NOTE_LIMIT,
  PAID_ACTIVE,
  PAYMENT_WINDOW_MINUTES,
  pickupMs,
  priceLine,
  randomCode,
  SELLER_FEE,
  SERVICE_FEE,
  slotsFor,
  normalizeCode,
} from './rules'
import { clockLabel, dayLabel, MINUTE, wibDate } from './time'
import type { DemoState, Notice, NoticeKind, Order, OrderLine, Role } from './types'

const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID')
const orderNo = (n?: number) => (n ? `#${String(n).padStart(3, '0')}` : '')

function nextId(s: DemoState, prefix: string): string {
  s.seq += 1
  return `${prefix}-${s.seq.toString(36)}`
}

function tenantOf(s: DemoState, tenantId: string) {
  const t = s.tenants.find((x) => x.id === tenantId)
  if (!t) throw new DemoError('tenant_unavailable')
  return t
}

function orderOf(s: DemoState, orderId: string): Order {
  const o = s.orders.find((x) => x.id === orderId)
  if (!o) throw new DemoError('order_not_found')
  return o
}

function notify(s: DemoState, now: number, to: Role, kind: NoticeKind, title: string, body: string, url: string, extra: Partial<Notice> = {}): void {
  s.notices.unshift({ id: nextId(s, 'n'), to, kind, title, body, url, at: now, read: false, ...extra })
  if (s.notices.length > 80) s.notices.length = 80
}

function pickupLabel(o: Order, now: number): string {
  const day = dayLabel(o.pickupDate, wibDate(now))
  return `${day === 'Hari ini' ? 'hari ini' : day === 'Besok' ? 'besok' : day} ${clockLabel(o.pickupMinutes)}`
}

function notifyBuyer(s: DemoState, now: number, o: Order, kind: NoticeKind, title: string, body: string): void {
  if (o.buyer !== 'pembeli') return
  notify(s, now, 'pembeli', kind, title, body, `/pesanan/${o.id}`, { orderId: o.id, tenantId: o.tenantId })
}

function notifySeller(s: DemoState, now: number, o: Order, kind: NoticeKind, title: string, body: string): void {
  notify(s, now, 'penjual', kind, title, body, `/penjual?tenant=${o.tenantId}`, { orderId: o.id, tenantId: o.tenantId })
}

export type NewOrderInput = {
  tenantId: string
  pickupDate: string
  pickupMinutes: number
  lines: { itemId: string; optionIds: string[]; quantity: number }[]
  pickupName: string
  dining: Order['dining']
  cutlery: boolean
  note: string
}

// Membuat pesanan yang menunggu bayar. Harga dihitung ulang dari menu, jam ambil dicek ulang terhadap rumus
// jam tercepat dan kuota saat itu juga, dan pembeli hanya boleh punya satu pesanan yang menunggu bayar.
export function createOrder(s: DemoState, input: NewOrderInput, now: number): Order {
  if (s.orders.some((o) => o.buyer === 'pembeli' && o.status === 'menunggu_bayar')) throw new DemoError('unpaid_order_exists')
  const tenant = tenantOf(s, input.tenantId)
  if (tenant.status !== 'disetujui') throw new DemoError('tenant_unavailable')
  if (tenant.paused) throw new DemoError('tenant_paused')
  if (input.lines.length === 0) throw new DemoError('cart_empty')
  const name = input.pickupName.trim()
  if (!name) throw new DemoError('pickup_name_required')
  const note = input.note.trim()
  if (note.length > NOTE_LIMIT) throw new DemoError('note_too_long')

  const lines: OrderLine[] = input.lines.map((l) => {
    const item = tenant.items.find((i) => i.id === l.itemId)
    if (!item) throw new DemoError('item_unavailable')
    if (!item.available) throw new DemoError('item_sold_out')
    return priceLine(item, l.optionIds, l.quantity)
  })
  const maxPrep = Math.max(0, ...lines.map((l) => l.prepMinutes))
  const slot = slotsFor(tenant, s.orders, input.pickupDate, maxPrep, now).find((x) => x.minutes === input.pickupMinutes)
  if (!slot) throw new DemoError('slot_closed')
  if (slot.status === 'lewat') throw new DemoError('slot_too_soon')
  if (slot.status === 'penuh') throw new DemoError('slot_full')
  if (slot.status === 'tutup') throw new DemoError('tenant_paused')

  const subtotal = linesSubtotal(lines)
  const order: Order = {
    id: nextId(s, 'p'),
    tenantId: tenant.id,
    buyer: 'pembeli',
    pickupName: name,
    pickupDate: input.pickupDate,
    pickupMinutes: input.pickupMinutes,
    dining: input.dining,
    cutlery: input.cutlery,
    note,
    lines,
    subtotal,
    serviceFee: SERVICE_FEE,
    sellerFee: SELLER_FEE,
    total: subtotal + SERVICE_FEE,
    status: 'menunggu_bayar',
    paymentCode: uniqueCode(s, 6, (o) => o.paymentCode),
    createdAt: now,
    payDeadline: now + PAYMENT_WINDOW_MINUTES * MINUTE,
    refunded: 0,
  }
  s.orders.push(order)
  return order
}

function uniqueCode(s: DemoState, length: number, pick: (o: Order) => string | undefined): string {
  for (;;) {
    const code = randomCode(length)
    if (!s.orders.some((o) => pick(o) === code)) return code
  }
}

function expire(s: DemoState, o: Order, now: number, reason: 'waktu_habis' | 'dibatalkan_pembeli'): void {
  o.status = 'kedaluwarsa'
  o.endReason = reason
  o.cancelledAt = now
  if (reason === 'waktu_habis') notifyBuyer(s, now, o, 'waktu_bayar_habis', 'Waktu bayar habis', `Jam ambil ${clockLabel(o.pickupMinutes)} di ${tenantOf(s, o.tenantId).name} sudah dilepas untuk pembeli lain. Isi keranjang bisa dipesan lagi.`)
}

// Simulasi bayar. Sama seperti konfirmasi dari penyedia pembayaran: pesanan langsung diterima begitu lunas,
// mendapat nomor urut harian dan kode ambil, lalu penjual diberi tahu.
export function payOrder(s: DemoState, orderId: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (o.status !== 'menunggu_bayar') {
    if (o.paidAt) return o
    throw new DemoError('order_not_payable')
  }
  if (now > o.payDeadline) {
    expire(s, o, now, 'waktu_habis')
    throw new DemoError('payment_expired')
  }
  const key = `${o.tenantId}|${o.pickupDate}`
  s.counters[key] = (s.counters[key] ?? 0) + 1
  o.number = s.counters[key]
  o.status = 'diterima'
  o.paidAt = now
  o.pickupCode = uniqueCode(s, 4, (x) => (x.pickupDate === o.pickupDate && x.tenantId === o.tenantId ? x.pickupCode : undefined))
  const tenant = tenantOf(s, o.tenantId)
  notifyBuyer(s, now, o, 'pesanan_diterima', `Pesanan ${orderNo(o.number)} diterima`, `${tenant.name} akan menyiapkannya untuk ${pickupLabel(o, now)}.`)
  notifySeller(s, now, o, 'pesanan_baru', `Pesanan baru ${orderNo(o.number)}`, `${tenant.name}, ambil ${pickupLabel(o, now)}, atas nama ${o.pickupName}.`)
  return o
}

// Pembeli membatalkan. Belum dibayar: pesanan gugur tanpa biaya. Sudah dibayar: uang kembali penuh termasuk
// biaya layanan, dan potongan penjual tidak ditagih.
export function cancelOrder(s: DemoState, orderId: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (!canBuyerCancel(o, now)) throw new DemoError('cannot_cancel')
  if (o.status === 'menunggu_bayar') {
    expire(s, o, now, 'dibatalkan_pembeli')
    return o
  }
  const refund = o.total - o.refunded
  o.status = 'dibatalkan'
  o.endReason = now >= pickupMs(o) ? 'belum_siap_jam_ambil' : 'pembeli'
  o.cancelledAt = now
  o.refunded += refund
  const tenant = tenantOf(s, o.tenantId)
  notifyBuyer(s, now, o, 'uang_kembali', `Uang kembali ${rupiah(refund)}`, `Pesanan ${orderNo(o.number)} di ${tenant.name} dibatalkan. Uang kembali penuh.`)
  notifySeller(s, now, o, 'pesanan_dibatalkan', `Pesanan ${orderNo(o.number)} dibatalkan`, `${o.pickupName} membatalkan pesanan ${pickupLabel(o, now)}.`)
  return o
}

export function confirmReceived(s: DemoState, orderId: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (o.status !== 'siap' && o.status !== 'disiapkan') throw new DemoError('not_ready_yet')
  o.status = 'selesai'
  o.completedAt = now
  o.completedBy = 'pembeli'
  o.readyAt ??= now
  notifySeller(s, now, o, 'diterima_pembeli', `Pesanan ${orderNo(o.number)} sudah diterima`, `${o.pickupName} menandai pesanannya sudah diterima.`)
  return o
}

// Geser jam ambil sekali, sebelum penjual mulai menyiapkan, ke jam hari ini atau besok yang masih ada kuota dan
// memenuhi rumus jam tercepat. Kuota jam lama dilepas. Pindah tanggal berarti nomor urut baru di tanggal itu.
export function rescheduleOrder(s: DemoState, orderId: string, date: string, minutes: number, now: number): Order {
  const o = orderOf(s, orderId)
  if (!canBuyerReschedule(o)) throw new DemoError('cannot_reschedule')
  if (o.pickupDate === date && o.pickupMinutes === minutes) throw new DemoError('same_slot')
  const tenant = tenantOf(s, o.tenantId)
  if (tenant.paused) throw new DemoError('tenant_paused')
  const maxPrep = Math.max(0, ...o.lines.map((l) => l.prepMinutes))
  const slot = slotsFor(tenant, s.orders, date, maxPrep, now).find((x) => x.minutes === minutes)
  if (!slot) throw new DemoError('slot_closed')
  if (slot.status === 'lewat') throw new DemoError('slot_too_soon')
  if (slot.status === 'penuh') throw new DemoError('slot_full')
  if (slot.status === 'tutup') throw new DemoError('tenant_paused')
  const before = { date: o.pickupDate, minutes: o.pickupMinutes }
  if (date !== o.pickupDate) {
    const key = `${o.tenantId}|${date}`
    s.counters[key] = (s.counters[key] ?? 0) + 1
    o.number = s.counters[key]
    o.pickupCode = uniqueCode(s, 4, (x) => (x.id !== o.id && x.pickupDate === date && x.tenantId === o.tenantId ? x.pickupCode : undefined))
  }
  o.pickupDate = date
  o.pickupMinutes = minutes
  o.rescheduledFrom = before
  o.reminded = false
  o.notReadyNotified = false
  notifyBuyer(s, now, o, 'jam_digeser', `Jam ambil digeser ke ${clockLabel(minutes)}`, `Pesanan ${orderNo(o.number)} di ${tenant.name} sekarang diambil ${pickupLabel(o, now)}. Kode ambilmu ${o.pickupCode}.`)
  notifySeller(s, now, o, 'pesanan_digeser', `Pesanan ${orderNo(o.number)} digeser`, `${o.pickupName} menggeser jam ambil dari ${clockLabel(before.minutes)} ke ${pickupLabel(o, now)}.`)
  return o
}

// Tutup sementara: tenant tidak menerima pesanan baru. Pesanan yang sudah masuk tetap dikerjakan.
export function setPaused(s: DemoState, tenantId: string, paused: boolean): void {
  tenantOf(s, tenantId).paused = paused
}

// Kuota per jam ambil (1 sampai 10) dan batas waktu pesan (0 sampai 30 menit), diatur penjual.
export function updateTenantSettings(s: DemoState, tenantId: string, settings: { quota?: number; cutoffMinutes?: number }): void {
  const t = tenantOf(s, tenantId)
  if (settings.quota !== undefined) {
    if (!Number.isInteger(settings.quota) || settings.quota < 1 || settings.quota > 10) throw new DemoError('invalid_setting')
    t.quota = settings.quota
  }
  if (settings.cutoffMinutes !== undefined) {
    if (!Number.isInteger(settings.cutoffMinutes) || settings.cutoffMinutes < 0 || settings.cutoffMinutes > 30) throw new DemoError('invalid_setting')
    t.cutoffMinutes = settings.cutoffMinutes
  }
}

export function setProfile(s: DemoState, profile: Partial<DemoState['profile']>): void {
  if (profile.name !== undefined) {
    const name = profile.name.trim()
    if (!name) throw new DemoError('pickup_name_required')
    s.profile.name = name.slice(0, 40)
  }
  if (profile.reminderMinutes !== undefined) {
    if (![5, 10, 15].includes(profile.reminderMinutes)) throw new DemoError('invalid_setting')
    s.profile.reminderMinutes = profile.reminderMinutes
  }
}

function requirePickupDay(o: Order, now: number): void {
  if (o.pickupDate !== wibDate(now)) throw new DemoError('not_pickup_day')
}

export function sellerSetStatus(s: DemoState, orderId: string, status: 'disiapkan' | 'siap', now: number): Order {
  const o = orderOf(s, orderId)
  requirePickupDay(o, now)
  const tenant = tenantOf(s, o.tenantId)
  if (status === 'disiapkan') {
    if (o.status !== 'diterima') throw new DemoError('invalid_transition')
    o.status = 'disiapkan'
    o.preparingAt = now
    notifyBuyer(s, now, o, 'mulai_disiapkan', `Pesanan ${orderNo(o.number)} mulai disiapkan`, `${tenant.name} sedang menyiapkan pesananmu.`)
  } else {
    if (o.status !== 'diterima' && o.status !== 'disiapkan') throw new DemoError('invalid_transition')
    o.status = 'siap'
    o.preparingAt ??= now
    o.readyAt = now
    notifyBuyer(s, now, o, 'siap_diambil', `Pesanan ${orderNo(o.number)} siap diambil`, `Tunjukkan kode ${o.pickupCode} di ${tenant.name}.`)
  }
  return o
}

// Tahap sekaligus untuk satu jam ambil. Pesanan yang belum bisa dipindah dilewati.
export function sellerSetSlot(s: DemoState, tenantId: string, date: string, minutes: number, status: 'disiapkan' | 'siap', now: number): number {
  const targets = s.orders.filter(
    (o) => o.tenantId === tenantId && o.pickupDate === date && o.pickupMinutes === minutes && (status === 'disiapkan' ? o.status === 'diterima' : o.status === 'diterima' || o.status === 'disiapkan'),
  )
  for (const o of targets) sellerSetStatus(s, o.id, status, now)
  return targets.length
}

// Pesanan hari ini dengan kode ambil itu (yang belum selesai lebih dulu).
export function findByCode(s: DemoState, tenantId: string, code: string, now: number): Order | null {
  const c = normalizeCode(code)
  const today = wibDate(now)
  const matches = s.orders.filter((o) => o.tenantId === tenantId && o.pickupDate === today && o.pickupCode === c)
  return matches.find((o) => PAID_ACTIVE.has(o.status)) ?? matches[0] ?? null
}

export function handover(s: DemoState, orderId: string, code: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (!PAID_ACTIVE.has(o.status)) throw new DemoError('invalid_transition')
  requirePickupDay(o, now)
  if (normalizeCode(code) !== o.pickupCode) throw new DemoError('wrong_pickup_code')
  o.status = 'selesai'
  o.completedAt = now
  o.completedBy = 'penjual'
  o.preparingAt ??= now
  o.readyAt ??= now
  notifyBuyer(s, now, o, 'pesanan_selesai', `Pesanan ${orderNo(o.number)} sudah diambil`, `Selamat makan. Terima kasih sudah memesan di ${tenantOf(s, o.tenantId).name}.`)
  return o
}

export function setItemAvailable(s: DemoState, itemId: string, available: boolean): void {
  for (const t of s.tenants) {
    const item = t.items.find((i) => i.id === itemId)
    if (item) {
      item.available = available
      return
    }
  }
  throw new DemoError('item_unavailable')
}

export function reviewTenant(s: DemoState, tenantId: string, approve: boolean, reason: string, now: number): void {
  const t = tenantOf(s, tenantId)
  if (t.status !== 'menunggu') throw new DemoError('already_reviewed')
  if (!approve && !reason.trim()) throw new DemoError('reason_required')
  t.status = approve ? 'disetujui' : 'ditolak'
  t.rejectReason = approve ? undefined : reason.trim()
  if (approve) notify(s, now, 'penjual', 'pendaftaran_disetujui', 'Pendaftaran disetujui', `${t.name} sudah tampil untuk pembeli.`, `/penjual?tenant=${t.id}`, { tenantId: t.id })
  else notify(s, now, 'penjual', 'pendaftaran_ditolak', 'Pendaftaran ditolak', `${t.name}: ${t.rejectReason}`, '/akun', { tenantId: t.id })
  for (const n of s.notices) if (n.kind === 'pendaftaran_baru' && n.to === 'tim') n.read = true
}

// Dijalankan tiap detik: pesanan yang lewat batas bayar gugur, dan pembeli diberi tahu saat jam ambil tiba
// tapi pesanannya belum siap (boleh batal dengan uang kembali penuh).
export function tick(s: DemoState, now: number): boolean {
  let changed = false
  for (const o of s.orders) {
    if (o.status === 'menunggu_bayar' && now > o.payDeadline) {
      expire(s, o, now, 'waktu_habis')
      changed = true
    } else if (PAID_ACTIVE.has(o.status) && !o.reminded && o.pickupDate === wibDate(now) && now >= pickupMs(o) - s.profile.reminderMinutes * MINUTE && now < pickupMs(o)) {
      o.reminded = true
      const t = tenantOf(s, o.tenantId)
      const body = o.status === 'siap' ? `Pesananmu sudah siap di ${t.name}. Tunjukkan kode ${o.pickupCode}.` : `Ambil di ${t.name} pukul ${clockLabel(o.pickupMinutes)}. Kode ambilmu ${o.pickupCode}.`
      notifyBuyer(s, now, o, 'pengingat_jam_ambil', `Jam ambil ${Math.max(1, Math.round((pickupMs(o) - now) / MINUTE))} menit lagi`, body)
      changed = true
    } else if ((o.status === 'diterima' || o.status === 'disiapkan') && !o.notReadyNotified && now >= pickupMs(o) && o.pickupDate === wibDate(now)) {
      o.notReadyNotified = true
      if (o.buyer === 'pembeli') {
        notifyBuyer(s, now, o, 'belum_siap_boleh_batal', `Pesanan ${orderNo(o.number)} belum siap`, 'Jam ambil sudah tiba. Kamu boleh menunggu atau membatalkan dengan uang kembali penuh.')
      }
      changed = true
    }
  }
  return changed
}
