import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, PageHeader, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { orderMoney } from '@/demo/rules'
import { wibDate } from '@/demo/time'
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
        <Link to="/tim/laporan" className="block rounded-xl border-2 border-accent bg-accent-soft p-4 font-semibold">
          {newReports} laporan baru dari pembeli
        </Link>
      )}
      {pending.length > 0 && (
        <Link to="/tim/penjual" className="block rounded-xl border-2 border-accent bg-accent-soft p-4 font-semibold">
          {pending.length} pendaftar penjual menunggu persetujuan
        </Link>
      )}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} as="div">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="tabular text-3xl font-bold">{s.value}</dd>
          </Card>
        ))}
      </dl>
      <div className="grid gap-3 md:grid-cols-2">
        <Card>
          <h2 className="text-sm text-muted">Nilai transaksi</h2>
          <p className="tabular text-3xl font-bold">{rupiah(value)}</p>
          <p className="text-sm text-muted">Yang dibayar pembeli, setelah uang kembali.</p>
        </Card>
        <Card>
          <h2 className="text-sm text-muted">Pendapatan Jaminin</h2>
          <p className="tabular text-3xl font-bold">{rupiah(revenue)}</p>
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
    </div>
  )
}
