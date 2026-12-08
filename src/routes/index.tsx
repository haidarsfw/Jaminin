import { createFileRoute, Link } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { BilahLangkah } from '@/components/Langkah'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { EmptyState, FoodPhoto, MenuIkon, StatusText, useNow, useWide } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { ACTIVE, fastestPrep, firstAvailable, slotsFor } from '@/demo/rules'
import { addDays, clockLabel, dayLabel, wibDate, wibMinutes } from '@/demo/time'
import type { MenuItem, Order, Tenant } from '@/demo/types'
import { RetryOrderButton } from '@/features/retry'
import { pulihkanFoto, tandaiFoto } from '@/lib/arah'
import { geserPapan, namaPapan } from '@/lib/geserPapan'
import { tampakkan } from '@/lib/tampakkan'
import { forgetSlot, recalledSlot, rememberSlot } from '@/lib/cart'
import { orderNo, rupiah } from '@/lib/format'
import { statusLabel, statusTone } from '@/lib/status'
import { bunyi } from '@/lib/sound'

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
  // Saat kembali dari halaman tenant, foto besar mengecil ke kartu yang tadi diketuk.
  useLayoutEffect(() => pulihkanFoto(), [])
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

  // Urutan tercepat dihitung terpisah dari urutan pilihan pengguna, karena kartu Paling cepat diambil dan deret Siap
  // paling cepat selalu memakai urutan tercepat walaupun daftar tenant diurutkan menurut abjad.
  const byFastest = useMemo(() => {
    const list = state.tenants
      .filter((t) => t.status === 'disetujui')
      .map((t) => {
        const prep = fastestPrep(t)
        return { tenant: t, earliest: prep === null ? null : firstAvailable(t, state.orders, prep, now), prep }
      })
    const key = (x: (typeof list)[number]) => (x.earliest ? `${x.earliest.date} ${String(x.earliest.minutes).padStart(4, '0')}` : '9999')
    return list.sort((a, b) => key(a).localeCompare(key(b)) || a.tenant.name.localeCompare(b.tenant.name, 'id'))
  }, [state.tenants, state.orders, now])
  const tenants = useMemo(() => (sort === 'abjad' ? [...byFastest].sort((a, b) => a.tenant.name.localeCompare(b.tenant.name, 'id')) : byFastest), [byFastest, sort])

  const q = norm(query.trim())
  const tenantHits = q ? tenants.filter(({ tenant }) => norm(`${tenant.name} ${tenant.description}`).includes(q)) : tenants
  const menuHits = q
    ? tenants.flatMap(({ tenant }) => tenant.items.filter((i) => norm(i.name).includes(q)).map((item) => ({ tenant, item })))
    : []

  // Ganti jam pilihan dan urutan lewat transisi papan: deret tenant tercepat memudar keluar atau masuk, dan kartu
  // tenant bergeser ke tempat barunya, tidak melompat.
  function choose(next: Chosen | null) {
    geserPapan(() => setChosen(next), { saring: true })
    if (next) rememberSlot(next.date, String(next.minutes))
    else forgetSlot()
  }

  // Chip jam terpilih selalu tampak utuh: digulir halus saat dipilih, langsung saat Beranda dibuka dengan jam ingatan.
  const deretJam = useRef<HTMLDivElement>(null)
  const sudahGulir = useRef(false)
  useLayoutEffect(() => {
    tampakkan(deretJam.current, '[aria-pressed="true"]', sudahGulir.current)
    sudahGulir.current = true
  }, [chosen])

  const wide = useWide()
  const chips = breakChoices(now)
  const ready = byFastest.filter((t) => t.earliest && !t.tenant.paused)
  const fastest = ready[0]
  const servable = chosen ? byFastest.filter(({ tenant, prep }) => prep !== null && slotsFor(tenant, state.orders, chosen.date, prep, now).some((x) => x.minutes === chosen.minutes && x.status === 'tersedia')) : []

  const timeSection = (
      <section aria-labelledby="judul-jam" className="space-y-2">
          <h2 id="judul-jam" className="text-sm font-semibold">
            Mau ambil kapan?
          </h2>
          <div ref={deretJam} role="group" aria-labelledby="judul-jam" className="geser-baris no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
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
          <p className="text-xs text-muted">Pilihan jam ini mengikuti jeda kuliah. Menit pastinya kamu pilih saat checkout.</p>
        </section>
  )

  const quick = chosen ? (
    <QuickCard
      photos={servable.slice(0, 4).map((t) => t.tenant.photo)}
      label="Jam ambil pilihanmu"
      title={servable.length > 0 ? `${servable.length} tenant masih bisa melayani` : 'Belum ada tenant yang bisa melayani jam ini'}
      timeLabel="Jam"
      date={chosen.date}
      today={today}
      minutes={chosen.minutes}
      kepala={wide}
    />
  ) : (
    fastest?.earliest && (
      <QuickCard
        to={fastest.tenant.slug}
        photo={fastest.tenant.photo}
        label="Paling cepat diambil"
        title={fastest.tenant.name}
        timeLabel="Mulai"
        date={fastest.earliest.date}
        today={today}
        minutes={fastest.earliest.minutes}
        kepala={wide}
      />
    )
  )

  // Layar lebar (keputusan Haidar, beranda B lebar penuh): kartu tercepat pindah ke kepala biru dan selalu di samping
  // judul, tidak pernah turun ke bawah kolom cari, baik menu samping terbuka maupun ciut (Haidar, 7 Desember). Di isi
  // yang sempit kedua kolom berbagi lebar dan judul sedikit mengecil; mulai 880 px kolom kartu tetap 24 satuan.
  // Kepala ini memakai satuan 18 px (kelas kepala-beranda) supaya ukurannya sama seperti sebelum skala iPad dan laptop
  // dinaikkan; batas lebarnya ditulis dalam px karena rem kini lebih besar (Haidar, 7 Desember malam).
  const quickInHead = wide && !q && quick
  return (
    <div className="@container space-y-6">
      <section
        data-pita
        aria-labelledby="judul-beranda"
        className={`on-brand -mx-4 -mt-4 rounded-b-[2rem] bg-brand bg-(image:--brand-shade-sambung) px-4 pt-3 pb-6 text-on-brand shadow-(--shadow-sambung) md:mx-0 md:shadow-raised md:mt-0 md:rounded-[2rem] md:bg-(image:--brand-shade) md:px-8 md:pt-8 md:pb-8 ${wide ? 'kepala-beranda md:rounded-[calc(var(--u)*2)]' : ''} ${quickInHead ? 'grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-6 @max-[720px]:gap-4 @max-[720px]:px-6 @[880px]:grid-cols-[minmax(0,1fr)_calc(var(--u)*24)] @[880px]:gap-9' : ''}`}
      >
        <div>
        <p className="text-sm text-on-brand-muted">Halo, {state.profile.name}</p>
        <h1 id="judul-beranda" className={`mt-0.5 text-2xl leading-tight font-bold md:text-[calc(var(--u,1rem)*2)] lg:text-[calc(var(--u,1rem)*2.5)] ${quickInHead ? '@max-[828px]:text-[calc(var(--u)*2)] @max-[720px]:text-[calc(var(--u)*1.75)]' : ''}`}>
          Mau makan apa di jeda nanti?
        </h1>
        <label className="relative mt-4 block max-w-xl">
          <span className="sr-only">Cari menu atau tenant</span>
          <Icon name="cari" size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari menu atau tenant"
            enterKeyHint="search"
            className={`block min-h-12 w-full rounded-full border-0 bg-surface pr-4 pl-11 text-base text-ink shadow-card placeholder:text-muted ${quickInHead ? '@max-[720px]:text-sm' : ''}`}
          />
        </label>
        </div>
        {quickInHead && (
          <div data-vt={namaPapan('beranda', 'cepat')} data-vt-ganti className="text-ink">
            {quick}
          </div>
        )}
      </section>

      {!q && <MyOrders orders={state.orders} tenants={state.tenants} today={today} />}

      {timeSection}

      {!q && !wide && quick && (
        <div data-vt={namaPapan('beranda', 'cepat')} data-vt-ganti>
          {quick}
        </div>
      )}

      {q && menuHits.length > 0 && (
        <section aria-labelledby="judul-menu">
          <h2 id="judul-menu" className="mb-3 text-lg font-bold">
            Menu
          </h2>
          <ul className="grid auto-rows-fr gap-3 sm:grid-cols-2 @[50rem]:grid-cols-3 @[84rem]:grid-cols-4">
            {menuHits.map(({ tenant, item }) => (
              <li key={item.id}>
                <MenuHit tenant={tenant} item={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Tenant tercepat sudah tampil di kartu sorot, jadi deret ini mulai dari tenant kedua (keputusan Haidar). */}
      {!q && !chosen && ready.length > 2 && (
        <section data-vt={namaPapan('beranda', 'deret')} aria-labelledby="judul-cepat">
          <h2 id="judul-cepat" className="mb-3 text-lg font-bold">
            Siap paling cepat
          </h2>
          <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:scroll-px-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 @[38rem]:grid-cols-4">
            {ready.slice(1, 5).map(({ tenant, earliest }) => (
              <li key={tenant.id} className="flex w-64 shrink-0 snap-start md:w-auto">
                <Link to="/tenant/$slug" params={{ slug: tenant.slug }} onClick={(e) => tandaiFoto(tenant.slug, e.currentTarget)} className="kartu isolate flex w-full flex-col overflow-hidden rounded-3xl bg-surface transition-transform active:scale-[0.98]">
                  {/* Sudut atas foto dibulatkan sendiri: Safari tidak selalu memotong isi kartu yang bergerak di dalam deret gulir. */}
                  <FoodPhoto src={tenant.photo} slug={tenant.slug} className="aspect-[4/3] w-full !rounded-b-none !rounded-t-[calc(1.5rem-1px)]" />
                  {/* Baris Siap menempel di dasar kartu, jadi sejajar di semua kartu walau nama tenant dua baris. */}
                  <span className="flex flex-1 flex-col p-3">
                    <span className="block font-semibold text-balance">{tenant.name}</span>
                    <span className="tabular mt-auto flex items-center gap-1 pt-0.5 text-sm font-semibold text-ok">
                      <Icon name="jam" size={16} />
                      Siap {earliest!.date === today ? '' : 'besok '}
                      {clockLabel(earliest!.minutes)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="judul-tenant">
        {/* Urutkan cukup tombol ikon kecil di kanan judul (butir 76); pilihannya muncul sebagai menu kecil. */}
        <div data-vt={namaPapan('beranda', 'judul-tenant')} className="mb-3 flex items-center justify-between gap-2">
          <h2 id="judul-tenant" className="text-lg font-bold">
            {q ? 'Tenant' : 'Semua tenant'}
          </h2>
          {!q && (
            <MenuIkon
              label="Urutkan"
              ikon="urutkan"
              value={sort}
              onChange={(next) => {
                if (next !== sort) geserPapan(() => setSort(next), { saring: true })
              }}
              items={[
                { value: 'cepat', label: 'Paling cepat' },
                { value: 'abjad', label: 'A sampai Z' },
              ]}
            />
          )}
        </div>
        {q && tenantHits.length === 0 && menuHits.length === 0 ? (
          <EmptyState title={`Tidak ada yang cocok dengan "${query.trim()}"`} body="Coba nama menu lain, misalnya katsu, kopi, atau bakso." />
        ) : q && tenantHits.length === 0 ? (
          <p className="text-sm text-muted">Tidak ada nama tenant yang cocok.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 @[42rem]:auto-rows-fr @[42rem]:grid-cols-2 @[42rem]:gap-4 @[66rem]:grid-cols-3 @[88rem]:grid-cols-4">
            {/* Kolom bertambah hanya kalau tiap kartu tetap selebar kartu di HP, supaya nama tenant tidak terpotong (iPad tegak satu kolom). */}
            {tenantHits.map(({ tenant, earliest, prep }) => (
              <li key={tenant.id} data-vt={namaPapan('tenant', tenant.id)}>
                <TenantCard tenant={tenant} earliest={earliest} today={today} chosen={chosen} prep={prep} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}


const LANGKAH = ['diterima', 'disiapkan', 'siap'] as const

// Pesanan yang masih berjalan tampil paling atas, seperti beranda Gojek, supaya kode ambil langsung terlihat saat
// aplikasi dibuka lagi. Kalau tidak ada yang berjalan, pesanan terakhir yang selesai bisa dipesan lagi.
function MyOrders({ orders, tenants, today }: { orders: Order[]; tenants: Tenant[]; today: string }) {
  const mine = orders.filter((o) => o.buyer === 'pembeli').sort((a, b) => b.createdAt - a.createdAt)
  const active = mine.filter((o) => ACTIVE.has(o.status))
  const last = active.length === 0 ? mine.find((o) => o.status === 'selesai') : undefined
  const tenantOf = (o: Order) => tenants.find((t) => t.id === o.tenantId)

  if (active.length > 0) {
    return (
      <section aria-labelledby="judul-pesananku" className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="judul-pesananku" className="text-lg font-bold">
            Pesanan berjalan
          </h2>
          {active.length > 2 && (
            <Link to="/pesanan" className="text-sm font-semibold underline-offset-2 hover:underline">
              Lihat semua ({active.length})
            </Link>
          )}
        </div>
        <ul className={`grid grid-cols-1 gap-2 ${active.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {active.slice(0, 2).map((o) => {
            const tenant = tenantOf(o)
            const unpaid = o.status === 'menunggu_bayar'
            const langkah = LANGKAH.indexOf(o.status as (typeof LANGKAH)[number])
            return (
              <li key={o.id}>
                <Link
                  to={unpaid ? '/bayar/$orderId' : '/pesanan/$orderId'}
                  params={{ orderId: o.id }}
                  className="napas flex items-center gap-3 kartu rounded-3xl bg-surface p-3 transition hover:bg-surface-2 active:scale-[0.99]"
                >
                  <FoodPhoto src={tenant?.photo} kecil className="size-14" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{tenant?.name}</span>
                    <span className="block text-sm text-muted">
                      Ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)}
                      {o.pickupCode && (
                        <>
                          {' · Kode '}
                          <span className="tabular font-bold tracking-[0.08em] text-ink">{o.pickupCode}</span>
                        </>
                      )}
                    </span>
                    <span className="mt-1 flex items-center gap-2">
                      <StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>
                      <span className="tabular text-sm text-muted">{orderNo(o.number)}</span>
                    </span>
                    {langkah >= 0 && <BilahLangkah langkah={langkah} className="mt-2.5" />}
                  </span>
                  <Icon name="kanan" size={20} className="shrink-0 text-muted" />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  if (!last) return null
  const tenant = tenantOf(last)
  return (
    <section aria-labelledby="judul-pesan-lagi" className="space-y-2">
      <h2 id="judul-pesan-lagi" className="text-lg font-bold">
        Pesan lagi
      </h2>
      <div className="flex items-center gap-3 kartu rounded-3xl bg-surface p-3">
        <Link to="/pesanan/$orderId" params={{ orderId: last.id }} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl">
          <FoodPhoto src={tenant?.photo} kecil className="size-14" />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{tenant?.name}</span>
            <span className="block truncate text-sm text-muted">{last.lines.map((l) => `${l.quantity}x ${l.name}`).join(', ')}</span>
          </span>
        </Link>
        <div className="shrink-0">
          <RetryOrderButton order={last} label="Pesan lagi" variant="secondary" small />
        </div>
      </div>
    </section>
  )
}

// Kartu jam tercepat atau jam pilihan (foto sorot dengan jam putih besar, pilihan Haidar 5 Desember): foto tenant memenuhi
// kartu, tirai gelap kebiruan dari warna merek menjaga kontras teks putih minimal 4,5:1, tanpa kuning. Saat jam dipilih,
// latar biru merek dengan tumpukan foto tenant yang masih bisa melayani. Di bawah 360 px nama dan jam sedikit diperkecil
// supaya nama tenant tidak terpotong (foto 29, pilihan B).
function QuickCard({
  to,
  photo,
  photos = [],
  label,
  title,
  timeLabel,
  date,
  today,
  minutes,
  kepala = false,
}: {
  to?: string
  photo?: string | null
  photos?: (string | null | undefined)[]
  label: string
  title: string
  timeLabel: string
  date: string
  today: string
  minutes: number
  kepala?: boolean
}) {
  // Di kepala biru yang sempit (di bawah 792 px) kartu lebih kecil, jadi teks dan jaraknya ikut turun satu langkah.
  // Kelas ditulis utuh karena Tailwind tidak membaca kelas yang dirangkai dari variabel.
  const body = (
    <>
      {/* Kartu ini ada di layar pertama, jadi fotonya dimuat segera, tidak ditunda. */}
      {photo && <img src={photo} alt="" data-foto-slug={to} decoding="async" fetchPriority="high" className="absolute inset-0 size-full rounded-[inherit] object-cover" />}
      {/* Gradasi dan teks satu lapisan, supaya saat pindah ke halaman tenant keduanya bergerak bersama di atas foto. */}
      <span className={`foto-lapis absolute inset-0 isolate flex flex-col justify-between rounded-[inherit] p-4 md:p-5 ${kepala ? '@max-[792px]:p-4' : ''}`}>
        {photo ? (
          <span aria-hidden="true" className="absolute inset-0 -z-10 rounded-[inherit] bg-linear-to-t from-[rgb(14_20_28/0.95)] via-[rgb(14_20_28/0.8)] via-50% to-[rgb(14_20_28/0)] to-90%" />
        ) : (
          <Icon name="jam" size={140} className="absolute -top-8 -right-6 -z-10 text-white/[0.06]" />
        )}
        <span className="flex -space-x-2.5">
          {!photo && photos.map((src, i) => <FoodPhoto key={i} src={src} kecil className="size-10 !rounded-full ring-2 ring-brand" />)}
        </span>
        <span className="flex items-end justify-between gap-3 min-[360px]:gap-4">
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-white/85">{label}</span>
            <span className={`line-clamp-2 text-lg leading-snug font-bold min-[360px]:text-xl md:text-2xl ${kepala ? '@max-[792px]:text-xl @max-[720px]:text-lg' : ''}`}>{title}</span>
          </span>
          <span className="tabular shrink-0 text-right leading-none">
            <span className="block text-sm font-semibold text-white/85">{date !== today ? 'Besok' : timeLabel}</span>
            <span className={`mt-1 block text-[calc(var(--u,1rem)*1.625)] font-extrabold min-[360px]:text-[calc(var(--u,1rem)*2)] ${kepala ? '@max-[792px]:text-[calc(var(--u)*1.625)]' : ''}`}>{clockLabel(minutes)}</span>
          </span>
        </span>
      </span>
    </>
  )
  const cls = `kartu kartu-cepat relative isolate block overflow-hidden rounded-3xl bg-brand bg-(image:--brand-shade) text-white ${kepala ? 'aspect-[16/9]' : 'aspect-[4/3] min-[380px]:aspect-[16/9] md:aspect-[5/2] @[50rem]:aspect-[16/9]'}`
  return to ? (
    <Link to="/tenant/$slug" params={{ slug: to }} onClick={(e) => tandaiFoto(to, e.currentTarget)} className={`${cls} transition-transform active:scale-[0.98]`}>
      {body}
    </Link>
  ) : (
    <div role="status" className={cls}>
      {body}
    </div>
  )
}

// Warna chip berganti seketika. Transisi warna membuat chip lama dan baru sama-sama abu-abu tanpa teks di tengah jalan.
function TimeChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => {
        if (!active) bunyi.pilihJam()
        onClick()
      }}
      className={`tabular min-h-12 shrink-0 snap-start rounded-full px-5 text-sm md:px-4 font-semibold transition-transform duration-(--gerak-kilat) active:scale-[0.97] ${active ? 'bg-accent text-on-accent shadow-button' : 'kartu bg-surface text-ink hover:bg-surface-2'}`}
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
      className="flex h-full gap-3 kartu rounded-3xl bg-surface p-3 transition-colors hover:bg-surface-2"
    >
      <FoodPhoto src={item.photo} kecil className="size-16" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="block font-semibold">{item.name}</span>
        <span className="block text-sm text-muted">{tenant.name}</span>
        <span className="tabular mt-auto block text-sm">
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
    <Link to="/tenant/$slug" params={{ slug: tenant.slug }} onClick={(e) => tandaiFoto(tenant.slug, e.currentTarget)} className="@container/kartu flex h-full gap-3 kartu rounded-3xl bg-surface p-3 transition hover:bg-surface-2 active:scale-[0.99]">
      {/* Foto di tengah tinggi kartu supaya tidak terlihat naik, dan sebesar tinggi teks di sampingnya (Haidar, 7 Desember). */}
      <FoodPhoto src={tenant.photo} slug={tenant.slug} className="size-24 self-center max-[22.5rem]:size-20 max-[21rem]:size-16 @[24.25rem]/kartu:size-[4.5rem]" />
      {/* Di grid dua kolom ke atas semua kartu setinggi kartu tertinggi (auto-rows-fr) dan baris jam menempel di dasar.
          Satu kolom di HP tidak disamakan, supaya nama dua baris di 320 px tidak membuat celah kosong di kartu lain. */}
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        {/* Nama satu baris. Deskripsi dua baris di kartu sempit (lebar 12em membuat baris patahnya sama di semua ukuran)
            dan satu baris utuh kalau kartu cukup lebar, isi kartu mulai 24,25rem (Haidar, 7 Desember). Di HP 320 px nama boleh
            turun baris supaya tidak terpotong. */}
        <p className="truncate font-semibold max-[22.5rem]:whitespace-normal">{tenant.name}</p>
        <p className="mt-0.5 line-clamp-2 min-h-[2lh] max-w-[12em] text-sm text-muted @[24.25rem]/kartu:line-clamp-1 @[24.25rem]/kartu:min-h-0 @[24.25rem]/kartu:max-w-none">{tenant.description}</p>
        <p className="mt-auto pt-1.5 text-sm">
          {tenant.paused ? (
            <span className="font-semibold text-warn-ink">Tutup sementara</span>
          ) : chosen ? (
            atChosen?.status === 'tersedia' ? (
              <span className="inline-flex items-center gap-1 font-semibold text-ok">
                <Icon name="jam" size={16} />
                Bisa {clockLabel(chosen.minutes)} · sisa {atChosen.remaining}
              </span>
            ) : atChosen?.status === 'penuh' ? (
              <span className="font-semibold text-danger">Penuh di {clockLabel(chosen.minutes)}</span>
            ) : (
              <span className="text-muted">Belum bisa di {clockLabel(chosen.minutes)}</span>
            )
          ) : earliest ? (
            <span className="tabular inline-flex items-center gap-1 font-semibold text-ok">
              <Icon name="jam" size={16} />
              Siap {earliest.date === today ? '' : 'besok '}
              {clockLabel(earliest.minutes)}
            </span>
          ) : (
            <span className="text-muted">Belum bisa dipesan</span>
          )}
        </p>
      </div>
    </Link>
  )
}
