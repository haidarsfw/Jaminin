import { createFileRoute } from '@tanstack/react-router'
import { Card, EmptyState, FoodPhoto, PageHeader, Stepper, Switch } from '@/components/ui'
import { demo } from '@/demo/store'
import type { Tenant } from '@/demo/types'
import { useActiveTenant } from '@/features/seller'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/penjual/menu')({
  component: MenuPage,
})

// Penjual menandai menu habis atau tersedia. Menu habis tidak bisa dipesan pembeli sampai dibuka lagi.
function MenuPage() {
  const tenant = useActiveTenant()
  if (!tenant) return <EmptyState title="Belum ada tenant" />
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Menu dan pesanan" description="Atur kuota, batas waktu pesan, dan menu yang habis." />
      <Settings tenant={tenant} />
      <div className="mt-6 space-y-6">
        {tenant.categories.map((category) => {
          const items = tenant.items.filter((i) => i.categoryId === category.id)
          if (items.length === 0) return null
          return (
            <section key={category.id} aria-labelledby={`kat-${category.id}`}>
              <h2 id={`kat-${category.id}`} className="mb-2 text-lg font-bold">
                {category.name}
              </h2>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <FoodPhoto src={item.photo} className="size-14" iconSize={22} />
                    <div className="min-w-0 flex-1">
                      <Switch checked={item.available} onChange={(on) => demo.setItemAvailable(item.id, on)}>
                        <span className="block font-semibold">{item.name}</span>
                        <span className="tabular block text-sm text-muted">
                          {rupiah(item.price)} · {item.available ? 'Tersedia' : 'Habis'}
                        </span>
                      </Switch>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

// Kuota per jam ambil dan batas waktu pesan langsung mengubah jam yang ditawarkan ke pembeli (PRD 5.3 dan 5.4).
function Settings({ tenant }: { tenant: Tenant }) {
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-bold">Pengaturan pesanan</h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Kuota per jam ambil</p>
          <p className="text-sm text-muted">Pesanan paling banyak untuk satu jam ambil 5 menit, berapa pun isinya.</p>
        </div>
        <Stepper value={tenant.quota} min={1} max={10} onChange={(q) => demo.updateTenantSettings(tenant.id, { quota: q })} label="Kuota per jam ambil" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Batas waktu pesan</p>
          <p className="text-sm text-muted">Pesanan paling lambat masuk {tenant.cutoffMinutes} menit sebelum mulai disiapkan. Ikut menentukan jam ambil tercepat.</p>
        </div>
        <Stepper value={tenant.cutoffMinutes} min={0} max={30} step={5} unit="menit" onChange={(m) => demo.updateTenantSettings(tenant.id, { cutoffMinutes: m })} label="Batas waktu pesan" />
      </div>
    </Card>
  )
}
