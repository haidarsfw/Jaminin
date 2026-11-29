import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { Button, ButtonLink, Card, confirmDialog, EmptyState, Notice, PageHeader, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockLabel, dayLabel, mmss, wibDate } from '@/demo/time'
import { RetryOrderButton } from '@/features/retry'
import { errorMessage } from '@/lib/errors'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/bayar/$orderId')({
  component: PayPage,
})

// Halaman bayar simulasi: QR dan kode bayar seperti QRIS, hitung mundur 5 menit, dan tombol Bayar sekarang
// yang menggantikan aplikasi bank selama demo di satu perangkat.
function PayPage() {
  const { orderId } = Route.useParams()
  const navigate = useNavigate()
  const state = useDemo()
  const now = useNow(250)
  const [error, setError] = useState<string | null>(null)
  const o = state.orders.find((x) => x.id === orderId && x.buyer === 'pembeli')
  if (!o) return <EmptyState title="Pesanan tidak ditemukan" />
  const tenant = state.tenants.find((t) => t.id === o.tenantId)

  if (o.paidAt) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <Notice tone="success" title="Pembayaran diterima">
          Pesananmu sudah masuk ke {tenant?.name}.
        </Notice>
        <ButtonLink to="/pesanan/$orderId" params={{ orderId: o.id }} variant="primary" full>
          Lihat pesanan
        </ButtonLink>
      </div>
    )
  }

  const secondsLeft = Math.max(0, (o.payDeadline - now) / 1000)
  if (o.status === 'kedaluwarsa' || secondsLeft === 0) {
    const cancelled = o.endReason === 'dibatalkan_pembeli'
    return (
      <div className="mx-auto max-w-md space-y-4">
        <PageHeader title={cancelled ? 'Pesanan dibatalkan' : 'Waktu bayar habis'} back={{ to: '/pesanan', label: 'Semua pesanan' }} />
        <p className="text-muted">{cancelled ? 'Pesanan dibatalkan sebelum dibayar. Tidak ada biaya.' : 'Jam ambilnya sudah dilepas untuk pembeli lain. Isi pesananmu masih ada dan bisa dipesan lagi.'}</p>
        <RetryOrderButton order={o} label={cancelled ? 'Pesan lagi' : 'Pilih jam lagi'} />
        <ButtonLink to="/tenant/$slug" params={{ slug: tenant?.slug ?? '' }} variant="quiet" full>
          Lihat menu {tenant?.name}
        </ButtonLink>
      </div>
    )
  }

  const urgent = secondsLeft <= 60
  return (
    <div className="mx-auto max-w-md space-y-4">
      <PageHeader title="Bayar pesanan" description={`${tenant?.name} · ambil ${dayLabel(o.pickupDate, wibDate(now)).toLowerCase()} ${clockLabel(o.pickupMinutes)}`} back={{ to: '/pesanan', label: 'Semua pesanan' }} />
      <Card className="space-y-5 text-center">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold">QRIS simulasi</span>
          <span className={`tabular rounded-full px-3 py-1 text-xs font-semibold ${urgent ? 'bg-danger-soft text-danger' : 'bg-warn-bg text-warn-ink'}`} role="timer" aria-live="off">
            Sisa waktu bayar {mmss(secondsLeft)}
          </span>
        </div>
        <div>
          <p className="text-sm text-muted">Total bayar</p>
          <p className="tabular mt-1 font-display text-[2.5rem] leading-tight font-bold tracking-[-0.02em]">{rupiah(o.total)}</p>
        </div>
        <div className="mx-auto w-fit rounded-3xl bg-white p-4">
          <QRCodeSVG value={`JMNPAY:${o.paymentCode}`} size={200} level="M" aria-label={`QR simulasi untuk kode bayar ${o.paymentCode}`} />
        </div>
        <p className="text-xs text-muted">QR simulasi, bukan QRIS sungguhan.</p>
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-xs text-muted">Kode bayar</p>
          <p className="tabular font-display text-[2rem] font-bold tracking-[0.18em]">{o.paymentCode}</p>
        </div>
        <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div className={`h-full rounded-full transition-[width] duration-300 ${urgent ? 'bg-danger' : 'bg-kuning'}`} style={{ width: `${(secondsLeft / 300) * 100}%` }} />
        </div>
      </Card>
      <Button
        variant="primary"
        full
        large
        icon={<Icon name="bayar" />}
        onClick={() => {
          setError(null)
          try {
            demo.pay(o.id)
            void navigate({ to: '/pesanan/$orderId', params: { orderId: o.id }, replace: true })
          } catch (e) {
            setError(errorMessage(e))
          }
        }}
      >
        Bayar sekarang {rupiah(o.total)}
      </Button>
      {error && <Notice tone="error">{error}</Notice>}
      <Button
        variant="danger"
        full
        onClick={async () => {
          if (!(await confirmDialog('Batalkan pesanan ini? Belum ada uang yang dibayar.'))) return
          setError(null)
          try {
            demo.cancel(o.id)
          } catch (e) {
            setError(errorMessage(e))
          }
        }}
      >
        Batalkan pesanan
      </Button>
    </div>
  )
}
