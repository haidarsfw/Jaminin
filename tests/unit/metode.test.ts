import { describe, expect, it } from 'vitest'
import * as engine from '../../src/demo/engine'
import { DemoError } from '../../src/demo/rules'
import { freshState } from '../../src/demo/seed'
import { wibToMs } from '../../src/demo/time'
import type { DemoState, PayMethod } from '../../src/demo/types'
import { cardBrand, checkCard, formatCardNumber, formatExpiry, luhnValid, methodName, vaNumber } from '../../src/lib/metode'

const NOW = wibToMs('2026-12-01', 10 * 60 + 47)
const katsu = 'rustic-grill-bbq--nasi-ayam-katsu'
const katsuLevel1 = 'rustic-grill-bbq--nasi-ayam-katsu--g0o1'

function state(): DemoState {
  const s = freshState(NOW)
  s.orders = []
  s.counters = {}
  return s
}

function order(s: DemoState, method?: PayMethod) {
  return engine.createOrder(
    s,
    { tenantId: 'rustic-grill-bbq', pickupDate: '2026-12-01', pickupMinutes: 12 * 60, lines: [{ itemId: katsu, optionIds: [katsuLevel1], quantity: 1 }], pickupName: 'Uji', dining: 'bungkus', cutlery: false, note: '', method },
    NOW,
  )
}

function code(fn: () => unknown): string {
  try {
    fn()
  } catch (e) {
    return e instanceof DemoError ? e.code : String(e)
  }
  return 'tidak ada galat'
}

describe('metode bayar di mesin', () => {
  it('bawaannya QRIS dan pilihan terakhir diingat untuk pesanan berikutnya', () => {
    const s = state()
    expect(order(s).method).toEqual({ kind: 'qris' })
    const b = state()
    order(b, { kind: 'wallet', wallet: 'dana' })
    expect(b.profile.method).toEqual({ kind: 'wallet', wallet: 'dana' })
  })

  it('menolak metode yang tidak dikenal dan kartu yang tidak tersimpan', () => {
    const s = state()
    expect(code(() => order(s, { kind: 'wallet', wallet: 'linkaja' as never }))).toBe('invalid_method')
    expect(code(() => order(s, { kind: 'card', cardId: 'k-x', brand: 'Visa', last4: '4242' }))).toBe('invalid_method')
  })

  it('menyimpan kartu hanya merek dan 4 digit, tanpa duplikat, paling banyak 5', () => {
    const s = state()
    const a = engine.addCard(s, 'Visa', '4242')
    expect(engine.addCard(s, 'Visa', '4242')).toBe(a)
    expect(Object.keys(a).sort()).toEqual(['brand', 'id', 'last4'])
    for (const last4 of ['1111', '2222', '3333', '4444']) engine.addCard(s, 'Mastercard', last4)
    expect(code(() => engine.addCard(s, 'JCB', '5555'))).toBe('card_limit')
    expect(code(() => engine.addCard(s, 'Visa', '42a2'))).toBe('invalid_card')
  })

  it('kartu dari pesanan disalin dari data tersimpan, bukan dari isian', () => {
    const s = state()
    const card = engine.addCard(s, 'Visa', '4242')
    const o = order(s, { kind: 'card', cardId: card.id, brand: 'Amex', last4: '9999' })
    expect(o.method).toEqual({ kind: 'card', cardId: card.id, brand: 'Visa', last4: '4242' })
  })

  it('menghapus kartu yang sedang dipilih mengembalikan pilihan ke QRIS', () => {
    const s = state()
    const card = engine.addCard(s, 'Visa', '4242')
    order(s, { kind: 'card', cardId: card.id, brand: 'Visa', last4: '4242' })
    engine.removeCard(s, card.id)
    expect(s.profile.cards).toEqual([])
    expect(s.profile.method).toEqual({ kind: 'qris' })
  })

  it('metode bisa diganti selama menunggu bayar saja', () => {
    const s = state()
    const o = order(s)
    engine.setPayMethod(s, o.id, { kind: 'va', bank: 'bni' }, NOW + 1000)
    expect(o.method).toEqual({ kind: 'va', bank: 'bni' })
    engine.payOrder(s, o.id, NOW + 2000)
    expect(code(() => engine.setPayMethod(s, o.id, { kind: 'qris' }, NOW + 3000))).toBe('order_not_payable')
  })

  it('kartu uji berakhiran 0002 ditolak dan pesanan tetap menunggu bayar', () => {
    const s = state()
    const card = engine.addCard(s, 'Visa', '0002')
    const o = order(s, { kind: 'card', cardId: card.id, brand: 'Visa', last4: '0002' })
    expect(code(() => engine.payOrder(s, o.id, NOW + 1000))).toBe('card_declined')
    expect(o.status).toBe('menunggu_bayar')
    expect(o.paidAt).toBeUndefined()
  })
})

describe('formulir kartu', () => {
  it('mengenali merek dari digit awal', () => {
    expect(cardBrand('4111')).toBe('Visa')
    expect(cardBrand('5500')).toBe('Mastercard')
    expect(cardBrand('2221')).toBe('Mastercard')
    expect(cardBrand('3782')).toBe('Amex')
    expect(cardBrand('3530')).toBe('JCB')
    expect(cardBrand('6011')).toBeNull()
  })

  it('memformat nomor dengan spasi dan membatasi panjang', () => {
    expect(formatCardNumber('4242424242424242999')).toBe('4242 4242 4242 4242')
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005')
  })

  it('cek Luhn', () => {
    expect(luhnValid('4242 4242 4242 4242')).toBe(true)
    expect(luhnValid('4242 4242 4242 4241')).toBe(false)
  })

  it('masa berlaku BB/TT dan pesan galat per kolom', () => {
    expect(formatExpiry('4')).toBe('04/')
    expect(formatExpiry('04', '04/')).toBe('04')
    expect(formatExpiry('1228')).toBe('12/28')
    const now = new Date(2026, 11, 1)
    expect(checkCard('4242424242424242', '12/26', '123', now)).toEqual({})
    expect(checkCard('4242424242424241', '11/26', '12', now)).toEqual({
      number: 'Nomor kartu tidak valid, periksa lagi digitnya.',
      expiry: 'Kartu ini sudah lewat masa berlakunya.',
      cvc: 'Isi 3 digit CVV.',
    })
  })

  it('nama metode dan nomor virtual account tetap untuk kode bayar yang sama', () => {
    expect(methodName({ kind: 'card', cardId: 'k', brand: 'Visa', last4: '4242' })).toBe('Visa •••• 4242')
    expect(vaNumber('AB12CD', 'bca')).toMatch(/^014\d{13}$/)
    expect(vaNumber('AB12CD', 'bca')).toBe(vaNumber('AB12CD', 'bca'))
  })
})
