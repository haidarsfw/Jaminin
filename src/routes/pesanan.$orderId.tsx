import { CalendarDotsIcon, CheckCircleIcon, QrCodeIcon, ShareNetworkIcon, XCircleIcon } from '@phosphor-icons/react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { SlotPicker } from '@/components/SlotPicker'
import { Button, Card, confirmDialog, Dialog, EmptyState, Notice, PageHeader, StatusText, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { canBuyerReschedule, pickupMs } from '@/demo/rules'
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
  const [moving, setMoving] = useState(false)
  const [shared, setShared] = useState<string | null>(null)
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

  // Bagikan kode ambil untuk teman yang mengambilkan (PRD B11). Tanpa menu bagikan, teksnya disalin.
  async function share() {
    const text = `Tolong ambilkan pesananku di ${tenant?.name} (${tenant?.kiosk}), ${orderNo(o!.number)} atas nama ${o!.pickupName}, ${dayLabel(o!.pickupDate, today).toLowerCase()} pukul ${clockLabel(o!.pickupMinutes)}. Kode ambil: ${o!.pickupCode}`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Kode ambil Jaminin', text })
        return
      }
      await navigator.clipboard.writeText(text)
      setShared('Teks kode ambil sudah disalin. Tempel di chat untuk temanmu.')
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      setShared(`Salin teks ini untuk temanmu: ${text}`)
    }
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
          {o.rescheduledFrom && <p className="mt-1 text-sm text-muted">Digeser dari {clockLabel(o.rescheduledFrom.minutes)}</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button small icon={<ShareNetworkIcon />} onClick={() => void share()}>
              Bagikan kode
            </Button>
            {canBuyerReschedule(o) && (
              <Button small icon={<CalendarDotsIcon />} onClick={() => setMoving(true)}>
                Geser jam ambil
              </Button>
            )}
          </div>
          {shared && (
            <Notice tone="info" className="mt-3 text-left" onDismiss={() => setShared(null)}>
              {shared}
            </Notice>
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
          {o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'}
          {o.cutlery ? ', dengan alat makan' : ''} · atas nama {o.pickupName}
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
      {(o.status === 'selesai' || o.status === 'dibatalkan') && <RetryOrderButton order={o} label="Pesan lagi" />}
      {o.status === 'diterima' && beforePickup && (
        <p className="text-sm text-muted">
          Sampai penjual mulai menyiapkan, pesanan bisa dibatalkan dengan uang kembali penuh{o.rescheduledFrom ? '' : ' atau digeser sekali ke jam lain'}.
        </p>
      )}
      {moving && <MoveDialog order={o} onClose={() => setMoving(false)} />}
    </div>
  )
}

// Geser jam ambil sekali, sebelum disiapkan, ke jam yang masih ada kuotanya (PRD 9).
function MoveDialog({ order: o, onClose }: { order: Order; onClose: () => void }) {
  const state = useDemo()
  const tenant = state.tenants.find((t) => t.id === o.tenantId)!
  const [date, setDate] = useState(o.pickupDate)
  const [picked, setPicked] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const maxPrep = Math.max(0, ...o.lines.map((l) => l.prepMinutes))

  function save() {
    if (picked === null) return
    setError(null)
    try {
      demo.reschedule(o.id, date, picked)
      onClose()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <Dialog open onClose={onClose} title="Geser jam ambil" subtitle={`Sekarang ${clockLabel(o.pickupMinutes)}. Hanya bisa sekali.`}>
      <div className="space-y-3">
        <SlotPicker
          tenant={tenant}
          maxPrep={maxPrep}
          date={date}
          onDateChange={(d) => {
            setDate(d)
            setPicked(null)
          }}
          value={picked}
          onChange={(m) => {
            setError(null)
            setPicked(m)
          }}
          exclude={{ date: o.pickupDate, minutes: o.pickupMinutes }}
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button variant="primary" full disabled={picked === null} onClick={save}>
          {picked === null ? 'Pilih jam baru' : `Geser ke ${clockLabel(picked)}`}
        </Button>
      </div>
    </Dialog>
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
