import { Link } from '@tanstack/react-router'
import { BilahLangkah } from '@/components/Langkah'
import { FoodPhoto, StatusText } from '@/components/ui'
import { clockLabel, dayLabel } from '@/demo/time'
import type { Order, Tenant } from '@/demo/types'
import { orderNo } from '@/lib/format'
import { statusLabel, statusTone } from '@/lib/status'

// Langkah pesanan yang sudah dibayar, sama dengan bilah langkah di halaman detail pesanan.
const STEPS = ['diterima', 'disiapkan', 'siap'] as const

export function KartuBerjalan({ order: o, tenant, today }: { order: Order; tenant?: Tenant; today: string }) {
  const unpaid = o.status === 'menunggu_bayar'
  const step = STEPS.indexOf(o.status as (typeof STEPS)[number])
  // Kartu warna merek seperti Setoran hari ini, supaya pesanan berjalan terpisah jelas dari riwayat yang putih (butir 21).
  // Beranda memakai kartu yang sama sejak 8 Desember atas permintaan Haidar.
  return (
    <Link
      to={unpaid ? '/bayar/$orderId' : '/pesanan/$orderId'}
      params={{ orderId: o.id }}
      className="napas kartu on-brand block rounded-3xl bg-brand bg-(image:--brand-shade) p-4 text-on-brand transition-transform active:scale-[0.99]"
    >
      {/* Di bawah 380 px kode ambil turun ke bawah jam ambil supaya nama dan jam tidak terlipat (foto 30 dan 31, pilihan B). */}
      <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 min-[380px]:grid-cols-[auto_minmax(0,1fr)_auto]">
        <FoodPhoto src={tenant?.photo} kecil className="row-span-2 size-14 self-start min-[380px]:row-span-1 min-[380px]:self-center" />
        <span className="min-w-0">
          <span className="block font-semibold">
            {tenant?.name} {orderNo(o.number)}
          </span>
          <span className="tabular block text-sm text-on-brand-muted">
            Ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)}
          </span>
          <span className="block truncate text-sm text-on-brand-muted">{o.lines.map((l) => `${l.quantity}x ${l.name}`).join(', ')}</span>
        </span>
        <span className="col-start-2 mt-2 justify-self-start min-[380px]:col-start-3 min-[380px]:row-start-1 min-[380px]:mt-0">
          {o.pickupCode ? (
            <span className="tabular block rounded-xl bg-kuning px-3 py-1.5 text-lg leading-tight font-extrabold tracking-[0.08em] text-on-kuning">
              <span className="sr-only">Kode ambil </span>
              {o.pickupCode}
            </span>
          ) : (
            <StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>
          )}
        </span>
      </span>
      {!unpaid && step >= 0 && (
        <span className="mt-4 block border-t border-dashed border-white/15 pt-3">
          <BilahLangkah langkah={step} />
          <span className="mt-2 flex items-center justify-between text-sm">
            <span className="font-semibold">{statusLabel(o)}</span>
            <span className="text-on-brand-muted">{o.status === 'siap' ? 'Tunjukkan kode ke penjual' : `Langkah ${step + 1} dari 4`}</span>
          </span>
        </span>
      )}
    </Link>
  )
}
