import { createFileRoute } from '@tanstack/react-router'
import { Card, EmptyState, PageHeader, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { chargedToSeller, orderMoney } from '@/demo/rules'
import { dayLabel, wibDate } from '@/demo/time'
import { useActiveTenant } from '@/features/seller'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/penjual/setoran')({
  component: PayoutPage,
})

// Setoran per tanggal ambil: penjualan pesanan selesai dikurangi potongan Rp1.000 per pesanan.
// Pesanan batal tidak dikenai potongan. Transfernya simulasi.
function PayoutPage() {
  const state = useDemo()
  const tenant = useActiveTenant()
  const now = useNow(30_000)
  if (!tenant) return <EmptyState title="Belum ada tenant" />
  const today = wibDate(now)

  const days = new Map<string, { done: number; cancelled: number; sales: number; fee: number; charged: number; net: number }>()
  for (const o of state.orders) {
    if (o.tenantId !== tenant.id || !o.paidAt) continue
    const d = days.get(o.pickupDate) ?? { done: 0, cancelled: 0, sales: 0, fee: 0, charged: 0, net: 0 }
    if (o.status === 'selesai') {
      d.done += 1
      d.sales += o.subtotal
      d.fee += o.sellerFee
      d.charged += chargedToSeller(o)
      d.net += orderMoney(o).sellerGets
    } else if (o.status === 'dibatalkan') d.cancelled += 1
    days.set(o.pickupDate, d)
  }
  const rows = [...days.entries()].filter(([date]) => date <= today).sort(([a], [b]) => b.localeCompare(a))

  const todayRow = rows.find(([date]) => date === today)?.[1]
  const sent = rows.filter(([date]) => date !== today)
  const sentTotal = sent.reduce((sum, [, d]) => sum + d.net, 0)

  return (
    <div className="space-y-6">
      <PageHeader title="Setoran" description="Dihitung dari pesanan selesai per tanggal ambil. Transfer ke rekening penjual disimulasikan." />
      {rows.length === 0 ? (
        <EmptyState title="Belum ada setoran" body="Setoran muncul setelah ada pesanan yang selesai diambil." />
      ) : (
        <>
          <dl className="grid gap-3 md:grid-cols-2 md:gap-4">
            <div className="kartu rounded-3xl bg-brand bg-(image:--brand-shade) p-5 text-on-brand md:p-6">
              <dt className="text-sm font-semibold text-on-brand-muted">Setoran hari ini, masih berjalan</dt>
              <dd className="tabular mt-2 font-display text-[2.5rem] leading-none font-bold lg:text-[3rem]">{rupiah(todayRow?.net ?? 0)}</dd>
              <dd className="mt-2 text-sm text-on-brand-muted">{todayRow ? `${todayRow.done} pesanan selesai` : 'Belum ada pesanan selesai hari ini'}</dd>
            </div>
            <div className="kartu rounded-3xl bg-surface p-5 md:p-6">
              <dt className="text-sm font-semibold text-muted">Sudah terkirim ({sent.length} hari)</dt>
              <dd className="tabular mt-2 font-display text-[2.5rem] leading-none font-bold lg:text-[3rem]">{rupiah(sentTotal)}</dd>
              <dd className="mt-2 text-sm text-muted">Ke rekening penjual (simulasi)</dd>
            </div>
          </dl>
          {/* Tabel hanya kalau kolomnya muat (48rem); di HP dan iPad tegak tiap hari jadi kartu. */}
          <section aria-labelledby="judul-rincian" className="@container">
            <h2 id="judul-rincian" className="mb-3 text-lg font-bold">
              Rincian per hari
            </h2>
            <ul className="grid gap-3 @3xl:hidden">
              {rows.map(([date, d]) => (
                <li key={date} className="flex">
                  <Card className="w-full">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{dayLabel(date, today)}</h3>
                      <span className="text-sm text-muted">{date === today ? 'Berjalan' : 'Terkirim (simulasi)'}</span>
                    </div>
                    <dl className="mt-3 space-y-1.5 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Penjualan ({d.done} pesanan selesai)</dt>
                        <dd className="tabular whitespace-nowrap">{rupiah(d.sales)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Potongan Jaminin (Rp1.000 x {d.done})</dt>
                        <dd className="tabular whitespace-nowrap">-{rupiah(d.fee)}</dd>
                      </div>
                      {d.charged > 0 && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted">Uang kembali dibebankan ke tenant</dt>
                          <dd className="tabular whitespace-nowrap">-{rupiah(d.charged)}</dd>
                        </div>
                      )}
                      <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-line pt-2">
                        <dt className="text-base font-semibold">Diterima penjual</dt>
                        <dd className="tabular font-display text-xl font-bold">{rupiah(d.net)}</dd>
                      </div>
                      {d.cancelled > 0 && <p className="text-muted">{d.cancelled} pesanan batal, tanpa potongan.</p>}
                    </dl>
                  </Card>
                </li>
              ))}
            </ul>
            <div className="kartu hidden overflow-hidden rounded-3xl bg-surface @3xl:block">
              <table className="w-full text-left">
                <thead className="bg-surface-2 text-sm text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Hari</th>
                    <th scope="col" className="px-3 py-3 text-right font-semibold">Penjualan</th>
                    <th scope="col" className="px-3 py-3 text-right font-semibold">Potongan</th>
                    <th scope="col" className="px-3 py-3 text-right font-semibold">Diterima</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="tabular divide-y divide-line-soft">
                  {rows.map(([date, d]) => (
                    <tr key={date}>
                      <th scope="row" className="px-5 py-4 font-semibold whitespace-nowrap">
                        {dayLabel(date, today)}
                        <span className="block text-sm font-normal text-muted">
                          {d.done} selesai{d.cancelled > 0 ? `, ${d.cancelled} batal tanpa potongan` : ''}
                        </span>
                      </th>
                      <td className="px-3 py-4 text-right whitespace-nowrap">{rupiah(d.sales)}</td>
                      <td className="px-3 py-4 text-right whitespace-nowrap">
                        -{rupiah(d.fee + d.charged)}
                        {d.charged > 0 && <span className="block text-sm text-muted">termasuk uang kembali {rupiah(d.charged)}</span>}
                      </td>
                      <td className="px-3 py-4 text-right font-display text-xl font-bold whitespace-nowrap">{rupiah(d.net)}</td>
                      <td className="px-5 py-4 text-right text-sm text-muted">{date === today ? 'Berjalan' : 'Terkirim'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
