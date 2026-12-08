import { createFileRoute, Link } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { BilahLangkah } from '@/components/Langkah'
import { ButtonLink, EmptyState, FoodPhoto, PageHeader, StatusText, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { ACTIVE } from '@/demo/rules'
import { clockFromMs, clockLabel, dayLabel, wibDate } from '@/demo/time'
import type { Order, Tenant } from '@/demo/types'
import { orderNo, rupiah } from '@/lib/format'
import { statusLabel, statusTone } from '@/lib/status'
import { RetryOrderButton } from '@/features/retry'

export const Route = createFileRoute('/pesanan/')({
  component: OrdersPage,
})

function OrdersPage() {
  const state = useDemo()
  const now = useNow(30_000)
  const today = wibDate(now)
  const mine = state.orders.filter((o) => o.buyer === 'pembeli').sort((a, b) => b.createdAt - a.createdAt)
  const active = mine.filter((o) => ACTIVE.has(o.status))
  const past = mine.filter((o) => !ACTIVE.has(o.status))

  if (mine.length === 0) {
    return (
      <>
        <PageHeader pita title="Pesanan" />
        <EmptyState
          title="Belum ada pesanan"
          body="Pesanan yang kamu buat akan muncul di sini, lengkap dengan kode ambilnya."
          action={
            <ButtonLink to="/" variant="primary">
              Pilih tenant
            </ButtonLink>
          }
        />
      </>
    )
  }

  const tenantOf = (o: Order) => state.tenants.find((t) => t.id === o.tenantId)

  // Semua bagian selebar halaman, satu kartu per baris, jadi iPad dan laptop terisi rata tanpa kolom kosong di satu
  // sisi (butir 80).
  return (
    <div className="@container mx-auto max-w-2xl space-y-6 lg:max-w-5xl">
      <PageHeader pita title="Pesanan" />
      {active.length > 0 && (
        <section aria-labelledby="judul-aktif">
          <h2 id="judul-aktif" className="mb-2 px-1 text-lg font-bold">
            Sedang berjalan
          </h2>
          <ul className={`grid grid-cols-1 gap-3 ${active.length > 1 ? '@[48rem]:grid-cols-2 @[48rem]:gap-4' : ''}`}>
            {active.map((o) => (
              <li key={o.id} className="min-w-0">
                <ActiveCard order={o} tenant={tenantOf(o)} today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {past.length === 0 ? (
        <section aria-labelledby="judul-riwayat">
          <h2 id="judul-riwayat" className="mb-2 px-1 text-lg font-bold">
            Riwayat
          </h2>
          <p className="kartu rounded-3xl bg-surface px-5 py-4 text-sm text-muted">Pesanan yang sudah selesai atau batal muncul di sini, lengkap dengan tombol pesan lagi.</p>
        </section>
      ) : (
        <section aria-labelledby="judul-riwayat" className="space-y-4">
          <h2 id="judul-riwayat" className="px-1 text-lg font-bold">
            Riwayat
          </h2>
          {groupByDay(past, today).map(([day, orders]) => (
            <section key={day} aria-label={`Riwayat ${day}`}>
              <h3 className="mb-2 px-1 text-sm font-semibold text-muted">{day}</h3>
              <ul className="space-y-3">
                {orders.map((o) => (
                  <li key={o.id} className="min-w-0">
                    <HistoryCard order={o} tenant={tenantOf(o)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
    </div>
  )
}

// Kartu riwayat seperti daftar transaksi Tokopedia: kepala (jam, nomor, status), isi (foto, tenant, menu), lalu total
// dan tombol pesan lagi. Di layar lebar isi dan total sebaris, jadi kartu selebar halaman tetap terisi. Seluruh kartu
// bisa diketuk untuk membuka rincian; tombol pesan lagi berdiri di atas tautan itu supaya tidak ada tombol di dalam tautan.
function HistoryCard({ order: o, tenant }: { order: Order; tenant?: Tenant }) {
  const isi = o.lines.map((l) => `${l.quantity}x ${l.name}`).join(', ')
  const batal = o.status === 'dibatalkan'
  const bisaUlang = o.status === 'selesai' || batal || o.status === 'kedaluwarsa'
  const uang = (
    <>
      <p className="text-xs text-muted">{batal ? 'Uang kembali' : o.paidAt ? 'Total dibayar' : 'Total'}</p>
      <p className="tabular font-bold">{rupiah(batal ? o.refunded : o.total)}</p>
    </>
  )
  return (
    <article className="kartu @container relative rounded-3xl bg-surface p-4 transition-colors has-[a:hover]:bg-surface-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="tabular truncate text-muted">
          {clockFromMs(o.createdAt)} · {orderNo(o.number)}
        </span>
        <StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>
      </div>
      <div className="mt-3 flex items-start gap-3 @[36rem]:items-center @[36rem]:gap-4">
        <FoodPhoto src={tenant?.photo} kecil className="size-14 @[36rem]:size-16" />
        <div className="min-w-0 flex-1">
          <Link to="/pesanan/$orderId" params={{ orderId: o.id }} className="block truncate font-semibold after:absolute after:inset-0 after:rounded-3xl">
            {tenant?.name}
            <span className="sr-only">
              {' '}
              {orderNo(o.number)}, {statusLabel(o)}
            </span>
          </Link>
          <p className="mt-0.5 line-clamp-2 text-sm text-muted">{isi}</p>
        </div>
        <div className="hidden shrink-0 border-l border-dashed border-line pl-4 text-right @[36rem]:block">{uang}</div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3 border-t border-dashed border-line pt-3 @[36rem]:items-center">
        <div className="min-w-0 @[36rem]:hidden">{uang}</div>
        <span aria-hidden="true" className="hidden items-center gap-1 text-sm font-semibold text-muted @[36rem]:inline-flex">
          Lihat rincian
          <Icon name="kanan" size={16} />
        </span>
        {bisaUlang && (
          <div className="relative z-10 shrink-0">
            <RetryOrderButton order={o} label="Pesan lagi" variant="secondary" small />
          </div>
        )}
      </div>
    </article>
  )
}

// Langkah pesanan yang sudah dibayar, sama dengan bilah langkah di halaman detail pesanan.
const STEPS = ['diterima', 'disiapkan', 'siap'] as const

function ActiveCard({ order: o, tenant, today }: { order: Order; tenant?: Tenant; today: string }) {
  const unpaid = o.status === 'menunggu_bayar'
  const step = STEPS.indexOf(o.status as (typeof STEPS)[number])
  // Pesanan berjalan memakai kartu warna merek seperti Setoran hari ini, supaya terpisah jelas dari riwayat yang putih
  // (butir 21, Usulan, perlu persetujuan).
  return (
    <Link
      to={unpaid ? '/bayar/$orderId' : '/pesanan/$orderId'}
      params={{ orderId: o.id }}
      className="napas kartu on-brand block rounded-3xl bg-brand bg-(image:--brand-shade) p-4 text-on-brand transition-transform active:scale-[0.99]"
    >
      {/* Di bawah 380 px kode ambil turun ke bawah jam ambil supaya nama dan jam tidak terlipat (foto 30 dan 31, pilihan B). */}
      <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 min-[380px]:grid-cols-[auto_minmax(0,1fr)_auto]">
        <FoodPhoto src={tenant?.photo} kecil className="row-span-2 size-14 self-start min-[380px]:row-span-1 min-[380px]:self-center" />
        <span className="min-w-0">
          <span className="block font-semibold">
            {tenant?.name} {orderNo(o.number)}
          </span>
          <span className="tabular block text-sm text-on-brand-muted">
            Ambil {dayLabel(o.pickupDate, today).toLowerCase()} {clockLabel(o.pickupMinutes)}
          </span>
          <span className="block truncate text-sm text-on-brand-muted">{o.lines.map((l) => `${l.quantity}x ${l.name}`).join(', ')}</span>
        </span>
        <span className="col-start-2 mt-2 justify-self-start min-[380px]:col-start-3 min-[380px]:row-start-1 min-[380px]:mt-0">
          {o.pickupCode ? (
            <span className="tabular block rounded-xl bg-kuning px-3 py-1.5 text-lg leading-tight font-extrabold tracking-[0.08em] text-on-kuning">
              <span className="sr-only">Kode ambil </span>
              {o.pickupCode}
            </span>
          ) : (
            <StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>
          )}
        </span>
      </span>
      {!unpaid && step >= 0 && (
        <span className="mt-4 block border-t border-dashed border-white/15 pt-3">
          <BilahLangkah langkah={step} />
          <span className="mt-2 flex items-center justify-between text-sm">
            <span className="font-semibold">{statusLabel(o)}</span>
            <span className="text-on-brand-muted">{o.status === 'siap' ? 'Tunjukkan kode ke penjual' : `Langkah ${step + 1} dari 4`}</span>
          </span>
        </span>
      )}
    </Link>
  )
}

function groupByDay(list: Order[], today: string): [string, Order[]][] {
  const groups = new Map<string, Order[]>()
  for (const o of list) {
    const day = dayLabel(o.pickupDate, today)
    groups.set(day, [...(groups.get(day) ?? []), o])
  }
  return [...groups]
}
