import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Icon } from '@/components/icons'
import { Button, Dialog, FoodPhoto, Notice } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockFromMs } from '@/demo/time'
import { OrderAlarm, selectTenant, useActiveTenant } from '@/features/seller'
import { errorMessage } from '@/lib/errors'
import { pudarSilang } from '@/lib/pindahTab'
import { bunyi } from '@/lib/sound'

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

// Kepala toko di semua halaman penjual, satu baris (pilihan Haidar, 6 Desember 2026): foto, nama tenant yang bisa
// diketuk untuk ganti tenant (pilihan bawaan HP), dan tombol status buka atau tutup.
function StoreHeader() {
  const state = useDemo()
  const tenant = useActiveTenant()
  const [pausing, setPausing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const approved = state.tenants.filter((t) => t.status === 'disetujui')
  if (!tenant) return null

  function act(run: () => void, suara?: () => void) {
    setError(null)
    try {
      run()
      suara?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const buka = !tenant.paused
  // Di HP kartu toko duduk di pita biru yang menyambung bilah atas (butir 22, disetujui Haidar 12 Desember).
  return (
    <div className="pita-kepala">
    <section aria-label="Toko" className="kartu rounded-3xl bg-surface p-3 pr-4">
      {/* Saat ruang sempit atau status tutup memanjang, tombol status turun ke baris kedua supaya nama toko tidak terlipat per kata. */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
        <FoodPhoto src={tenant.photo} kecil className="size-14 shrink-0 rounded-2xl" />
        {/* Pilihan tenant asli dibuat tembus pandang di atas nama, supaya ketukan membuka pilihan bawaan HP. */}
        <label className="relative min-w-0 flex-[1_1_8.75rem] rounded-xl has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
          <span className="line-clamp-2 font-display text-xl leading-tight font-bold md:text-2xl">
            {/* Kata terakhir menempel ke panah supaya panah tidak turun sendirian ke baris baru. */}
            {tenant.name.split(' ').slice(0, -1).join(' ')}{' '}
            <span className="whitespace-nowrap">
              {tenant.name.split(' ').at(-1)}
              <Icon name="bawah" size={20} className="ml-1 inline-block align-[-0.15em] text-muted" />
            </span>
          </span>
          <span className="block text-[0.9375rem] text-muted">{tenant.kiosk.replace(/^Kantin BINUS @Bekasi, k/, 'K')}</span>
          <select
            aria-label="Tenant yang dikelola"
            value={tenant.id}
            onChange={(e) => {
              const id = e.target.value
              pudarSilang(() => selectTenant(id))
            }}
            className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
          >
            {approved.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          role="switch"
          aria-checked={buka}
          aria-label="Terima pesanan baru"
          onClick={() => (buka ? setPausing(true) : act(() => demo.setPaused(tenant.id, false), bunyi.tokoBuka))}
          className={`ml-auto flex min-h-13 shrink-0 items-center gap-2 rounded-full px-4 text-base font-bold transition-transform active:scale-[0.97] ${buka ? 'bg-ok-soft text-ok' : 'bg-warn-bg text-warn-ink'}`}
        >
          <span aria-hidden="true" className={`size-2.5 rounded-full bg-current ${buka ? 'titik-hidup' : ''}`} />
          <span>{buka ? 'Buka' : `Tutup${tenant.pausedUntil ? ` sampai ${clockFromMs(tenant.pausedUntil)}` : ' sementara'}`}</span>
        </button>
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
                act(() => demo.setPaused(tenant.id, true, minutes), bunyi.tokoTutup)
                setPausing(false)
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </Dialog>
    </section>
    </div>
  )
}
