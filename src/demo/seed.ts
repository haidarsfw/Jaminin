import { PACKAGING_FEE_DEFAULT, packagingFeeOf, priceLine, promoAt, promoDiscount, randomCode, SELLER_FEE, SERVICE_FEE, linesSubtotal, orderMoney, PAYMENT_WINDOW_MINUTES } from './rules'
import { addDays, ceilToSlot, MINUTE, wibDate, wibMinutes, wibToMs } from './time'
import { PHOTO_CREDITS } from './photos'
import type { Category, DemoState, MenuItem, Order, OptionGroup, Promo, Tenant } from './types'

// Data contoh: 8 tenant asli kantin BINUS @Bekasi dengan menu dan harga contoh, ditambah satu pendaftar baru
// yang menunggu persetujuan tim. Selama demo semua tenant buka sepanjang hari.

type SeedOption = { name: string; price_delta?: number }
type SeedGroup = { name: string; min: number; max: number; options: SeedOption[] }
type SeedItem = { name: string; price: number; prep: number; tags?: string[]; groups?: SeedGroup[]; description?: string }
type SeedTenant = {
  slug: string
  name: string
  type: Tenant['type']
  description: string
  categories: { name: string; items: SeedItem[] }[]
}

const suhu: SeedGroup = { name: 'Suhu', min: 1, max: 1, options: [{ name: 'Dingin' }, { name: 'Panas' }] }
const pedasAngka: SeedGroup = { name: 'Level pedas', min: 1, max: 1, options: [{ name: 'Tidak pedas' }, { name: 'Level 1' }, { name: 'Level 2' }, { name: 'Level 3' }] }
const pedasKata: SeedGroup = { name: 'Level pedas', min: 1, max: 1, options: [{ name: 'Tidak pedas' }, { name: 'Sedang' }, { name: 'Pedas' }] }
const extraKeju: SeedGroup = { name: 'Tambahan', min: 0, max: 1, options: [{ name: 'Extra keju', price_delta: 3000 }] }
const pilihanMi: SeedGroup = { name: 'Pilihan mi', min: 1, max: 1, options: [{ name: 'Mi kuning' }, { name: 'Bihun' }, { name: 'Tanpa mi' }] }
const esTeh: SeedItem = { name: 'Es Teh Manis', price: 5000, prep: 2, tags: ['dingin'] }

// Deskripsi tenant sengaja sepanjang kira-kira 45 huruf supaya di kartu Beranda selalu tepat dua baris di semua layar
// (permintaan Haidar, 7 Desember 2026). Ukur ulang di 320 px sebelum mengubahnya.
const TENANTS: SeedTenant[] = [
  {
    slug: 'good-moments-coffee', name: 'Good Moments Coffee', type: 'minuman', description: 'Kopi susu, americano, matcha latte, dan roti.',
    categories: [
      { name: 'Kopi', items: [
        { name: 'Kopi Susu', price: 18000, prep: 4, groups: [suhu, { name: 'Gula', min: 1, max: 1, options: [{ name: 'Normal' }, { name: 'Kurang manis' }, { name: 'Tanpa gula' }] }, { name: 'Tambahan', min: 0, max: 1, options: [{ name: 'Extra shot', price_delta: 5000 }] }] },
        { name: 'Americano', price: 15000, prep: 3, groups: [suhu] },
        { name: 'Cappuccino', price: 20000, prep: 4, groups: [suhu] },
      ] },
      { name: 'Minuman lain', items: [{ name: 'Matcha Latte', price: 22000, prep: 5, tags: ['dingin'] }] },
      { name: 'Roti', items: [{ name: 'Roti Mentega', price: 12000, prep: 2 }] },
    ],
  },
  {
    slug: 'pizzario-1-pizza', name: 'Pizzario 1$ Pizza', type: 'makanan', description: 'Pizza per potong: truffle, keju, dan pepperoni.',
    categories: [
      { name: 'Pizza per potong', items: [
        { name: 'Truffle Mushroom', price: 18000, prep: 8, tags: ['panas'], groups: [extraKeju] },
        { name: 'Triple Cheese', price: 16000, prep: 8, tags: ['panas'] },
        { name: 'Pepperoni', price: 17000, prep: 8, tags: ['panas'], groups: [extraKeju] },
        { name: 'Margherita', price: 15000, prep: 8, tags: ['panas'], groups: [extraKeju] },
        { name: 'Chicken BBQ', price: 18000, prep: 8, tags: ['panas'], groups: [extraKeju] },
      ] },
    ],
  },
  {
    slug: 'mamadora-sweet-savoury', name: 'Mamadora Sweet & Savoury', type: 'keduanya', description: 'Waffle cokelat aneka rasa, juga air mineral.',
    categories: [
      { name: 'Waffle', items: [
        { name: 'Waffle Choco Milky', price: 15000, prep: 7 },
        { name: 'Waffle Chocolate', price: 15000, prep: 7 },
        { name: 'Waffle Choco Oreo', price: 17000, prep: 7 },
        { name: 'Waffle Choco Cheese', price: 17000, prep: 7 },
        { name: 'Waffle Choco Banana', price: 17000, prep: 7 },
      ] },
      { name: 'Minuman', items: [{ name: 'Air Mineral', price: 5000, prep: 0, tags: ['dingin'] }] },
    ],
  },
  {
    slug: 'rustic-grill-bbq', name: 'Rustic Grill BBQ', type: 'makanan', description: 'Nasi ayam katsu, ayam grill, burger, spaghetti.',
    categories: [
      { name: 'Nasi', items: [
        { name: 'Nasi Ayam Katsu', price: 25000, prep: 12, groups: [pedasAngka, extraKeju] },
        { name: 'Nasi Ayam Grill', price: 27000, prep: 10, groups: [pedasAngka] },
      ] },
      { name: 'Lainnya', items: [
        { name: 'Burger', price: 25000, prep: 9 },
        { name: 'Spaghetti', price: 23000, prep: 10 },
        { name: 'Kentang Goreng', price: 12000, prep: 6 },
      ] },
    ],
  },
  {
    slug: 'bakso-malang-mahkota', name: 'Bakso Malang Mahkota', type: 'makanan', description: 'Bakso malang berkuah, pakai mi atau bihun.',
    categories: [
      { name: 'Bakso', items: [
        { name: 'Bakso Malang', price: 20000, prep: 5, tags: ['panas'], groups: [pilihanMi] },
        { name: 'Bakso Urat', price: 22000, prep: 5, tags: ['panas'], groups: [pilihanMi] },
        { name: 'Bakso Telur', price: 22000, prep: 5, tags: ['panas'], groups: [pilihanMi] },
        { name: 'Bakso Bakar', price: 18000, prep: 7 },
      ] },
      { name: 'Minuman', items: [esTeh] },
    ],
  },
  {
    slug: 'mama-bento', name: 'Mama Bento', type: 'makanan', description: 'Rice bowl, chicken katsu, teriyaki, dan wings.',
    categories: [
      { name: 'Bento', items: [
        { name: 'Rice Bowl', price: 22000, prep: 8 },
        { name: 'Chicken Katsu', price: 25000, prep: 10 },
        { name: 'Teriyaki', price: 25000, prep: 10 },
        { name: 'Chicken Wings', price: 20000, prep: 9 },
        { name: 'Chicken Karaage', price: 24000, prep: 9 },
      ] },
    ],
  },
  {
    slug: 'mie-ayam-bangka-asen', name: 'Mie Ayam Bangka Asen', type: 'makanan', description: 'Mi ayam bangka, tambah pangsit atau bakso.',
    categories: [
      { name: 'Mi ayam', items: [
        { name: 'Mi Ayam', price: 18000, prep: 6, groups: [{ name: 'Tambahan', min: 0, max: 2, options: [{ name: 'Pangsit', price_delta: 3000 }, { name: 'Bakso', price_delta: 4000 }] }] },
        { name: 'Mi Ayam Komplit', price: 25000, prep: 7, description: 'Mi ayam dengan pangsit dan bakso.' },
      ] },
      { name: 'Lainnya', items: [
        { name: 'Pangsit Goreng', price: 12000, prep: 5 },
        { name: 'Bakso Kuah', price: 15000, prep: 5, tags: ['panas'] },
      ] },
      { name: 'Minuman', items: [esTeh] },
    ],
  },
  {
    slug: 'warung-nusantara', name: 'Warung Nusantara', type: 'makanan', description: 'Nasi goreng, mi goreng tek tek, dan kwetiau.',
    categories: [
      { name: 'Tek tek', items: [
        { name: 'Nasi Goreng Tek Tek', price: 18000, prep: 8, tags: ['pedas'], groups: [pedasKata] },
        { name: 'Mie Goreng Tek Tek', price: 18000, prep: 8, tags: ['pedas'], groups: [pedasKata] },
        { name: 'Kwetiau Goreng', price: 20000, prep: 9 },
        { name: 'Mie Rebus Tek Tek', price: 18000, prep: 8, tags: ['pedas'], groups: [pedasKata] },
        { name: 'Bihun Goreng', price: 18000, prep: 8 },
      ] },
    ],
  },
]

// Pendaftar baru, tokoh rekaan untuk menunjukkan alur persetujuan tim.
const APPLICANT: SeedTenant = {
  slug: 'dapur-bu-rini', name: 'Dapur Bu Rini', type: 'makanan', description: 'Nasi rames ayam dan nasi sayur lodeh rumahan.',
  categories: [
    { name: 'Nasi rames', items: [
      { name: 'Nasi Rames Ayam', price: 20000, prep: 6 },
      { name: 'Nasi Sayur Lodeh', price: 15000, prep: 5 },
      { name: 'Nasi Telur Balado', price: 15000, prep: 5 },
    ] },
    { name: 'Minuman', items: [esTeh] },
  ],
}

// Buka sepanjang hari selama demo: jam ambil terakhir 23.50.
const ALL_DAY = [{ open: 0, close: 24 * 60 - 1 / 60 }]

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// Foto stok berlisensi bebas di public/foto (sumber dan fotografer di photos.ts), bukan foto asli tenant.
const ITEM_PHOTO: Record<string, string> = {
  'nasi-goreng-tek-tek': 'nasi-goreng',
  'mie-goreng-tek-tek': 'mie-goreng',
  'nasi-rames-ayam': 'nasi-rames',
  'nasi-sayur-lodeh': 'sayur-lodeh',
  'mie-rebus-tek-tek': 'mie-rebus',
  'nasi-telur-balado': 'telur-balado',
}
const TENANT_PHOTO: Record<string, string> = {
  'good-moments-coffee': 'kopi-susu',
  'pizzario-1-pizza': 'truffle-mushroom',
  'mamadora-sweet-savoury': 'waffle-choco-oreo',
  'rustic-grill-bbq': 'nasi-ayam-grill',
  'bakso-malang-mahkota': 'bakso-malang',
  'mama-bento': 'chicken-katsu',
  'mie-ayam-bangka-asen': 'mi-ayam',
  'warung-nusantara': 'nasi-goreng',
  'dapur-bu-rini': 'nasi-rames',
}
const photoPath = (key: string) => `/foto/${key}.webp`
// Menu tanpa berkas foto (misalnya tenant dari formulir Daftar jadi mitra) memakai ikon pengganti di kartu menu.
const ADA_FOTO = new Set(PHOTO_CREDITS.map((p) => p.file.replace(/\.webp$/, '')))

// Promo jam sepi contoh (I4, keputusan Haidar 9 Desember 2026).
const PROMO_CONTOH: Record<string, Promo> = {
  'pizzario-1-pizza': { kind: 'persen', amount: 10, start: 14 * 60, end: 15 * 60, active: true },
  'good-moments-coffee': { kind: 'rupiah', amount: 2000, start: 15 * 60, end: 16 * 60, active: true },
}

function buildTenant(seed: SeedTenant, index: number, status: Tenant['status']): Tenant {
  const categories: Category[] = []
  const items: MenuItem[] = []
  for (const cat of seed.categories) {
    const categoryId = `${seed.slug}--${slugify(cat.name)}`
    categories.push({ id: categoryId, name: cat.name })
    for (const it of cat.items) {
      const id = `${seed.slug}--${slugify(it.name)}`
      const optionGroups: OptionGroup[] = (it.groups ?? []).map((g, gi) => ({
        id: `${id}--g${gi}`,
        name: g.name,
        minSelect: g.min,
        maxSelect: g.max,
        options: g.options.map((o, oi) => ({ id: `${id}--g${gi}o${oi}`, name: o.name, priceDelta: o.price_delta ?? 0 })),
      }))
      const kunciFoto = ITEM_PHOTO[slugify(it.name)] ?? slugify(it.name)
      const photo = ADA_FOTO.has(kunciFoto) ? photoPath(kunciFoto) : undefined
      items.push({ id, tenantId: seed.slug, categoryId, name: it.name, description: it.description, price: it.price, prepMinutes: it.prep, tags: it.tags ?? [], optionGroups, available: true, photo })
    }
  }
  return {
    id: seed.slug,
    slug: seed.slug,
    name: seed.name,
    description: seed.description,
    kiosk: `Kantin BINUS @Bekasi, kios ${index + 1}`,
    type: seed.type,
    status,
    cutoffMinutes: 5,
    quota: 3,
    packagingFee: PACKAGING_FEE_DEFAULT,
    ...(PROMO_CONTOH[seed.slug] ? { promo: { ...PROMO_CONTOH[seed.slug] } } : {}),
    hours: ALL_DAY.map((r) => ({ ...r })),
    categories,
    items,
    photo: TENANT_PHOTO[seed.slug] ? photoPath(TENANT_PHOTO[seed.slug]) : undefined,
  }
}

export function seedTenants(nowMs: number): Tenant[] {
  const sorted = [...TENANTS].sort((a, b) => a.name.localeCompare(b.name, 'id'))
  const tenants = sorted.map((t, i) => buildTenant(t, i, 'disetujui'))
  const applicant = buildTenant(APPLICANT, tenants.length, 'menunggu')
  applicant.submittedAt = nowMs - 40 * MINUTE
  return [...tenants, applicant]
}

// Pesanan contoh dari pembeli lain, dibuat relatif terhadap jam sekarang supaya papan penjual dan dasbor tidak kosong.
type SampleSpec = { tenant: string; item: string; options?: string[]; qty?: number; name: string; offset: number; status: Order['status']; dining?: Order['dining'] }

const TODAY_SAMPLES: SampleSpec[] = [
  { tenant: 'mama-bento', item: 'Chicken Katsu', name: 'Raka', offset: -150, status: 'selesai' },
  { tenant: 'rustic-grill-bbq', item: 'Nasi Ayam Grill', options: ['Level 1'], name: 'Nadia', offset: -120, status: 'selesai' },
  { tenant: 'good-moments-coffee', item: 'Kopi Susu', options: ['Dingin', 'Kurang manis'], qty: 2, name: 'Bima', offset: -95, status: 'selesai' },
  { tenant: 'mamadora-sweet-savoury', item: 'Waffle Choco Oreo', name: 'Salsa', offset: -60, status: 'selesai' },
  { tenant: 'mama-bento', item: 'Teriyaki', name: 'Dimas', offset: -10, status: 'siap', dining: 'di_sini' },
  { tenant: 'rustic-grill-bbq', item: 'Nasi Ayam Katsu', options: ['Level 2'], name: 'Putri', offset: 10, status: 'disiapkan' },
  { tenant: 'mama-bento', item: 'Rice Bowl', name: 'Fajar', offset: 25, status: 'diterima' },
  { tenant: 'good-moments-coffee', item: 'Matcha Latte', name: 'Alya', offset: 30, status: 'diterima' },
  { tenant: 'mama-bento', item: 'Chicken Wings', qty: 2, name: 'Yoga', offset: 40, status: 'diterima' },
  // Dua jam Mama Bento sengaja penuh supaya demo bisa menunjukkan jam penuh dan tawaran jam berikutnya.
  { tenant: 'mama-bento', item: 'Chicken Katsu', name: 'Nisa', offset: 40, status: 'diterima' },
  { tenant: 'mama-bento', item: 'Teriyaki', name: 'Rizky', offset: 40, status: 'diterima', dining: 'di_sini' },
  { tenant: 'mama-bento', item: 'Rice Bowl', name: 'Bayu', offset: 45, status: 'diterima' },
  { tenant: 'mama-bento', item: 'Chicken Katsu', qty: 2, name: 'Tiara', offset: 45, status: 'diterima' },
  { tenant: 'mama-bento', item: 'Teriyaki', name: 'Gilang', offset: 45, status: 'diterima' },
  { tenant: 'rustic-grill-bbq', item: 'Burger', name: 'Citra', offset: 55, status: 'diterima' },
]

const PAST_SAMPLES: { tenant: string; item: string; options?: string[]; qty?: number }[] = [
  { tenant: 'mama-bento', item: 'Chicken Katsu' },
  { tenant: 'mama-bento', item: 'Teriyaki', qty: 2 },
  { tenant: 'mama-bento', item: 'Rice Bowl' },
  { tenant: 'rustic-grill-bbq', item: 'Nasi Ayam Katsu', options: ['Tidak pedas'] },
  { tenant: 'rustic-grill-bbq', item: 'Spaghetti' },
  { tenant: 'good-moments-coffee', item: 'Americano', options: ['Panas'] },
  { tenant: 'warung-nusantara', item: 'Nasi Goreng Tek Tek', options: ['Sedang'] },
  { tenant: 'mamadora-sweet-savoury', item: 'Waffle Chocolate' },
  { tenant: 'bakso-malang-mahkota', item: 'Bakso Malang', options: ['Mi kuning'] },
  { tenant: 'mie-ayam-bangka-asen', item: 'Mi Ayam', options: ['Pangsit'] },
]

const PAST_NAMES = ['Kevin', 'Laras', 'Hana', 'Rizky', 'Tasya', 'Gilang', 'Intan', 'Bayu', 'Sekar', 'Arif']

// Riwayat contoh akun Pembeli, supaya halaman Pesanan dan Notifikasi tidak kosong saat demo dimulai (butir 108,
// disetujui Haidar 13 Desember 2026).
const BUYER_PAST: { tenant: string; item: string; options?: string[]; qty?: number; daysAgo: number; minutes: number; dining: Order['dining'] }[] = [
  { tenant: 'mama-bento', item: 'Chicken Katsu', daysAgo: 1, minutes: 12 * 60 + 15, dining: 'bungkus' },
  { tenant: 'good-moments-coffee', item: 'Kopi Susu', options: ['Dingin', 'Kurang manis'], daysAgo: 2, minutes: 10 * 60 + 20, dining: 'di_sini' },
]

// Pembangkit acak sederhana dengan benih tetap, supaya data contoh sama setiap kali demo di-reset.
function seeded(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

function makeOrder(
  tenant: Tenant,
  spec: { item: string; options?: string[]; qty?: number },
  pickupMs: number,
  status: Order['status'],
  name: string,
  dining: Order['dining'],
  random: () => number,
  counters: Record<string, number>,
  nowMs: number,
): Order {
  const item = tenant.items.find((i) => i.name === spec.item)
  if (!item) throw new Error(`menu contoh tidak ada: ${spec.item}`)
  const optionIds = (spec.options ?? []).map((label) => {
    const opt = item.optionGroups.flatMap((g) => g.options).find((o) => o.name === label)
    if (!opt) throw new Error(`pilihan contoh tidak ada: ${label}`)
    return opt.id
  })
  // Kelompok wajib yang tidak disebut diisi pilihan pertama.
  for (const g of item.optionGroups) {
    if (g.minSelect > 0 && !g.options.some((o) => optionIds.includes(o.id))) optionIds.push(g.options[0].id)
  }
  const line = priceLine(item, optionIds, spec.qty ?? 1)
  const pickupDate = wibDate(pickupMs)
  const pickupMinutes = Math.round(wibMinutes(pickupMs))
  const createdAt = pickupMs - (40 + Math.floor(random() * 50)) * MINUTE
  const paidAt = createdAt + (1 + Math.floor(random() * 3)) * MINUTE
  const key = `${tenant.id}|${pickupDate}`
  counters[key] = (counters[key] ?? 0) + 1
  const subtotal = linesSubtotal([line])
  const packagingFee = dining === 'bungkus' ? packagingFeeOf(tenant) : 0
  const p = promoAt(tenant, pickupMinutes)
  const promo = p ? { kind: p.kind, amount: p.amount } : null
  const discount = promo ? promoDiscount(promo, subtotal) : 0
  const total = subtotal - discount + SERVICE_FEE + packagingFee
  const order: Order = {
    id: `contoh-${tenant.id}-${pickupDate}-${counters[key]}`,
    tenantId: tenant.id,
    buyer: 'lain',
    pickupName: name,
    pickupDate,
    pickupMinutes,
    dining,
    cutlery: dining === 'bungkus' && random() < 0.4,
    note: '',
    lines: [line],
    subtotal,
    serviceFee: SERVICE_FEE,
    sellerFee: SELLER_FEE,
    ...(packagingFee > 0 ? { packagingFee } : {}),
    ...(promo && discount > 0 ? { promo, discount } : {}),
    total,
    status,
    paymentCode: randomCode(6, random),
    createdAt,
    payDeadline: createdAt + PAYMENT_WINDOW_MINUTES * MINUTE,
    paidAt,
    paidTotal: total,
    number: counters[key],
    pickupCode: randomCode(4, random),
    refunded: 0,
  }
  if (status === 'disiapkan' || status === 'siap' || status === 'selesai') order.preparingAt = Math.min(pickupMs - 8 * MINUTE, nowMs - MINUTE)
  if (status === 'siap' || status === 'selesai') order.readyAt = Math.min(pickupMs - 2 * MINUTE, nowMs)
  if (status === 'selesai') {
    order.completedAt = pickupMs + 3 * MINUTE
    order.completedBy = 'penjual'
  }
  return order
}

export function seedOrders(tenants: Tenant[], nowMs: number): { orders: Order[]; counters: Record<string, number> } {
  const random = seeded(20261201)
  const counters: Record<string, number> = {}
  const orders: Order[] = []
  const byId = new Map(tenants.map((t) => [t.id, t]))
  const base = ceilToSlot(nowMs)
  const today = wibDate(nowMs)

  // Dua hari sebelumnya: pesanan selesai untuk riwayat setoran dan dasbor.
  for (const daysAgo of [2, 1]) {
    const date = addDays(today, -daysAgo)
    PAST_SAMPLES.forEach((spec, i) => {
      const pickup = wibToMs(date, 11 * 60 + i * 25 + daysAgo * 5)
      orders.push(makeOrder(byId.get(spec.tenant)!, spec, pickup, 'selesai', PAST_NAMES[(i + daysAgo) % PAST_NAMES.length], 'bungkus', random, counters, nowMs))
    })
  }

  for (const spec of BUYER_PAST) {
    const pickup = wibToMs(addDays(today, -spec.daysAgo), spec.minutes)
    const order = makeOrder(byId.get(spec.tenant)!, spec, pickup, 'selesai', 'Haidar', spec.dining, random, counters, nowMs)
    order.buyer = 'pembeli'
    orders.push(order)
  }

  // Hari ini, diurutkan menurut jam ambil supaya nomor urut naik mengikuti jam.
  const todaySamples = [...TODAY_SAMPLES].sort((a, b) => a.offset - b.offset)
  for (const spec of todaySamples) {
    const pickup = base + spec.offset * MINUTE
    // Jam ambil yang jatuh ke kemarin (demo lewat tengah malam) dicatat sebagai pesanan selesai.
    const status = wibDate(pickup) !== today && pickup < base ? 'selesai' : spec.status
    orders.push(makeOrder(byId.get(spec.tenant)!, spec, pickup, status, spec.name, spec.dining ?? 'bungkus', random, counters, nowMs))
  }
  return { orders, counters }
}

export const STATE_VERSION = 4

// Teks tenant diambil ulang dari data contoh saat aplikasi dibuka, supaya perubahan teks langsung terlihat tanpa
// menunggu data dibuat ulang besok. Penjual tidak bisa mengubah deskripsi, jadi tidak ada isian yang tertimpa.
// Promo contoh juga dipasang pada tenant yang belum pernah punya promo (data sebelum I4).
export function segarkanTeksTenant(state: DemoState): DemoState {
  const teks = new Map([...TENANTS, APPLICANT].map((t) => [t.slug, t.description]))
  const perlu = (t: Tenant) => (teks.has(t.slug) && teks.get(t.slug) !== t.description) || (!t.promo && PROMO_CONTOH[t.slug] !== undefined)
  if (!state.tenants.some(perlu)) return state
  return {
    ...state,
    tenants: state.tenants.map((t) =>
      perlu(t)
        ? { ...t, description: teks.get(t.slug) ?? t.description, ...(!t.promo && PROMO_CONTOH[t.slug] ? { promo: { ...PROMO_CONTOH[t.slug] } } : {}) }
        : t,
    ),
  }
}

export function freshState(nowMs: number): DemoState {
  const tenants = seedTenants(nowMs)
  const { orders, counters } = seedOrders(tenants, nowMs)
  return {
    version: STATE_VERSION,
    seedDate: wibDate(nowMs),
    accountId: null,
    tenants,
    orders,
    notices: [
      ...orders
        .filter((o) => o.buyer === 'pembeli')
        .map((o) => ({
          id: `n-${o.id}`,
          to: 'pembeli' as const,
          tenantId: o.tenantId,
          orderId: o.id,
          kind: 'pesanan_selesai' as const,
          title: `Pesanan #${String(o.number).padStart(3, '0')} sudah diambil`,
          body: `Selamat makan. Terima kasih sudah memesan di ${tenants.find((t) => t.id === o.tenantId)?.name}.`,
          url: `/pesanan/${o.id}`,
          at: o.completedAt ?? o.createdAt,
          read: true,
        })),
      {
        id: 'n-daftar',
        to: 'tim',
        kind: 'pendaftaran_baru',
        title: 'Pendaftar penjual baru',
        body: 'Dapur Bu Rini menunggu persetujuan.',
        url: '/tim/penjual',
        at: nowMs - 40 * MINUTE,
        read: false,
      },
    ],
    counters,
    seq: 1,
    profile: { name: 'Haidar', reminderMinutes: 5 },
    reports: [],
  }
}

// Pergantian hari: data contoh dibuat ulang, tetapi pesanan Pembeli yang sudah dibayar untuk hari ini atau besok
// ikut dibawa beserta profil dan akun yang sedang dipakai. Nomor urut pesanan contoh digeser supaya tidak bentrok.
export function rolloverState(old: DemoState, nowMs: number): DemoState {
  const next = freshState(nowMs)
  const today = next.seedDate
  next.accountId = old.accountId
  if (old.profile) {
    next.profile = old.profile
    for (const o of next.orders) if (o.buyer === 'pembeli') o.pickupName = old.profile.name
  }
  const kept = old.orders.filter((o) => o.buyer === 'pembeli' && o.paidAt && o.pickupDate >= today && ['diterima', 'disiapkan', 'siap'].includes(o.status))
  for (const o of kept) {
    const key = `${o.tenantId}|${o.pickupDate}`
    const taken = new Set(kept.filter((k) => `${k.tenantId}|${k.pickupDate}` === key).map((k) => k.number))
    const codes = new Set(kept.filter((k) => `${k.tenantId}|${k.pickupDate}` === key).map((k) => k.pickupCode))
    for (const sample of next.orders) {
      if (`${sample.tenantId}|${sample.pickupDate}` !== key) continue
      while (taken.has(sample.number)) sample.number = (sample.number ?? 0) + 1
      taken.add(sample.number)
      while (codes.has(sample.pickupCode)) sample.pickupCode = randomCode(4)
    }
    next.counters[key] = Math.max(next.counters[key] ?? 0, ...[...taken].map((n) => n ?? 0))
  }
  // Tenant yang mendaftar sendiri tidak ada di data contoh, jadi dibawa utuh beserta kabar pendaftarannya.
  const daftar = old.tenants.filter((t) => t.owner && !next.tenants.some((n) => n.id === t.id))
  next.tenants.push(...daftar)
  next.notices.push(...old.notices.filter((n) => n.kind.startsWith('pendaftaran_') && daftar.some((t) => t.id === n.tenantId)))
  next.orders.push(...kept)
  next.reports = (old.reports ?? []).filter((r) => kept.some((o) => o.id === r.orderId))
  // Kabar pembeli ikut terbawa. Kabar penjual untuk pesanan lama dianggap sudah dibaca, supaya alarm pesanan baru
  // tidak berbunyi lagi di hari berikutnya.
  next.notices.push(...old.notices.filter((n) => n.orderId && kept.some((o) => o.id === n.orderId)).map((n) => (n.to === 'pembeli' ? n : { ...n, read: true })))
  next.seq = Math.max(next.seq, old.seq)
  // Setoran hari sebelumnya dianggap terkirim saat hari berganti (simulasi, PRD 7.5).
  const done = old.orders.filter((o) => o.pickupDate === old.seedDate && o.status === 'selesai')
  if (done.length > 0) {
    const net = done.reduce((sum, o) => sum + orderMoney(o).sellerGets, 0)
    const tenants = new Set(done.map((o) => o.tenantId)).size
    next.notices.unshift({
      id: `n-setoran-${old.seedDate}`,
      to: 'penjual',
      kind: 'setoran_terkirim',
      title: 'Setoran terkirim (simulasi)',
      body: `Setoran ${old.seedDate} sebesar Rp${net.toLocaleString('id-ID')} untuk ${tenants} tenant sudah dikirim.`,
      url: '/penjual/laporan',
      at: nowMs,
      read: false,
    })
  }
  return next
}
