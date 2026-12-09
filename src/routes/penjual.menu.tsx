import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Card, Dialog, EmptyState, Field, FoodPhoto, Input, PageHeader, Sakelar, Segmented, Stepper, TandaPromo, Toggle } from '@/components/ui'
import { PACKAGING_FEE_MAX, PACKAGING_FEE_STEP, packagingFeeOf, PROMO_LIMITS, PROMO_TIME_STEP, promoJam, promoLabel } from '@/demo/rules'
import { clockLabel } from '@/demo/time'
import { demo } from '@/demo/store'
import type { MenuItem, Promo, PromoKind, Tenant } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { useActiveTenant } from '@/features/seller'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/penjual/menu')({
  component: MenuPage,
})

// Penjual menandai menu habis atau tersedia. Menu habis tidak bisa dipesan pembeli sampai dibuka lagi.
// Ketuk baris untuk mengubah harga dan lama menyiapkan; sakelar di kanan untuk tersedia atau habis.
function MenuPage() {
  const tenant = useActiveTenant()
  const [editing, setEditing] = useState<MenuItem | null>(null)
  if (!tenant) return <EmptyState title="Belum ada tenant" />
  const habis = tenant.items.filter((i) => !i.available).length
  return (
    // Dua kolom kartu menu hanya kalau tiap kartu tetap lebih lebar dari di HP (iPad tegak memakai satu kolom).
    <div className="@container space-y-6">
      <PageHeader title="Menu dan pengaturan" description={`${tenant.items.length} menu · ${habis > 0 ? `${habis} sedang habis` : 'semua tersedia'}. Atur kuota, batas waktu pesan, biaya bungkus, promo, dan menu yang habis.`} />
      <Settings tenant={tenant} />
      {tenant.categories.map((category) => {
        const items = tenant.items.filter((i) => i.categoryId === category.id)
        if (items.length === 0) return null
        return (
          <section key={category.id} aria-labelledby={`kat-${category.id}`}>
            <h2 id={`kat-${category.id}`} className="mb-3 text-lg font-bold">
              {category.name}
            </h2>
            <ul className="grid gap-3 @[40rem]:grid-cols-2 @[40rem]:gap-4">
              {items.map((item) => (
                <li key={item.id} className="kartu flex items-center gap-2 rounded-3xl bg-surface p-3 pr-4">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    aria-label={`Ubah ${item.name}`}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left transition-colors hover:bg-surface-2"
                  >
                    <FoodPhoto src={item.photo} kecil className={`size-16 ${item.available ? '' : 'grayscale'}`} iconSize={22} />
                    <span className="min-w-0 flex-1 py-1">
                      <span className="block font-semibold">{item.name}</span>
                      <span className="tabular block text-sm text-muted">
                        <span className="whitespace-nowrap">{rupiah(item.price)} ·</span> <span className="whitespace-nowrap">siap {item.prepMinutes} menit</span>
                      </span>
                      {/* Sakelar sudah menunjukkan tersedia; tulisan hanya untuk yang habis supaya tidak berulang di tiap baris. */}
                      {!item.available && <span className="mt-0.5 block text-sm font-semibold text-danger">Habis</span>}
                    </span>
                  </button>
                  <Sakelar checked={item.available} onChange={(on) => demo.setItemAvailable(item.id, on)} label={`${item.name} tersedia`} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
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
    <section aria-labelledby="judul-pengaturan">
      <h2 id="judul-pengaturan" className="mb-3 text-lg font-bold">
        Pengaturan pesanan
      </h2>
      {/* Tiga kartu sejajar di laptop; di iPad kartu ketiga selebar dua kolom supaya tidak tersisa sendiri. Promo selalu selebar penuh. */}
      <div className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        <Card className="flex flex-col gap-4">
          <div>
            <p className="font-semibold">Kuota per jam ambil</p>
            <p className="text-sm text-muted">Jumlah pesanan paling banyak di tiap jam ambil (tiap 5 menit), berapa pun isi pesanannya.</p>
          </div>
          <div className="mt-auto">
            <Stepper value={tenant.quota} min={1} max={10} onChange={(q) => demo.updateTenantSettings(tenant.id, { quota: q })} label="Kuota per jam ambil" />
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <div>
            <p className="font-semibold">Batas waktu pesan</p>
            <p className="text-sm text-muted">Pesanan paling lambat masuk {tenant.cutoffMinutes} menit sebelum mulai disiapkan. Makin lama, makin jauh jam ambil tercepat pembeli.</p>
          </div>
          <div className="mt-auto">
            <Stepper value={tenant.cutoffMinutes} min={0} max={30} step={5} unit="menit" onChange={(m) => demo.updateTenantSettings(tenant.id, { cutoffMinutes: m })} label="Batas waktu pesan" />
          </div>
        </Card>
        <Card className="flex flex-col gap-4 md:max-lg:col-span-2 md:max-lg:flex-row md:max-lg:items-end md:max-lg:justify-between">
          <div className="md:max-lg:max-w-md">
            <p className="font-semibold">Biaya bungkus</p>
            <p className="text-sm text-muted">Ditagih sekali per pesanan kalau pembeli memilih Bungkus, dan masuk ke setoranmu. Rp0 berarti gratis.</p>
          </div>
          <div className="mt-auto">
            <Stepper
              value={packagingFeeOf(tenant)}
              min={0}
              max={PACKAGING_FEE_MAX}
              step={PACKAGING_FEE_STEP}
              format={(v) => (v === 0 ? 'Gratis' : rupiah(v))}
              onChange={(v) => demo.updateTenantSettings(tenant.id, { packagingFee: v })}
              label="Biaya bungkus"
            />
          </div>
        </Card>
        <PromoCard tenant={tenant} />
      </div>
    </section>
  )
}

// Promo jam sepi (I4): satu promo per tenant, ditanggung penjual. Perubahan hanya berlaku untuk pesanan baru.
const PROMO_AWAL: Promo = { kind: 'persen', amount: 10, start: 14 * 60, end: 15 * 60, active: false }
const BESAR_AWAL: Record<PromoKind, number> = { persen: 10, rupiah: 2000 }
const jamPromo = (v: number) => (v === 24 * 60 ? '24.00' : clockLabel(v))

function PromoCard({ tenant }: { tenant: Tenant }) {
  const promo = tenant.promo ?? PROMO_AWAL
  const batas = PROMO_LIMITS[promo.kind]
  const ubah = (patch: Partial<Promo>) => demo.updateTenantSettings(tenant.id, { promo: { ...promo, ...patch } })
  return (
    <Card className="flex flex-col gap-4 md:col-span-full">
      <div className="flex items-start justify-between gap-3">
        <div className="max-w-xl">
          <p className="font-semibold">Promo jam sepi</p>
          <p className="text-sm text-muted">
            Potongan untuk jam ambil yang biasanya sepi, ditanggung olehmu. Pembeli melihat tanda{' '}
            <TandaPromo>{promoLabel(promo)}</TandaPromo> di jam {promoJam(promo)}
            {promo.active ? '.' : ' setelah promo dinyalakan.'}
          </p>
        </div>
        <Toggle checked={promo.active} onChange={(on) => ubah({ active: on })} label="Promo jam sepi aktif" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Segmented
          label="Jenis potongan"
          value={promo.kind}
          onChange={(kind) => kind !== promo.kind && ubah({ kind, amount: BESAR_AWAL[kind] })}
          items={[
            { value: 'persen', label: 'Persen' },
            { value: 'rupiah', label: 'Rupiah' },
          ]}
        />
        <div>
          <p className="mb-2 text-sm font-semibold">Besar potongan</p>
          <Stepper
            value={promo.amount}
            min={batas.min}
            max={batas.max}
            step={batas.step}
            format={(v) => (promo.kind === 'persen' ? `${v}%` : rupiah(v))}
            onChange={(amount) => ubah({ amount })}
            label="Besar potongan"
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Mulai</p>
          <Stepper value={promo.start} min={0} max={promo.end - PROMO_TIME_STEP} step={PROMO_TIME_STEP} format={jamPromo} onChange={(start) => ubah({ start })} label="Jam mulai promo" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Selesai</p>
          <Stepper value={promo.end} min={promo.start + PROMO_TIME_STEP} max={24 * 60} step={PROMO_TIME_STEP} format={jamPromo} onChange={(end) => ubah({ end })} label="Jam selesai promo" />
        </div>
      </div>
    </Card>
  )
}
