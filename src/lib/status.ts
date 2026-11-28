import type { Order } from '@/demo/types'

export function statusLabel(o: Pick<Order, 'status' | 'endReason'>): string {
  switch (o.status) {
    case 'menunggu_bayar':
      return 'Menunggu bayar'
    case 'kedaluwarsa':
      return o.endReason === 'waktu_habis' ? 'Waktu bayar habis' : 'Dibatalkan sebelum bayar'
    case 'diterima':
      return 'Diterima'
    case 'disiapkan':
      return 'Sedang disiapkan'
    case 'siap':
      return 'Siap diambil'
    case 'selesai':
      return 'Selesai'
    case 'dibatalkan':
      return 'Dibatalkan'
  }
}

export function statusTone(o: Pick<Order, 'status'>): 'info' | 'success' | 'warn' | 'error' {
  if (o.status === 'siap' || o.status === 'selesai') return 'success'
  if (o.status === 'dibatalkan' || o.status === 'kedaluwarsa') return 'error'
  if (o.status === 'menunggu_bayar') return 'warn'
  return 'info'
}
