import { CheckCircleIcon, QrCodeIcon, XCircleIcon } from '@phosphor-icons/react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { Button, Card, confirmDialog, EmptyState, Notice, PageHeader, StatusText, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { pickupMs } from '@/demo/rules'
import { clockFromMs, clockLabel, dayLabel, mmss, wibDate } from '@/demo/time'
import type { Order } from '@/demo/types'
import { RetryOrderButton } from '@/features/retry'
import { errorMessage } from '@/lib/errors'
import { orderNo, rupiah } from '@/lib/format'
import { statusLabel, statusTone } from '@/lib/status'

export const Route = createFileRoute('/pesanan/$orderId')({
  component: OrderPage,
})

function OrderPage() {
  const { orderId } = Route.useParams()
  const state = useDemo()
  const now = useNow(1000)
  const [error, setError] = useState<string | null>(null)
  const o = state.orders.find((x) => x.id === orderId && x.buyer === 'pembeli')
  if (!o) return <EmptyState title="Pesanan tidak ditemukan" />
  const tenant = state.tenants.find((t) => t.id === o.tenantId)

  const atPickup = pickupMs(o)
  const beforePickup = now < atPickup
  const active = o.status === 'diterima' || o.status === 'disiapkan' || o.status === 'siap'
  const notReadyAtPickup = (o.status === 'diterima' || o.status === 'disiapkan') && !beforePickup
  const canCancelEarly = o.status === 'diterima' && beforePickup
  const today = wibDate(now)

  function act(run: () => void) {
    setError(null)
    try {
      run()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function cancel(message: string) {
    if (await confirmDialog(message)) act(() => demo.cancel(o!.id))
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader
        title={`${tenant?.name ?? ''} ${orderNo(o.number)}`}
        back={{ to: '/pesanan', label: 'Semua pesanan' }}
        description={<StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>}
      />

      {o.status === 'menunggu_bayar' && (
        <Notice tone="warn">
          Pesanan ini belum dibayar.{' '}
          <Link to="/bayar/$orderId" params={{ orderId: o.id }} className="inline-flex items-center gap-1 font-semibold underline">
            <QrCodeIcon size={16} />
            Lanjut bayar
          </Link>
        </Notice>
      )}

      {o.status === 'kedaluwarsa' && (
        <Notice tone="info" title={o.endReason === 'dibatalkan_pembeli' ? 'Dibatalkan sebelum dibayar' : 'Waktu bayar habis'}>
          <p>{o.endReason === 'dibatalkan_pembeli' ? 'Tidak ada biaya.' : 'Jam ambilnya sudah dilepas untuk pembeli lain.'} Isi pesanan ini bisa dipesan lagi.</p>
          <div className="mt-2">
            <RetryOrderButton order={o} label={o.endReason === 'dibatalkan_pembeli' ? 'Pesan lagi' : 'Pilih jam lagi'} />
          </div>
        </Notice>
      )}

      {notReadyAtPickup && (
        <Notice tone="warn" title="Pesanan belum siap di jam ambil">
          <p>Kamu boleh menunggu sebentar, atau membatalkan dengan uang kembali penuh termasuk biaya layanan.</p>
          <Button icon={<XCircleIcon />} className="mt-2" variant="danger" small onClick={() => void cancel('Batalkan pesanan? Uang kembali penuh termasuk biaya layanan.')}>
            Batalkan, uang kembali penuh
          </Button>
        </Notice>
      )}

      {o.status === 'dibatalkan' && (
        <Notice tone="info" title={`Uang kembali ${rupiah(o.refunded)}`}>
          Pesanan dibatalkan {o.endReason === 'belum_siap_jam_ambil' ? 'karena belum siap di jam ambil' : 'sebelum disiapkan'}. Uang kembali penuh, termasuk biaya layanan.
        </Notice>
      )}

      {active && o.pickupCode && (
        <Card className="text-center">
          <p className="text-sm text-muted">{o.status === 'siap' ? 'Pesanan siap. Tunjukkan kode ini ke penjual.' : 'Tunjukkan kode ini saat mengambil pesanan.'}</p>
          <div className="mx-auto my-3 w-fit rounded-lg bg-white p-3">
            <QRCodeSVG value={`JMN1:${o.id}:${o.pickupCode}`} size={168} level="M" aria-label={`QR kode ambil ${o.pickupCode}`} />
          </div>
          <p className="font-mono text-4xl font-bold tracking-[0.25em]">{o.pickupCode}</p>
          <p className="mt-1 text-sm text-muted">Kode ambil</p>
          <p className="mt-3 text-lg font-semibold">
            Jam ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)}
          </p>
          {beforePickup && o.pickupDate === today && (
            <p className="tabular text-sm text-muted" role="timer">
              {mmss((atPickup - now) / 1000)} lagi
            </p>
          )}
        </Card>
      )}

      <Timeline order={o} />

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">Isi pesanan</h2>
        <ul className="space-y-1 text-sm">
          {o.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-2">
              <span>
                {l.quantity}x {l.name}
                {l.options.length > 0 && <span className="block text-muted">{l.options.map((x) => x.name).join(', ')}</span>}
              </span>
              <span className="tabular shrink-0">{rupiah(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line-soft pt-3 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular">{rupiah(o.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Biaya layanan</dt>
            <dd className="tabular">{rupiah(o.serviceFee)}</dd>
          </div>
          <div className="flex justify-between border-t border-line-soft pt-2 text-base font-bold">
            <dt>{o.paidAt ? 'Dibayar' : 'Total'}</dt>
            <dd className="tabular">{rupiah(o.total)}</dd>
          </div>
          {o.refunded > 0 && (
            <div className="flex justify-between font-semibold">
              <dt>Uang kembali</dt>
              <dd className="tabular">{rupiah(o.refunded)}</dd>
            </div>
          )}
        </dl>
        <p className="text-sm text-muted">
          {o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'} · atas nama {o.pickupName}
          {o.note ? ` · Catatan: ${o.note}` : ''}
        </p>
      </Card>

      {error && <Notice tone="error">{error}</Notice>}

      <div className="grid gap-2 sm:grid-cols-2">
        {(o.status === 'disiapkan' || o.status === 'siap') && (
          <Button
            icon={<CheckCircleIcon />}
            variant={o.status === 'siap' ? 'primary' : 'secondary'}
            full
            onClick={async () => {
              if (await confirmDialog('Pesanan sudah kamu terima dari penjual?')) act(() => demo.confirmReceived(o.id))
            }}
          >
            Sudah saya terima
          </Button>
        )}
        {canCancelEarly && (
          <Button icon={<XCircleIcon />} variant="danger" full onClick={() => void cancel('Batalkan pesanan? Uang kembali penuh termasuk biaya layanan.')}>
            Batalkan pesanan
          </Button>
        )}
      </div>
      {o.status === 'diterima' && beforePickup && <p className="text-sm text-muted">Pesanan bisa dibatalkan dengan uang kembali penuh sampai penjual mulai menyiapkannya.</p>}
    </div>
  )
}

function Timeline({ order: o }: { order: Order }) {
  const steps: { label: string; at?: number }[] = [
    { label: 'Dibayar dan diterima', at: o.paidAt },
    { label: 'Mulai disiapkan', at: o.preparingAt },
    { label: 'Siap diambil', at: o.readyAt },
    { label: 'Sudah diambil', at: o.completedAt },
  ]
  if (!o.paidAt) return null
  return (
    <Card>
      <h2 className="sr-only">Tahap pesanan</h2>
      <ol className="space-y-2">
        {steps.map((s) => (
          <li key={s.label} className="flex items-center gap-3">
            <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${s.at ? 'bg-accent' : 'border-2 border-line'}`} />
            <span className={`flex-1 ${s.at ? 'font-semibold' : 'text-muted'}`}>{s.label}</span>
            {s.at && <span className="tabular text-sm text-muted">{clockFromMs(s.at)}</span>}
            {!s.at && <span className="sr-only">belum</span>}
          </li>
        ))}
      </ol>
    </Card>
  )
}
