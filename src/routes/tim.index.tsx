import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, PageHeader, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { orderMoney } from '@/demo/rules'
import { dayLabel, wibDate } from '@/demo/time'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/tim/')({
  component: Dashboard,
})

// Ringkasan hari ini untuk tim. Pendapatan Jaminin Rp2.000 per pesanan yang tidak batal:
// Rp1.000 biaya layanan dari pembeli dan Rp1.000 potongan dari penjual.
function Dashboard() {
  const state = useDemo()
  const now = useNow(15_000)
  const today = wibDate(now)
  const paid = state.orders.filter((o) => o.paidAt && o.pickupDate === today)
  const done = paid.filter((o) => o.status === 'selesai')
  const active = paid.filter((o) => o.status === 'diterima' || o.status === 'disiapkan' || o.status === 'siap')
  const cancelled = paid.filter((o) => o.status === 'dibatalkan')
  const value = paid.reduce((sum, o) => sum + orderMoney(o).buyerPaid, 0)
  const revenue = paid.reduce((sum, o) => sum + orderMoney(o).jamininGets, 0)
  const pending = state.tenants.filter((t) => t.status === 'menunggu')
  const newReports = state.reports.filter((r) => r.status === 'baru').length

  const perTenant = state.tenants
    .filter((t) => t.status === 'disetujui')
    .map((t) => ({ tenant: t, count: paid.filter((o) => o.tenantId === t.id && o.status !== 'dibatalkan').length }))
    .sort((a, b) => b.count - a.count)

  const stats = [
    { label: 'Pesanan dibayar', value: String(paid.length) },
    { label: 'Sedang berjalan', value: String(active.length) },
    { label: 'Selesai', value: String(done.length) },
    { label: 'Batal, uang kembali', value: String(cancelled.length) },
  ]

  return (
    <div className="space-y-4">
      <PageHeader title="Ringkasan hari ini" description="Pesanan dengan jam ambil hari ini di semua tenant. Angka memuat data contoh demo, bukan data asli." />
      {newReports > 0 && (
        <Link to="/tim/laporan" className="flex min-h-14 items-center justify-between gap-3 rounded-3xl bg-kuning p-4 font-bold text-on-kuning">
          {newReports} laporan baru dari pembeli
        </Link>
      )}
      {pending.length > 0 && (
        <Link to="/tim/penjual" className="flex min-h-14 items-center justify-between gap-3 rounded-3xl bg-kuning p-4 font-bold text-on-kuning">
          {pending.length} pendaftar penjual menunggu persetujuan
        </Link>
      )}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} as="div">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="tabular font-display text-[2rem] leading-tight font-bold">{s.value}</dd>
          </Card>
        ))}
      </dl>
      <div className="grid gap-3 md:grid-cols-2">
        <Card>
          <h2 className="text-sm text-muted">Nilai transaksi</h2>
          <p className="tabular font-display text-[2rem] leading-tight font-bold">{rupiah(value)}</p>
          <p className="text-sm text-muted">Yang dibayar pembeli, setelah uang kembali.</p>
        </Card>
        <Card>
          <h2 className="text-sm text-muted">Pendapatan Jaminin</h2>
          <p className="tabular font-display text-[2rem] leading-tight font-bold">{rupiah(revenue)}</p>
          <p className="text-sm text-muted">Rp2.000 per pesanan yang tidak batal: Rp1.000 dari pembeli, Rp1.000 dari penjual.</p>
        </Card>
      </div>
      <Card>
        <h2 className="mb-2 text-lg font-bold">Pesanan per tenant</h2>
        <ul className="divide-y divide-line-soft">
          {perTenant.map(({ tenant, count }) => (
            <li key={tenant.id} className="flex justify-between gap-2 py-2">
              <span>{tenant.name}</span>
              <span className="tabular font-semibold">{count}</span>
            </li>
          ))}
        </ul>
      </Card>
      <History />
    </div>
  )
}

// Beberapa hari terakhir dan setoran per tenant per tanggal ambil (PRD 8.4, T05, T06). Setoran dihitung dari
// pesanan selesai dikurangi potongan Jaminin dan uang kembali manual; transfernya simulasi.
function History() {
  const state = useDemo()
  const today = wibDate(useNow(60_000))
  const dates = [...new Set(state.orders.filter((o) => o.paidAt && o.pickupDate <= today).map((o) => o.pickupDate))].sort().reverse()
  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-bold">Hari-hari terakhir dan setoran</h2>
      <p className="text-sm text-muted">Termasuk data contoh demo.</p>
      <ul className="divide-y divide-line-soft">
        {dates.map((date) => {
          const paid = state.orders.filter((o) => o.paidAt && o.pickupDate === date)
          const kept = paid.filter((o) => o.status !== 'dibatalkan')
          const revenue = paid.reduce((sum, o) => sum + orderMoney(o).jamininGets, 0)
          const perTenant = state.tenants
            .map((t) => {
              const done = paid.filter((o) => o.tenantId === t.id && o.status === 'selesai')
              return { tenant: t, count: done.length, net: done.reduce((sum, o) => sum + orderMoney(o).sellerGets, 0) }
            })
            .filter((x) => x.count > 0)
          const total = perTenant.reduce((sum, x) => sum + x.net, 0)
          return (
            <li key={date} className="py-2">
              <details>
                <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{dayLabel(date, today)}</span>
                  <span className="tabular text-sm">
                    {kept.length} pesanan · {paid.length - kept.length} batal · Jaminin {rupiah(revenue)}
                  </span>
                </summary>
                <div className="mt-2 space-y-1 text-sm">
                  <p className="font-semibold">
                    Setoran {rupiah(total)} · {date === today ? 'berjalan, dikirim saat tutup hari' : 'terkirim (simulasi)'}
                  </p>
                  {perTenant.length === 0 ? (
                    <p className="text-muted">Belum ada pesanan selesai.</p>
                  ) : (
                    <ul>
                      {perTenant.map((x) => (
                        <li key={x.tenant.id} className="flex justify-between gap-2">
                          <span>
                            {x.tenant.name} ({x.count})
                          </span>
                          <span className="tabular">{rupiah(x.net)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

