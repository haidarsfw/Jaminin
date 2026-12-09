import { createFileRoute } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { useState } from 'react'
import { Button, Card, Dialog, EmptyState, Field, FoodPhoto, Notice, PageHeader, StatusText, TextArea, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { wibDate } from '@/demo/time'
import type { Tenant } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { rupiah } from '@/lib/format'
import { bunyi } from '@/lib/sound'

export const Route = createFileRoute('/tim/penjual')({
  component: SellersPage,
})

function SellersPage() {
  const state = useDemo()
  const [rejecting, setRejecting] = useState<Tenant | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const pending = state.tenants.filter((t) => t.status === 'menunggu')
  const others = state.tenants.filter((t) => t.status !== 'menunggu')
  const now = useNow(30_000)

  const today = wibDate(now)
  const todayCount = (id: string) => state.orders.filter((o) => o.tenantId === id && o.paidAt && o.pickupDate === today && o.status !== 'dibatalkan').length

  return (
    // Kolom kartu bertambah hanya kalau tiap kartu tetap selebar di HP, supaya nama dan alamat tidak terlipat di iPad tegak.
    <div className="@container space-y-6">
      <PageHeader pita title="Penjual" description="Penjual baru tampil untuk pembeli setelah disetujui tim." />
      {message && <Notice tone="success">{message}</Notice>}
      {failed && <Notice tone="error">{failed}</Notice>}
      <section aria-labelledby="judul-menunggu">
        <h2 id="judul-menunggu" className="mb-3 text-lg font-bold">
          Menunggu persetujuan
        </h2>
        {pending.length === 0 ? (
          <EmptyState title="Tidak ada pendaftar baru" />
        ) : (
          <div className="space-y-4">
            {pending.map((t) => (
              <Card key={t.id} className="space-y-4">
                <div className="flex items-center gap-4">
                  <FoodPhoto src={t.photo} kecil className="size-16 md:size-20" />
                  <div className="min-w-0">
                    <p className="font-display text-xl leading-tight font-bold">{t.name}</p>
                    <p className="text-muted">{t.description}</p>
                    <p className="text-sm text-muted">{t.kiosk}</p>
                  </div>
                </div>
                {t.owner && (
                  <p className="text-sm">
                    <span className="text-muted">Pemilik</span> <span className="font-semibold">{t.owner.name}</span>
                    <span className="text-muted"> · </span>
                    <a href={`tel:${t.owner.phone}`} className="tabular font-semibold text-accent underline-offset-4 hover:underline">
                      {t.owner.phone.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3')}
                    </a>
                  </p>
                )}
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-muted">Menu yang didaftarkan</h3>
                  <ul className="grid gap-x-8 gap-y-1.5 border-y border-line-soft py-3 md:grid-cols-2">
                    {t.items.map((i) => (
                      <li key={i.id} className="flex justify-between gap-3">
                        <span>{i.name}</span>
                        <span className="tabular whitespace-nowrap">{rupiah(i.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-2 md:ml-auto md:max-w-md">
                  <Button
                    icon={<Icon name="centang" />}
                    variant="primary"
                    full
                    onClick={() => {
                      // Tim lain bisa saja sudah memutuskan pendaftaran ini di tab lain.
                      try {
                        demo.reviewTenant(t.id, true)
                        bunyi.serah()
                        setFailed(null)
                        setMessage(`${t.name} disetujui dan sudah tampil di beranda pembeli.`)
                      } catch (e) {
                        setMessage(null)
                        setFailed(errorMessage(e))
                      }
                    }}
                  >
                    Setujui
                  </Button>
                  <Button icon={<Icon name="batal" />} variant="danger" full onClick={() => setRejecting(t)}>
                    Tolak
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
      <section aria-labelledby="judul-semua">
        <h2 id="judul-semua" className="mb-3 text-lg font-bold">
          Semua penjual
        </h2>
        <ul className="grid gap-3 @[40rem]:grid-cols-2 @[40rem]:gap-4 @[52rem]:grid-cols-3">
          {others.map((t) => (
            <li key={t.id} className="kartu flex items-center gap-3 rounded-3xl bg-surface p-3 pr-4">
              <FoodPhoto src={t.photo} kecil className={`size-16 ${t.status === 'disetujui' ? '' : 'grayscale'}`} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{t.name}</span>
                <span className="block text-sm text-muted">{t.rejectReason ? `Alasan: ${t.rejectReason}` : t.kiosk}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {t.status !== 'disetujui' && <StatusText tone="error">Ditolak</StatusText>}
                  {t.status === 'disetujui' && <span className="tabular text-sm font-semibold">{todayCount(t.id)} pesanan hari ini</span>}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      {rejecting && (
        <RejectDialog
          tenant={rejecting}
          onClose={() => setRejecting(null)}
          onDone={() => {
            setFailed(null)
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
              bunyi.batal()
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
