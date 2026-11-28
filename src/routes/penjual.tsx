import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Select } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { OrderAlarm, selectTenant, useActiveTenant } from '@/features/seller'

export const Route = createFileRoute('/penjual')({
  validateSearch: (search: Record<string, unknown>): { tenant?: string } => (typeof search.tenant === 'string' ? { tenant: search.tenant } : {}),
  component: SellerLayout,
})

function SellerLayout() {
  const state = useDemo()
  const { tenant: fromLink } = Route.useSearch()
  const active = useActiveTenant()
  const approved = state.tenants.filter((t) => t.status === 'disetujui')

  // Tautan dari notifikasi membawa tenant tujuan.
  useEffect(() => {
    if (fromLink) selectTenant(fromLink)
  }, [fromLink])

  return (
    <div className="space-y-4">
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        Tenant yang dikelola
        <Select className="w-full max-w-xs" value={active?.id} onChange={(e) => selectTenant(e.target.value)}>
          {approved.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </label>
      <OrderAlarm />
      <Outlet />
    </div>
  )
}
