import { createFileRoute } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { useState } from 'react'
import { Button, Card, Dialog, EmptyState, Field, Notice, PageHeader, StatusText, TextArea } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import type { Tenant } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/tim/penjual')({
  component: SellersPage,
})

function SellersPage() {
  const state = useDemo()
  const [rejecting, setRejecting] = useState<Tenant | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const pending = state.tenants.filter((t) => t.status === 'menunggu')
  const others = state.tenants.filter((t) => t.status !== 'menunggu')

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Penjual" description="Penjual baru tampil untuk pembeli setelah disetujui tim." />
      {message && <Notice tone="success">{message}</Notice>}
      <section aria-labelledby="judul-menunggu" className="space-y-2">
        <h2 id="judul-menunggu" className="text-lg font-extrabold">
          Menunggu persetujuan
        </h2>
        {pending.length === 0 ? (
          <EmptyState title="Tidak ada pendaftar baru" />
        ) : (
          pending.map((t) => (
            <Card key={t.id} className="space-y-3">
              <div>
                <p className="text-lg font-extrabold">{t.name}</p>
                <p className="text-muted">{t.description}</p>
                <p className="text-sm text-muted">{t.kiosk}</p>
              </div>
              <ul className="text-sm">
                {t.items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-2">
                    <span>{i.name}</span>
                    <span className="tabular">{rupiah(i.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  icon={<Icon name="centang" />}
                  variant="primary"
                  full
                  onClick={() => {
                    demo.reviewTenant(t.id, true)
                    setMessage(`${t.name} disetujui dan sudah tampil di beranda pembeli.`)
                  }}
                >
                  Setujui
                </Button>
                <Button icon={<Icon name="batal" />} variant="danger" full onClick={() => setRejecting(t)}>
                  Tolak
                </Button>
              </div>
            </Card>
          ))
        )}
      </section>
      <section aria-labelledby="judul-semua" className="space-y-2">
        <h2 id="judul-semua" className="text-lg font-extrabold">
          Semua penjual
        </h2>
        <ul className="space-y-2">
          {others.map((t) => (
            <li key={t.id}>
              <Card as="div" className="flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="block font-semibold">{t.name}</span>
                  <span className="block text-sm text-muted">{t.rejectReason ? `Alasan: ${t.rejectReason}` : t.kiosk}</span>
                </span>
                <StatusText tone={t.status === 'disetujui' ? 'success' : 'error'}>{t.status === 'disetujui' ? 'Aktif' : 'Ditolak'}</StatusText>
              </Card>
            </li>
          ))}
        </ul>
      </section>
      {rejecting && (
        <RejectDialog
          tenant={rejecting}
          onClose={() => setRejecting(null)}
          onDone={() => {
            setMessage(`${rejecting.name} ditolak. Alasannya dikirim ke pendaftar.`)
            setRejecting(null)
          }}
        />
      )}
    </div>
  )
}

function RejectDialog({ tenant, onClose, onDone }: { tenant: Tenant; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  return (
    <Dialog open onClose={onClose} title={`Tolak ${tenant.name}`}>
      <div className="space-y-3">
        <Field label="Alasan penolakan" hint="Ditampilkan ke pendaftar supaya bisa diperbaiki." error={error}>
          {(p) => <TextArea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />}
        </Field>
        <Button
          variant="danger"
          full
          onClick={() => {
            try {
              demo.reviewTenant(tenant.id, false, reason)
              onDone()
            } catch (e) {
              setError(errorMessage(e))
            }
          }}
        >
          Tolak pendaftaran
        </Button>
      </div>
    </Dialog>
  )
}
