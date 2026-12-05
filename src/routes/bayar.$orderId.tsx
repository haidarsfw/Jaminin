import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { Button, ButtonLink, Card, confirmDialog, EmptyState, Notice, PageHeader, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockLabel, dayLabel, mmss, wibDate } from '@/demo/time'
import { RetryOrderButton } from '@/features/retry'
import { tandaiKarcis } from '@/lib/arah'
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
  // Selama pindah ke halaman pesanan, layar bayar tetap tampil supaya transisi tidak memotret layar "Pembayaran diterima".
  const [pergi, setPergi] = useState(false)
  const o = state.orders.find((x) => x.id === orderId && x.buyer === 'pembeli')
  if (!o) return <EmptyState title="Pesanan tidak ditemukan" />
  const tenant = state.tenants.find((t) => t.id === o.tenantId)

  if (o.paidAt && !pergi) {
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
  if (!o.paidAt && (o.status === 'kedaluwarsa' || secondsLeft === 0)) {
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
    <div className="mx-auto max-w-md space-y-4 md:max-w-4xl">
      <PageHeader title="Bayar pesanan" description={`${tenant?.name} · ambil ${dayLabel(o.pickupDate, wibDate(now)).toLowerCase()} ${clockLabel(o.pickupMinutes)}`} back={{ to: '/pesanan', label: 'Semua pesanan' }} />
      {/* HP: status, lalu QR, lalu tombol. iPad dan laptop: QR di kiri, status dan tombol di kanan. */}
      <div className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
      <Card className="space-y-5 md:col-start-2 md:row-start-1">
        <div className="space-y-2" role="timer" aria-live="off" aria-label={`Sisa waktu bayar ${mmss(secondsLeft)}`}>
          <div className="flex items-end justify-between gap-3">
            <span>
              <span className="block text-sm text-muted">Sisa waktu bayar</span>{' '}
              <span className={`tabular text-[2rem] leading-tight font-extrabold ${urgent ? 'text-danger' : ''}`}>{mmss(secondsLeft)}</span>
            </span>
            <span className="mb-1 rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold">QRIS simulasi</span>
          </div>
          <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-1000 ease-linear ${urgent ? 'bg-danger' : 'bg-kuning'}`}
              style={{ transform: `scaleX(${secondsLeft / 300})` }}
            />
          </div>
        </div>
        <div className="border-t border-dashed border-line-soft pt-5 text-center md:text-left">
          <p className="text-sm text-muted">Total bayar</p>
          <p className="tabular mt-1 text-[2.5rem] leading-tight font-extrabold tracking-[-0.02em]">{rupiah(o.total)}</p>
        </div>
      </Card>
      <Card className="space-y-4 text-center md:col-start-1 md:row-span-2 md:row-start-1">
        <div className="mx-auto w-fit rounded-3xl border border-line-soft bg-white p-4">
          <QRCodeSVG value={`JMNPAY:${o.paymentCode}`} size={200} level="M" aria-label={`QR simulasi untuk kode bayar ${o.paymentCode}`} className="lg:size-64" />
        </div>
        <p className="text-sm text-muted">QR simulasi, bukan QRIS sungguhan.</p>
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-sm text-muted">Kode bayar</p>
          <p className="tabular text-[2rem] font-extrabold tracking-[0.18em]">{o.paymentCode}</p>
        </div>
      </Card>
      <div className="space-y-4 md:col-start-2 md:row-start-2">
      <Button
        variant="primary"
        full
        large
        icon={<Icon name="bayar" />}
        onClick={() => {
          setError(null)
          setPergi(true)
          try {
            demo.pay(o.id)
            tandaiKarcis(o.id)
            void navigate({ to: '/pesanan/$orderId', params: { orderId: o.id }, replace: true })
          } catch (e) {
            setPergi(false)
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
      </div>
    </div>
  )
}
