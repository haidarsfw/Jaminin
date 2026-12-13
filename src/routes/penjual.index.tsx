import { createFileRoute } from '@tanstack/react-router'
import { Icon, type IconName } from '@/components/icons'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { AngkaGulir, Button, confirmDialog, Dialog, EmptyState, Field, FoodPhoto, Input, Notice, Tabs, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { pickupMs } from '@/demo/rules'
import { chatBelumDibaca, chatTerbuka, findByCode } from '@/demo/engine'
import { ChatPesanan, TombolChat } from '@/components/ChatPesanan'
import { PemindaiQr } from '@/components/PemindaiQr'
import { addDays, clockFromMs, clockLabel, wibDate } from '@/demo/time'
import type { Order } from '@/demo/types'
import { prepSummary, useWakeLock } from '@/features/kitchen'
import { useActiveTenant } from '@/features/seller'
import { errorMessage } from '@/lib/errors'
import { geserPapan, namaPapan } from '@/lib/geserPapan'
import { orderNo } from '@/lib/format'
import { bacaQr, type RingkasanQr } from '@/lib/qrPesanan'
import { statusLabel } from '@/lib/status'
import { bunyi } from '@/lib/sound'

export const Route = createFileRoute('/penjual/')({
  component: Board,
})

const FINISHED = new Set(['selesai', 'dibatalkan', 'kedaluwarsa'])

type Kolom = 'perlu' | 'siap' | 'selesai'
type Lembar = 'kode' | 'rekap' | 'selesai'

// Papan pesanan "sekali lihat" (pilihan Haidar, 6 Desember 2026): pesanan dipisah per status, tiap kartu besar dengan
// satu tombol utama, rincian dan langkah lain di lembar Rincian. Kalau isi selebar 48rem atau lebih (iPad mendatar dan
// laptop), Perlu disiapkan dan Siap diambil tampil berdampingan; di bawahnya status dipilih lewat tiga kartu tab.
function Board() {
  const state = useDemo()
  const tenant = useActiveTenant()
  const now = useNow(15_000)
  const today = wibDate(now)
  const [day, setDay] = useState(today)
  const [kolom, setKolom] = useState<Kolom>('perlu')
  const [lembar, setLembar] = useState<Lembar | null>(null)
  const [handover, setHandover] = useState<Order | null>(null)
  const [rincian, setRincian] = useState<string | null>(null)
  const [chat, setChat] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  useWakeLock()

  const orders = useMemo(
    () =>
      state.orders
        .filter((o) => o.tenantId === tenant?.id && o.pickupDate === day && o.paidAt)
        .sort((a, b) => a.pickupMinutes - b.pickupMinutes || (a.number ?? 0) - (b.number ?? 0)),
    [state.orders, tenant?.id, day],
  )
  const perlu = orders.filter((o) => o.status === 'diterima' || o.status === 'disiapkan')
  const siap = orders.filter((o) => o.status === 'siap')
  const finished = orders.filter((o) => FINISHED.has(o.status))
  const prep = prepSummary(orders)
  const portions = prep.reduce((sum, s) => sum + s.portions, 0)
  const detail = rincian ? (orders.find((o) => o.id === rincian) ?? null) : null
  const obrolan = chat ? (orders.find((o) => o.id === chat) ?? null) : null

  if (!tenant) return <EmptyState title="Belum ada tenant" />
  const isToday = day === today

  function act(run: () => void, suara?: () => void) {
    setError(null)
    try {
      run()
      suara?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }
  // Tombol di kartu dan tombol semua per jam memindahkan kartu antarkolom, jadi perubahannya digerakkan.
  const actGeser = (run: () => void, suara?: () => void, naik?: string) => geserPapan(() => act(run, suara), { naik })

  const tabs: { value: Kolom; label: string; count: number }[] = [
    { value: 'perlu', label: 'Perlu disiapkan', count: perlu.length },
    { value: 'siap', label: 'Siap diambil', count: siap.length },
    { value: 'selesai', label: 'Selesai', count: finished.length },
  ]
  const kartuProps = { today: isToday, now, onAct: actGeser, onSerah: setHandover, onRincian: (o: Order) => setRincian(o.id), onChat: (o: Order) => setChat(o.id) }

  return (
    <div className="@container space-y-5">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[1.75rem] font-bold md:text-[2rem]">Pesanan</h1>
        <div className="hidden gap-2.5 @[48rem]:flex">
          <Alat icon="qr" label="Serahkan kode" onClick={() => setLembar('kode')} />
          <Alat icon="masak" label="Rekap masak" sub={<AngkaGulir teks={`${portions} porsi`} nilai={portions} />} onClick={() => setLembar('rekap')} />
          <Alat icon="selesai" label="Selesai" sub={<AngkaGulir teks={String(finished.length)} nilai={finished.length} />} onClick={() => setLembar('selesai')} />
        </div>
        <Tabs
          besar
          label="Hari ambil"
          value={day}
          onChange={(d) => geserPapan(() => setDay(d), { saring: true })}
          items={[
            { value: today, label: 'Hari ini' },
            { value: addDays(today, 1), label: 'Besok' },
          ]}
        />
      </header>

      <div role="group" aria-label="Status pesanan" className="grid grid-cols-3 gap-2.5 @max-[22rem]:gap-2 @[48rem]:hidden">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            aria-pressed={kolom === t.value}
            onClick={() => geserPapan(() => setKolom(t.value), { saring: true })}
            className={`kartu flex min-h-28 flex-col justify-between rounded-3xl p-4 text-left transition-transform active:scale-[0.97] @max-[22rem]:px-3 ${
              kolom === t.value ? 'bg-brand bg-(image:--brand-shade) text-on-brand outline-2 -outline-offset-2 outline-kuning' : 'bg-surface text-ink'
            }`}
          >
            <span className={`text-base leading-tight font-semibold @max-[22rem]:text-sm ${kolom === t.value ? 'text-on-brand-muted' : 'text-muted'}`}>{t.label}</span>
            <span className="tabular mt-2 font-display text-[2.75rem] leading-none font-extrabold">
              <AngkaGulir teks={String(t.count)} nilai={t.count} />
            </span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5 @max-[22rem]:gap-2 @[48rem]:hidden">
        <Alat icon="qr" label="Serahkan kode" onClick={() => setLembar('kode')} />
        <Alat icon="masak" label="Rekap masak" sub={<AngkaGulir teks={`${portions} porsi`} nilai={portions} />} onClick={() => setLembar('rekap')} />
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      <div className={`grid gap-8 @[48rem]:grid-cols-2 @[48rem]:gap-7 ${perlu.length === 0 && siap.length === 0 ? '' : '@[48rem]:items-start'}`}>
        <KolomPesanan
          judul="Perlu disiapkan"
          tampil={kolom === 'perlu'}
          orders={perlu}
          kosong={isToday ? 'Belum ada yang perlu disiapkan' : 'Belum ada pesanan untuk besok'}
          kartu={kartuProps}
          bulk={
            isToday
              ? (list, minutes) => {
                  if (list.length < 2) return null
                  const mulai = list.some((o) => o.status === 'diterima')
                  return (
                    <Button small onClick={() => actGeser(() => demo.setSlot(tenant.id, day, minutes, mulai ? 'disiapkan' : 'siap'), mulai ? bunyi.masak : bunyi.tandaiSiap)}>
                      {mulai ? 'Mulai semua' : 'Siap semua'}
                    </Button>
                  )
                }
              : undefined
          }
        />
        <KolomPesanan judul="Siap diambil" tampil={kolom === 'siap'} orders={siap} kosong="Belum ada yang siap diambil" kartu={kartuProps} siapKolom />
        <section aria-label="Selesai dan batal" className={`${kolom === 'selesai' ? '' : 'hidden'} @[48rem]:hidden`}>
          <DaftarSelesai orders={finished} />
        </section>
      </div>

      <Dialog open={lembar === 'kode'} onClose={() => setLembar(null)} title="Serahkan dengan kode" subtitle="Ketik atau pindai kode pembeli.">
        <SerahKode tenantId={tenant.id} onSelesai={() => setLembar(null)} />
      </Dialog>
      <Dialog open={lembar === 'rekap'} onClose={() => setLembar(null)} title="Rekap masak" subtitle={`${portions} porsi yang belum siap, per jam ambil.`}>
        {prep.length === 0 ? (
          <p className="text-muted">Tidak ada yang perlu dimasak.</p>
        ) : (
          <ul className="space-y-4">
            {prep.map((s) => (
              <li key={s.minutes} className="flex gap-4">
                <span className="jam-lembut tabular h-fit shrink-0 rounded-xl px-3 py-0.5 font-display text-xl font-extrabold">{clockLabel(s.minutes)}</span>
                <ul className="min-w-0 space-y-1 text-lg">
                  {s.lines.map((l) => (
                    <li key={l.label}>
                      <span className="tabular font-extrabold">{l.quantity}x</span> {l.label}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Dialog>
      <Dialog open={lembar === 'selesai'} onClose={() => setLembar(null)} title={`Selesai dan batal (${finished.length})`}>
        <DaftarSelesai orders={finished} />
      </Dialog>
      {detail && (
        <Dialog open onClose={() => setRincian(null)} title={`Pesanan ${orderNo(detail.number)}`} subtitle={`${detail.pickupName} · ${statusLabel(detail)}${detail.paidAt ? ` · masuk ${clockFromMs(detail.paidAt)}` : ''}${detail.rescheduledFrom ? ` · digeser dari ${clockLabel(detail.rescheduledFrom.minutes)}` : ''}`}>
          <Rincian
            order={detail}
            today={isToday}
            foto={(id) => tenant.items.find((i) => i.id === id)?.photo}
            onAct={act}
            onSerah={() => {
              setRincian(null)
              setHandover(detail)
            }}
          />
        </Dialog>
      )}
      {handover && <HandoverDialog order={handover} onClose={() => setHandover(null)} />}
      {obrolan && <ChatPesanan order={obrolan} sebagai="penjual" lawan={obrolan.pickupName} subjudul={`${orderNo(obrolan.number)}, jam ambil ${clockLabel(obrolan.pickupMinutes)}`} onClose={() => setChat(null)} />}
    </div>
  )
}

function Alat({ icon, label, sub, onClick }: { icon?: IconName; label: string; sub?: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 items-center gap-3 rounded-3xl bg-surface-2 px-4 py-3 text-left text-base leading-tight font-bold transition-transform active:scale-[0.97] @max-[22rem]:gap-2.5 @max-[22rem]:px-3 @max-[22rem]:text-[0.9375rem]"
    >
      {icon && (
        <span aria-hidden="true" className="jam-lembut flex size-10 shrink-0 items-center justify-center rounded-xl @max-[22rem]:size-8">
          <Icon name={icon} size={22} />
        </span>
      )}
      <span className="min-w-0">
        {label}
        {sub && <span className="tabular block text-sm font-semibold text-muted">{sub}</span>}
      </span>
    </button>
  )
}

type KartuProps = { today: boolean; now: number; onAct: (run: () => void, suara?: () => void, naik?: string) => void; onSerah: (o: Order) => void; onRincian: (o: Order) => void; onChat: (o: Order) => void }

function KolomPesanan({
  judul,
  tampil,
  orders,
  kosong,
  kartu,
  bulk,
  siapKolom = false,
}: {
  judul: string
  tampil: boolean
  orders: Order[]
  kosong: string
  kartu: KartuProps
  bulk?: (list: Order[], minutes: number) => ReactNode
  siapKolom?: boolean
}) {
  const groups = useMemo(() => {
    const map = new Map<number, Order[]>()
    for (const o of orders) map.set(o.pickupMinutes, [...(map.get(o.pickupMinutes) ?? []), o])
    return [...map.entries()]
  }, [orders])
  const kolom = siapKolom ? 'siap' : 'perlu'
  return (
    <section aria-label={judul} className={`${tampil ? '' : 'hidden'} min-w-0 ${groups.length === 0 ? 'flex-col @[48rem]:flex' : '@[48rem]:block'}`}>
      <h2 className="mb-1 hidden items-center gap-2.5 text-2xl font-bold @[48rem]:flex">
        {judul}
        <span className="tabular rounded-full bg-surface-2 px-3 py-0.5 font-sans text-base text-muted">
          <AngkaGulir teks={String(orders.length)} nilai={orders.length} />
        </span>
      </h2>
      {groups.length === 0 && (
        // Saat kedua kolom kosong, kartunya sama tinggi di layar lebar walau teksnya beda panjang.
        <div data-vt={namaPapan('kosong', kolom)} className="mt-4 grid flex-1">
          <EmptyState title={kosong} body={siapKolom ? 'Pesanan yang ditandai siap menunggu pembeli di sini.' : 'Pesanan yang sudah dibayar muncul di sini dan berbunyi.'} />
        </div>
      )}
      {groups.map(([minutes, list]) => {
        const sisa = sisaWaktu(list[0], kartu.now, kartu.today, siapKolom)
        return (
          <section key={minutes} aria-labelledby={`jam-${judul}-${minutes}`} className="mt-5 first-of-type:mt-4">
            <div data-vt={namaPapan(`jam-${kolom}`, minutes)} className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 id={`jam-${judul}-${minutes}`}>
                <span className="sr-only">Jam ambil </span>
                <span className="jam-lembut tabular inline-block rounded-xl px-3.5 py-0.5 font-display text-[2rem] leading-tight font-extrabold">{clockLabel(minutes)}</span>
              </h3>
              {sisa && <span className={`text-lg font-bold ${sisa.tone}`}>{sisa.label}</span>}
              <span className="ml-auto flex items-center gap-2">
                {bulk?.(list, minutes) ?? <span className="text-base text-muted">{list.length} pesanan</span>}
              </span>
            </div>
            <ul className="grid gap-3.5">
              {list.map((o) => (
                <li key={o.id}>
                  <KartuPesanan order={o} {...kartu} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </section>
  )
}

// Sisa waktu menuju jam ambil, berwarna peringatan di bawah 10 menit dan bahaya kalau lewat (masih perlu disiapkan).
function sisaWaktu(o: Order, now: number, today: boolean, siapKolom: boolean): { label: string; tone: string } | null {
  if (!today) return null
  const sisa = Math.ceil((pickupMs(o) - now) / 60_000)
  if (sisa <= 0) return siapKolom ? { label: 'Waktunya diambil', tone: 'text-ok' } : { label: `Lewat ${-sisa || 1} mnt`, tone: 'text-danger' }
  const label = sisa >= 60 ? `${Math.floor(sisa / 60)} jam ${sisa % 60} mnt lagi` : `${sisa} mnt lagi`
  return { label, tone: siapKolom ? 'text-muted' : sisa <= 10 ? 'text-warn-ink' : 'text-muted' }
}

function KartuPesanan({ order: o, today, now, onAct, onSerah, onRincian, onChat }: { order: Order } & KartuProps) {
  const late = (o.status === 'diterima' || o.status === 'disiapkan') && now >= pickupMs(o)
  // Seperti penanda umur tiket di layar dapur: pesanan yang seharusnya sudah mulai dimasak (jam ambil dikurangi
  // lama menyiapkan menu terlama) diberi tanda, supaya tidak terlambat.
  const prep = Math.max(0, ...o.lines.map((l) => l.prepMinutes))
  const startNow = today && o.status === 'diterima' && !late && now >= pickupMs(o) - prep * 60_000
  // Label hanya untuk yang tidak terbaca dari tab dan tombol: terlambat, waktunya mulai, dan yang sedang dimasak di tab
  // yang sama dengan pesanan yang belum dimulai.
  const chip = late
    ? { label: 'Lewat jam ambil', cls: 'bg-danger-soft text-danger' }
    : startNow
      ? { label: 'Mulai sekarang', cls: 'bg-warn-bg text-warn-ink' }
      : o.status === 'disiapkan'
        ? { label: statusLabel(o), cls: 'bg-surface-2 text-muted' }
        : null
  const bisaChat = chatTerbuka(o)
  const belum = chatBelumDibaca(o, 'penjual')
  const pesanTerakhir = belum > 0 ? o.chat?.at(-1) : undefined
  const next = !today ? null : o.status === 'diterima' ? 'mulai' : o.soldOut ? null : o.status === 'disiapkan' ? 'siap' : o.status === 'siap' ? 'serah' : null
  return (
    <article data-vt={namaPapan('pesanan', o.id)} className="kartu flex flex-col gap-3.5 rounded-[1.75rem] bg-surface p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="tabular font-display text-[2rem] leading-none font-extrabold">{orderNo(o.number)}</p>
        <p className="min-w-0 text-xl font-semibold text-muted">{o.pickupName}</p>
        {chip && <span className={`ml-auto rounded-full px-3 py-1.5 text-sm leading-none font-bold ${chip.cls}`}>{chip.label}</span>}
      </div>
      <ul className="space-y-1 text-[1.375rem] leading-snug font-semibold">
        {o.lines.map((l, i) => (
          <li key={i}>
            <span className="tabular font-extrabold">{l.quantity}x</span> {l.name}
            {l.options.length > 0 && <span className="block text-base font-medium text-muted">{l.options.map((x) => x.name).join(', ')}</span>}
            {o.soldOut?.itemIds.includes(l.itemId) && <span className="block text-base font-semibold text-warn-ink">Habis, menunggu pilihan pembeli</span>}
          </li>
        ))}
      </ul>
      {o.note && <p className="rounded-2xl bg-warn-bg px-4 py-3 text-lg font-bold text-warn-ink">Catatan: {o.note}</p>}
      {/* Pesan pembeli yang belum dibaca terlihat langsung di kartu, seperti pratinjau chat di aplikasi pesan antar. */}
      {pesanTerakhir && (
        <button type="button" onClick={() => onChat(o)} className="flex items-start gap-3 rounded-2xl bg-surface-2 px-4 py-3 text-left transition-transform duration-(--gerak-kilat) active:scale-[0.98]">
          <Icon name="obrolan" size={22} className="mt-0.5 shrink-0 text-muted" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-muted">{belum > 1 ? `${belum} pesan baru dari pembeli` : 'Pesan baru dari pembeli'}</span>
            <span className="line-clamp-2 text-lg leading-snug font-semibold">{pesanTerakhir.text}</span>
          </span>
        </button>
      )}
      {o.soldOut && (
        <p className="rounded-2xl bg-warn-bg px-4 py-3 text-base text-warn-ink">
          Pembeli punya waktu sampai {clockFromMs(o.soldOut.deadline)} untuk memilih. Setelah itu menu yang habis dihapus otomatis.
        </p>
      )}
      {next === 'mulai' && (
        <Button variant="primary" full large icon={<Icon name="masak" />} className="min-h-16 text-xl font-bold" onClick={() => onAct(() => demo.setStatus(o.id, 'disiapkan'), bunyi.masak, namaPapan('pesanan', o.id))}>
          Mulai siapkan
        </Button>
      )}
      {next === 'siap' && (
        <Button variant="primary" full large icon={<Icon name="selesai" />} className="min-h-16 text-xl font-bold" onClick={() => onAct(() => demo.setStatus(o.id, 'siap'), bunyi.tandaiSiap, namaPapan('pesanan', o.id))}>
          Tandai siap
        </Button>
      )}
      {next === 'serah' && (
        <Button variant="primary" full large icon={<Icon name="serahkan" />} className="min-h-16 text-xl font-bold" onClick={() => onSerah(o)}>
          Serahkan
        </Button>
      )}
      {/* Kartu sempit: tombol Chat dan Rincian turun ke baris kedua supaya keterangan tidak terlipat empat baris. */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="min-w-[9rem] flex-1 text-base text-muted">
          {o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'}
          {o.paidAt ? ` · masuk ${clockFromMs(o.paidAt)}` : ''}
        </p>
        <div className="-mr-2 ml-auto flex shrink-0 items-center gap-1">
          {bisaChat && <TombolChat belum={belum} label="Chat" onClick={() => onChat(o)} />}
          <button type="button" onClick={() => onRincian(o)} className="flex min-h-11 shrink-0 items-center gap-1 rounded-full px-2 text-base font-semibold text-ink hover:bg-surface-2">
            Rincian
            <Icon name="kanan" size={18} />
          </button>
        </div>
      </div>
    </article>
  )
}

// Semua yang tidak perlu terlihat setiap saat: data pengambilan, tanda menu habis, dan langkah selain langkah berikutnya.
// Versi kelima 13 Desember (foto Haidar): susunan versi ketiga yang sudah disetujui, tanpa karcis karena penjual butuh
// cepat dibaca, bukan hiasan. Kedalaman dan gaya mengikuti halaman penjual: kartu terangkat, jam dalam pil kuning seperti
// di daftar pesanan, foto menu, dan jumlah porsi tertulis tebal di depan nama menu seperti di kartu pesanan.
function Rincian({ order: o, today, foto, onAct, onSerah }: { order: Order; today: boolean; foto: (itemId: string) => string | undefined; onAct: (run: () => void, suara?: () => void) => void; onSerah: () => void }) {
  const aktif = o.status === 'diterima' || o.status === 'disiapkan'
  const porsi = o.lines.reduce((n, l) => n + l.quantity, 0)
  const bisaTandaiSiap = o.status === 'diterima'
  const ringkas: [string, ReactNode][] = [
    [
      'Jam ambil',
      <span className="jam-lembut tabular rounded-xl px-2.5 py-1 font-display text-2xl leading-none font-extrabold">{clockLabel(o.pickupMinutes)}</span>,
    ],
    ['Cara makan', o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'],
    ['Alat makan', o.cutlery ? 'Minta' : 'Tidak minta'],
  ]
  return (
    <div className="@container">
      <dl className="kartu grid grid-cols-3 divide-x divide-line-soft rounded-2xl bg-surface-2">
        {ringkas.map(([k, v]) => (
          // Label dan isi tiap kolom berada di garis yang sama: isi diberi tinggi tetap, label mengecil di HP 320.
          <div key={k} className="flex min-w-0 flex-col items-center gap-2 px-1.5 py-3.5 text-center">
            <dt className="text-sm text-muted @max-xs:text-[0.8125rem]">{k}</dt>
            <dd className="flex min-h-9 items-center justify-center text-lg leading-tight font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      {o.note && (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-warn-bg px-4 py-3 text-warn-ink">
          <Icon name="obrolan" size={20} className="mt-0.5 shrink-0" />
          <p className="min-w-0 font-semibold text-pretty">
            <span className="sr-only">Catatan pembeli: </span>
            {o.note}
          </p>
        </div>
      )}
      <section aria-label="Menu pesanan" className="kartu mt-3 rounded-2xl bg-surface-2 px-4 pt-3 pb-1">
        <h3 className="flex items-baseline justify-between gap-3 font-semibold">
          Menu
          <span className="tabular text-sm font-normal text-muted">{porsi} porsi</span>
        </h3>
        <ul className="divide-y divide-line-soft">
          {o.lines.map((l, i) => {
            const waiting = o.soldOut?.itemIds.includes(l.itemId)
            return (
              <li key={i} className="flex items-center gap-3 py-3">
                {/* Di HP 320 foto disembunyikan supaya nama menu tetap satu baris. */}
                <FoodPhoto src={foto(l.itemId)} kecil className={`size-12 shrink-0 @max-xs:hidden ${waiting ? 'grayscale' : ''}`} iconSize={20} />
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-bold text-pretty">
                    <span className="tabular">{l.quantity}x</span> {l.name}
                  </span>
                  {l.options.length > 0 && <span className="block text-sm text-muted">{l.options.map((x) => x.name).join(', ')}</span>}
                  {waiting && <span className="block text-sm font-semibold text-warn-ink">Habis, menunggu pilihan pembeli</span>}
                </span>
                {aktif && !waiting && (
                  <Button
                    small
                    variant="garisBahaya"
                    icon={<Icon name="batal" size={18} />}
                    aria-label={`Tandai ${l.name} habis`}
                    className="shrink-0"
                    onClick={async () => {
                      if (await confirmDialog(`Tandai ${l.name} habis? Pembeli diminta memilih ganti, hapus, atau batal, dan menu ini tidak bisa dipesan lagi sampai dibuka di halaman Menu.`))
                        onAct(() => demo.markLineSoldOut(o.id, l.itemId), bunyi.hapus)
                    }}
                  >
                    <span className="@sm:hidden">Habis</span>
                    <span className="hidden @sm:inline">Tandai habis</span>
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </section>
      {today && aktif && !o.soldOut && (
        // Menempel di bawah lembar supaya langkah berikutnya selalu terlihat tanpa menggulir. HP: bertumpuk, tombol utama
        // di atas. Wadah lebar: dua kolom sama besar, tombol utama di kanan.
        <div className="sticky bottom-0 -mx-5 mt-4 -mb-6 border-t border-line-soft bg-surface px-5 pt-4 pb-6 sm:-mx-7 sm:-mb-7 sm:px-7 sm:pb-7">
          <div className={`grid gap-3 ${bisaTandaiSiap ? '@lg:grid-cols-2' : ''}`}>
            <Button full variant="primary" icon={<Icon name="serahkan" />} onClick={onSerah} className="@lg:order-2">
              Langsung serahkan
            </Button>
            {bisaTandaiSiap && (
              <Button full icon={<Icon name="centang" />} onClick={() => onAct(() => demo.setStatus(o.id, 'siap'), bunyi.tandaiSiap)} className="@lg:order-1">
                Langsung tandai siap
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function DaftarSelesai({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <EmptyState title="Belum ada pesanan selesai" />
  return (
    <ul className="kartu divide-y divide-line-soft rounded-3xl bg-surface">
      {orders.map((o) => (
        <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3.5 text-lg">
          <span className="tabular font-semibold">
            {orderNo(o.number)} {o.pickupName} · {clockLabel(o.pickupMinutes)}
          </span>
          {/* Tab ini sudah bernama Selesai, jadi yang ditulis hanya yang berbeda: batal, atau diterima sendiri oleh pembeli. */}
          {(o.status !== 'selesai' || o.completedBy === 'pembeli') && (
            <span className={`text-base ${o.status === 'selesai' ? 'text-muted' : 'text-danger'}`}>{o.completedBy === 'pembeli' ? 'Diterima pembeli' : statusLabel(o)}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

// Cari pesanan dari kode di HP pembeli (diketik atau dipindai dari QR), tampilkan isinya untuk dicocokkan, lalu serahkan.
function SerahKode({ tenantId, onSelesai }: { tenantId: string; onSelesai: () => void }) {
  const state = useDemo()
  const [code, setCode] = useState('')
  const [found, setFound] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<Order | null>(null)
  const [pindai, setPindai] = useState(false)
  // Pesanan dari QR yang tidak ada di perangkat ini: dibuat di HP lain, jadi hanya ringkasannya yang diketahui.
  const [luar, setLuar] = useState<RingkasanQr | null>(null)
  const [luarSelesai, setLuarSelesai] = useState(false)

  function periksa(c: string, o: Order | null) {
    if (o && o.status !== 'selesai' && o.status !== 'dibatalkan') setFound(o)
    else setError(o ? `Pesanan ${orderNo(o.number)} sudah ${statusLabel(o).toLowerCase()}.` : 'Kode ambil itu tidak ada di pesanan hari ini.')
    setCode(c)
  }

  function cari(e: FormEvent) {
    e.preventDefault()
    setError(null)
    periksa(code, findByCode(state, tenantId, code, Date.now()))
  }

  function dariQr(text: string) {
    setPindai(false)
    setError(null)
    const hasil = bacaQr(text)
    if (!hasil) return setError('QR itu bukan kode ambil Jaminin.')
    const r = hasil.ringkasan
    if (r && r.tenantId !== tenantId) {
      const lain = state.tenants.find((t) => t.id === r.tenantId)
      return setError(`QR itu untuk pesanan di ${lain?.name ?? 'tenant lain'}.`)
    }
    const now = Date.now()
    // Nomor pesanan bisa sama di dua perangkat, jadi pesanan di sini harus cocok kodenya juga.
    const sini = state.orders.find((o) => o.id === hasil.id && o.tenantId === tenantId && o.pickupCode === hasil.code) ?? findByCode(state, tenantId, hasil.code, now)
    if (sini || !r) return periksa(hasil.code, sini)
    if (r.date !== wibDate(now)) return setError(`QR itu untuk pesanan tanggal ${r.date}, bukan hari ini.`)
    bunyi.pilih()
    setCode(hasil.code)
    setLuar(r)
  }

  function serah() {
    if (!found) return
    setError(null)
    try {
      demo.handover(found.id, code)
      bunyi.serah()
      setDone(found)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  if (luar)
    return luarSelesai ? (
      <div className="space-y-4">
        <Notice tone="success">
          Pesanan {orderNo(luar.number)} atas nama {luar.name} diserahkan.
        </Notice>
        <Button full large onClick={onSelesai}>
          Tutup
        </Button>
      </div>
    ) : (
      <div className="space-y-4">
        <div className="rounded-2xl bg-surface-2 p-4">
          <p className="tabular font-display text-2xl font-extrabold">
            {orderNo(luar.number)} <span className="font-sans text-lg font-semibold text-muted">{luar.name}</span>
          </p>
          <p className="tabular text-muted">
            Kode {luar.code} · ambil {clockLabel(luar.minutes)}
          </p>
          <ul className="mt-2 space-y-1 text-lg">
            {luar.lines.map((l, i) => (
              <li key={i}>
                <span className="tabular font-bold">{l.quantity}x</span> {l.name}
              </li>
            ))}
          </ul>
        </div>
        <Notice>Pesanan ini dibuat di HP lain. Prototipe ini tanpa server, jadi status di HP pembeli tidak ikut berubah.</Notice>
        <div className="baris-tombol">
          <Button large onClick={() => setLuar(null)}>
            Kode lain
          </Button>
          <Button
            variant="primary"
            large
            icon={<Icon name="serahkan" />}
            onClick={() => {
              bunyi.serah()
              setLuarSelesai(true)
            }}
          >
            Serahkan
          </Button>
        </div>
      </div>
    )
  if (pindai) return <PemindaiQr onHasil={dariQr} onKetik={() => setPindai(false)} />
  if (done)
    return (
      <div className="space-y-4">
        <Notice tone="success">
          Pesanan {orderNo(done.number)} atas nama {done.pickupName} selesai.
        </Notice>
        <Button full large onClick={onSelesai}>
          Tutup
        </Button>
      </div>
    )
  if (found)
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-surface-2 p-4">
          <p className="tabular font-display text-2xl font-extrabold">
            {orderNo(found.number)} <span className="font-sans text-lg font-semibold text-muted">{found.pickupName}</span>
          </p>
          <ul className="mt-2 space-y-1 text-lg">
            {found.lines.map((l, i) => (
              <li key={i}>
                <span className="tabular font-bold">{l.quantity}x</span> {l.name}
              </li>
            ))}
          </ul>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="baris-tombol">
          <Button large onClick={() => setFound(null)}>
            Kode lain
          </Button>
          <Button variant="primary" large icon={<Icon name="serahkan" />} onClick={serah}>
            Serahkan
          </Button>
        </div>
      </div>
    )
  return (
    <form onSubmit={cari} className="space-y-4">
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
      <div className="baris-tombol">
        <Button
          large
          icon={<Icon name="qr" />}
          onClick={() => {
            setError(null)
            setPindai(true)
          }}
        >
          Pindai QR
        </Button>
        <Button icon={<Icon name="cari" />} type="submit" variant="primary" large disabled={code.length !== 4}>
          Cari pesanan
        </Button>
      </div>
    </form>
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
      bunyi.serah()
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
          <Button full large onClick={onClose}>
            Tutup
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-lg">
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
          <Button icon={<Icon name="serahkan" />} type="submit" variant="primary" large full disabled={code.length !== 4}>
            Serahkan
          </Button>
        </form>
      )}
    </Dialog>
  )
}
