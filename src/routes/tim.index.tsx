import { createFileRoute, Link } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { Card, PageHeader, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { orderMoney } from '@/demo/rules'
import { dayLabel, wibDate } from '@/demo/time'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/tim/')({
  component: Dashboard,
})

// Ringkasan hari ini untuk tim, berhierarki: satu angka utama (nilai transaksi) dengan grafik pesanan per jam ambil,
// peringkat tenant di sebelahnya, lalu angka pendukung. Pendapatan Jaminin Rp2.000 per pesanan yang tidak batal:
// Rp1.000 biaya layanan dari pembeli dan Rp1.000 potongan dari penjual.
function Dashboard() {
  const state = useDemo()
  const now = useNow(15_000)
  const today = wibDate(now)
  const paid = state.orders.filter((o) => o.paidAt && o.pickupDate === today)
  const kept = paid.filter((o) => o.status !== 'dibatalkan')
  const done = paid.filter((o) => o.status === 'selesai')
  const active = paid.filter((o) => o.status === 'diterima' || o.status === 'disiapkan' || o.status === 'siap')
  const cancelled = paid.filter((o) => o.status === 'dibatalkan')
  const value = paid.reduce((sum, o) => sum + orderMoney(o).buyerPaid, 0)
  const revenue = paid.reduce((sum, o) => sum + orderMoney(o).jamininGets, 0)
  const pending = state.tenants.filter((t) => t.status === 'menunggu')
  const newReports = state.reports.filter((r) => r.status === 'baru').length

  const perTenant = state.tenants
    .filter((t) => t.status === 'disetujui')
    .map((t) => ({ tenant: t, count: kept.filter((o) => o.tenantId === t.id).length }))
    .sort((a, b) => b.count - a.count || a.tenant.name.localeCompare(b.tenant.name, 'id'))
  const topTenant = Math.max(1, ...perTenant.map((x) => x.count))

  // Pesanan per jam ambil (per jam penuh), dari jam paling awal sampai paling akhir hari ini.
  const hours = kept.map((o) => Math.floor(o.pickupMinutes / 60))
  const first = hours.length ? Math.min(...hours) : 0
  const last = hours.length ? Math.max(...hours) : -1
  const perHour = Array.from({ length: last - first + 1 }, (_, i) => ({ hour: first + i, count: hours.filter((h) => h === first + i).length }))
  const busiest = perHour.reduce((a, b) => (b.count > a.count ? b : a), { hour: -1, count: 0 })

  const stats = [
    { label: 'Dibayar', value: paid.length },
    { label: 'Berjalan', value: active.length },
    { label: 'Selesai', value: done.length },
    { label: 'Batal', value: cancelled.length },
  ]

  return (
    <div className="space-y-6">
      <PageHeader pita title="Ringkasan hari ini" description="Pesanan dengan jam ambil hari ini di semua tenant. Angka memuat data contoh demo, bukan data asli." />

      {(newReports > 0 || pending.length > 0) && (
        <div className={`grid gap-3 md:gap-4 ${newReports > 0 && pending.length > 0 ? 'md:grid-cols-2' : ''}`}>
          {newReports > 0 && (
            <Link to="/tim/laporan" className="kartu flex min-h-16 items-center gap-3 rounded-3xl bg-kuning p-4 font-bold text-on-kuning transition-transform active:scale-[0.99]">
              <Icon name="laporan" size={24} />
              <span className="flex-1">{newReports} laporan baru dari pembeli</span>
              <Icon name="kanan" size={20} />
            </Link>
          )}
          {pending.length > 0 && (
            <Link to="/tim/penjual" className="kartu flex min-h-16 items-center gap-3 rounded-3xl bg-kuning p-4 font-bold text-on-kuning transition-transform active:scale-[0.99]">
              <Icon name="toko" size={24} />
              <span className="flex-1">{pending.length} pendaftar penjual menunggu persetujuan</span>
              <Icon name="kanan" size={20} />
            </Link>
          )}
        </div>
      )}

      <dl className="kartu grid grid-cols-2 rounded-3xl bg-surface md:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`p-4 md:p-5 ${i % 2 ? 'border-l border-line-soft' : ''} ${i > 1 ? 'border-t border-line-soft md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}>
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="tabular mt-1 text-[2rem] leading-none font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-stretch lg:gap-6 lg:space-y-0">
        <div className="min-w-0">
          <section aria-label="Nilai transaksi" className="kartu @container flex h-full flex-col rounded-3xl bg-brand bg-(image:--brand-shade) p-5 text-on-brand md:p-6">
            <dl className="grid gap-4 @lg:grid-cols-[minmax(0,1fr)_auto] @lg:items-end @lg:gap-8">
              <div>
                <dt className="text-sm font-semibold text-on-brand-muted">Nilai transaksi hari ini</dt>
                <dd className="tabular mt-2 text-[clamp(1.75rem,11.5cqi,3rem)] leading-none font-extrabold">{rupiah(value)}</dd>
                <dd className="mt-2 text-sm text-on-brand-muted">Yang dibayar pembeli, setelah uang kembali.</dd>
              </div>
              <div className="@lg:text-right">
                <dt className="text-sm font-semibold text-on-brand-muted">Pendapatan Jaminin</dt>
                <dd className="tabular mt-1 text-2xl leading-none font-extrabold text-kuning">{rupiah(revenue)}</dd>
                <dd className="mt-2 text-sm text-on-brand-muted">Rp2.000 per pesanan tidak batal</dd>
              </div>
            </dl>
            {perHour.length > 0 && (
              <figure className="mt-6 flex flex-1 flex-col border-t border-white/10 pt-5">
                <figcaption className="text-sm text-on-brand-muted">
                  Pesanan per jam ambil{busiest.count > 0 && <>, paling ramai pukul {String(busiest.hour).padStart(2, '0')}.00 <span className="whitespace-nowrap">({busiest.count} pesanan)</span></>}
                </figcaption>
                <div
                  role="img"
                  aria-label={`Pesanan per jam ambil: ${perHour.map((h) => `${String(h.hour).padStart(2, '0')}.00 ${h.count} pesanan`).join(', ')}`}
                  className="mt-3 flex h-40 items-end gap-2 lg:h-auto lg:min-h-36 lg:flex-1"
                >
                  {perHour.map((h) => (
                    <div key={h.hour} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                      <span className="tabular text-sm font-semibold">{h.count}</span>
                      <span
                        className={`w-full max-w-14 rounded-t-lg ${h.hour === busiest.hour ? 'bg-kuning' : 'bg-white/25'}`}
                        style={{ height: `${Math.max(4, (h.count / Math.max(1, busiest.count)) * 100)}%` }}
                      />
                      <span className="tabular text-sm text-on-brand-muted">{String(h.hour).padStart(2, '0')}.00</span>
                    </div>
                  ))}
                </div>
              </figure>
            )}
          </section>
        </div>

        <Card>
          <h2 className="mb-3 text-lg font-bold">Pesanan per tenant</h2>
          <ol className="space-y-3">
            {perTenant.map(({ tenant, count }) => (
              <li key={tenant.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">{tenant.name}</span>
                  <span className="tabular shrink-0 font-bold">{count}</span>
                </div>
                <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${count === topTenant && count > 0 ? 'bg-accent' : 'bg-line'}`} style={{ width: `${(count / topTenant) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <History />
    </div>
  )
}

// Beberapa hari terakhir dan setoran per tenant per tanggal ambil (PRD 8.4, T05, T06). Setoran dihitung dari
// pesanan selesai dikurangi potongan Jaminin dan uang kembali manual; transfernya simulasi. Semua hari memakai
// bentuk baris yang sama; rincian per tenant dibuka dari barisnya.
function History() {
  const state = useDemo()
  const today = wibDate(useNow(60_000))
  const dates = [...new Set(state.orders.filter((o) => o.paidAt && o.pickupDate <= today).map((o) => o.pickupDate))].sort().reverse()
  return (
    <section aria-labelledby="judul-riwayat">
      <h2 id="judul-riwayat" className="text-lg font-bold">
        Hari-hari terakhir dan setoran
      </h2>
      <p className="mb-3 text-sm text-muted">Termasuk data contoh demo. Ketuk hari untuk melihat setoran per tenant.</p>
      <ul className="kartu divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface">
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
            <li key={date}>
              <details className="group">
                <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-surface-2 md:grid-cols-[minmax(0,1fr)_5.5rem_5rem_7rem_1.25rem] md:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-semibold">
                    {dayLabel(date, today)}
                    <span className="block text-sm font-normal text-muted md:hidden">
                      {kept.length} pesanan · {paid.length - kept.length} batal
                    </span>
                    <span className="tabular block text-sm font-normal text-muted md:hidden">Jaminin {rupiah(revenue)}</span>
                  </span>
                  <span className="tabular hidden text-right whitespace-nowrap md:block">
                    {kept.length} pesanan<span className="block text-sm text-muted">{paid.length - kept.length} batal</span>
                  </span>
                  <span className="tabular hidden text-right whitespace-nowrap md:block">
                    {rupiah(revenue)}
                    <span className="block text-sm text-muted">Jaminin</span>
                  </span>
                  <span className="tabular text-right text-lg font-extrabold whitespace-nowrap md:text-xl">
                    {rupiah(total)}
                    <span className="block text-sm font-normal text-muted">{date === today ? 'setoran berjalan' : 'setoran terkirim'}</span>
                  </span>
                  <Icon name="bawah" size={20} className="hidden text-muted transition-transform group-open:rotate-180 md:block" />
                </summary>
                <div className="bg-surface-2 px-4 py-3 text-sm md:px-5">
                  {perTenant.length === 0 ? (
                    <p className="text-muted">Belum ada pesanan selesai.</p>
                  ) : (
                    <ul className="grid gap-x-8 gap-y-1.5 md:grid-cols-2">
                      {perTenant.map((x) => (
                        <li key={x.tenant.id} className="flex justify-between gap-3">
                          <span>
                            {x.tenant.name} ({x.count})
                          </span>
                          <span className="tabular whitespace-nowrap">{rupiah(x.net)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2 text-muted">{date === today ? 'Dikirim saat tutup hari.' : 'Terkirim ke rekening penjual (simulasi).'}</p>
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
