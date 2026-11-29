import { CheckCircleIcon, CookingPotIcon, HandArrowUpIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, type FormEvent } from 'react'
import { Button, Card, confirmDialog, Dialog, EmptyState, Field, Input, Notice, StatusText, Switch, Tabs, useNow } from '@/components/ui'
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
  const [pausing, setPausing] = useState(false)
  useWakeLock()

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
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tenant.name}</h1>
          <p className="text-muted">Pesanan yang sudah dibayar, dikelompokkan per jam ambil.</p>
        </div>
        <div className="w-full sm:w-72">
          <Switch checked={!tenant.paused} onChange={(on) => (on ? act(() => demo.setPaused(tenant.id, false)) : setPausing(true))}>
            <span className="block font-semibold">Terima pesanan baru</span>
            <span className="block text-sm text-muted">
              {tenant.paused
                ? `Tutup sementara${tenant.pausedUntil ? ` sampai ${clockFromMs(tenant.pausedUntil)}` : ''}. Pesanan yang sudah masuk tetap dikerjakan.`
                : 'Matikan kalau dapur sedang kewalahan.'}
            </span>
          </Switch>
        </div>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <Tabs
          label="Hari ambil"
          value={day}
          onChange={setDay}
          items={[
            { value: today, label: 'Hari ini' },
            { value: addDays(today, 1), label: 'Besok' },
          ]}
        />
        <form onSubmit={search} className="flex items-end gap-2">
          <Field label="Kode ambil">
            {(p) => (
              <Input
                id={p.id}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
                className="w-28 font-mono tracking-widest"
                autoComplete="off"
                autoCapitalize="characters"
              />
            )}
          </Field>
          <Button icon={<MagnifyingGlassIcon />} type="submit" disabled={code.length !== 4}>
            Cari
          </Button>
        </form>
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {prep.length > 0 && (
        <details className="rounded-xl border border-line-soft bg-surface p-4" open>
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Daftar siap-masak ({portions} porsi)</summary>
          <ul className="mt-2 space-y-1">
            {prep.map((s) => (
              <li key={s.minutes}>
                <span className="tabular font-semibold">Untuk {clockLabel(s.minutes)}:</span> {s.lines.map((l) => `${l.quantity}x ${l.label}`).join(', ')}
              </li>
            ))}
          </ul>
        </details>
      )}

      {groups.length === 0 && (
        <EmptyState title={isToday ? 'Belum ada pesanan untuk hari ini' : 'Belum ada pesanan untuk besok'} body="Pesanan yang sudah dibayar muncul di sini dan berbunyi." />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map(([minutes, list]) => (
          <section key={minutes} aria-labelledby={`jam-${minutes}`} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id={`jam-${minutes}`} className="tabular text-2xl font-bold">
                {clockLabel(minutes)} <span className="text-base font-normal text-muted">({list.length} pesanan)</span>
              </h2>
              {isToday && list.length > 1 && (
                <div className="flex gap-2">
                  {list.some((o) => o.status === 'diterima') && (
                    <Button icon={<CookingPotIcon />} small onClick={() => act(() => demo.setSlot(tenant.id, day, minutes, 'disiapkan'))}>
                      Siapkan semua
                    </Button>
                  )}
                  {list.some((o) => o.status === 'diterima' || o.status === 'disiapkan') && (
                    <Button icon={<CheckCircleIcon />} small onClick={() => act(() => demo.setSlot(tenant.id, day, minutes, 'siap'))}>
                      Siap semua
                    </Button>
                  )}
                </div>
              )}
            </div>
            <ul className="space-y-2">
              {list.map((o) => (
                <li key={o.id}>
                  <OrderCard order={o} today={isToday} now={now} onAct={act} onHandover={() => setHandover(o)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {finished.length > 0 && (
        <details className="rounded-xl border border-line-soft bg-surface p-4">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Selesai dan batal ({finished.length})</summary>
          <ul className="mt-2 space-y-1 text-sm">
            {finished.map((o) => (
              <li key={o.id} className="flex justify-between gap-2">
                <span>
                  {orderNo(o.number)} {o.pickupName} · {clockLabel(o.pickupMinutes)}
                </span>
                <span className="text-muted">{o.completedBy === 'pembeli' ? 'Diterima pembeli' : statusLabel(o)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {handover && <HandoverDialog order={handover} onClose={() => setHandover(null)} />}
      <Dialog open={pausing} onClose={() => setPausing(false)} title="Tutup sementara" subtitle="Pembeli tidak bisa memesan sampai tenant buka lagi.">
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              [15, '15 menit'],
              [30, '30 menit'],
              [60, '1 jam'],
              [null, 'Sampai dibuka lagi'],
            ] as const
          ).map(([minutes, label]) => (
            <Button
              key={label}
              full
              onClick={() => {
                act(() => demo.setPaused(tenant.id, true, minutes))
                setPausing(false)
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </Dialog>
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
    <Card as="div" className="space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xl font-bold">
            {orderNo(o.number)} <span className="font-semibold">{o.pickupName}</span>
          </p>
          <p className="text-sm text-muted">
            {o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'}
            {o.cutlery ? ' · pakai alat makan' : ''}
            {o.paidAt ? ` · masuk ${clockFromMs(o.paidAt)}` : ''}
            {o.rescheduledFrom ? ` · digeser dari ${clockLabel(o.rescheduledFrom.minutes)}` : ''}
          </p>
        </div>
        <StatusText tone={late || startNow ? 'warn' : statusTone(o)}>{late ? 'Lewat jam ambil' : startNow ? 'Mulai siapkan sekarang' : statusLabel(o)}</StatusText>
      </div>
      <ul className="space-y-1">
        {o.lines.map((l, i) => {
          const waiting = o.soldOut?.itemIds.includes(l.itemId)
          const canMark = (o.status === 'diterima' || o.status === 'disiapkan') && !waiting
          return (
            <li key={i} className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                <span className="font-semibold">{l.quantity}x</span> {l.name}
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
        <p className="rounded-lg bg-warn-bg p-2 text-sm text-warn-ink">
          Pembeli punya waktu sampai {clockFromMs(o.soldOut.deadline)} untuk memilih. Setelah itu menu yang habis dihapus otomatis.
        </p>
      )}
      {o.note && <p className="rounded-lg bg-warn-bg p-2 text-sm text-warn-ink">Catatan: {o.note}</p>}
      <div className="flex flex-wrap gap-2">
        {today && o.status === 'diterima' && (
          <Button icon={<CookingPotIcon />} small onClick={() => onAct(() => demo.setStatus(o.id, 'disiapkan'))}>
            Mulai siapkan
          </Button>
        )}
        {today && (o.status === 'diterima' || o.status === 'disiapkan') && !o.soldOut && (
          <Button icon={<CheckCircleIcon />} small variant="primary" onClick={() => onAct(() => demo.setStatus(o.id, 'siap'))}>
            Siap diambil
          </Button>
        )}
        {today && !o.soldOut && (
          <Button icon={<HandArrowUpIcon />} small variant={o.status === 'siap' ? 'primary' : 'secondary'} onClick={onHandover}>
            Serahkan
          </Button>
        )}
      </div>
    </Card>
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
                className="font-mono text-2xl tracking-[0.3em]"
                autoComplete="off"
                autoCapitalize="characters"
                autoFocus
              />
            )}
          </Field>
          <Button icon={<HandArrowUpIcon />} type="submit" variant="primary" full disabled={code.length !== 4}>
            Serahkan
          </Button>
        </form>
      )}
    </Dialog>
  )
}
