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

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Setoran" description="Dihitung dari pesanan selesai per tanggal ambil. Transfer ke rekening penjual disimulasikan." />
      {rows.length === 0 ? (
        <EmptyState title="Belum ada setoran" body="Setoran muncul setelah ada pesanan yang selesai diambil." />
      ) : (
        <ul className="space-y-3">
          {rows.map(([date, d]) => (
            <li key={date}>
              <Card>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold">{dayLabel(date, today)}</h2>
                  <span className="text-sm text-muted">{date === today ? 'Berjalan' : 'Terkirim (simulasi)'}</span>
                </div>
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt>Penjualan ({d.done} pesanan selesai)</dt>
                    <dd className="tabular">{rupiah(d.sales)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Potongan Jaminin (Rp1.000 x {d.done})</dt>
                    <dd className="tabular">-{rupiah(d.fee)}</dd>
                  </div>
                  {d.charged > 0 && (
                    <div className="flex justify-between">
                      <dt>Uang kembali dibebankan ke tenant</dt>
                      <dd className="tabular">-{rupiah(d.charged)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-line-soft pt-2 text-base font-semibold">
                    <dt>Diterima penjual</dt>
                    <dd className="tabular">{rupiah(d.net)}</dd>
                  </div>
                  {d.cancelled > 0 && <p className="text-muted">{d.cancelled} pesanan batal, tanpa potongan.</p>}
                </dl>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
