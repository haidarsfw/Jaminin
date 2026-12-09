// Laporan penjual (I10): Harian, Bulanan, Tahunan. Bulan berjalan dihitung dari pesanan demo; bulan dan tahun
// sebelumnya memakai data contoh yang dibuat tetap dari id tenant dan tanggal (keputusan Haidar, 9 Desember 2026).
// Modul ini tanpa alias @/ supaya bisa diuji Vitest langsung.
import { chargedToSeller, lineTotal, orderMoney, SELLER_FEE, orderPackaging } from './rules'
import { addDays } from './time'
import type { Order, Tenant } from './types'

export type Periode = 'harian' | 'bulanan' | 'tahunan'

export type MenuLaris = { name: string; qty: number; sales: number }

export type Ringkasan = {
  done: number
  cancelled: number
  sales: number
  fee: number
  charged: number
  net: number
}

export type Batang = Ringkasan & { key: string; label: string; contoh: boolean; nanti: boolean }

export type Laporan = Ringkasan & {
  periode: Periode
  // YYYY-MM-DD untuk harian, YYYY-MM untuk bulanan, YYYY untuk tahunan.
  kunci: string
  batang: Batang[]
  menu: MenuLaris[]
  // Ada bagian yang memakai data contoh / ada bagian dari pesanan demo.
  contoh: boolean
  demo: boolean
}

type Hari = Ringkasan & { jam: Ringkasan[]; menu: Map<string, MenuLaris> }

const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

// Data contoh paling awal: 1 Januari tahun lalu dari hari ini.
export function awalData(today: string): string {
  return `${Number(today.slice(0, 4)) - 1}-01-01`
}

const kosong = (): Ringkasan => ({ done: 0, cancelled: 0, sales: 0, fee: 0, charged: 0, net: 0 })

function tambah(a: Ringkasan, b: Ringkasan): void {
  a.done += b.done
  a.cancelled += b.cancelled
  a.sales += b.sales
  a.fee += b.fee
  a.charged += b.charged
  a.net += b.net
}

function hariBaru(): Hari {
  return { ...kosong(), jam: Array.from({ length: 24 }, kosong), menu: new Map() }
}

function tambahMenu(menu: Map<string, MenuLaris>, name: string, qty: number, sales: number): void {
  const m = menu.get(name) ?? { name, qty: 0, sales: 0 }
  m.qty += qty
  m.sales += sales
  menu.set(name, m)
}

export function hariDalamBulan(bulan: string): number {
  const [y, m] = bulan.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

function acak(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

// Jam ramai kantin kampus: makan siang paling ramai, lalu sore.
const BOBOT_JAM = [0, 0, 0, 0, 0, 0, 0.2, 0.6, 0.8, 0.7, 1.1, 2.4, 2.6, 1.6, 0.9, 0.8, 1, 1.3, 1, 0.6, 0.3, 0, 0, 0]
// Libur semester Juli dan Agustus lebih sepi.
const BOBOT_BULAN = [0.8, 1, 1, 1, 0.95, 0.9, 0.55, 0.6, 1.05, 1.05, 1, 0.9]

function pilihJam(random: () => number): number {
  const total = BOBOT_JAM.reduce((a, b) => a + b, 0)
  let r = random() * total
  for (let h = 0; h < 24; h += 1) {
    r -= BOBOT_JAM[h]
    if (r < 0) return h
  }
  return 12
}

const cacheContoh = new Map<string, Hari>()

// Data contoh satu hari untuk satu tenant. Minggu tutup, Sabtu lebih sepi. Menu urutan awal lebih laris.
export function hariContoh(tenant: Pick<Tenant, 'id' | 'items'>, date: string): Hari {
  const key = `${tenant.id}|${date}`
  const cached = cacheContoh.get(key)
  if (cached) return cached
  const hari = hariBaru()
  const [y, m, d] = date.split('-').map(Number)
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  const items = tenant.items
  if (weekday !== 0 && items.length > 0) {
    const random = acak(hash(key))
    const ramai = 0.75 + (hash(tenant.id) % 50) / 100
    const n = Math.round((16 + random() * 16) * ramai * BOBOT_BULAN[m - 1] * (weekday === 6 ? 0.45 : 1))
    const bobot = items.map((_, i) => 1 / (i + 1.5))
    const totalBobot = bobot.reduce((a, b) => a + b, 0)
    for (let i = 0; i < n; i += 1) {
      const jam = hari.jam[pilihJam(random)]
      if (random() < 0.03) {
        hari.cancelled += 1
        jam.cancelled += 1
        continue
      }
      let sales = 0
      const baris = random() < 0.25 ? 2 : 1
      for (let b = 0; b < baris; b += 1) {
        let r = random() * totalBobot
        let idx = 0
        while (idx < items.length - 1 && (r -= bobot[idx]) >= 0) idx += 1
        const qty = random() < 0.15 ? 2 : 1
        const harga = items[idx].price * qty
        sales += harga
        tambahMenu(hari.menu, items[idx].name, qty, harga)
      }
      const charged = random() < 0.008 ? Math.min(sales - SELLER_FEE, items[0].price) : 0
      const isi: Ringkasan = { done: 1, cancelled: 0, sales, fee: SELLER_FEE, charged, net: sales - SELLER_FEE - charged }
      tambah(hari, isi)
      tambah(jam, isi)
    }
  }
  cacheContoh.set(key, hari)
  return hari
}

// Pesanan demo satu tenant di satu hari: hanya yang lunas. Selesai dihitung, batal dicatat tanpa potongan.
export function hariDemo(orders: readonly Order[], tenantId: string, date: string): Hari {
  const hari = hariBaru()
  for (const o of orders) {
    if (o.tenantId !== tenantId || o.pickupDate !== date || !o.paidAt) continue
    const jam = hari.jam[Math.floor(o.pickupMinutes / 60) % 24]
    if (o.status === 'dibatalkan') {
      hari.cancelled += 1
      jam.cancelled += 1
      continue
    }
    if (o.status !== 'selesai') continue
    const isi: Ringkasan = { done: 1, cancelled: 0, sales: o.subtotal + orderPackaging(o), fee: o.sellerFee, charged: chargedToSeller(o), net: orderMoney(o).sellerGets }
    tambah(hari, isi)
    tambah(jam, isi)
    for (const l of o.lines) tambahMenu(hari.menu, l.name, l.quantity, lineTotal(l))
  }
  return hari
}

type Sumber = { orders: readonly Order[]; tenant: Pick<Tenant, 'id' | 'items' | 'hours'>; today: string }

function satuHari(s: Sumber, date: string): { hari: Hari; contoh: boolean; nanti: boolean } {
  if (date > s.today) return { hari: hariBaru(), contoh: false, nanti: true }
  if (date < s.today.slice(0, 7) + '-01') {
    if (date < awalData(s.today)) return { hari: hariBaru(), contoh: false, nanti: false }
    return { hari: hariContoh(s.tenant, date), contoh: true, nanti: false }
  }
  return { hari: hariDemo(s.orders, s.tenant.id, date), contoh: false, nanti: false }
}

function urutMenu(menu: Map<string, MenuLaris>): MenuLaris[] {
  return [...menu.values()].sort((a, b) => b.qty - a.qty || b.sales - a.sales || a.name.localeCompare(b.name)).slice(0, 5)
}

function jamBuka(tenant: Pick<Tenant, 'hours'>): [number, number] {
  if (tenant.hours.length === 0) return [7, 20]
  const open = Math.min(...tenant.hours.map((h) => h.open))
  const close = Math.max(...tenant.hours.map((h) => h.close))
  return [Math.floor(open / 60), Math.min(23, Math.ceil(close / 60) - 1)]
}

export function buatLaporan(periode: Periode, kunci: string, s: Sumber): Laporan {
  const total = kosong()
  const menu = new Map<string, MenuLaris>()
  const batang: Batang[] = []
  let contoh = false
  let demo = false
  const ikut = (h: { hari: Hari; contoh: boolean; nanti: boolean }) => {
    tambah(total, h.hari)
    for (const m of h.hari.menu.values()) tambahMenu(menu, m.name, m.qty, m.sales)
    if (!h.nanti) {
      if (h.contoh) contoh = true
      else demo = true
    }
  }

  if (periode === 'harian') {
    const h = satuHari(s, kunci)
    ikut(h)
    // Jam buka tenant, diperluas kalau ada pesanan di luar jam itu.
    let [awal, akhir] = jamBuka(s.tenant)
    h.hari.jam.forEach((j, i) => {
      if (j.done + j.cancelled > 0) {
        awal = Math.min(awal, i)
        akhir = Math.max(akhir, i)
      }
    })
    if (akhir - awal > 15) [awal, akhir] = [Math.max(awal, 6), Math.min(akhir, 21)]
    for (let i = awal; i <= akhir; i += 1) batang.push({ ...h.hari.jam[i], key: String(i), label: String(i).padStart(2, '0'), contoh: h.contoh, nanti: h.nanti })
  } else if (periode === 'bulanan') {
    for (let d = 1; d <= hariDalamBulan(kunci); d += 1) {
      const date = `${kunci}-${String(d).padStart(2, '0')}`
      const h = satuHari(s, date)
      ikut(h)
      const { jam: _jam, menu: _menu, ...isi } = h.hari
      batang.push({ ...isi, key: date, label: String(d), contoh: h.contoh, nanti: h.nanti })
    }
  } else {
    for (let m = 1; m <= 12; m += 1) {
      const bulan = `${kunci}-${String(m).padStart(2, '0')}`
      const isiBulan = kosong()
      let bulanContoh = false
      let semuaNanti = true
      for (let d = 1; d <= hariDalamBulan(bulan); d += 1) {
        const h = satuHari(s, `${bulan}-${String(d).padStart(2, '0')}`)
        ikut(h)
        tambah(isiBulan, h.hari)
        if (h.contoh) bulanContoh = true
        if (!h.nanti) semuaNanti = false
      }
      batang.push({ ...isiBulan, key: bulan, label: BULAN_PENDEK[m - 1], contoh: bulanContoh, nanti: semuaNanti })
    }
  }
  return { ...total, periode, kunci, batang, menu: urutMenu(menu), contoh, demo }
}

// Geser periode: -1 sebelumnya, +1 berikutnya.
export function geser(periode: Periode, kunci: string, arah: -1 | 1): string {
  if (periode === 'harian') return addDays(kunci, arah)
  if (periode === 'tahunan') return String(Number(kunci) + arah)
  const [y, m] = kunci.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1 + arah, 1))
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}`
}

export function kunciAwal(periode: Periode, today: string): string {
  return periode === 'harian' ? today : periode === 'bulanan' ? today.slice(0, 7) : today.slice(0, 4)
}

export function bisaGeser(periode: Periode, kunci: string, arah: -1 | 1, today: string): boolean {
  const tujuan = geser(periode, kunci, arah)
  const batas = arah === 1 ? kunciAwal(periode, today) : kunciAwal(periode, awalData(today))
  return arah === 1 ? tujuan <= batas : tujuan >= batas
}

export function namaPeriode(periode: Periode, kunci: string): string {
  if (periode === 'tahunan') return kunci
  const [y, m, d] = kunci.split('-').map(Number)
  if (periode === 'bulanan') return `${BULAN[m - 1]} ${y}`
  return `${d} ${BULAN[m - 1]} ${y}`
}
