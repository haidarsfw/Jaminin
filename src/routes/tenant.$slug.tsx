import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { lazy, Suspense, useRef, useState } from 'react'
import { Button, Choice, confirmDialog, Dialog, EmptyState, FoodPhoto, Notice, Stepper, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { fastestPrep, firstAvailable } from '@/demo/rules'
import { clockLabel, wibDate } from '@/demo/time'
import type { MenuItem, OptionGroup, Tenant } from '@/demo/types'
import { useGlass } from '@/lib/glass'
import { addToCart, getCart, lineKey, setQuantity, useCart } from '@/lib/cart'
import { rupiah } from '@/lib/format'

const GlassBack = lazy(() => import('@/components/Glass').then((m) => ({ default: m.GlassBack })))

export const Route = createFileRoute('/tenant/$slug')({
  // ?menu=<id> dari hasil pencarian beranda langsung membuka rincian menu itu.
  validateSearch: (search: Record<string, unknown>): { menu?: string } => (typeof search.menu === 'string' ? { menu: search.menu } : {}),
  component: TenantPage,
})

const TAG: Record<string, string> = { dingin: 'Dingin', panas: 'Panas', pedas: 'Pedas' }

export function prepLabel(minutes: number): string {
  return minutes > 0 ? `Siap ${minutes} menit` : 'Langsung siap'
}

function TenantPage() {
  const { slug } = Route.useParams()
  const { menu } = Route.useSearch()
  const navigate = useNavigate()
  const state = useDemo()
  const cart = useCart()
  const glass = useGlass()
  const now = useNow(15_000)
  const tenant = state.tenants.find((t) => t.slug === slug && t.status === 'disetujui')
  const [picked, setPicked] = useState<MenuItem | null>(null)
  const fromSearch = menu ? tenant?.items.find((i) => i.id === menu && i.available) : undefined
  const selected = picked ?? fromSearch ?? null

  if (!tenant) return <EmptyState title="Tenant tidak ditemukan" body="Tenant ini belum buka di Jaminin." />

  const prep = fastestPrep(tenant)
  const earliest = prep === null ? null : firstAvailable(tenant, state.orders, prep, now)

  const chips = [
    tenant.paused ? 'Tutup sementara' : earliest ? `Siap ${earliest.date === wibDate(now) ? '' : 'besok '}${clockLabel(earliest.minutes)}` : null,
    'Buka 24 jam (demo)',
    `Kuota ${tenant.quota} per jam ambil`,
  ].filter(Boolean)

  return (
    <div>
      <div className="relative -mx-4 -mt-4 md:mx-0 md:mt-0">
        <FoodPhoto src={tenant.photo} className="h-52 w-full !rounded-none md:h-72 md:!rounded-[2rem]" />
        {glass ? (
          <div className="absolute top-3 left-3 md:top-4 md:left-4">
            <Suspense fallback={null}>
              <GlassBack label="Kembali ke beranda" icon={<Icon name="kembali" size={22} />} onClick={() => void navigate({ to: '/' })} />
            </Suspense>
          </div>
        ) : (
          <Link
            to="/"
            aria-label="Kembali ke beranda"
            className="absolute top-3 left-3 flex size-11 items-center justify-center rounded-full bg-surface/95 text-ink shadow-float md:top-4 md:left-4"
          >
            <Icon name="kembali" size={22} />
          </Link>
        )}
      </div>
      <div className="relative -mt-8 rounded-[1.75rem] bg-surface p-5 md:mx-6 md:-mt-12">
        <h1 className="text-[1.5rem] leading-tight font-extrabold tracking-[-0.01em]">{tenant.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {tenant.description} {tenant.kiosk}.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Info tenant">
          {chips.map((c, i) => (
            <li
              key={c}
              className={`tabular rounded-full px-3 py-1 text-xs font-bold ${i === 0 ? (tenant.paused ? 'bg-warn-bg text-warn-ink' : 'bg-ok-soft text-ok') : 'bg-surface-2 text-ink'}`}
            >
              {c}
            </li>
          ))}
        </ul>
        {tenant.paused && <p className="mt-3 text-sm font-semibold text-warn-ink">Menu tetap bisa dilihat, tetapi pesanan baru belum diterima.</p>}
        <p className="mt-3 text-xs text-muted">Jam siap dihitung dari menu tercepat. Harga dan lama menyiapkan adalah contoh untuk demo.</p>
      </div>

      {tenant.categories.length > 1 && (
        <nav aria-label="Kategori menu" className="no-scrollbar sticky top-14 z-20 -mx-4 mt-4 flex gap-2 overflow-x-auto bg-canvas px-4 py-2 md:top-0 md:mx-0 md:px-0">
          {tenant.categories.map((c) => (
            <a key={c.id} href={`#kat-${c.id}`} className="min-h-10 shrink-0 rounded-full bg-surface px-4 py-2 text-sm font-bold text-ink hover:bg-surface-2">
              {c.name}
            </a>
          ))}
        </nav>
      )}

      <div className="mt-4 space-y-6">
        {tenant.categories.map((category) => {
          const items = tenant.items.filter((i) => i.categoryId === category.id)
          if (items.length === 0) return null
          return (
            <section key={category.id} id={`kat-${category.id}`} aria-labelledby={`judul-${category.id}`} className="scroll-mt-32 md:scroll-mt-16">
              <h2 id={`judul-${category.id}`} className="mb-2 px-1 text-lg font-extrabold">
                {category.name}
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {items.map((item) => {
                  // Menu tanpa pilihan bisa langsung ditambah dari daftar, seperti tombol Tambah di GoFood dan GrabFood.
                  const simple = item.optionGroups.length === 0
                  const line = simple ? cart?.lines.find((l) => l.key === lineKey(item.id, [])) : undefined
                  const inCart = cart?.tenantId === tenant.id ? cart.lines.filter((l) => l.menuItemId === item.id).reduce((n, l) => n + l.quantity, 0) : 0
                  return (
                    <li key={item.id} className="relative">
                      <button
                        type="button"
                        onClick={() => setPicked(item)}
                        disabled={!item.available}
                        className="flex h-full w-full items-stretch gap-3 rounded-3xl bg-surface p-3 text-left transition hover:bg-surface-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:active:scale-100"
                      >
                        <span className={`min-w-0 flex-1 py-1 ${item.available ? '' : 'opacity-60'}`}>
                          <span className="block font-bold">{item.name}</span>
                          <span className="mt-0.5 block text-sm text-muted">
                            {[prepLabel(item.prepMinutes), ...item.tags.map((t) => TAG[t] ?? t), item.optionGroups.length ? 'Bisa diatur' : null].filter(Boolean).join(' · ')}
                          </span>
                          <span className="tabular mt-2 block font-extrabold">{rupiah(item.price)}</span>
                          {!item.available && <span className="mt-1 block text-sm font-bold text-danger">Habis</span>}
                          {inCart > 0 && !simple && <span className="mt-1 block text-sm font-bold text-ok">{inCart} di keranjang</span>}
                        </span>
                        <FoodPhoto src={item.photo} className={`size-28 ${item.available ? '' : 'grayscale'}`} />
                      </button>
                      {item.available && (
                        <div className="absolute right-5 bottom-1.5">
                          {line ? (
                            <Stepper value={line.quantity} onChange={(q) => setQuantity(line.key, q)} label={`Jumlah ${item.name}`} compact />
                          ) : (
                            <button
                              type="button"
                              aria-label={`Tambah ${item.name}`}
                              onClick={() => (simple ? void quickAdd(tenant, item) : setPicked(item))}
                              className="flex min-h-10 min-w-24 items-center justify-center gap-1 rounded-full bg-accent px-4 text-sm font-extrabold text-on-accent shadow-float transition active:scale-[0.96]"
                            >
                              <Icon name="tambah" size={16} />
                              Tambah
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      {selected && (
        <ItemDialog
          item={selected}
          tenant={tenant}
          onClose={() => {
            setPicked(null)
            if (menu) void navigate({ to: '/tenant/$slug', params: { slug }, search: {}, replace: true })
          }}
        />
      )}
    </div>
  )
}

async function confirmSwitch(tenant: Tenant): Promise<boolean> {
  const current = getCart()
  if (!current || current.tenantId === tenant.id) return true
  return confirmDialog(`Ganti keranjang? Isi keranjang dari ${current.tenantName} akan dihapus, karena satu pesanan hanya untuk satu tenant.`)
}

async function quickAdd(tenant: Tenant, item: MenuItem) {
  if (!(await confirmSwitch(tenant))) return
  addToCart({ id: tenant.id, slug: tenant.slug, name: tenant.name }, { menuItemId: item.id, name: item.name, unitPrice: item.price, prepMinutes: item.prepMinutes, optionIds: [], optionLabels: [], quantity: 1 })
}

function ItemDialog({ item, tenant, onClose }: { item: MenuItem; tenant: Tenant; onClose: () => void }) {
  const groups = item.optionGroups
  const [picked, setPicked] = useState<Record<string, string[]>>(() => Object.fromEntries(groups.map((g) => [g.id, []])))
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const groupRefs = useRef<Record<string, HTMLFieldSetElement | null>>({})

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
      // Bawa pembeli ke kelompok yang belum dipilih, seperti Uber Eats menandai pilihan wajib yang terlewat.
      const el = groupRefs.current[missing.id]
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el?.querySelector('input')?.focus({ preventScroll: true })
      return
    }
    if (!(await confirmSwitch(tenant))) return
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
        <FoodPhoto src={item.photo} className="aspect-[4/3] max-h-64 w-full !rounded-3xl" iconSize={48} />
        <p>
          <span className="tabular text-lg font-extrabold">{rupiah(item.price)}</span>
          <span className="text-muted"> · {prepLabel(item.prepMinutes)}</span>
        </p>
        {groups.map((group) => (
          <fieldset
            key={group.id}
            ref={(el) => {
              groupRefs.current[group.id] = el
            }}
            className="scroll-mt-16 space-y-2"
          >
            <legend className="flex w-full items-center justify-between gap-2 font-semibold">
              {group.name}
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${group.minSelect > 0 && (picked[group.id]?.length ?? 0) < group.minSelect ? 'bg-warn-bg text-warn-ink' : 'bg-canvas text-muted'}`}>
                {group.minSelect > 0 ? `Wajib, pilih ${group.minSelect}` : group.maxSelect > 1 ? `Opsional, maksimal ${group.maxSelect}` : 'Opsional'}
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
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 space-y-2 bg-surface px-5 pt-3 pb-5 shadow-[0_-1px_0_var(--c-line-soft)]">
          {error && <Notice tone="error">{error}</Notice>}
          <Button icon={<Icon name="tambah" />} variant="primary" full onClick={() => void add()}>
            Tambah ke keranjang, {rupiah(unitPrice * quantity)}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
