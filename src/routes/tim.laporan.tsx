import { createFileRoute } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { useState, type FormEvent } from 'react'
import { Button, Card, EmptyState, Field, Input, Notice, PageHeader, StatusText, Tabs, TextArea, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { paidAmount } from '@/demo/rules'
import { clockFromMs, clockLabel, dayLabel, wibDate } from '@/demo/time'
import type { Order, Report, ReportStatus } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { orderNo, rupiah } from '@/lib/format'
import { statusLabel } from '@/lib/status'
import { bunyi } from '@/lib/sound'

export const Route = createFileRoute('/tim/laporan')({
  component: ReportsPage,
})

const CATEGORY = { pesanan_salah: 'Pesanan salah', uang_belum_kembali: 'Uang belum kembali', lainnya: 'Lainnya' } as const
const STATUS: Record<ReportStatus, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai' }
const ORDER: Record<ReportStatus, number> = { baru: 0, diproses: 1, selesai: 2 }

// Laporan masalah dari pembeli (PRD 8.2): tim membalas, mengubah status, dan bisa memberi uang kembali manual
// yang dibebankan ke setoran tenant (Usulan U10).
function ReportsPage() {
  const state = useDemo()
  const list = [...state.reports].sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.createdAt - a.createdAt)
  return (
    <div>
      <PageHeader pita title="Laporan" description="Laporan masalah dari pembeli. Balasan tim terlihat di halaman pesanan pembeli." />
      {list.length > 0 && (
        <p className="mb-4 text-sm text-muted">
          {list.filter((r) => r.status === 'baru').length} baru · {list.filter((r) => r.status === 'diproses').length} diproses · {list.filter((r) => r.status === 'selesai').length} selesai
        </p>
      )}
      {list.length === 0 ? (
        <EmptyState title="Belum ada laporan" body="Pembeli melapor dari halaman pesanannya. Laporan baru muncul di sini." />
      ) : (
        <ul className="space-y-4">
          {list.map((r) => {
            const order = state.orders.find((o) => o.id === r.orderId)
            return <li key={r.id}>{order && <ReportCard report={r} order={order} />}</li>
          })}
        </ul>
      )}
    </div>
  )
}

function ReportCard({ report: r, order: o }: { report: Report; order: Order }) {
  const state = useDemo()
  const tenant = state.tenants.find((t) => t.id === o.tenantId)
  const today = wibDate(useNow(60_000))
  const [reply, setReply] = useState('')
  const [status, setStatus] = useState<ReportStatus>(r.status === 'baru' ? 'diproses' : r.status)
  const [error, setError] = useState<string | null>(null)
  const [refundOpen, setRefundOpen] = useState(false)

  function send(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      demo.updateReport(r.id, { reply, status })
      bunyi.kirim()
      setReply('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const refundable = paidAmount(o) - o.refunded > 0
  return (
    // Laptop: isi laporan di kiri, balasan dan tindakan di kanan.
    <Card as="article" className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
      <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">
            {tenant?.name} {orderNo(o.number)}
          </h2>
          <p className="text-sm text-muted">
            <span className="whitespace-nowrap">{o.pickupName}</span> · <span className="whitespace-nowrap">ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)}</span> ·{' '}
            <span className="whitespace-nowrap">{statusLabel(o)}</span> · <span className="whitespace-nowrap">dilaporkan {clockFromMs(r.createdAt)}</span>
          </p>
        </div>
        <StatusText tone={r.status === 'selesai' ? 'success' : r.status === 'baru' ? 'warn' : 'info'}>{STATUS[r.status]}</StatusText>
      </div>
      <div>
        <p className="font-semibold">{CATEGORY[r.category]}</p>
        <p>{r.story}</p>
      </div>
      <p className="text-sm">
        {o.lines.map((l) => `${l.quantity}x ${l.name}`).join(', ')} · dibayar {rupiah(paidAmount(o))}
        {o.refunded > 0 ? ` · sudah kembali ${rupiah(o.refunded)}` : ''}
      </p>
      {r.replies.map((x, i) => (
        <p key={i} className="rounded-2xl bg-surface-2 p-3 text-sm">
          <span className="font-semibold">Balasan {clockFromMs(x.at)}:</span> {x.text}
        </p>
      ))}
      </div>
      <div className="@container mt-4 min-w-0 space-y-3 border-t border-line-soft pt-4 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
      <form onSubmit={send} className="space-y-3">
        <Field label="Balasan untuk pembeli" optional error={error}>
          {(p) => <TextArea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={reply} onChange={(e) => setReply(e.target.value.slice(0, 500))} rows={3} />}
        </Field>
        <div className="space-y-1">
          <p aria-hidden="true" className="text-sm font-semibold">
            Status
          </p>
          <Tabs<ReportStatus>
            peran="radio"
            penuh
            label="Status"
            value={status}
            onChange={setStatus}
            items={[
              { value: 'baru', label: 'Baru' },
              { value: 'diproses', label: 'Diproses' },
              { value: 'selesai', label: 'Selesai' },
            ]}
          />
        </div>
        <div className="grid gap-2 @sm:grid-cols-2">
          <Button type="submit" full icon={<Icon name="laporan" />} variant="primary" disabled={!reply.trim() && status === r.status} className={refundable ? '' : '@sm:col-span-2'}>
            Simpan
          </Button>
          {refundable && (
            <Button full icon={<Icon name="pesanan" />} onClick={() => setRefundOpen((v) => !v)} aria-expanded={refundOpen}>
              Uang kembali
            </Button>
          )}
        </div>
      </form>
      {refundOpen && <RefundForm order={o} onDone={() => setRefundOpen(false)} />}
      </div>
    </Card>
  )
}

function RefundForm({ order: o, onDone }: { order: Order; onDone: () => void }) {
  const left = paidAmount(o) - o.refunded
  const [amount, setAmount] = useState(String(left))
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  return (
    <form
      className="panel-muncul space-y-3 kartu rounded-3xl bg-surface-2 p-4"
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        try {
          demo.manualRefund(o.id, Number(amount.replace(/\D/g, '')), reason)
          bunyi.kirim()
          onDone()
        } catch (err) {
          setError(errorMessage(err))
        }
      }}
    >
      <p className="text-sm text-muted">Sisa yang bisa dikembalikan {rupiah(left)}. Uang kembali manual dibebankan ke setoran tenant.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Jumlah (Rp)">
          {(p) => <Input id={p.id} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} />}
        </Field>
        <Field label="Alasan">
          {(p) => <Input id={p.id} value={reason} onChange={(e) => setReason(e.target.value.slice(0, 120))} />}
        </Field>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button small onClick={() => setAmount(String(left))}>
          Penuh
        </Button>
        <Button small type="submit" variant="primary">
          Kembalikan {rupiah(Number(amount || 0))}
        </Button>
      </div>
    </form>
  )
}
