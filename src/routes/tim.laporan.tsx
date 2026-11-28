import { ChatTextIcon, ReceiptIcon } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button, Card, EmptyState, Field, Input, Notice, PageHeader, Select, StatusText, TextArea, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { paidAmount } from '@/demo/rules'
import { clockFromMs, clockLabel, dayLabel, wibDate } from '@/demo/time'
import type { Order, Report, ReportStatus } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { orderNo, rupiah } from '@/lib/format'
import { statusLabel } from '@/lib/status'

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
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Laporan" description="Laporan masalah dari pembeli. Balasan tim terlihat di halaman pesanan pembeli." />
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
      setReply('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Card as="article" className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">
            {tenant?.name} {orderNo(o.number)}
          </h2>
          <p className="text-sm text-muted">
            {o.pickupName} · ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)} · {statusLabel(o)} · dilaporkan {clockFromMs(r.createdAt)}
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
        <p key={i} className="rounded-lg bg-canvas p-2 text-sm">
          <span className="font-semibold">Balasan {clockFromMs(x.at)}:</span> {x.text}
        </p>
      ))}
      <form onSubmit={send} className="space-y-2 border-t border-line-soft pt-3">
        <Field label="Balasan untuk pembeli" optional error={error}>
          {(p) => <TextArea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={reply} onChange={(e) => setReply(e.target.value.slice(0, 500))} rows={2} />}
        </Field>
        <div className="flex flex-wrap items-end gap-2">
          <label className="block space-y-1">
            <span className="block text-sm font-semibold">Status</span>
            <Select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus)} className="w-40">
              <option value="baru">Baru</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
            </Select>
          </label>
          <Button type="submit" icon={<ChatTextIcon />} variant="primary" disabled={!reply.trim() && status === r.status}>
            Simpan
          </Button>
          {paidAmount(o) - o.refunded > 0 && (
            <Button icon={<ReceiptIcon />} onClick={() => setRefundOpen((v) => !v)} aria-expanded={refundOpen}>
              Uang kembali
            </Button>
          )}
        </div>
      </form>
      {refundOpen && <RefundForm order={o} onDone={() => setRefundOpen(false)} />}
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
      className="space-y-2 rounded-lg border border-line-soft p-3"
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        try {
          demo.manualRefund(o.id, Number(amount.replace(/\D/g, '')), reason)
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
