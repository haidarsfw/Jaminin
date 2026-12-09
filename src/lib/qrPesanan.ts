import type { Order } from '../demo/types'

// Isi QR kode ambil (I3): kode dan ringkasan pesanan. Tanpa server, penjual di perangkat lain tetap bisa melihat
// isi pesanan dari QR ini. Kunci dibuat pendek supaya QR tidak terlalu rapat.
export type RingkasanQr = {
  id: string
  code: string
  tenantId: string
  number?: number
  name: string
  date: string
  minutes: number
  lines: { quantity: number; name: string }[]
}

const AWALAN = 'JMN2'

const namaBaris = (l: Order['lines'][number]) => (l.options.length ? `${l.name} (${l.options.map((o) => o.name).join(', ')})` : l.name)

export function isiQr(o: Order): string {
  return (
    AWALAN +
    JSON.stringify({ i: o.id, c: o.pickupCode, t: o.tenantId, n: o.number, a: o.pickupName, d: o.pickupDate, m: o.pickupMinutes, l: o.lines.map((l) => [l.quantity, namaBaris(l)]) })
  )
}

export type HasilQr = { code: string; id?: string; ringkasan?: RingkasanQr }

const KODE = /^[A-Z0-9]{4}$/

// Membaca QR baru (JMN2), QR lama (JMN1:id:kode), atau kode 4 huruf polos. Selain itu null.
export function bacaQr(text: string): HasilQr | null {
  const t = text.trim()
  if (t.startsWith(AWALAN)) {
    try {
      const v = JSON.parse(t.slice(AWALAN.length)) as Record<string, unknown>
      const lines = Array.isArray(v.l) ? v.l : []
      const sah =
        typeof v.i === 'string' &&
        typeof v.c === 'string' &&
        KODE.test(v.c) &&
        typeof v.t === 'string' &&
        typeof v.a === 'string' &&
        typeof v.d === 'string' &&
        typeof v.m === 'number' &&
        (v.n === undefined || typeof v.n === 'number') &&
        lines.every((l) => Array.isArray(l) && typeof l[0] === 'number' && typeof l[1] === 'string')
      if (!sah) return null
      const ringkasan: RingkasanQr = {
        id: v.i as string,
        code: v.c as string,
        tenantId: v.t as string,
        number: v.n as number | undefined,
        name: v.a as string,
        date: v.d as string,
        minutes: v.m as number,
        lines: (lines as [number, string][]).map(([quantity, name]) => ({ quantity, name })),
      }
      return { code: ringkasan.code, id: ringkasan.id, ringkasan }
    } catch {
      return null
    }
  }
  const lama = /^JMN1:([^:]+):([A-Z0-9]{4})$/.exec(t)
  if (lama) return { id: lama[1], code: lama[2] }
  const polos = t.toUpperCase()
  return KODE.test(polos) ? { code: polos } : null
}
