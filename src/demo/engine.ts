// Semua perubahan data demo. Setiap fungsi menerima salinan state yang boleh diubah dan waktu sekarang,
// sehingga aturan bisa diuji tanpa browser. Penyimpanan ke perangkat ada di store.ts.
import {
  canBuyerCancel,
  canBuyerReschedule,
  DemoError,
  linesSubtotal,
  MAX_QUANTITY,
  NAME_LIMIT,
  normalizePhone,
  NOTE_LIMIT,
  PACKAGING_FEE_MAX,
  PACKAGING_FEE_STEP,
  packagingFeeOf,
  PAID_ACTIVE,
  paidAmount,
  PAYMENT_WINDOW_MINUTES,
  pickupMs,
  PREP_LIMIT,
  priceLine,
  PROMO_LIMITS,
  PROMO_TIME_STEP,
  promoAt,
  promoDiscount,
  randomCode,
  SELLER_FEE,
  SERVICE_FEE,
  slotsFor,
  normalizeCode,
} from './rules'
import { clockFromMs, clockLabel, dayLabel, MINUTE, wibDate } from './time'
import type { CardBrand, DemoState, MenuItem, Promo, Notice, NoticeKind, Order, PihakChat, OrderLine, PayMethod, Report, ReportCategory, ReportStatus, Role, SavedCard, Tenant, VaBank, Wallet } from './types'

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
  method?: PayMethod
}

// Membuat pesanan yang menunggu bayar. Harga dihitung ulang dari menu, jam ambil dicek ulang terhadap rumus
// jam tercepat dan kuota saat itu juga, dan pembeli hanya boleh punya satu pesanan yang menunggu bayar.
export function createOrder(s: DemoState, input: NewOrderInput, now: number): Order {
  if (s.orders.some((o) => o.buyer === 'pembeli' && o.status === 'menunggu_bayar')) throw new DemoError('unpaid_order_exists')
  const tenant = tenantOf(s, input.tenantId)
  if (tenant.status !== 'disetujui') throw new DemoError('tenant_unavailable')
  if (tenant.paused) throw new DemoError('tenant_paused')
  if (input.lines.length === 0) throw new DemoError('cart_empty')
  const name = input.pickupName.trim().slice(0, 40)
  if (!name) throw new DemoError('pickup_name_required')
  const note = input.note.trim()
  if (note.length > NOTE_LIMIT) throw new DemoError('note_too_long')
  const method = checkMethod(s, input.method ?? { kind: 'qris' })

  const lines: OrderLine[] = input.lines.map((l) => {
    const item = tenant.items.find((i) => i.id === l.itemId)
    if (!item) throw new DemoError('item_unavailable')
    if (!item.available) throw new DemoError('item_sold_out')
    return priceLine(item, l.optionIds, l.quantity)
  })
  const porsi = new Map<string, number>()
  for (const l of lines) porsi.set(l.itemId, (porsi.get(l.itemId) ?? 0) + l.quantity)
  if ([...porsi.values()].some((n) => n > MAX_QUANTITY)) throw new DemoError('invalid_quantity')
  const maxPrep = Math.max(0, ...lines.map((l) => l.prepMinutes))
  const slot = slotsFor(tenant, s.orders, input.pickupDate, maxPrep, now).find((x) => x.minutes === input.pickupMinutes)
  if (!slot) throw new DemoError('slot_closed')
  if (slot.status === 'lewat') throw new DemoError('slot_too_soon')
  if (slot.status === 'penuh') throw new DemoError('slot_full')
  if (slot.status === 'tutup') throw new DemoError('tenant_paused')

  const subtotal = linesSubtotal(lines)
  const packagingFee = input.dining === 'bungkus' ? packagingFeeOf(tenant) : 0
  const p = promoAt(tenant, input.pickupMinutes)
  const promo = p ? { kind: p.kind, amount: p.amount } : null
  const discount = promo ? promoDiscount(promo, subtotal) : 0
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
    ...(packagingFee > 0 ? { packagingFee } : {}),
    ...(promo && discount > 0 ? { promo, discount } : {}),
    total: subtotal - discount + SERVICE_FEE + packagingFee,
    status: 'menunggu_bayar',
    paymentCode: uniqueCode(s, 6, (o) => o.paymentCode),
    method,
    createdAt: now,
    payDeadline: now + PAYMENT_WINDOW_MINUTES * MINUTE,
    refunded: 0,
  }
  s.orders.push(order)
  s.profile.method = method
  ingatTerakhir(s, order)
  return order
}

// Catatan kosong menghapus catatan lama tenant itu, supaya pesanan berikutnya juga mulai kosong.
function ingatTerakhir(s: DemoState, order: Order): void {
  const lama = s.profile.terakhir
  const pilihan = { ...lama?.pilihan }
  for (const l of order.lines) pilihan[l.itemId] = l.options.map((o) => o.id)
  const catatan = { ...lama?.catatan }
  if (order.note) catatan[order.tenantId] = order.note
  else delete catatan[order.tenantId]
  s.profile.terakhir = { jam: order.pickupMinutes, pilihan, catatan }
}

const WALLETS: readonly Wallet[] = ['gopay', 'ovo', 'dana', 'shopeepay']
const BANKS: readonly VaBank[] = ['bca', 'mandiri', 'bni', 'bri']
const BRANDS: readonly CardBrand[] = ['Visa', 'Mastercard', 'JCB', 'Amex']
const CARD_LIMIT = 5

// Metode bayar dicek ulang dari data, termasuk kartu yang harus masih tersimpan, lalu disalin ulang supaya
// tidak ada isian lain yang ikut tersimpan.
function checkMethod(s: DemoState, m: PayMethod): PayMethod {
  switch (m.kind) {
    case 'qris':
    case 'paylater':
      return { kind: m.kind }
    case 'wallet':
      if (!WALLETS.includes(m.wallet)) throw new DemoError('invalid_method')
      return { kind: 'wallet', wallet: m.wallet }
    case 'va':
      if (!BANKS.includes(m.bank)) throw new DemoError('invalid_method')
      return { kind: 'va', bank: m.bank }
    case 'card': {
      const card = (s.profile.cards ?? []).find((c) => c.id === m.cardId)
      if (!card) throw new DemoError('invalid_method')
      return { kind: 'card', cardId: card.id, brand: card.brand, last4: card.last4 }
    }
    default:
      throw new DemoError('invalid_method')
  }
}

// Ganti metode selagi pesanan menunggu bayar, misalnya setelah pembayaran ditolak.
export function setPayMethod(s: DemoState, orderId: string, method: PayMethod, now: number): Order {
  const o = orderOf(s, orderId)
  if (o.status !== 'menunggu_bayar' || now > o.payDeadline) throw new DemoError('order_not_payable')
  o.method = checkMethod(s, method)
  s.profile.method = o.method
  return o
}

// Simpan kartu simulasi. Yang masuk ke mesin hanya merek dan 4 digit terakhir; nomor lengkap, masa berlaku,
// dan CVV berhenti di formulir.
export function addCard(s: DemoState, brand: CardBrand, last4: string): SavedCard {
  if (!BRANDS.includes(brand) || !/^\d{4}$/.test(last4)) throw new DemoError('invalid_card')
  const cards = (s.profile.cards ??= [])
  const same = cards.find((c) => c.brand === brand && c.last4 === last4)
  if (same) return same
  if (cards.length >= CARD_LIMIT) throw new DemoError('card_limit')
  const card: SavedCard = { id: nextId(s, 'k'), brand, last4 }
  cards.push(card)
  return card
}

export function removeCard(s: DemoState, cardId: string): void {
  s.profile.cards = (s.profile.cards ?? []).filter((c) => c.id !== cardId)
  if (s.profile.method?.kind === 'card' && s.profile.method.cardId === cardId) s.profile.method = { kind: 'qris' }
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
  // Kartu uji berakhiran 0002 selalu ditolak, untuk memperagakan layar gagal (sama seperti kartu uji Stripe).
  if (o.method?.kind === 'card' && o.method.last4 === '0002') throw new DemoError('card_declined')
  const key = `${o.tenantId}|${o.pickupDate}`
  s.counters[key] = (s.counters[key] ?? 0) + 1
  o.number = s.counters[key]
  o.status = 'diterima'
  o.paidAt = now
  o.paidTotal = o.total
  o.pickupCode = uniqueCode(s, 4, (x) => (x.pickupDate === o.pickupDate && x.tenantId === o.tenantId ? x.pickupCode : undefined))
  const tenant = tenantOf(s, o.tenantId)
  notifyBuyer(s, now, o, 'pesanan_diterima', `Pesanan ${orderNo(o.number)} diterima`, `Ambil di ${tenant.name} ${pickupLabel(o, now)} dengan kode ${o.pickupCode}.`)
  notifySeller(s, now, o, 'pesanan_baru', `Pesanan baru ${orderNo(o.number)}`, `${tenant.name}: diambil ${pickupLabel(o, now)} atas nama ${o.pickupName}.`)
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
  const refund = paidAmount(o) - o.refunded
  o.status = 'dibatalkan'
  o.endReason = o.soldOut ? 'menu_habis' : now >= pickupMs(o) ? 'belum_siap_jam_ambil' : 'pembeli'
  delete o.soldOut
  o.cancelledAt = now
  o.refunded += refund
  const tenant = tenantOf(s, o.tenantId)
  notifyBuyer(s, now, o, 'uang_kembali', `Uang kembali ${rupiah(refund)}`, `Pesanan ${orderNo(o.number)} di ${tenant.name} dibatalkan. Uang kembali penuh.`)
  notifySeller(s, now, o, 'pesanan_dibatalkan', `Pesanan ${orderNo(o.number)} dibatalkan`, `${o.pickupName} membatalkan pesanan yang diambil ${pickupLabel(o, now)}.`)
  return o
}

export function confirmReceived(s: DemoState, orderId: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (o.status !== 'siap' && o.status !== 'disiapkan') throw new DemoError('not_ready_yet')
  if (o.soldOut) throw new DemoError('waiting_buyer_choice')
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
export function setPaused(s: DemoState, tenantId: string, paused: boolean, minutes: number | null = null, now = Date.now()): void {
  const t = tenantOf(s, tenantId)
  t.paused = paused
  if (paused && minutes) t.pausedUntil = now + minutes * MINUTE
  else delete t.pausedUntil
}

// Penjual mengubah harga dan lama menyiapkan satu menu. Berlaku untuk pesanan baru; pesanan lama tetap.
export function updateItem(s: DemoState, itemId: string, change: { price?: number; prepMinutes?: number }): void {
  for (const t of s.tenants) {
    const item = t.items.find((i) => i.id === itemId)
    if (!item) continue
    if (change.price !== undefined) {
      if (!Number.isInteger(change.price) || change.price < 1000 || change.price > 500000 || change.price % 500 !== 0) throw new DemoError('invalid_price')
      item.price = change.price
    }
    if (change.prepMinutes !== undefined) {
      if (!Number.isInteger(change.prepMinutes) || change.prepMinutes < 0 || change.prepMinutes > 60) throw new DemoError('invalid_setting')
      item.prepMinutes = change.prepMinutes
    }
    return
  }
  throw new DemoError('item_unavailable')
}

// Kuota per jam ambil (1 sampai 10) dan batas waktu pesan (0 sampai 30 menit), diatur penjual.
export function updateTenantSettings(
  s: DemoState,
  tenantId: string,
  settings: { quota?: number; cutoffMinutes?: number; packagingFee?: number; promo?: Promo },
): void {
  const t = tenantOf(s, tenantId)
  if (settings.quota !== undefined) {
    if (!Number.isInteger(settings.quota) || settings.quota < 1 || settings.quota > 10) throw new DemoError('invalid_setting')
    t.quota = settings.quota
  }
  if (settings.cutoffMinutes !== undefined) {
    if (!Number.isInteger(settings.cutoffMinutes) || settings.cutoffMinutes < 0 || settings.cutoffMinutes > 30) throw new DemoError('invalid_setting')
    t.cutoffMinutes = settings.cutoffMinutes
  }
  if (settings.packagingFee !== undefined) {
    const fee = settings.packagingFee
    if (!Number.isInteger(fee) || fee < 0 || fee > PACKAGING_FEE_MAX || fee % PACKAGING_FEE_STEP !== 0) throw new DemoError('invalid_setting')
    // Hanya berlaku untuk pesanan baru; pesanan yang sudah dibuat menyimpan biayanya sendiri.
    t.packagingFee = fee
  }
  if (settings.promo !== undefined) {
    const p = settings.promo
    const batas = PROMO_LIMITS[p.kind]
    const jamSah = (m: number) => Number.isInteger(m) && m >= 0 && m <= 24 * 60 && m % PROMO_TIME_STEP === 0
    if (!batas || !Number.isInteger(p.amount) || p.amount < batas.min || p.amount > batas.max || p.amount % batas.step !== 0) throw new DemoError('invalid_setting')
    if (!jamSah(p.start) || !jamSah(p.end) || p.start >= p.end) throw new DemoError('invalid_setting')
    // Sama seperti biaya bungkus: pesanan yang sudah dibuat menyimpan promonya sendiri.
    t.promo = { kind: p.kind, amount: p.amount, start: p.start, end: p.end, active: Boolean(p.active) }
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

// Menit pengingat yang berlaku untuk satu pesanan: pilihan di halaman pesanan, atau bawaan dari Akun.
export function reminderOf(s: DemoState, o: Order): number {
  return o.reminderMinutes ?? s.profile.reminderMinutes
}

// Pengingat per pesanan (permintaan 15). Waktu pengingat yang sudah lewat ditolak, supaya kabar tidak langsung muncul.
export function setOrderReminder(s: DemoState, orderId: string, minutes: 0 | 5 | 10 | 15, now: number): Order {
  const o = orderOf(s, orderId)
  if (o.buyer !== 'pembeli') throw new DemoError('order_not_found')
  if (!PAID_ACTIVE.has(o.status) || now >= pickupMs(o)) throw new DemoError('invalid_transition')
  if (![0, 5, 10, 15].includes(minutes)) throw new DemoError('invalid_setting')
  if (minutes > 0 && now >= pickupMs(o) - minutes * MINUTE) throw new DemoError('reminder_passed')
  o.reminderMinutes = minutes
  o.reminded = false
  return o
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
    if (o.soldOut) throw new DemoError('waiting_buyer_choice')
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
    (o) =>
      o.tenantId === tenantId &&
      o.pickupDate === date &&
      o.pickupMinutes === minutes &&
      (status === 'disiapkan' ? o.status === 'diterima' : (o.status === 'diterima' || o.status === 'disiapkan') && !o.soldOut),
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
  if (o.soldOut) throw new DemoError('waiting_buyer_choice')
  if (normalizeCode(code) !== o.pickupCode) throw new DemoError('wrong_pickup_code')
  o.status = 'selesai'
  o.completedAt = now
  o.completedBy = 'penjual'
  o.preparingAt ??= now
  o.readyAt ??= now
  notifyBuyer(s, now, o, 'pesanan_selesai', `Pesanan ${orderNo(o.number)} sudah diambil`, `Selamat makan. Terima kasih sudah memesan di ${tenantOf(s, o.tenantId).name}.`)
  return o
}

// Penjual menandai menu habis di pesanan yang sudah dibayar. Menu itu juga ditandai habis di daftar menu.
// Pembeli memilih ganti, hapus, atau batal sampai 10 menit kemudian atau sampai jam ambil, mana yang lebih dulu
// (PRD 9). Kalau jam ambil sudah lewat, pembeli tetap diberi 10 menit.
export function markLineSoldOut(s: DemoState, orderId: string, itemId: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (o.status !== 'diterima' && o.status !== 'disiapkan') throw new DemoError('invalid_transition')
  if (!o.lines.some((l) => l.itemId === itemId)) throw new DemoError('item_unavailable')
  const tenant = tenantOf(s, o.tenantId)
  const item = tenant.items.find((i) => i.id === itemId)
  if (item) item.available = false
  // Bahan yang habis berlaku untuk semua pesanan berjalan yang memuat menu itu, bukan hanya kartu yang diketuk.
  for (const other of s.orders) {
    if (other.tenantId === o.tenantId && (other.status === 'diterima' || other.status === 'disiapkan') && other.lines.some((l) => l.itemId === itemId)) {
      flagSoldOut(s, other, itemId, now)
    }
  }
  return o
}

function flagSoldOut(s: DemoState, o: Order, itemId: string, now: number): void {
  const line = o.lines.find((l) => l.itemId === itemId)!
  const tenant = tenantOf(s, o.tenantId)
  if (o.soldOut?.itemIds.includes(itemId)) return
  if (!o.soldOut) {
    const atPickup = pickupMs(o)
    o.soldOut = { itemIds: [], at: now, deadline: atPickup > now ? Math.min(now + 10 * MINUTE, atPickup) : now + 10 * MINUTE }
  }
  if (!o.soldOut.itemIds.includes(itemId)) o.soldOut.itemIds.push(itemId)
  notifyBuyer(
    s,
    now,
    o,
    'menu_habis',
    `${line.name} habis`,
    `${tenant.name} kehabisan ${line.name}. Pilih ganti, hapus, atau batalkan sebelum ${clockFromMs(o.soldOut.deadline)}. Kalau tidak memilih, menu itu dihapus dan uangnya kembali.`,
  )
}

// Menu habis yang boleh jadi pengganti: dari tenant yang sama, tersedia, tanpa pilihan wajib, dan harganya sama
// atau lebih murah dari menu yang habis.
export function replacementsFor(s: DemoState, o: Order, itemId: string) {
  const tenant = tenantOf(s, o.tenantId)
  const lines = o.lines.filter((l) => l.itemId === itemId)
  const ceiling = Math.min(...lines.map((l) => l.unitPrice))
  return tenant.items.filter((i) => i.id !== itemId && i.available && i.price <= ceiling && i.optionGroups.every((g) => g.minSelect === 0))
}

function applyLineChange(s: DemoState, o: Order, itemId: string, replacementId: string | null, now: number, auto: boolean): number {
  const before = linesSubtotal(o.lines)
  const removed = o.lines.filter((l) => l.itemId === itemId)
  const name = removed[0]?.name ?? ''
  let replacementName = ''
  if (replacementId) {
    const replacement = replacementsFor(s, o, itemId).find((i) => i.id === replacementId)
    if (!replacement) throw new DemoError('invalid_replacement')
    replacementName = replacement.name
    o.lines = o.lines.map((l) => (l.itemId === itemId ? priceLine(replacement, [], l.quantity) : l))
  } else {
    o.lines = o.lines.filter((l) => l.itemId !== itemId)
  }
  // Potongan promo dihitung ulang dari subtotal baru, jadi yang kembali hanya harga menu setelah promo.
  const after = linesSubtotal(o.lines)
  const discount = o.promo ? promoDiscount(o.promo, after) : 0
  const refund = before - after - ((o.discount ?? 0) - discount)
  o.subtotal = after
  if (o.promo) o.discount = discount
  o.total -= refund
  o.refunded += refund
  o.soldOut!.itemIds = o.soldOut!.itemIds.filter((id) => id !== itemId)
  if (o.soldOut!.itemIds.length === 0) delete o.soldOut
  const tenant = tenantOf(s, o.tenantId)
  if (o.lines.length === 0) {
    // Semua menu habis: pesanan batal dengan uang kembali penuh, potongan penjual tidak ditagih.
    const rest = paidAmount(o) - o.refunded
    o.refunded += rest
    o.status = 'dibatalkan'
    o.endReason = 'menu_habis'
    o.cancelledAt = now
    delete o.soldOut
    notifyBuyer(s, now, o, 'uang_kembali', `Uang kembali ${rupiah(paidAmount(o))}`, `Pesanan ${orderNo(o.number)} di ${tenant.name} batal karena semua menunya habis. Uang kembali penuh.`)
    notifySeller(s, now, o, 'pilihan_menu_habis', `Pesanan ${orderNo(o.number)} batal`, `Semua menu di pesanan ${o.pickupName} habis, jadi pesanan batal otomatis.`)
    return refund + rest
  }
  const what = replacementId ? `mengganti ${name} dengan ${replacementName}` : `menghapus ${name}`
  if (auto) notifyBuyer(s, now, o, 'menu_habis_otomatis', `${name} dihapus dari pesanan`, `Kamu belum memilih pengganti sampai batas waktu, jadi ${name} dihapus. Uang kembali ${rupiah(refund)}.`)
  else if (refund > 0) notifyBuyer(s, now, o, 'uang_kembali', `Uang kembali ${rupiah(refund)}`, `Pesanan ${orderNo(o.number)}: kamu ${what}.`)
  notifySeller(s, now, o, 'pilihan_menu_habis', `Pesanan ${orderNo(o.number)}: menu habis`, auto ? `${name} dihapus otomatis karena pembeli tidak memilih.` : `${o.pickupName} ${what}.`)
  return refund
}

// Pilihan pembeli atas menu yang habis: ganti dengan menu lain (sama atau lebih murah, selisihnya kembali) atau hapus.
// Membatalkan seluruh pesanan memakai cancelOrder.
export function resolveSoldOut(s: DemoState, orderId: string, itemId: string, replacementId: string | null, now: number): Order {
  const o = orderOf(s, orderId)
  if (!o.soldOut?.itemIds.includes(itemId)) throw new DemoError('nothing_to_resolve')
  applyLineChange(s, o, itemId, replacementId, now, false)
  return o
}

const STORY_LIMIT = 500

// Chat simulasi per pesanan (I7, I11). Hanya selama pesanan berjalan; pesan pembeli muncul di akun Penjual pada
// perangkat yang sama, dan sebaliknya, lewat kabar biasa.
export const CHAT_LIMIT = 200

export function chatTerbuka(o: Order): boolean {
  return o.buyer === 'pembeli' && !!o.paidAt && (o.status === 'diterima' || o.status === 'disiapkan' || o.status === 'siap')
}

export function chatBelumDibaca(o: Order, siapa: PihakChat): number {
  const sejak = o.chatRead?.[siapa] ?? 0
  return (o.chat ?? []).filter((m) => m.from !== siapa && m.at > sejak).length
}

export function sendChat(s: DemoState, orderId: string, from: PihakChat, text: string, now: number): void {
  const o = orderOf(s, orderId)
  if (!chatTerbuka(o)) throw new DemoError('chat_closed')
  const isi = text.trim()
  if (!isi) throw new DemoError('chat_empty')
  if (isi.length > CHAT_LIMIT) throw new DemoError('chat_too_long')
  o.chat = [...(o.chat ?? []), { from, text: isi, at: now }]
  o.chatRead = { ...o.chatRead, [from]: now }
  if (from === 'pembeli') notifySeller(s, now, o, 'pesan_baru', `Pesan dari ${o.pickupName}, ${orderNo(o.number)}`, isi)
  else notifyBuyer(s, now, o, 'pesan_baru', `Pesan dari ${tenantOf(s, o.tenantId).name}`, isi)
}

export function readChat(s: DemoState, orderId: string, siapa: PihakChat, now: number): void {
  const o = orderOf(s, orderId)
  if (chatBelumDibaca(o, siapa) === 0) return
  o.chatRead = { ...o.chatRead, [siapa]: now }
}

// Laporan masalah dari pembeli (PRD 8.2). Foto tidak disimpan di demo karena data demo ada di penyimpanan browser.
export function createReport(s: DemoState, orderId: string, category: ReportCategory, story: string, now: number): Report {
  const o = orderOf(s, orderId)
  if (o.buyer !== 'pembeli' || !o.paidAt) throw new DemoError('order_not_found')
  const text = story.trim()
  if (!text) throw new DemoError('story_required')
  if (text.length > STORY_LIMIT) throw new DemoError('story_too_long')
  const report: Report = { id: nextId(s, 'l'), orderId, tenantId: o.tenantId, category, story: text, status: 'baru', createdAt: now, replies: [] }
  s.reports.unshift(report)
  notify(s, now, 'tim', 'laporan_baru', 'Laporan baru', `${tenantOf(s, o.tenantId).name} ${orderNo(o.number)}: ${text.slice(0, 80)}`, '/tim/laporan', { orderId, tenantId: o.tenantId })
  return report
}

// Tim membalas laporan dan mengubah statusnya. Balasan terlihat oleh pembeli di halaman pesanan.
export function updateReport(s: DemoState, reportId: string, change: { reply?: string; status?: ReportStatus }, now: number): Report {
  const r = s.reports.find((x) => x.id === reportId)
  if (!r) throw new DemoError('report_not_found')
  const reply = change.reply?.trim()
  if (reply) {
    if (reply.length > STORY_LIMIT) throw new DemoError('story_too_long')
    r.replies.push({ text: reply, at: now })
  }
  if (change.status) r.status = change.status
  const o = orderOf(s, r.orderId)
  if (reply) notifyBuyer(s, now, o, 'balasan_laporan', 'Balasan laporan', reply)
  return r
}

// Uang kembali manual dari tim, penuh atau sebagian, dengan alasan tertulis. Dibebankan ke setoran tenant (U10).
export function manualRefund(s: DemoState, orderId: string, amount: number, reason: string, now: number): Order {
  const o = orderOf(s, orderId)
  if (!o.paidAt) throw new DemoError('order_not_found')
  const left = paidAmount(o) - o.refunded
  if (!Number.isInteger(amount) || amount < 1 || amount > left) throw new DemoError('invalid_amount')
  const why = reason.trim()
  if (!why) throw new DemoError('reason_required')
  o.manualRefunds = [...(o.manualRefunds ?? []), { amount, reason: why, at: now }]
  o.refunded += amount
  notifyBuyer(s, now, o, 'uang_kembali', `Uang kembali ${rupiah(amount)}`, `Dari tim Jaminin untuk pesanan ${orderNo(o.number)}: ${why}`)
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

export type NewTenantInput = {
  name: string
  type: Tenant['type']
  ownerName: string
  phone: string
  item: { name: string; price: number; prepMinutes: number }
}

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'tenant'

function cleanName(raw: string): string {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (name.length < NAME_LIMIT.min || name.length > NAME_LIMIT.max) throw new DemoError('invalid_name')
  return name
}

// Daftar jadi mitra: calon penjual mendaftar tanpa akun, lalu menunggu persetujuan tim. Jam buka, kuota, batas waktu
// pesan, dan biaya bungkus memakai nilai bawaan yang bisa diubah penjual setelah disetujui.
export function registerTenant(s: DemoState, input: NewTenantInput, now: number): Tenant {
  const name = cleanName(input.name)
  const ownerName = cleanName(input.ownerName)
  const itemName = cleanName(input.item.name)
  const phone = normalizePhone(input.phone)
  if (!phone) throw new DemoError('invalid_phone')
  if (!['makanan', 'minuman', 'keduanya'].includes(input.type)) throw new DemoError('invalid_setting')
  const { price, prepMinutes } = input.item
  if (!Number.isInteger(price) || price < 1000 || price > 500000 || price % 500 !== 0) throw new DemoError('invalid_price')
  if (!Number.isInteger(prepMinutes) || prepMinutes < PREP_LIMIT.min || prepMinutes > PREP_LIMIT.max) throw new DemoError('invalid_setting')
  if (s.tenants.some((t) => t.name.toLowerCase() === name.toLowerCase())) throw new DemoError('tenant_name_taken')

  const base = slugify(name)
  let slug = base
  for (let n = 2; s.tenants.some((t) => t.slug === slug); n++) slug = `${base}-${n}`
  const categoryId = `${slug}--menu`
  const item: MenuItem = {
    id: `${slug}--${slugify(itemName)}`,
    tenantId: slug,
    categoryId,
    name: itemName,
    price,
    prepMinutes,
    tags: [],
    optionGroups: [],
    available: true,
  }
  const tenant: Tenant = {
    id: slug,
    slug,
    name,
    description: `${itemName}.`,
    kiosk: `Kantin BINUS @Bekasi, kios ${s.tenants.length + 1}`,
    type: input.type,
    status: 'menunggu',
    cutoffMinutes: 5,
    quota: 3,
    hours: [{ open: 0, close: 24 * 60 - 1 / 60 }],
    categories: [{ id: categoryId, name: input.type === 'minuman' ? 'Minuman' : input.type === 'makanan' ? 'Makanan' : 'Menu' }],
    items: [item],
    submittedAt: now,
    owner: { name: ownerName, phone },
  }
  s.tenants.push(tenant)
  notify(s, now, 'tim', 'pendaftaran_baru', 'Pendaftar penjual baru', `${name} menunggu persetujuan.`, '/tim/penjual', { tenantId: slug })
  return tenant
}

export function reviewTenant(s: DemoState, tenantId: string, approve: boolean, reason: string, now: number): void {
  const t = tenantOf(s, tenantId)
  if (t.status !== 'menunggu') throw new DemoError('already_reviewed')
  if (!approve && !reason.trim()) throw new DemoError('reason_required')
  t.status = approve ? 'disetujui' : 'ditolak'
  t.rejectReason = approve ? undefined : reason.trim()
  if (approve) notify(s, now, 'penjual', 'pendaftaran_disetujui', 'Pendaftaran disetujui', `${t.name} sudah tampil untuk pembeli.`, `/penjual?tenant=${t.id}`, { tenantId: t.id })
  else notify(s, now, 'penjual', 'pendaftaran_ditolak', 'Pendaftaran ditolak', `${t.name}: ${t.rejectReason}`, '/notifikasi', { tenantId: t.id })
  for (const n of s.notices) if (n.kind === 'pendaftaran_baru' && n.to === 'tim') n.read = true
}

// Dijalankan tiap detik: pesanan yang lewat batas bayar gugur, dan pembeli diberi tahu saat jam ambil tiba
// tapi pesanannya belum siap (boleh batal dengan uang kembali penuh).
export function tick(s: DemoState, now: number): boolean {
  let changed = false
  for (const t of s.tenants) {
    if (t.paused && t.pausedUntil && now >= t.pausedUntil) {
      t.paused = false
      delete t.pausedUntil
      changed = true
    }
  }
  for (const o of s.orders) {
    if (o.soldOut && now >= o.soldOut.deadline && (o.status === 'diterima' || o.status === 'disiapkan')) {
      for (const itemId of [...o.soldOut.itemIds]) if (o.soldOut) applyLineChange(s, o, itemId, null, now, true)
      changed = true
    }
    if (o.status === 'menunggu_bayar' && now > o.payDeadline) {
      expire(s, o, now, 'waktu_habis')
      changed = true
    } else if (PAID_ACTIVE.has(o.status) && !o.reminded && reminderOf(s, o) > 0 && o.pickupDate === wibDate(now) && now >= pickupMs(o) - reminderOf(s, o) * MINUTE && now < pickupMs(o)) {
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
