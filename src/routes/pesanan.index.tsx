import { createFileRoute, Link } from '@tanstack/react-router'
import { ButtonLink, EmptyState, PageHeader, StatusText, useNow, FoodPhoto } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { ACTIVE } from '@/demo/rules'
import { clockLabel, dayLabel, wibDate } from '@/demo/time'
import type { Order } from '@/demo/types'
import { orderNo, rupiah } from '@/lib/format'
import { statusLabel, statusTone } from '@/lib/status'

export const Route = createFileRoute('/pesanan/')({
  component: OrdersPage,
})

function OrdersPage() {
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

  const row = (o: Order) => {
    const tenant = state.tenants.find((t) => t.id === o.tenantId)
    return (
      <li key={o.id}>
        <Link
          to={o.status === 'menunggu_bayar' ? '/bayar/$orderId' : '/pesanan/$orderId'}
          params={{ orderId: o.id }}
          className="flex items-center gap-3 kartu rounded-3xl bg-surface p-3 transition hover:bg-surface-2 active:scale-[0.99]"
        >
          <FoodPhoto src={tenant?.photo} className="size-14" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">
              {tenant?.name} {orderNo(o.number)}
            </span>
            <span className="block text-sm text-muted">
              Ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)} · {rupiah(o.total)}
            </span>
          </span>
          <StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>
        </Link>
      </li>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Pesanan" />
      {active.length > 0 && (
        <section aria-labelledby="judul-aktif">
          <h2 id="judul-aktif" className="mb-2 px-1 text-lg font-bold">
            Sedang berjalan
          </h2>
          <ul className="space-y-2">{active.map(row)}</ul>
        </section>
      )}
      {past.length > 0 && (
        <section aria-labelledby="judul-riwayat">
          <h2 id="judul-riwayat" className="mb-2 px-1 text-lg font-bold">
            Riwayat
          </h2>
          <ul className="space-y-2">{past.map(row)}</ul>
        </section>
      )}
    </div>
  )
}
