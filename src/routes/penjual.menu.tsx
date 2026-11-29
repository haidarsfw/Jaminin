import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Card, Dialog, EmptyState, Field, FoodPhoto, Input, PageHeader, Stepper, Switch } from '@/components/ui'
import { demo } from '@/demo/store'
import type { MenuItem, Tenant } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { useActiveTenant } from '@/features/seller'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/penjual/menu')({
  component: MenuPage,
})

// Penjual menandai menu habis atau tersedia. Menu habis tidak bisa dipesan pembeli sampai dibuka lagi.
function MenuPage() {
  const tenant = useActiveTenant()
  const [editing, setEditing] = useState<MenuItem | null>(null)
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
              <h2 id={`kat-${category.id}`} className="mb-2 text-lg font-extrabold">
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
                          {rupiah(item.price)} · siap {item.prepMinutes} menit · {item.available ? 'Tersedia' : 'Habis'}
                        </span>
                      </Switch>
                    </div>
                    <Button small variant="quiet" aria-label={`Ubah ${item.name}`} onClick={() => setEditing(item)}>
                      Ubah
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {editing && <EditItem item={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

// Harga dan lama menyiapkan per menu (PRD J08). Lama menyiapkan ikut menentukan jam ambil tercepat.
function EditItem({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const [price, setPrice] = useState(String(item.price))
  const [prep, setPrep] = useState(item.prepMinutes)
  const [error, setError] = useState<string | null>(null)
  return (
    <Dialog open onClose={onClose} title={`Ubah ${item.name}`} subtitle="Berlaku untuk pesanan baru. Pesanan yang sudah dibayar tidak berubah.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          setError(null)
          try {
            demo.updateItem(item.id, { price: Number(price), prepMinutes: prep })
            onClose()
          } catch (err) {
            setError(errorMessage(err))
          }
        }}
      >
        <Field label="Harga (Rp)" error={error}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} />}
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-semibold">Lama menyiapkan</span>
          <Stepper value={prep} min={0} max={60} unit="menit" onChange={setPrep} label="Lama menyiapkan" />
        </div>
        <Button type="submit" variant="primary" full>
          Simpan
        </Button>
      </form>
    </Dialog>
  )
}

// Kuota per jam ambil dan batas waktu pesan langsung mengubah jam yang ditawarkan ke pembeli (PRD 5.3 dan 5.4).
function Settings({ tenant }: { tenant: Tenant }) {
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-extrabold">Pengaturan pesanan</h2>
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
