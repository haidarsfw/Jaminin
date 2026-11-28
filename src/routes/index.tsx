import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { FoodPhoto, Input, Select, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { fastestPrep, firstAvailable, slotsFor } from '@/demo/rules'
import { addDays, clockLabel, wibDate, wibMinutes } from '@/demo/time'
import type { MenuItem, Tenant } from '@/demo/types'
import { forgetSlot, recalledSlot, rememberSlot } from '@/lib/cart'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/')({
  component: Home,
})

type Chosen = { date: string; minutes: number }

// Jeda kuliah BINUS @Bekasi jatuh pada jam 9, 11, 13, 15, 17, dan 19; kelas berikutnya mulai 20 menit kemudian.
// Tombol cepat memakai menit ke-5 tiap jeda (PRD 6.2 butir 3).
const BREAKS = [9, 11, 13, 15, 17, 19].map((h) => h * 60 + 5)

function breakChoices(now: number): Chosen[] {
  const today = wibDate(now)
  const left = BREAKS.filter((m) => m > wibMinutes(now)).map((minutes) => ({ date: today, minutes }))
  return left.length > 0 ? left : BREAKS.map((minutes) => ({ date: addDays(today, 1), minutes }))
}

const norm = (s: string) => s.toLocaleLowerCase('id').normalize('NFD').replace(/[̀-ͯ]/g, '')

function Home() {
  const state = useDemo()
  const now = useNow(15_000)
  const today = wibDate(now)
  const [sort, setSort] = useState<'cepat' | 'abjad'>('cepat')
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<Chosen | null>(() => {
    const r = recalledSlot()
    // Jam pilihan yang sudah lewat tidak dipakai lagi, supaya kartu tenant tidak menyaring dengan jam basi.
    const past = r?.date === today && Number(r.time) <= wibMinutes(now)
    return r && !past && (r.date === today || r.date === addDays(today, 1)) ? { date: r.date, minutes: Number(r.time) } : null
  })

  const tenants = useMemo(() => {
    const list = state.tenants
      .filter((t) => t.status === 'disetujui')
      .map((t) => {
        const prep = fastestPrep(t)
        return { tenant: t, earliest: prep === null ? null : firstAvailable(t, state.orders, prep, now), prep }
      })
    if (sort === 'abjad') return list.sort((a, b) => a.tenant.name.localeCompare(b.tenant.name, 'id'))
    const key = (x: (typeof list)[number]) => (x.earliest ? `${x.earliest.date} ${String(x.earliest.minutes).padStart(4, '0')}` : '9999')
    return list.sort((a, b) => key(a).localeCompare(key(b)) || a.tenant.name.localeCompare(b.tenant.name, 'id'))
  }, [state.tenants, state.orders, now, sort])

  const q = norm(query.trim())
  const tenantHits = q ? tenants.filter(({ tenant }) => norm(`${tenant.name} ${tenant.description}`).includes(q)) : tenants
  const menuHits = q
    ? tenants.flatMap(({ tenant }) => tenant.items.filter((i) => norm(i.name).includes(q)).map((item) => ({ tenant, item })))
    : []

  function choose(next: Chosen | null) {
    setChosen(next)
    if (next) rememberSlot(next.date, String(next.minutes))
    else forgetSlot()
  }

  const chips = breakChoices(now)

  return (
    <div className="space-y-5">
      <section aria-labelledby="judul-beranda" className="space-y-3">
        <h1 id="judul-beranda" className="text-2xl font-bold">
          Mau makan apa di jeda nanti?
        </h1>
        <label className="relative block">
          <span className="sr-only">Cari menu atau tenant</span>
          <MagnifyingGlassIcon size={20} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari menu atau tenant" className="pl-10" enterKeyHint="search" />
        </label>
      </section>

      <section aria-labelledby="judul-jam" className="space-y-2">
        <h2 id="judul-jam" className="text-sm font-semibold">
          Mau ambil kapan?
        </h2>
        <div role="group" aria-labelledby="judul-jam" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <TimeChip active={!chosen} onClick={() => choose(null)}>
            Secepatnya
          </TimeChip>
          {chips.map((c) => (
            <TimeChip key={`${c.date}|${c.minutes}`} active={chosen?.date === c.date && chosen.minutes === c.minutes} onClick={() => choose(c)}>
              {c.date === today ? '' : 'Besok '}
              {clockLabel(c.minutes)}
            </TimeChip>
          ))}
        </div>
        <p className="text-sm text-muted">Tombol jam mengikuti jeda kuliah. Jam pastinya tiap 5 menit dipilih saat checkout.</p>
      </section>

      {q && menuHits.length > 0 && (
        <section aria-labelledby="judul-menu">
          <h2 id="judul-menu" className="mb-3 text-lg font-bold">
            Menu
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {menuHits.map(({ tenant, item }) => (
              <li key={item.id}>
                <MenuHit tenant={tenant} item={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="judul-tenant">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 id="judul-tenant" className="text-lg font-bold">
            Tenant
          </h2>
          {!q && (
            <label className="flex items-center gap-2 text-sm font-semibold">
              Urutkan
              <Select value={sort} onChange={(e) => setSort(e.target.value as 'cepat' | 'abjad')} className="w-40">
                <option value="cepat">Paling cepat</option>
                <option value="abjad">A sampai Z</option>
              </Select>
            </label>
          )}
        </div>
        {q && tenantHits.length === 0 && menuHits.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-muted">Tidak ada menu atau tenant yang cocok dengan "{query.trim()}".</p>
        ) : q && tenantHits.length === 0 ? (
          <p className="text-sm text-muted">Tidak ada nama tenant yang cocok.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tenantHits.map(({ tenant, earliest, prep }) => (
              <li key={tenant.id}>
                <TenantCard tenant={tenant} earliest={earliest} today={today} chosen={chosen} prep={prep} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function TimeChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`tabular min-h-11 shrink-0 rounded-lg border px-4 text-sm font-semibold transition-colors ${active ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-ink'}`}
    >
      {children}
    </button>
  )
}

function MenuHit({ tenant, item }: { tenant: Tenant; item: MenuItem }) {
  return (
    <Link
      to="/tenant/$slug"
      params={{ slug: tenant.slug }}
      search={item.available ? { menu: item.id } : {}}
      className="flex h-full gap-3 rounded-xl border border-line-soft bg-surface p-3 transition-colors hover:border-line"
    >
      <FoodPhoto src={item.photo} className="size-16" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{item.name}</span>
        <span className="block text-sm text-muted">{tenant.name}</span>
        <span className="tabular block text-sm">
          {rupiah(item.price)}
          {!item.available && <span className="font-semibold text-danger"> · Habis</span>}
        </span>
      </span>
    </Link>
  )
}

function TenantCard({ tenant, earliest, today, chosen, prep }: { tenant: Tenant; earliest: { date: string; minutes: number } | null; today: string; chosen: Chosen | null; prep: number | null }) {
  const state = useDemo()
  const now = useNow(15_000)
  // Status jam pilihan dari beranda memakai menu tercepat; jam pastinya dicek ulang di checkout sesuai isi keranjang.
  const atChosen = chosen && prep !== null ? slotsFor(tenant, state.orders, chosen.date, prep, now).find((s) => s.minutes === chosen.minutes) : undefined
  return (
    <Link
      to="/tenant/$slug"
      params={{ slug: tenant.slug }}
      className="flex h-full gap-3 rounded-xl border border-line-soft bg-surface p-4 transition-colors hover:border-line"
    >
      <div className="min-w-0 flex-1">
        <p className="font-bold">{tenant.name}</p>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted">{tenant.description}</p>
        <p className="mt-2 text-sm">
          {tenant.paused ? (
            <span className="font-semibold text-warn-ink">Tutup sementara</span>
          ) : chosen ? (
            atChosen?.status === 'tersedia' ? (
              <span className="font-semibold text-accent">
                Bisa diambil {clockLabel(chosen.minutes)} · sisa {atChosen.remaining}
              </span>
            ) : atChosen?.status === 'penuh' ? (
              <span className="font-semibold text-danger">Penuh di {clockLabel(chosen.minutes)}</span>
            ) : (
              <span className="text-muted">Belum bisa di {clockLabel(chosen.minutes)}</span>
            )
          ) : earliest ? (
            <span className="font-semibold text-accent">
              Siap paling cepat {earliest.date === today ? '' : 'besok '}
              {clockLabel(earliest.minutes)}
            </span>
          ) : (
            <span className="text-muted">Belum bisa dipesan</span>
          )}
        </p>
      </div>
      <FoodPhoto src={tenant.photo} className="size-20" />
    </Link>
  )
}
