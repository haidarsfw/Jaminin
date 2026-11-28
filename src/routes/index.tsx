import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { FoodPhoto, Select, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { fastestPrep, firstAvailable, slotsFor } from '@/demo/rules'
import { addDays, clockLabel, dayLabel, wibDate, wibMinutes } from '@/demo/time'
import type { Tenant } from '@/demo/types'
import { forgetSlot, recalledSlot, rememberSlot } from '@/lib/cart'

export const Route = createFileRoute('/')({
  component: Home,
})

type Chosen = { date: string; minutes: number }

// Pilihan "Mau ambil kapan" tiap 15 menit untuk hari ini dan besok. Jam pastinya tiap 5 menit dipilih di checkout.
function choices(now: number): { date: string; times: number[] }[] {
  const today = wibDate(now)
  const from = Math.ceil((wibMinutes(now) + 15) / 15) * 15
  const steps = (start: number) => {
    const out: number[] = []
    for (let m = start; m <= 23 * 60 + 45; m += 15) out.push(m)
    return out
  }
  return [
    { date: today, times: steps(from) },
    { date: addDays(today, 1), times: steps(7 * 60) },
  ].filter((g) => g.times.length > 0)
}

function Home() {
  const state = useDemo()
  const now = useNow(15_000)
  const today = wibDate(now)
  const [sort, setSort] = useState<'cepat' | 'abjad'>('cepat')
  const [chosen, setChosen] = useState<Chosen | null>(() => {
    const r = recalledSlot()
    return r && (r.date === today || r.date === addDays(today, 1)) ? { date: r.date, minutes: Number(r.time) } : null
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

  function choose(value: string) {
    if (!value) {
      setChosen(null)
      forgetSlot()
      return
    }
    const [date, minutes] = value.split('|')
    setChosen({ date, minutes: Number(minutes) })
    rememberSlot(date, minutes)
  }

  return (
    <div className="space-y-5">
      <section aria-labelledby="judul-beranda">
        <h1 id="judul-beranda" className="text-2xl font-bold">
          Pesan dulu, ambil tanpa antre
        </h1>
        <p className="mt-1 text-muted">Pilih jam ambil tiap 5 menit, bayar di muka, lalu ambil sendiri di kantin BINUS @Bekasi.</p>
      </section>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block space-y-1">
          <span className="block text-sm font-semibold">Mau ambil kapan?</span>
          <Select value={chosen ? `${chosen.date}|${chosen.minutes}` : ''} onChange={(e) => choose(e.target.value)}>
            <option value="">Secepatnya</option>
            {choices(now).map((g) => (
              <optgroup key={g.date} label={dayLabel(g.date, today)}>
                {g.times.map((m) => (
                  <option key={m} value={`${g.date}|${m}`}>
                    {dayLabel(g.date, today)} {clockLabel(m)}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </label>
        <label className="block space-y-1">
          <span className="block text-sm font-semibold">Urutkan</span>
          <Select value={sort} onChange={(e) => setSort(e.target.value as 'cepat' | 'abjad')}>
            <option value="cepat">Paling cepat</option>
            <option value="abjad">A sampai Z</option>
          </Select>
        </label>
      </div>

      <section aria-labelledby="judul-tenant">
        <h2 id="judul-tenant" className="mb-3 text-lg font-bold">
          Tenant
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tenants.map(({ tenant, earliest, prep }) => (
            <li key={tenant.id}>
              <TenantCard tenant={tenant} earliest={earliest} today={today} chosen={chosen} prep={prep} />
            </li>
          ))}
        </ul>
      </section>
    </div>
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
          {chosen ? (
            atChosen?.status === 'tersedia' ? (
              <span className="font-semibold text-accent">
                Bisa diambil {clockLabel(chosen.minutes)} · sisa {atChosen.remaining}
              </span>
            ) : atChosen?.status === 'penuh' ? (
              <span className="font-semibold text-danger">Penuh di {clockLabel(chosen.minutes)}</span>
            ) : (
              <span className="text-muted">Tidak bisa di {clockLabel(chosen.minutes)}</span>
            )
          ) : earliest ? (
            <span className="font-semibold text-accent">
              Paling cepat {earliest.date === today ? '' : 'besok '}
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
