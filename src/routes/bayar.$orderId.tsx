import { ReceiptIcon, WalletIcon } from '@phosphor-icons/react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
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
        <PageHeader title={cancelled ? 'Pesanan dibatalkan' : 'Waktu bayar habis'} />
        <p>{cancelled ? 'Pesanan dibatalkan sebelum dibayar. Tidak ada biaya.' : 'Jam ambilnya sudah dilepas untuk pembeli lain. Isi pesananmu masih ada dan bisa dipesan lagi.'}</p>
        <RetryOrderButton order={o} label={cancelled ? 'Pesan lagi' : 'Pilih jam lagi'} />
        <ButtonLink to="/tenant/$slug" params={{ slug: tenant?.slug ?? '' }} variant="quiet" full>
          Lihat menu {tenant?.name}
        </ButtonLink>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <PageHeader title="Bayar pesanan" description={`Pesanan di ${tenant?.name}`} />
      <Card className="space-y-4 text-center">
        <p className="text-sm text-muted">Total bayar</p>
        <p className="tabular text-3xl font-bold">{rupiah(o.total)}</p>
        <div className="mx-auto w-fit rounded-lg bg-white p-3">
          <QRCodeSVG value={`JMNPAY:${o.paymentCode}`} size={208} level="M" aria-label={`QR simulasi untuk kode bayar ${o.paymentCode}`} />
        </div>
        <p className="text-xs text-muted">QR simulasi, bukan QRIS sungguhan.</p>
        <div>
          <p className="text-sm text-muted">Kode bayar</p>
          <p className="font-mono text-3xl font-bold tracking-[0.2em]">{o.paymentCode}</p>
        </div>
        <p className="tabular text-lg font-semibold" role="timer" aria-live="off">
          Sisa waktu bayar {mmss(secondsLeft)}
        </p>
        <p className="text-sm text-muted">
          Jam ambil {dayLabel(o.pickupDate, wibDate(now)).toLowerCase()} {clockLabel(o.pickupMinutes)}
        </p>
      </Card>
      <Button
        variant="primary"
        full
        icon={<WalletIcon />}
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
      <Link to="/pesanan" className="flex min-h-11 items-center justify-center gap-2 text-sm text-muted underline underline-offset-4">
        <ReceiptIcon />
        Semua pesanan
      </Link>
    </div>
  )
}
