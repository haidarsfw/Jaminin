import { PlusIcon } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Choice, confirmDialog, Dialog, EmptyState, FoodPhoto, Notice, PageHeader, Stepper, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { fastestPrep, firstAvailable } from '@/demo/rules'
import { clockLabel, wibDate } from '@/demo/time'
import type { MenuItem, OptionGroup, Tenant } from '@/demo/types'
import { addToCart, getCart } from '@/lib/cart'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/tenant/$slug')({
  component: TenantPage,
})

const TAG: Record<string, string> = { dingin: 'Dingin', panas: 'Panas', pedas: 'Pedas' }

export function prepLabel(minutes: number): string {
  return minutes > 0 ? `Siap ${minutes} menit` : 'Langsung siap'
}

function TenantPage() {
  const { slug } = Route.useParams()
  const state = useDemo()
  const now = useNow(15_000)
  const tenant = state.tenants.find((t) => t.slug === slug && t.status === 'disetujui')
  const [selected, setSelected] = useState<MenuItem | null>(null)

  if (!tenant) return <EmptyState title="Tenant tidak ditemukan" body="Tenant ini belum buka di Jaminin." />

  const prep = fastestPrep(tenant)
  const earliest = prep === null ? null : firstAvailable(tenant, state.orders, prep, now)

  return (
    <div>
      <PageHeader
        title={tenant.name}
        back={{ to: '/', label: 'Semua tenant' }}
        description={
          <>
            <span className="block">{tenant.description}</span>
            <span className="block text-sm">{tenant.kiosk} · Buka 24 jam selama demo</span>
            {earliest && (
              <span className="mt-1 block text-sm font-semibold text-accent">
                Paling cepat diambil {earliest.date === wibDate(now) ? '' : 'besok '}
                {clockLabel(earliest.minutes)}
              </span>
            )}
          </>
        }
      />

      <div className="space-y-6">
        {tenant.categories.map((category) => {
          const items = tenant.items.filter((i) => i.categoryId === category.id)
          if (items.length === 0) return null
          return (
            <section key={category.id} aria-labelledby={`kat-${category.id}`}>
              <h2 id={`kat-${category.id}`} className="mb-2 text-lg font-bold">
                {category.name}
              </h2>
              <ul className="grid gap-2 md:grid-cols-2">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      disabled={!item.available}
                      className="flex h-full w-full items-start gap-3 rounded-xl border border-line-soft bg-surface p-3 text-left transition hover:border-line active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{item.name}</span>
                        <span className="mt-1 block text-sm text-muted">
                          {[prepLabel(item.prepMinutes), ...item.tags.map((t) => TAG[t] ?? t), item.optionGroups.length ? 'Bisa diatur' : null].filter(Boolean).join(' · ')}
                        </span>
                        {!item.available && <span className="mt-1 block text-sm font-semibold text-danger">Habis</span>}
                        <span className="tabular mt-2 block font-bold">{rupiah(item.price)}</span>
                      </span>
                      <FoodPhoto src={item.photo} className="size-20" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      {selected && <ItemDialog item={selected} tenant={tenant} onClose={() => setSelected(null)} />}
    </div>
  )
}

function ItemDialog({ item, tenant, onClose }: { item: MenuItem; tenant: Tenant; onClose: () => void }) {
  const groups = item.optionGroups
  const [picked, setPicked] = useState<Record<string, string[]>>(() => Object.fromEntries(groups.map((g) => [g.id, []])))
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)

  const optionIds = Object.values(picked).flat()
  const allOptions = groups.flatMap((g) => g.options)
  const unitPrice = item.price + optionIds.reduce((sum, id) => sum + (allOptions.find((o) => o.id === id)?.priceDelta ?? 0), 0)

  function toggle(group: OptionGroup, optionId: string, checked: boolean) {
    setError(null)
    setPicked((prev) => {
      const current = prev[group.id] ?? []
      if (group.maxSelect === 1) return { ...prev, [group.id]: checked ? [optionId] : [] }
      if (checked && current.length >= group.maxSelect) return prev
      return { ...prev, [group.id]: checked ? [...current, optionId] : current.filter((id) => id !== optionId) }
    })
  }

  async function add() {
    const missing = groups.find((g) => (picked[g.id]?.length ?? 0) < g.minSelect)
    if (missing) {
      setError(`Pilih ${missing.name.toLowerCase()} dulu.`)
      return
    }
    const current = getCart()
    if (current && current.tenantId !== tenant.id && !(await confirmDialog(`Keranjang berisi menu dari ${current.tenantName}. Satu pesanan hanya untuk satu tenant. Kosongkan keranjang dan pindah ke ${tenant.name}?`))) return
    addToCart(
      { id: tenant.id, slug: tenant.slug, name: tenant.name },
      {
        menuItemId: item.id,
        name: item.name,
        unitPrice,
        prepMinutes: item.prepMinutes,
        optionIds,
        optionLabels: optionIds.map((id) => allOptions.find((o) => o.id === id)?.name ?? ''),
        quantity,
      },
    )
    onClose()
  }

  return (
    <Dialog open onClose={onClose} title={item.name}>
      <div className="space-y-4">
        <FoodPhoto src={item.photo} className="h-44 w-full" iconSize={48} />
        <p>
          <span className="tabular font-bold">{rupiah(item.price)}</span>
          <span className="text-muted"> · {prepLabel(item.prepMinutes)}</span>
        </p>
        {groups.map((group) => (
          <fieldset key={group.id} className="space-y-2">
            <legend className="font-semibold">
              {group.name}{' '}
              <span className="text-sm font-normal text-muted">
                {group.minSelect > 0 ? 'wajib' : 'opsional'}
                {group.maxSelect > 1 ? `, maksimal ${group.maxSelect}` : ''}
              </span>
            </legend>
            {group.options.map((option) => (
              <Choice
                key={option.id}
                type={group.maxSelect === 1 && group.minSelect >= 1 ? 'radio' : 'checkbox'}
                name={group.id}
                value={option.id}
                checked={(picked[group.id] ?? []).includes(option.id)}
                onChange={(checked) => toggle(group, option.id, checked)}
              >
                <span className="flex justify-between gap-2">
                  <span>{option.name}</span>
                  {option.priceDelta > 0 && <span className="tabular text-muted">+{rupiah(option.priceDelta)}</span>}
                </span>
              </Choice>
            ))}
          </fieldset>
        ))}
        <div className="flex items-center justify-between">
          <span className="font-semibold">Jumlah</span>
          <Stepper value={quantity} onChange={setQuantity} min={1} label="Jumlah" />
        </div>
        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 space-y-2 border-t border-line-soft bg-surface px-4 pt-3 pb-4">
          {error && <Notice tone="error">{error}</Notice>}
          <Button icon={<PlusIcon />} variant="primary" full onClick={() => void add()}>
            Tambah ke keranjang, {rupiah(unitPrice * quantity)}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
