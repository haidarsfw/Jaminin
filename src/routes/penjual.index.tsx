import { createFileRoute } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { useMemo, useState, type FormEvent } from 'react'
import { Button, confirmDialog, Dialog, EmptyState, Field, Input, Notice, StatusText, Tabs, useMedia, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { pickupMs } from '@/demo/rules'
import { findByCode } from '@/demo/engine'
import { addDays, clockFromMs, clockLabel, wibDate } from '@/demo/time'
import type { Order } from '@/demo/types'
import { prepSummary, useWakeLock } from '@/features/kitchen'
import { useActiveTenant } from '@/features/seller'
import { errorMessage } from '@/lib/errors'
import { orderNo } from '@/lib/format'
import { statusLabel, statusTone } from '@/lib/status'

export const Route = createFileRoute('/penjual/')({
  component: Board,
})

const FINISHED = new Set(['selesai', 'dibatalkan', 'kedaluwarsa'])

// Pesanan masuk per jam ambil. Di iPad dan laptop kartunya besar dan layar dijaga tetap menyala, jadi papan ini
// sekaligus menjadi layar dapur.
function Board() {
  const state = useDemo()
  const tenant = useActiveTenant()
  const now = useNow(15_000)
  const today = wibDate(now)
  const [day, setDay] = useState(today)
  const [handover, setHandover] = useState<Order | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  useWakeLock()
  // Daftar siap-masak terbuka di iPad dan laptop; di HP tertutup supaya pesanan tidak terdorong jauh ke bawah.
  const roomy = useMedia('(min-width: 48rem)')

  const orders = useMemo(
    () =>
      state.orders
        .filter((o) => o.tenantId === tenant?.id && o.pickupDate === day && o.paidAt)
        .sort((a, b) => a.pickupMinutes - b.pickupMinutes || (a.number ?? 0) - (b.number ?? 0)),
    [state.orders, tenant?.id, day],
  )
  const groups = useMemo(() => {
    const map = new Map<number, Order[]>()
    for (const o of orders) if (!FINISHED.has(o.status)) map.set(o.pickupMinutes, [...(map.get(o.pickupMinutes) ?? []), o])
    return [...map.entries()]
  }, [orders])
  const finished = orders.filter((o) => FINISHED.has(o.status))
  const prep = prepSummary(orders)
  const portions = prep.reduce((sum, s) => sum + s.portions, 0)

  if (!tenant) return <EmptyState title="Belum ada tenant" />
  const isToday = day === today
  const count = (status: Order['status']) => orders.filter((o) => o.status === status).length
  const stats = [
    { label: 'Baru', value: count('diterima'), tone: 'bg-kuning text-on-kuning' },
    { label: 'Disiapkan', value: count('disiapkan'), tone: 'bg-surface text-ink' },
    { label: 'Siap diambil', value: count('siap'), tone: 'bg-surface text-ink' },
    { label: 'Selesai', value: count('selesai'), tone: 'bg-surface text-ink' },
  ]

  function act(run: () => void) {
    setError(null)
    try {
      run()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function search(e: FormEvent) {
    e.preventDefault()
    const found = findByCode(state, tenant!.id, code, Date.now())
    if (found && found.status !== 'selesai' && found.status !== 'dibatalkan') {
      setDay(found.pickupDate)
      setHandover(found)
      setError(null)
    } else setError(found ? `Pesanan ${orderNo(found.number)} sudah ${statusLabel(found).toLowerCase()}.` : 'Kode ambil itu tidak ada di pesanan hari ini.')
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold md:text-[2rem]">Pesanan masuk</h1>
        <Tabs
          label="Hari ambil"
          value={day}
          onChange={setDay}
          items={[
            { value: today, label: 'Hari ini' },
            { value: addDays(today, 1), label: 'Besok' },
          ]}
        />
      </header>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`kartu rounded-3xl p-4 ${s.tone}`}>
            <dt className="text-sm font-semibold">{s.label}</dt>
            <dd className="tabular mt-1 font-display text-[2rem] leading-none font-bold md:text-[2.5rem]">{s.value}</dd>
          </div>
        ))}
      </dl>

      {error && <Notice tone="error">{error}</Notice>}

      {/* Laptop: pesanan per jam ambil di kiri; cari kode, siap-masak, dan pesanan selesai di kanan. HP dan iPad tegak:
          alat dapur di atas daftar, supaya serahkan dengan kode tidak perlu menggulir jauh. */}
      <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-6 lg:space-y-0">
        <aside aria-label="Alat dapur" className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-4 md:space-y-0 lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1 lg:block lg:space-y-4">
          <form onSubmit={search} className="kartu space-y-3 rounded-3xl bg-surface p-4 md:p-5">
            <h2 className="text-lg font-bold">Serahkan dengan kode</h2>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Field label="Kode ambil">
                  {(p) => (
                    <Input
                      id={p.id}
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
                      className="tabular font-semibold tracking-[0.2em] uppercase"
                      autoComplete="off"
                      autoCapitalize="characters"
                    />
                  )}
                </Field>
              </div>
              <Button icon={<Icon name="cari" />} type="submit" disabled={code.length !== 4}>
                Cari
              </Button>
            </div>
          </form>

          {prep.length > 0 && (
            <details className="kartu rounded-3xl bg-surface p-4 md:p-5" open={roomy}>
              <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold">Daftar siap-masak ({portions} porsi)</summary>
              <ul className="mt-2 space-y-2">
                {prep.map((s) => (
                  <li key={s.minutes} className="flex gap-3">
                    <span className="tabular shrink-0 font-semibold">{clockLabel(s.minutes)}</span>
                    <span className="min-w-0">{s.lines.map((l) => `${l.quantity}x ${l.label}`).join(', ')}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          {finished.length > 0 && (
            <details className="kartu rounded-3xl bg-surface p-4 md:col-span-2 md:p-5 lg:col-span-1">
              <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold">Selesai dan batal ({finished.length})</summary>
              <ul className="mt-2 divide-y divide-line-soft text-sm">
                {finished.map((o) => (
                  <li key={o.id} className="flex justify-between gap-3 py-2">
                    <span>
                      {orderNo(o.number)} {o.pickupName} · {clockLabel(o.pickupMinutes)}
                    </span>
                    <span className="text-muted">{o.completedBy === 'pembeli' ? 'Diterima pembeli' : statusLabel(o)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </aside>

        {/* Kolom koran selebar minimal 16rem (satu kolom di HP dan iPad mendatar, dua di iPad tegak dan laptop): jam ambil
            mengalir urut dari atas ke bawah lalu ke kolom berikutnya, tanpa celah. */}
        <div className="min-w-0 columns-[16rem] gap-6 lg:col-start-1 lg:row-start-1">
          {groups.length === 0 && (
            <div className="sm:[column-span:all]">
              <EmptyState title={isToday ? 'Belum ada pesanan untuk hari ini' : 'Belum ada pesanan untuk besok'} body="Pesanan yang sudah dibayar muncul di sini dan berbunyi." />
            </div>
          )}
          {groups.map(([minutes, list]) => (
            <section key={minutes} aria-labelledby={`jam-${minutes}`} className="mb-6 flex break-inside-avoid flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id={`jam-${minutes}`} className="flex items-baseline gap-2">
                  <span className="sr-only">Jam ambil </span>
                  <span className="tabular rounded-xl bg-kuning px-3 py-0.5 font-display text-2xl leading-tight font-bold text-on-kuning">{clockLabel(minutes)}</span>
                  <span className="font-sans text-base font-normal text-muted">{list.length} pesanan</span>
                </h2>
                {isToday && list.length > 1 && (
                  <div className="grid w-full grid-cols-2 gap-2">
                    {list.some((o) => o.status === 'diterima') && (
                      <Button full small onClick={() => act(() => demo.setSlot(tenant.id, day, minutes, 'disiapkan'))}>
                        Siapkan semua
                      </Button>
                    )}
                    {list.some((o) => o.status === 'diterima' || o.status === 'disiapkan') && (
                      <Button full small onClick={() => act(() => demo.setSlot(tenant.id, day, minutes, 'siap'))}>
                        Siap semua
                      </Button>
                    )}
                  </div>
                )}
              </div>
              <ul className="grid gap-3">
                {list.map((o) => (
                  <li key={o.id}>
                    <OrderCard order={o} today={isToday} now={now} onAct={act} onHandover={() => setHandover(o)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

      </div>

      {handover && <HandoverDialog order={handover} onClose={() => setHandover(null)} />}
    </div>
  )
}

function OrderCard({ order: o, today, now, onAct, onHandover }: { order: Order; today: boolean; now: number; onAct: (run: () => void) => void; onHandover: () => void }) {
  const late = (o.status === 'diterima' || o.status === 'disiapkan') && now >= pickupMs(o)
  // Seperti penanda umur tiket di layar dapur: pesanan yang seharusnya sudah mulai dimasak (jam ambil dikurangi
  // lama menyiapkan menu terlama) diberi tanda, supaya tidak terlambat.
  const prep = Math.max(0, ...o.lines.map((l) => l.prepMinutes))
  const startNow = today && o.status === 'diterima' && !late && now >= pickupMs(o) - prep * 60_000
  return (
    <div className="kartu flex w-full flex-col gap-3 rounded-3xl bg-surface p-4 md:p-5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="tabular font-display text-2xl leading-tight font-bold">{orderNo(o.number)}</p>
          <StatusText tone={late || startNow ? 'warn' : statusTone(o)}>{late ? 'Lewat jam ambil' : startNow ? 'Mulai siapkan sekarang' : statusLabel(o)}</StatusText>
        </div>
        <p className="mt-1 text-lg font-semibold">{o.pickupName}</p>
          <p className="text-sm text-muted">
            {o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'}
            {o.cutlery ? ' · pakai alat makan' : ''}
            {o.paidAt ? ` · masuk ${clockFromMs(o.paidAt)}` : ''}
            {o.rescheduledFrom ? ` · digeser dari ${clockLabel(o.rescheduledFrom.minutes)}` : ''}
          </p>
      </div>
      <ul className="divide-y divide-line-soft border-y border-line-soft">
        {o.lines.map((l, i) => {
          const waiting = o.soldOut?.itemIds.includes(l.itemId)
          const canMark = (o.status === 'diterima' || o.status === 'disiapkan') && !waiting
          return (
            <li key={i} className="flex min-h-11 items-center justify-between gap-2 py-1.5">
              <span className="min-w-0">
                <span className="tabular font-bold">{l.quantity}x</span> {l.name}
                {l.options.length > 0 && <span className="block text-sm text-muted">{l.options.map((x) => x.name).join(', ')}</span>}
                {waiting && <span className="block text-sm font-semibold text-warn-ink">Habis, menunggu pilihan pembeli</span>}
              </span>
              {canMark && (
                <Button
                  small
                  variant="quiet"
                  onClick={async () => {
                    if (await confirmDialog(`Tandai ${l.name} habis? Pembeli diminta memilih ganti, hapus, atau batal, dan menu ini tidak bisa dipesan lagi sampai dibuka di halaman Menu.`))
                      onAct(() => demo.markLineSoldOut(o.id, l.itemId))
                  }}
                >
                  Habis
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      {o.soldOut && (
        <p className="rounded-2xl bg-warn-bg p-3 text-sm text-warn-ink">
          Pembeli punya waktu sampai {clockFromMs(o.soldOut.deadline)} untuk memilih. Setelah itu menu yang habis dihapus otomatis.
        </p>
      )}
      {o.note && <p className="rounded-2xl bg-warn-bg p-3 text-sm font-semibold text-warn-ink">Catatan: {o.note}</p>}
      {today && (() => {
        // Satu tombol utama untuk langkah berikutnya di dapur; langkah lain lebih kecil di bawahnya.
        const start = o.status === 'diterima'
        const ready = (o.status === 'diterima' || o.status === 'disiapkan') && !o.soldOut
        const give = !o.soldOut
        const next = start ? 'mulai' : ready ? 'siap' : give ? 'serah' : null
        const mulai = (primary: boolean) => (
          <Button key="mulai" icon={primary ? <Icon name="masak" /> : undefined} full small={!primary} variant={primary ? 'primary' : 'secondary'} className={primary ? '' : 'px-2 whitespace-nowrap'} onClick={() => onAct(() => demo.setStatus(o.id, 'disiapkan'))}>
            Mulai siapkan
          </Button>
        )
        const siap = (primary: boolean) => (
          <Button key="siap" icon={primary ? <Icon name="selesai" /> : undefined} full small={!primary} variant={primary ? 'primary' : 'secondary'} className={primary ? '' : 'px-2 whitespace-nowrap'} onClick={() => onAct(() => demo.setStatus(o.id, 'siap'))}>
            Siap diambil
          </Button>
        )
        const serah = (primary: boolean) => (
          <Button key="serah" icon={primary ? <Icon name="serahkan" /> : undefined} full small={!primary} variant={primary ? 'primary' : 'secondary'} className={primary ? '' : 'px-2 whitespace-nowrap'} onClick={onHandover}>
            Serahkan
          </Button>
        )
        const rest = [next !== 'siap' && ready ? siap(false) : null, next !== 'serah' && give ? serah(false) : null].filter(Boolean)
        if (!next) return null
        return (
          <div className="mt-auto grid gap-2">
            {next === 'mulai' ? mulai(true) : next === 'siap' ? siap(true) : serah(true)}
            {rest.length > 0 && <div className={`grid gap-2 ${rest.length > 1 ? 'grid-cols-2' : ''}`}>{rest}</div>}
          </div>
        )
      })()}
    </div>
  )
}

function HandoverDialog({ order: o, onClose }: { order: Order; onClose: () => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      demo.handover(o.id, code)
      setDone(true)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Dialog open onClose={onClose} title={`Serahkan pesanan ${orderNo(o.number)}`}>
      {done ? (
        <div className="space-y-3">
          <Notice tone="success">Pesanan {o.pickupName} selesai.</Notice>
          <Button full onClick={onClose}>
            Tutup
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <p>
            Minta pembeli atas nama <strong>{o.pickupName}</strong> menunjukkan kode ambil di HP-nya, lalu ketik kode itu.
          </p>
          <Field label="Kode ambil" error={error}>
            {(p) => (
              <Input
                id={p.id}
                aria-describedby={p.describedBy}
                invalid={p.invalid}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
                className="tabular text-2xl font-bold tracking-[0.3em] uppercase"
                autoComplete="off"
                autoCapitalize="characters"
                autoFocus
              />
            )}
          </Field>
          <Button icon={<Icon name="serahkan" />} type="submit" variant="primary" full disabled={code.length !== 4}>
            Serahkan
          </Button>
        </form>
      )}
    </Dialog>
  )
}
