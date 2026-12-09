export type Role = 'pembeli' | 'penjual' | 'tim'

export type Account = { id: Role; name: string; role: Role }

export type Option = { id: string; name: string; priceDelta: number }
export type OptionGroup = { id: string; name: string; minSelect: number; maxSelect: number; options: Option[] }

export type MenuItem = {
  id: string
  tenantId: string
  categoryId: string
  name: string
  description?: string
  price: number
  prepMinutes: number
  tags: string[]
  optionGroups: OptionGroup[]
  photo?: string
  available: boolean
}

export type Category = { id: string; name: string }

// Rentang jam buka dalam menit sejak tengah malam WIB. close boleh pecahan (23.59.59).
export type Range = { open: number; close: number }

export type TenantStatus = 'menunggu' | 'disetujui' | 'ditolak'

// Promo jam sepi (I4): potongan untuk jam ambil start sampai sebelum end (menit sejak tengah malam WIB), ditanggung
// penjual. Satu promo per tenant.
export type PromoKind = 'persen' | 'rupiah'
export type Promo = { kind: PromoKind; amount: number; start: number; end: number; active: boolean }

export type Tenant = {
  id: string
  slug: string
  name: string
  description: string
  kiosk: string
  type: 'makanan' | 'minuman' | 'keduanya'
  status: TenantStatus
  rejectReason?: string
  // Batas waktu pesan: menit yang dibutuhkan penjual sebelum mulai menyiapkan.
  cutoffMinutes: number
  // Kuota pesanan per jam ambil.
  quota: number
  hours: Range[]
  categories: Category[]
  items: MenuItem[]
  photo?: string
  submittedAt?: number
  // Tutup sementara: tidak menerima pesanan baru, pesanan yang sudah masuk tetap dikerjakan (PRD 7.3).
  paused?: boolean
  // Buka lagi otomatis pada waktu ini. Kosong berarti tutup sampai dibuka lagi oleh penjual (Usulan U13).
  pausedUntil?: number
  // Biaya bungkus sekali per pesanan Bungkus, diatur penjual (I2). Kosong pada data lama berarti bawaan Rp1.000.
  packagingFee?: number
  promo?: Promo
  // Diisi kalau tenant mendaftar sendiri lewat halaman Daftar jadi mitra.
  owner?: { name: string; phone: string }
}

export type OrderStatus = 'menunggu_bayar' | 'kedaluwarsa' | 'diterima' | 'disiapkan' | 'siap' | 'selesai' | 'dibatalkan'

export type EndReason =
  | 'waktu_habis'
  | 'dibatalkan_pembeli'
  | 'pembeli'
  | 'belum_siap_jam_ambil'
  | 'menu_habis'

export type OrderLine = {
  itemId: string
  name: string
  quantity: number
  unitPrice: number
  prepMinutes: number
  options: { id: string; group: string; name: string; priceDelta: number }[]
}

// Metode bayar simulasi (pilihan Haidar, 6 Desember 2026). QRIS bawaan. Kartu hanya disimpan merek dan 4 digit
// terakhirnya, tidak pernah nomor lengkap atau CVV.
export type Wallet = 'gopay' | 'ovo' | 'dana' | 'shopeepay'
export type VaBank = 'bca' | 'mandiri' | 'bni' | 'bri'
export type CardBrand = 'Visa' | 'Mastercard' | 'JCB' | 'Amex'
export type SavedCard = { id: string; brand: CardBrand; last4: string }
export type PayMethod =
  | { kind: 'qris' }
  | { kind: 'wallet'; wallet: Wallet }
  | { kind: 'va'; bank: VaBank }
  | { kind: 'card'; cardId: string; brand: CardBrand; last4: string }
  | { kind: 'paylater' }

export type Order = {
  id: string
  tenantId: string
  buyer: Role | 'lain'
  pickupName: string
  pickupDate: string
  pickupMinutes: number
  dining: 'bungkus' | 'di_sini'
  // Minta sendok dan garpu plastik. Bawaannya tidak, supaya tidak membuang alat makan (PRD 6.3).
  cutlery: boolean
  note: string
  lines: OrderLine[]
  subtotal: number
  serviceFee: number
  sellerFee: number
  // Biaya bungkus pesanan ini, untuk tenant. Kosong pada pesanan lama dan pesanan makan di sini.
  packagingFee?: number
  // Promo yang berlaku saat pesanan dibuat, dikunci di pesanan, dan besar potongannya. Kosong tanpa promo.
  promo?: { kind: PromoKind; amount: number }
  discount?: number
  total: number
  status: OrderStatus
  endReason?: EndReason
  paymentCode: string
  // Kosong pada pesanan lama dan pesanan contoh, artinya QRIS.
  method?: PayMethod
  createdAt: number
  payDeadline: number
  paidAt?: number
  number?: number
  pickupCode?: string
  preparingAt?: number
  readyAt?: number
  completedAt?: number
  completedBy?: 'penjual' | 'pembeli'
  cancelledAt?: number
  refunded: number
  reminded?: boolean
  // Pengingat khusus pesanan ini, diatur dari halaman pesanan. Kosong artinya mengikuti Akun, 0 artinya tidak diingatkan.
  reminderMinutes?: 0 | 5 | 10 | 15
  notReadyNotified?: boolean
  // Jam ambil sebelum digeser. Pembeli boleh menggeser sekali, sebelum pesanan disiapkan (PRD 9).
  rescheduledFrom?: { date: string; minutes: number }
  // Yang dibayar saat lunas. Uang kembali (otomatis maupun manual dari tim) tercatat di refunded.
  paidTotal?: number
  // Menu yang ditandai habis oleh penjual setelah pesanan dibayar, menunggu pilihan pembeli sampai deadline (PRD 9).
  soldOut?: { itemIds: string[]; at: number; deadline: number }
  // Uang kembali manual dari tim, dibebankan ke setoran tenant (Usulan U10).
  manualRefunds?: { amount: number; reason: string; at: number }[]
  // Chat simulasi pembeli dan penjual per pesanan (I7, I11), plus waktu terakhir tiap pihak membaca chat.
  chat?: ChatMsg[]
  chatRead?: { pembeli?: number; penjual?: number }
}

export type PihakChat = 'pembeli' | 'penjual'
export type ChatMsg = { from: PihakChat; text: string; at: number }

export type ReportCategory = 'pesanan_salah' | 'uang_belum_kembali' | 'lainnya'
export type ReportStatus = 'baru' | 'diproses' | 'selesai'

// Laporan masalah dari pembeli untuk satu pesanan, ditangani tim (PRD 8.2).
export type Report = {
  id: string
  orderId: string
  tenantId: string
  category: ReportCategory
  story: string
  status: ReportStatus
  createdAt: number
  replies: { text: string; at: number }[]
}

export type NoticeKind =
  | 'pesanan_diterima'
  | 'mulai_disiapkan'
  | 'siap_diambil'
  | 'pengingat_jam_ambil'
  | 'jam_digeser'
  | 'menu_habis'
  | 'menu_habis_otomatis'
  | 'balasan_laporan'
  | 'belum_siap_boleh_batal'
  | 'uang_kembali'
  | 'waktu_bayar_habis'
  | 'pesanan_selesai'
  | 'pesanan_baru'
  | 'pesanan_dibatalkan'
  | 'pesanan_digeser'
  | 'diterima_pembeli'
  | 'pilihan_menu_habis'
  | 'laporan_baru'
  | 'pendaftaran_baru'
  | 'pendaftaran_disetujui'
  | 'pendaftaran_ditolak'
  | 'setoran_terkirim'
  | 'pesan_baru'

export type Notice = {
  id: string
  to: Role
  tenantId?: string
  orderId?: string
  kind: NoticeKind
  title: string
  body: string
  url: string
  at: number
  read: boolean
}

// Pilihan dari pesanan terakhir (permintaan 57): jam ambil dalam menit sejak 00.00, id pilihan per menu, dan catatan
// per tenant. Bungkus dan alat makan sengaja tidak diingat.
export type Terakhir = { jam?: number; pilihan?: Record<string, string[]>; catatan?: Record<string, string> }

export type DemoState = {
  version: number
  seedDate: string
  accountId: Role | null
  tenants: Tenant[]
  orders: Order[]
  notices: Notice[]
  // Nomor urut terakhir per tenant per tanggal ambil, kunci "tenantId|YYYY-MM-DD".
  counters: Record<string, number>
  seq: number
  // Profil akun Pembeli: nama pengambil bawaan di checkout, menit pengingat sebelum jam ambil, metode bayar
  // terakhir yang dipilih, kartu tersimpan, dan pilihan pesanan terakhir. Yang opsional supaya data lama tetap terbaca.
  profile: { name: string; reminderMinutes: 5 | 10 | 15; method?: PayMethod; cards?: SavedCard[]; terakhir?: Terakhir }
  reports: Report[]
}
