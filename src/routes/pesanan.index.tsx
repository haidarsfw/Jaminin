import { createFileRoute, Link } from '@tanstack/react-router'
import { ButtonLink, EmptyState, PageHeader, StatusText, useNow, FoodPhoto } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { ACTIVE } from '@/demo/rules'
import { clockLabel, dayLabel, wibDate } from '@/demo/time'
import type { Order, Tenant } from '@/demo/types'
import { orderNo, rupiah } from '@/lib/format'
import { useMunculSekali } from '@/lib/muncul'
import { statusLabel, statusTone } from '@/lib/status'

export const Route = createFileRoute('/pesanan/')({
  component: OrdersPage,
})

function OrdersPage() {
  const urut = useMunculSekali('pesanan')
  const state = useDemo()
  const now = useNow(30_000)
  const today = wibDate(now)
  const mine = state.orders.filter((o) => o.buyer === 'pembeli').sort((a, b) => b.createdAt - a.createdAt)
  const active = mine.filter((o) => ACTIVE.has(o.status))
  const past = mine.filter((o) => !ACTIVE.has(o.status))

  if (mine.length === 0) {
    return (
      <>
        <PageHeader title="Pesanan" />
        <EmptyState
          title="Belum ada pesanan"
          body="Pesanan yang kamu buat akan muncul di sini, lengkap dengan kode ambilnya."
          action={
            <ButtonLink to="/" variant="primary">
              Pilih tenant
            </ButtonLink>
          }
        />
      </>
    )
  }

  const tenantOf = (o: Order) => state.tenants.find((t) => t.id === o.tenantId)

  return (
    <div className="mx-auto max-w-2xl space-y-6 lg:max-w-5xl">
      <PageHeader title="Pesanan" />
      {/* Laptop: pesanan berjalan di kiri, riwayat di kanan. */}
      <div className={`space-y-6 ${active.length > 0 ? 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0' : ''}`}>
      {active.length > 0 && (
        <section aria-labelledby="judul-aktif">
          <h2 id="judul-aktif" className="mb-2 px-1 text-lg font-bold">
            Sedang berjalan
          </h2>
          <ul className={`${urut} space-y-3`}>
            {active.map((o) => (
              <li key={o.id}>
                <ActiveCard order={o} tenant={tenantOf(o)} today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="min-w-0 space-y-6">
      {past.length === 0 && (
        <div className="hidden lg:block">
          <EmptyState title="Belum ada riwayat" body="Pesanan yang sudah selesai atau batal muncul di sini, lengkap dengan tombol pesan lagi." />
        </div>
      )}
      {groupByDay(past, today).map(([day, orders]) => (
        <section key={day} aria-label={`Riwayat ${day}`}>
          <h2 className="mb-2 px-4 text-sm font-semibold text-muted">{day}</h2>
          <ul className={`${urut} kartu divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface`}>
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  to="/pesanan/$orderId"
                  params={{ orderId: o.id }}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2 active:bg-surface-2"
                >
                  <FoodPhoto src={tenantOf(o)?.photo} className="size-12" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {tenantOf(o)?.name} {orderNo(o.number)}
                    </span>
                    <span className="tabular block text-sm text-muted">
                      {o.lines.reduce((n, l) => n + l.quantity, 0)} menu · {rupiah(o.total)}
                    </span>
                  </span>
                  <StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>
      </div>
    </div>
  )
}

// Langkah pesanan yang sudah dibayar, sama dengan bilah langkah di halaman detail pesanan.
const STEPS = ['diterima', 'disiapkan', 'siap'] as const
const STEP_LABEL = ['Diterima', 'Disiapkan', 'Siap', 'Diambil']

function ActiveCard({ order: o, tenant, today }: { order: Order; tenant?: Tenant; today: string }) {
  const unpaid = o.status === 'menunggu_bayar'
  const step = STEPS.indexOf(o.status as (typeof STEPS)[number])
  return (
    <Link
      to={unpaid ? '/bayar/$orderId' : '/pesanan/$orderId'}
      params={{ orderId: o.id }}
      className="kartu block rounded-3xl bg-surface p-4 transition-[transform,background-color] hover:bg-surface-2 active:scale-[0.99]"
    >
      {/* Di bawah 380 px kode ambil turun ke bawah jam ambil supaya nama dan jam tidak terlipat (foto 30 dan 31, pilihan B). */}
      <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 min-[380px]:grid-cols-[auto_minmax(0,1fr)_auto]">
        <FoodPhoto src={tenant?.photo} className="row-span-2 size-14 self-start min-[380px]:row-span-1 min-[380px]:self-center" />
        <span className="min-w-0">
          <span className="block font-semibold">
            {tenant?.name} {orderNo(o.number)}
          </span>
          <span className="tabular block text-sm text-muted">
            Ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)}
          </span>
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
        <span className="mt-4 block border-t border-dashed border-line-soft pt-3">
          <span className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {STEP_LABEL.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full ${i <= step ? 'bg-ok' : 'bg-line-soft'}`} />
            ))}
          </span>
          <span className="mt-2 flex items-center justify-between text-sm">
            <span className="font-semibold">{statusLabel(o)}</span>
            <span className="text-muted">{o.status === 'siap' ? 'Tunjukkan kode ke penjual' : `Langkah ${step + 1} dari 4`}</span>
          </span>
        </span>
      )}
    </Link>
  )
}

function groupByDay(list: Order[], today: string): [string, Order[]][] {
  const groups = new Map<string, Order[]>()
  for (const o of list) {
    const day = dayLabel(o.pickupDate, today)
    groups.set(day, [...(groups.get(day) ?? []), o])
  }
  return [...groups]
}
