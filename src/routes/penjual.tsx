import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button, Dialog, FoodPhoto, Notice, Select, StatusText, Switch } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockFromMs } from '@/demo/time'
import { OrderAlarm, selectTenant, useActiveTenant } from '@/features/seller'
import { errorMessage } from '@/lib/errors'

export const Route = createFileRoute('/penjual')({
  validateSearch: (search: Record<string, unknown>): { tenant?: string } => (typeof search.tenant === 'string' ? { tenant: search.tenant } : {}),
  component: SellerLayout,
})

function SellerLayout() {
  const { tenant: fromLink } = Route.useSearch()

  // Tautan dari notifikasi membawa tenant tujuan.
  useEffect(() => {
    if (fromLink) selectTenant(fromLink)
  }, [fromLink])

  return (
    <div className="space-y-6">
      <StoreHeader />
      <OrderAlarm />
      <Outlet />
    </div>
  )
}

// Kepala toko di semua halaman penjual (pola GrabMerchant): foto, nama, kios, status buka, ganti tenant, dan
// sakelar terima pesanan dalam satu kartu.
function StoreHeader() {
  const state = useDemo()
  const tenant = useActiveTenant()
  const [pausing, setPausing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const approved = state.tenants.filter((t) => t.status === 'disetujui')
  if (!tenant) return null

  function act(run: () => void) {
    setError(null)
    try {
      run()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <section aria-label="Toko" className="kartu @container rounded-3xl bg-surface p-4 md:p-5">
      {/* Tiga kolom ditentukan lebar kartu, bukan lebar layar, supaya nama tenant tidak terlipat per kata di samping menu samping. */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] @[65rem]:grid-cols-[minmax(0,1fr)_17rem_17rem] @[65rem]:items-center @[65rem]:gap-6">
        <div className="flex min-w-0 items-center gap-4 md:col-span-2 @[65rem]:col-span-1">
          <FoodPhoto src={tenant.photo} className="size-16 md:size-20" />
          <div className="min-w-0">
            <p className="font-display text-xl leading-tight font-bold md:text-2xl">{tenant.name}</p>
            <p className="mt-0.5 text-sm text-muted md:text-base">{tenant.kiosk}</p>
            <p className="mt-1.5">
              <StatusText tone={tenant.paused ? 'warn' : 'success'}>{tenant.paused ? 'Tutup sementara' : 'Buka, menerima pesanan'}</StatusText>
            </p>
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-muted">Tenant yang dikelola</span>
          <Select value={tenant.id} onChange={(e) => selectTenant(e.target.value)}>
            {approved.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </label>
        {/* Disamakan dengan pilihan tenant: label di atas, kotak setinggi Select yang hanya berisi keadaannya (foto 32). */}
        <div>
          <span id="label-terima" className="mb-1 block text-sm font-semibold text-muted">
            Terima pesanan baru
          </span>
          <Switch compact labelledBy="label-terima" checked={!tenant.paused} onChange={(on) => (on ? act(() => demo.setPaused(tenant.id, false)) : setPausing(true))}>
            <span className="block">{tenant.paused ? `Tutup${tenant.pausedUntil ? ` sampai ${clockFromMs(tenant.pausedUntil)}` : ' sementara'}` : 'Buka'}</span>
          </Switch>
        </div>
      </div>
      {error && (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      )}
      <Dialog open={pausing} onClose={() => setPausing(false)} title="Tutup sementara" subtitle="Pembeli tidak bisa memesan sampai tenant buka lagi. Pesanan yang sudah masuk tetap dikerjakan.">
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              [15, '15 menit'],
              [30, '30 menit'],
              [60, '1 jam'],
              [null, 'Sampai dibuka lagi'],
            ] as const
          ).map(([minutes, label]) => (
            <Button
              key={label}
              full
              onClick={() => {
                act(() => demo.setPaused(tenant.id, true, minutes))
                setPausing(false)
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </Dialog>
    </section>
  )
}
