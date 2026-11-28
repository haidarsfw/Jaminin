import { createFileRoute } from '@tanstack/react-router'
import { EmptyState, FoodPhoto, PageHeader, Switch } from '@/components/ui'
import { demo } from '@/demo/store'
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
      <PageHeader title="Menu" description="Matikan menu yang habis supaya tidak bisa dipesan." />
      <div className="space-y-6">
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
