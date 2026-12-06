import type { CardBrand, Order, PayMethod, VaBank, Wallet } from '../demo/types'

// Nama dan keterangan metode bayar simulasi. Logonya ada di src/features/metode-bayar.tsx.

export const WALLET_NAMES: Record<Wallet, string> = { gopay: 'GoPay', ovo: 'OVO', dana: 'DANA', shopeepay: 'ShopeePay' }
export const BANK_NAMES: Record<VaBank, string> = { bca: 'BCA', mandiri: 'Mandiri', bni: 'BNI', bri: 'BRI' }
export const WALLETS = Object.keys(WALLET_NAMES) as Wallet[]
export const BANKS = Object.keys(BANK_NAMES) as VaBank[]

export const QRIS: PayMethod = { kind: 'qris' }

export function methodOf(o: Pick<Order, 'method'>): PayMethod {
  return o.method ?? QRIS
}

export function methodName(m: PayMethod): string {
  switch (m.kind) {
    case 'qris':
      return 'QRIS'
    case 'wallet':
      return WALLET_NAMES[m.wallet]
    case 'va':
      return `Virtual account ${BANK_NAMES[m.bank]}`
    case 'card':
      return `${m.brand} •••• ${m.last4}`
    default:
      return 'PayLater'
  }
}

// Nama pendek untuk ruang sempit, misalnya bilah bayar di HP.
export function methodShort(m: PayMethod): string {
  if (m.kind === 'va') return `VA ${BANK_NAMES[m.bank]}`
  return methodName(m)
}

// \u2060 (word joiner) menahan "m-banking" supaya tidak patah di tanda hubung saat baris sempit.
export function methodHint(m: PayMethod): string {
  switch (m.kind) {
    case 'qris':
      return 'Pindai dengan dompet digital atau m-\u2060banking apa pun'
    case 'wallet':
      return 'Setujui di aplikasinya'
    case 'va':
      return 'Lewat ATM atau m-\u2060banking'
    case 'card':
      return 'Kartu tersimpan'
    default:
      return 'Bayar bulan depan'
  }
}

export function sameMethod(a: PayMethod, b: PayMethod): boolean {
  if (a.kind !== b.kind) return false
  if (a.kind === 'wallet' && b.kind === 'wallet') return a.wallet === b.wallet
  if (a.kind === 'va' && b.kind === 'va') return a.bank === b.bank
  if (a.kind === 'card' && b.kind === 'card') return a.cardId === b.cardId
  return true
}

// Nomor virtual account simulasi: kode bank tiga digit lalu 13 digit dari kode bayar pesanan, jadi tetap sama
// setiap kali halaman dibuka.
const BANK_CODES: Record<VaBank, string> = { bca: '014', mandiri: '008', bni: '009', bri: '002' }
export function vaNumber(paymentCode: string, bank: VaBank): string {
  let digits = ''
  for (const ch of paymentCode.toUpperCase()) digits += (ch.charCodeAt(0) % 100).toString().padStart(2, '0')
  return (BANK_CODES[bank] + '8' + digits).padEnd(16, '0').slice(0, 16)
}

export function groupDigits(value: string): string {
  return value.replace(/(.{4})(?=.)/g, '$1 ')
}

// Formulir kartu (Baymard): kenali merek dari digit awal, format spasi saat mengetik, cek Luhn, dan masa berlaku
// MM/YY seperti yang tertulis di kartu.
export function cardBrand(digits: string): CardBrand | null {
  const d = digits.replace(/\D/g, '')
  if (/^4/.test(d)) return 'Visa'
  if (/^3[47]/.test(d)) return 'Amex'
  if (/^35(2[89]|[3-8])/.test(d)) return 'JCB'
  const n4 = Number(d.slice(0, 4))
  if (/^5[1-5]/.test(d) || (d.length >= 4 && n4 >= 2221 && n4 <= 2720)) return 'Mastercard'
  return null
}

export function cardLength(brand: CardBrand | null): number {
  return brand === 'Amex' ? 15 : 16
}

export function formatCardNumber(input: string): string {
  const brand = cardBrand(input)
  const d = input.replace(/\D/g, '').slice(0, cardLength(brand))
  if (brand === 'Amex') return [d.slice(0, 4), d.slice(4, 10), d.slice(10)].filter(Boolean).join(' ')
  return d.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function luhnValid(input: string): boolean {
  const d = input.replace(/\D/g, '')
  if (d.length < 12 || d.length > 19) return false
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return sum % 10 === 0
}

export function formatExpiry(input: string, previous = ''): string {
  let d = input.replace(/\D/g, '').slice(0, 4)
  // Angka bulan 2 sampai 9 langsung dilengkapi nol di depan, seperti formulir kartu pada umumnya.
  if (d.length === 1 && Number(d) > 1) d = `0${d}`
  if (d.length >= 3) return `${d.slice(0, 2)}/${d.slice(2)}`
  if (d.length === 2 && previous.length < input.length) return `${d}/`
  return d
}

export type CardCheck = { number?: string; expiry?: string; cvc?: string }

export function checkCard(number: string, expiry: string, cvc: string, now: Date): CardCheck {
  const out: CardCheck = {}
  const digits = number.replace(/\D/g, '')
  const brand = cardBrand(digits)
  if (!digits) out.number = 'Isi nomor kartu.'
  else if (!brand) out.number = 'Kartu ini belum didukung. Pakai Visa, Mastercard, JCB, atau Amex.'
  else if (digits.length !== cardLength(brand) || !luhnValid(digits)) out.number = 'Nomor kartu tidak valid, periksa lagi digitnya.'
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry)
  if (!m) out.expiry = 'Isi masa berlaku dengan format BB/TT.'
  else {
    const month = Number(m[1])
    const year = 2000 + Number(m[2])
    const thisMonth = now.getFullYear() * 12 + now.getMonth()
    if (month < 1 || month > 12) out.expiry = 'Bulan harus 01 sampai 12.'
    else if (year * 12 + month - 1 < thisMonth) out.expiry = 'Kartu ini sudah lewat masa berlakunya.'
  }
  const need = brand === 'Amex' ? 4 : 3
  if (!new RegExp(`^\\d{${need}}$`).test(cvc)) out.cvc = `Isi ${need} digit CVV.`
  return out
}
