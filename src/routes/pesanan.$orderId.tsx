import { createFileRoute, Link } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { keadaanRuas, Ruas } from '@/components/Langkah'
import { KodeBesar } from '@/components/KodeBesar'
import { SlotPicker, useSlots } from '@/components/SlotPicker'
import { Button, Card, Choice, ChoiceGroup, confirmDialog, Dialog, EmptyState, Field, Notice, PageHeader, StatusText, TextArea, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { reminderOf, replacementsFor } from '@/demo/engine'
import { canBuyerReschedule, paidAmount, pickupMs } from '@/demo/rules'
import { clockFromMs, clockLabel, dayLabel, sisaWaktu, wibDate } from '@/demo/time'
import type { Order, ReportCategory, Tenant } from '@/demo/types'
import { RetryOrderButton } from '@/features/retry'
import { karcisBaru, lupakanKarcis } from '@/lib/arah'
import { errorCode, errorMessage } from '@/lib/errors'
import { isAppleMobile, isInstalled, promptInstall, useInstallPrompt } from '@/lib/install'
import { enableNotifications, notificationPermission } from '@/lib/notify'
import { buatIcs, simpanKeKalender } from '@/lib/kalender'
import { orderNo, rupiah } from '@/lib/format'
import { methodName, methodOf } from '@/lib/metode'
import { statusLabel, statusTone } from '@/lib/status'
import { bunyi } from '@/lib/sound'

export const Route = createFileRoute('/pesanan/$orderId')({
  component: OrderPage,
})

function OrderPage() {
  const { orderId } = Route.useParams()
  const state = useDemo()
  const now = useNow(1000)
  const [error, setError] = useState<string | null>(null)
  const [moving, setMoving] = useState(false)
  const [shared, setShared] = useState<string | null>(null)
  const [reporting, setReporting] = useState(false)
  const [besar, setBesar] = useState(false)
  const qrRef = useRef<HTMLDivElement>(null)
  const [cetak] = useState(() => karcisBaru(orderId))
  useEffect(() => {
    if (cetak) lupakanKarcis()
  }, [cetak])
  const o = state.orders.find((x) => x.id === orderId && x.buyer === 'pembeli')
  if (!o) return <EmptyState title="Pesanan tidak ditemukan" />
  const tenant = state.tenants.find((t) => t.id === o.tenantId)

  const atPickup = pickupMs(o)
  const beforePickup = now < atPickup
  const active = o.status === 'diterima' || o.status === 'disiapkan' || o.status === 'siap'
  const notReadyAtPickup = (o.status === 'diterima' || o.status === 'disiapkan') && !beforePickup
  const canCancelEarly = o.status === 'diterima' && beforePickup
  const finished = o.status === 'selesai' || o.status === 'dibatalkan'
  const today = wibDate(now)

  function act(run: () => void, suara?: () => void) {
    setError(null)
    try {
      run()
      suara?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function cancel(message: string) {
    if (await confirmDialog(message)) act(() => demo.cancel(o!.id), bunyi.batal)
  }

  // Bagikan kode ambil untuk teman yang mengambilkan (PRD B11). Tanpa menu bagikan, teksnya disalin.
  async function share() {
    const text = `Tolong ambilkan pesananku di ${tenant?.name} (${tenant?.kiosk}), ${orderNo(o!.number)} atas nama ${o!.pickupName}, ${dayLabel(o!.pickupDate, today).toLowerCase()} pukul ${clockLabel(o!.pickupMinutes)}. Kode ambil: ${o!.pickupCode}`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Kode ambil Jaminin', text })
        return
      }
      await navigator.clipboard.writeText(text)
      setShared('Teks kode ambil sudah disalin. Tempel di chat untuk temanmu.')
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      setShared(`Salin teks ini untuk temanmu: ${text}`)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 lg:max-w-5xl">
      <PageHeader
        title={`${tenant?.name ?? ''} ${orderNo(o.number)}`}
        back={{ to: '/pesanan', label: 'Semua pesanan' }}
        description={<StatusText tone={statusTone(o)}>{statusLabel(o)}</StatusText>}
      />

      {/* Laptop: tiket, jam, dan langkah status di kiri; rincian, tombol, dan laporan di kanan. */}
      <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
      <div className="min-w-0 space-y-4">

      {o.status === 'menunggu_bayar' && (
        <Notice tone="warn">
          Pesanan ini belum dibayar.{' '}
          <Link to="/bayar/$orderId" params={{ orderId: o.id }} className="inline-flex items-center gap-1 font-semibold underline">
            <Icon name="qr" size={16}/>
            Lanjut bayar
          </Link>
        </Notice>
      )}

      {o.status === 'kedaluwarsa' && (
        <Notice tone="info" title={o.endReason === 'dibatalkan_pembeli' ? 'Dibatalkan sebelum dibayar' : 'Waktu bayar habis'}>
          <p>{o.endReason === 'dibatalkan_pembeli' ? 'Tidak ada biaya.' : 'Jam ambilnya sudah dilepas untuk pembeli lain.'} Isi pesanan ini bisa dipesan lagi.</p>
          <div className="mt-2">
            <RetryOrderButton order={o} label={o.endReason === 'dibatalkan_pembeli' ? 'Pesan lagi' : 'Pilih jam lagi'} />
          </div>
        </Notice>
      )}

      {notReadyAtPickup && (
        <Notice tone="warn" title="Pesanan belum siap di jam ambil">
          <p>Kamu boleh menunggu sebentar, atau membatalkan dengan uang kembali penuh termasuk biaya layanan.</p>
          <Button icon={<Icon name="batal" />} className="mt-2" variant="danger" small onClick={() => void cancel('Batalkan pesanan? Uang kembali penuh termasuk biaya layanan.')}>
            Batalkan, uang kembali penuh
          </Button>
        </Notice>
      )}

      {o.status === 'dibatalkan' && (
        <Notice tone="info" title={`Uang kembali ${rupiah(o.refunded)}`}>
          Pesanan dibatalkan {o.endReason === 'belum_siap_jam_ambil' ? 'karena belum siap di jam ambil' : o.endReason === 'menu_habis' ? 'karena menunya habis' : 'sebelum disiapkan'}. Uang kembali penuh, termasuk
          biaya layanan.
        </Notice>
      )}

      {o.soldOut && <SoldOutPanel order={o} onCancel={() => void cancel('Batalkan seluruh pesanan? Uang kembali penuh termasuk biaya layanan.')} />}

      {cetak && active && <BerhasilBayar total={o.total} metode={methodName(methodOf(o))} tenant={tenant?.name ?? ''} />}

      {active && <InstallNudge />}

      {active && o.pickupCode && (
        <>
        <div className={`tiket-bayang transition-transform duration-(--gerak-kilat) has-[.tiket-tombol:active]:scale-[0.98] ${cetak ? 'karcis-cetak' : ''}`}>
          <div className="tiket grid grid-cols-[minmax(0,1fr)_var(--sobek)] rounded-3xl bg-kuning text-on-kuning [--sobek:7rem] min-[380px]:[--sobek:8.5rem]">
            <div className="min-w-0 p-5">
              <p className="text-sm font-semibold">{o.status === 'siap' ? 'Tunjukkan kode ini ke penjual' : 'Kode ambil'}</p>
              <p data-testid="kode-ambil" className="tabular mt-2 text-[2rem] leading-none font-extrabold tracking-[0.12em] min-[380px]:text-[2.5rem]">
                {o.pickupCode}
              </p>
              <p className="mt-3 text-sm font-semibold">
                {orderNo(o.number)} atas nama {o.pickupName}
              </p>
            </div>
            <div className="flex items-center justify-center p-3">
              {/* Saat diperbesar, kotak QR "terlepas" dari tiket: tempatnya tinggal garis putus-putus. */}
              <div ref={qrRef} className={`relative rounded-xl p-1.5 ${besar ? 'outline-2 -outline-offset-2 outline-on-kuning/30 outline-dashed' : 'bg-white'}`}>
                <QRCodeSVG value={`JMN1:${o.id}:${o.pickupCode}`} size={88} level="M" aria-label={`QR kode ambil ${o.pickupCode}`} className={`size-18 min-[380px]:size-22 ${besar ? 'invisible' : ''}`} />
                <span aria-hidden="true" className={`absolute -right-2 -bottom-2 flex size-7 items-center justify-center rounded-full bg-on-kuning text-kuning shadow-raised transition-opacity duration-(--gerak-cepat) ${besar ? 'opacity-0' : ''}`}>
                  <Icon name="perbesar" size={16} />
                </span>
              </div>
            </div>
            <button type="button" onClick={() => {
                bunyi.kodeBuka()
                setBesar(true)
              }} aria-label="Perbesar kode ambil untuk ditunjukkan ke penjual" className="tiket-tombol absolute inset-0 rounded-3xl" />
          </div>
        </div>
        {besar && tenant && (
          <KodeBesar
            nilai={`JMN1:${o.id}:${o.pickupCode}`}
            kode={o.pickupCode}
            baris={`${orderNo(o.number)} atas nama ${o.pickupName}`}
            jam={`Jam ambil ${dayLabel(o.pickupDate, today).toLowerCase()} ${clockLabel(o.pickupMinutes)}`}
            tempat={`${tenant.name}, ${tenant.kiosk.replace(/^Kantin BINUS @Bekasi, k/, 'K')}`}
            sumber={qrRef}
            onClose={() => setBesar(false)}
          />
        )}
        <Card className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Jam ambil {dayLabel(o.pickupDate, today).toLowerCase()}</p>
              <p className="tabular text-[2rem] leading-tight font-extrabold">{clockLabel(o.pickupMinutes)}</p>
            </div>
            {beforePickup && o.pickupDate === today && (
              <p className="tabular rounded-full bg-surface-2 px-3 py-1 text-sm font-semibold" role="timer">
                {sisaWaktu((atPickup - now) / 1000)}
              </p>
            )}
          </div>
          {o.rescheduledFrom && <p className="text-sm text-muted">Digeser dari {clockLabel(o.rescheduledFrom.minutes)}</p>}
          {tenant && (
            <p className="flex items-start gap-2 text-sm">
              <Icon name="lokasi" size={18} className="mt-0.5 shrink-0 text-muted" />
              <span>
                Ambil di <span className="font-semibold">{tenant.name}</span>, {tenant.kiosk}
              </span>
            </p>
          )}
          {beforePickup && <Pengingat order={o} tenant={tenant} menit={reminderOf(state, o)} now={now} />}
          <div className="baris-tombol">
            <Button small icon={<Icon name="bagikan" />} onClick={() => void share()}>
              Bagikan kode
            </Button>
            {canBuyerReschedule(o) && (
              <Button small icon={<Icon name="geser" />} onClick={() => setMoving(true)}>
                Geser jam ambil
              </Button>
            )}
          </div>
          {shared && (
            <Notice tone="info" onDismiss={() => setShared(null)}>
              {shared}
            </Notice>
          )}
        </Card>
        </>
      )}

      <Timeline order={o} />
      </div>
      <div className="min-w-0 space-y-4">

      <Card className="space-y-4">
        <h2 className="text-lg font-bold">Rincian pesanan</h2>
        <ul className="space-y-2 text-sm">
          {o.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span className="min-w-0">
                <span className="font-semibold">
                  {l.quantity}x {l.name}
                </span>
                {l.options.length > 0 && <span className="block text-muted">{l.options.map((x) => x.name).join(', ')}</span>}
              </span>
              <span className="tabular shrink-0">{rupiah(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-dashed border-line pt-3 text-sm">
          <Row label="Cara makan">{o.dining === 'bungkus' ? 'Bungkus' : 'Makan di sini'}</Row>
          <Row label="Alat makan">{o.cutlery ? 'Minta alat makan' : 'Tidak minta'}</Row>
          <Row label="Atas nama">{o.pickupName}</Row>
          {o.note && <Row label="Catatan">{o.note}</Row>}
          {!active && tenant && <Row label="Tempat ambil">{tenant.kiosk}</Row>}
          <Row label="Dipesan">{`${dayLabel(wibDate(o.createdAt), today)}, ${clockFromMs(o.createdAt)}`}</Row>
          {o.paidAt && <Row label="Bayar dengan">{methodName(methodOf(o))} (simulasi)</Row>}
        </dl>
        <dl className="space-y-1.5 border-t border-dashed border-line pt-3 text-sm">
          <Row label="Subtotal">{rupiah(o.subtotal)}</Row>
          <Row label="Biaya layanan">{rupiah(o.serviceFee)}</Row>
          <div className="flex justify-between gap-3 border-t border-dashed border-line pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd className="tabular">{rupiah(o.status === 'dibatalkan' ? paidAmount(o) : o.total)}</dd>
          </div>
          {o.paidAt && o.refunded > 0 && (
            <>
              <Row label="Dibayar">{rupiah(paidAmount(o))}</Row>
              <div className="flex justify-between gap-3 font-semibold">
                <dt>Uang kembali</dt>
                <dd className="tabular">{rupiah(o.refunded)}</dd>
              </div>
              {o.manualRefunds?.map((r, i) => (
                <p key={i} className="text-muted">
                  {rupiah(r.amount)} dari tim Jaminin: {r.reason}
                </p>
              ))}
            </>
          )}
        </dl>
      </Card>

      {error && <Notice tone="error">{error}</Notice>}

      <div className="baris-tombol">
        {(o.status === 'disiapkan' || o.status === 'siap') && !o.soldOut && (
          <Button
            icon={<Icon name="selesai" />}
            variant={o.status === 'siap' ? 'primary' : 'secondary'}
            full
            onClick={async () => {
              if (await confirmDialog('Pesanan sudah kamu terima dari penjual?')) act(() => demo.confirmReceived(o.id), bunyi.serah)
            }}
          >
            Sudah saya terima
          </Button>
        )}
        {canCancelEarly && (
          <Button icon={<Icon name="batal" />} variant="danger" full onClick={() => void cancel('Batalkan pesanan? Uang kembali penuh termasuk biaya layanan.')}>
            Batalkan pesanan
          </Button>
        )}
      </div>
      {o.status === 'diterima' && beforePickup && (
        <p className="text-sm text-muted">
          Sebelum penjual mulai menyiapkan, pesanan bisa dibatalkan dengan uang kembali penuh{o.rescheduledFrom ? '' : ' atau digeser sekali ke jam lain'}.
        </p>
      )}
      <Reports order={o} />
      {finished ? (
        <div className="baris-tombol">
          <div className="sm:order-2">
            <RetryOrderButton order={o} label="Pesan lagi" />
          </div>
          <Button icon={<Icon name="laporan" />} full onClick={() => setReporting(true)}>
            Laporkan masalah
          </Button>
        </div>
      ) : (
        o.paidAt && (
          <Button icon={<Icon name="laporan" />} full variant="quiet" onClick={() => setReporting(true)}>
            Laporkan masalah
          </Button>
        )
      )}
      {reporting && <ReportDialog order={o} onClose={() => setReporting(false)} />}
      </div>
      </div>
      {moving && <MoveDialog order={o} onClose={() => setMoving(false)} />}
    </div>
  )
}

const CATEGORY: Record<ReportCategory, string> = { pesanan_salah: 'Pesanan salah', uang_belum_kembali: 'Uang belum kembali', lainnya: 'Lainnya' }
const REPORT_STATUS = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai' } as const

// Setelah bayar, pembeli yang belum memasang Jaminin diajak memasang supaya kabar "siap diambil" muncul di HP
// (PRD 11.3). Ajakan bisa ditutup dan tidak muncul lagi.
const NUDGE_KEY = 'jaminin:ajakan-pasang-ditutup'

function InstallNudge() {
  const prompt = useInstallPrompt()
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(NUDGE_KEY) === '1' || isInstalled()
    } catch {
      return isInstalled()
    }
  })
  const apple = isAppleMobile()
  if (hidden || (!apple && !prompt)) return null
  function close() {
    setHidden(true)
    try {
      localStorage.setItem(NUDGE_KEY, '1')
    } catch {
      // Tanpa penyimpanan, ajakan hanya tersembunyi sampai halaman dimuat ulang.
    }
  }
  return (
    <Notice tone="info" title="Pasang Jaminin di HP ini" onDismiss={close}>
      {apple ? (
        <p>
          Supaya kabar "siap diambil" muncul di HP: ketuk <strong>Bagikan</strong> di Safari, lalu <strong>Tambah ke Layar Utama</strong>. Setelah itu nyalakan kabar di halaman Akun.
        </p>
      ) : (
        <Button small className="mt-1" onClick={() => void promptInstall().then(close)}>
          Pasang sekarang
        </Button>
      )}
    </Notice>
  )
}

// Menu habis setelah dibayar: pembeli memilih ganti (sama atau lebih murah), hapus, atau batal (PRD 9).
function SoldOutPanel({ order: o, onCancel }: { order: Order; onCancel: () => void }) {
  const state = useDemo()
  const [error, setError] = useState<string | null>(null)
  function resolve(itemId: string, replacementId: string | null) {
    setError(null)
    try {
      demo.resolveSoldOut(o.id, itemId, replacementId)
    } catch (e) {
      setError(errorMessage(e))
    }
  }
  return (
    <Notice tone="warn" title={`Ada menu yang habis. Pilih sebelum ${clockFromMs(o.soldOut!.deadline)}`}>
      <p>Kalau tidak memilih sampai jam itu, menu yang habis dihapus dan uangnya kembali.</p>
      {o.soldOut!.itemIds.map((itemId) => {
        const line = o.lines.find((l) => l.itemId === itemId)
        if (!line) return null
        const options = replacementsFor(state, o, itemId)
        return (
          <div key={itemId} className="mt-3 space-y-2 rounded-2xl bg-surface p-3.5 text-ink">
            <p className="font-semibold">
              {line.quantity}x {line.name} habis
            </p>
            {options.length > 0 && (
              <div className="space-y-1">
                <p className="text-sm text-muted">Ganti dengan</p>
                <div className="flex flex-wrap gap-2">
                  {options.map((item) => (
                    <Button key={item.id} small onClick={() => resolve(itemId, item.id)}>
                      {item.name}, {rupiah(item.price)}
                      {item.price < line.unitPrice ? ` (kembali ${rupiah((line.unitPrice - item.price) * line.quantity)})` : ''}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <Button small variant="danger" onClick={() => resolve(itemId, null)}>
              Hapus menu ini, uang {rupiah(line.unitPrice * line.quantity)} kembali
            </Button>
          </div>
        )
      })}
      {error && (
        <Notice tone="error" className="mt-2">
          {error}
        </Notice>
      )}
      <Button className="mt-3" small variant="danger" icon={<Icon name="batal" />} onClick={onCancel}>
        Batalkan seluruh pesanan
      </Button>
    </Notice>
  )
}

function Reports({ order: o }: { order: Order }) {
  const state = useDemo()
  const list = state.reports.filter((r) => r.orderId === o.id)
  if (list.length === 0) return null
  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-bold">Laporan</h2>
      {list.map((r) => (
        <div key={r.id} className="space-y-1 border-t border-line-soft pt-3 first:border-t-0 first:pt-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{CATEGORY[r.category]}</p>
            <StatusText tone={r.status === 'selesai' ? 'success' : 'info'}>{REPORT_STATUS[r.status]}</StatusText>
          </div>
          <p className="text-sm">{r.story}</p>
          {r.replies.map((reply, i) => (
            <p key={i} className="rounded-2xl bg-surface-2 p-3 text-sm">
              <span className="font-semibold">Tim Jaminin, {clockFromMs(reply.at)}:</span> {reply.text}
            </p>
          ))}
        </div>
      ))}
    </Card>
  )
}

// Laporan masalah (PRD 8.2): kategori dan cerita. Foto tidak disimpan di demo.
function ReportDialog({ order: o, onClose }: { order: Order; onClose: () => void }) {
  const [category, setCategory] = useState<ReportCategory>('pesanan_salah')
  const [story, setStory] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  return (
    <Dialog open onClose={onClose} title="Laporkan masalah" subtitle={`Pesanan ${orderNo(o.number)}`}>
      {sent ? (
        <div className="space-y-3">
          <Notice tone="success">Laporan terkirim ke tim Jaminin. Balasannya muncul di halaman pesanan ini.</Notice>
          <Button full onClick={onClose}>
            Tutup
          </Button>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            setError(null)
            try {
              demo.createReport(o.id, category, story)
              bunyi.kirim()
              setSent(true)
            } catch (err) {
              setError(errorMessage(err))
            }
          }}
        >
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Masalahnya</legend>
            <ChoiceGroup>
              {(Object.keys(CATEGORY) as ReportCategory[]).map((c) => (
                <Choice key={c} name="kategori" value={c} checked={category === c} onChange={() => setCategory(c)}>
                  {CATEGORY[c]}
                </Choice>
              ))}
            </ChoiceGroup>
          </fieldset>
          <Field label="Ceritakan" hint={`Sisa ${500 - story.length} karakter`} error={error}>
            {(p) => <TextArea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={story} onChange={(e) => setStory(e.target.value.slice(0, 500))} rows={4} />}
          </Field>
          <Button type="submit" variant="primary" full>
            Kirim laporan
          </Button>
        </form>
      )}
    </Dialog>
  )
}

// Geser jam ambil sekali, sebelum disiapkan, ke jam yang masih ada kuotanya (PRD 9).
function MoveDialog({ order: o, onClose }: { order: Order; onClose: () => void }) {
  const state = useDemo()
  const tenant = state.tenants.find((t) => t.id === o.tenantId)!
  const [date, setDate] = useState(o.pickupDate)
  const [picked, setPicked] = useState<number | null>(null)
  const [offer, setOffer] = useState<{ from: number; to: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const maxPrep = Math.max(0, ...o.lines.map((l) => l.prepMinutes))
  const slots = useSlots(tenant, date, maxPrep)
  const isCurrent = (m: number) => date === o.pickupDate && m === o.pickupMinutes
  const open = slots.filter((s) => s.status === 'tersedia' && !isCurrent(s.minutes))
  // Jam yang dipilih bisa penuh atau terlalu dekat selagi dialog terbuka; pilihan itu tidak berlaku lagi.
  const chosen = picked !== null && open.some((s) => s.minutes === picked) ? picked : null

  // Jam penuh tetap bisa diketuk, lalu jam berikutnya yang masih ada dipilihkan, sama seperti di checkout.
  function choose(minutes: number) {
    setError(null)
    const s = slots.find((x) => x.minutes === minutes)
    if (s && s.status !== 'tersedia') {
      const next = open.find((x) => x.minutes > minutes)
      setOffer(next ? { from: minutes, to: next.minutes } : null)
      setPicked(next ? next.minutes : null)
      if (!next)
        setError(
          open.length > 0
            ? `Jam ${clockLabel(minutes)} penuh dan tidak ada jam sesudahnya. Pilih jam yang lebih awal.`
            : `Jam ${clockLabel(minutes)} penuh dan tidak ada jam lain sesudahnya.${date === wibDate(Date.now()) ? ' Coba pilih besok.' : ''}`,
        )
      return
    }
    setOffer(null)
    setPicked(minutes)
  }

  function save() {
    if (chosen === null) return
    setError(null)
    try {
      demo.reschedule(o.id, date, chosen)
      onClose()
    } catch (e) {
      setError(errorMessage(e))
      if (errorCode(e).startsWith('slot_')) setPicked(null)
    }
  }

  return (
    <Dialog open onClose={onClose} title="Geser jam ambil" subtitle={`Sekarang ${clockLabel(o.pickupMinutes)}. Hanya bisa sekali.`}>
      <div className="space-y-3">
        <SlotPicker
          tenant={tenant}
          maxPrep={maxPrep}
          date={date}
          onDateChange={(d) => {
            setDate(d)
            setPicked(null)
            setOffer(null)
            setError(null)
          }}
          value={chosen}
          onChange={choose}
          exclude={{ date: o.pickupDate, minutes: o.pickupMinutes }}
        />
        {offer && chosen === offer.to && (
          <Notice tone="warn">{`Jam ${clockLabel(offer.from)} penuh. Jam berikutnya yang masih ada, ${clockLabel(offer.to)}, sudah dipilih.`}</Notice>
        )}
        {picked !== null && chosen === null && !error && <Notice tone="warn">{`Jam ${clockLabel(picked)} sudah tidak bisa dipilih. Pilih jam lain.`}</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
        <Button variant="primary" full disabled={chosen === null} onClick={save}>
          {chosen === null ? 'Pilih jam baru' : `Geser ke ${clockLabel(chosen)}`}
        </Button>
      </div>
    </Dialog>
  )
}

function Timeline({ order: o }: { order: Order }) {
  const steps: { label: string; at?: number }[] = [
    { label: 'Diterima', at: o.paidAt },
    { label: 'Disiapkan', at: o.preparingAt },
    { label: 'Siap diambil', at: o.readyAt },
    { label: 'Diambil', at: o.completedAt },
  ]
  if (!o.paidAt || o.status === 'dibatalkan') return null
  // Langkah terakhir yang sudah tercapai. Ruas sesudahnya diberi kilau selama pesanan belum diambil.
  const langkah = steps.findLastIndex((s) => s.at)
  return (
    <Card>
      <h2 className="sr-only">Tahap pesanan</h2>
      <ol className="grid grid-cols-4 gap-1.5">
        {steps.map((s, i) => (
          <li key={s.label} className="flex min-w-0 flex-col">
            <Ruas keadaan={keadaanRuas(i, langkah, o.status !== 'selesai')} />
            <span className={`mt-2 block text-xs leading-tight ${s.at ? 'font-semibold text-ink' : 'text-muted'}`}>{s.label}</span>
            <span className="tabular mt-auto block pt-0.5 text-xs text-muted">{s.at ? clockFromMs(s.at) : <span className="sr-only">belum</span>}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  )
}

// Layar berhasil setelah bayar (permintaan 23, Usulan): menyatu di atas detail pesanan seperti GoFood, jadi tidak ada
// layar tambahan yang harus ditutup. Lingkaran dan centang tergambar dulu, lalu karcis kode ambil tercetak di bawahnya.
function BerhasilBayar({ total, metode, tenant }: { total: number; metode: string; tenant: string }) {
  return (
    <section role="status" className="kartu rounded-3xl bg-surface px-5 py-6 text-center">
      <svg aria-hidden="true" viewBox="0 0 64 64" className="berhasil-ikon mx-auto size-18 text-ok" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="27" className="fill-ok-soft stroke-none" />
        <circle cx="32" cy="32" r="27" pathLength="1" className="garis-gambar" style={{ ['--lama' as string]: 'var(--gerak-lambat)' }} />
        <path d="M20.5 33.5l7.5 7.5 15.5-17" pathLength="1" className="garis-gambar" style={{ ['--tunda' as string]: 'var(--gerak-sedang)' }} />
      </svg>
      <h2 className="mt-3 font-display text-2xl leading-tight font-bold">Pembayaran berhasil</h2>
      <p className="tabular mt-1 font-semibold">
        {rupiah(total)} · {metode}
      </p>
      <p className="mx-auto mt-2 max-w-xs text-sm text-pretty text-muted">{tenant} sudah menerima pesananmu. Tunjukkan kode ambil di bawah saat mengambil.</p>
    </section>
  )
}

const PILIHAN_PENGINGAT = [5, 10, 15] as const

// Pengingat per pesanan (permintaan 15). Demo ini tanpa server, jadi pengingat hanya bisa muncul selama Jaminin terbuka;
// tombol Kalender menyimpan jam ambil beserta alarmnya ke kalender HP supaya tetap berbunyi saat Jaminin tertutup.
// Pilihan berbentuk ubin jam seperti pemilih jam ambil (pilihan Haidar, versi C), bukan daftar radio.
function Pengingat({ order, tenant, menit, now }: { order: Order; tenant?: Tenant; menit: number; now: number }) {
  const [buka, setBuka] = useState(false)
  const [izin, setIzin] = useState(notificationPermission())
  const [error, setError] = useState<string | null>(null)
  const atPickup = pickupMs(order)
  const jamIngat = (m: number) => clockLabel(order.pickupMinutes - m)
  const judul = menit === 0 ? 'Pengingat mati' : `${order.reminded ? 'Sudah diingatkan' : 'Ingatkan'} pukul ${jamIngat(menit)}`
  const keterangan = menit === 0 ? 'Pilih waktu pengingat' : `${menit} menit sebelum jam ambil`

  function pilih(m: 0 | 5 | 10 | 15) {
    setError(null)
    try {
      demo.setOrderReminder(order.id, m)
      if (m !== menit) bunyi.pilih()
      setBuka(false)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function kalender() {
    const nama = tenant?.name ?? 'Jaminin'
    simpanKeKalender(
      buatIcs({
        uid: order.id,
        judul: `Ambil pesanan ${nama} ${orderNo(order.number)}`,
        mulaiMs: atPickup,
        menit: 10,
        lokasi: tenant ? `${tenant.name}, ${tenant.kiosk}` : 'Kantin BINUS @Bekasi',
        catatan: `Kode ambil ${order.pickupCode ?? '-'} atas nama ${order.pickupName}.`,
        ingatMenit: menit,
      }),
      `jaminin-${orderNo(order.number).replace('#', '')}.ics`,
    )
  }

  const apple = isAppleMobile()
  const catatan =
    izin === 'granted'
      ? 'Pengingat muncul selama Jaminin terbuka, juga sebagai kabar di perangkat ini.'
      : izin === 'denied'
        ? 'Pengingat muncul selama Jaminin terbuka. Kabar diblokir di pengaturan browser.'
        : izin === 'tidak_didukung' && apple && !isInstalled()
          ? 'Pengingat muncul selama Jaminin terbuka. Pasang Jaminin ke layar utama supaya juga tampil sebagai kabar.'
          : 'Pengingat muncul selama Jaminin terbuka.'

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null)
          setIzin(notificationPermission())
          setBuka(true)
        }}
        className="flex min-h-12 w-full items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2 text-left transition-colors hover:bg-line-soft active:bg-line-soft"
      >
        <Icon name="notifikasi" size={20} className="shrink-0 text-muted" />
        <span className="min-w-0 flex-1">
          <span className="tabular block text-sm font-semibold">{judul}</span>
          <span className="block text-sm text-muted">{keterangan}</span>
        </span>
        <Icon name="kanan" size={18} className="shrink-0 text-muted" />
      </button>
      <Dialog open={buka} onClose={() => setBuka(false)} title="Ingatkan aku" subtitle={`Jam ambil ${clockLabel(order.pickupMinutes)}`}>
        <div role="radiogroup" aria-label="Waktu pengingat" className="grid grid-cols-3 gap-2">
          {PILIHAN_PENGINGAT.map((m) => {
            const pilihan = menit === m
            const lewat = now >= atPickup - m * 60_000 && !pilihan
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={pilihan}
                aria-label={`Pukul ${jamIngat(m)}, ${lewat ? 'sudah lewat' : `${m} menit sebelum jam ambil`}`}
                disabled={lewat}
                onClick={() => pilih(m)}
                className={`flex min-h-18 flex-col items-center justify-center rounded-2xl px-1 py-2 transition-transform duration-(--gerak-kilat) active:scale-[0.97] disabled:cursor-not-allowed ${
                  pilihan ? 'bg-accent text-on-accent shadow-button' : lewat ? 'bg-surface-2 text-muted' : 'bg-surface-2 text-ink hover:bg-line-soft'
                }`}
              >
                <span className={`tabular text-xl font-extrabold ${lewat ? 'line-through decoration-1' : ''}`}>{jamIngat(m)}</span>
                <span className="text-xs font-semibold">{lewat ? 'sudah lewat' : `${m} menit`}</span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          role="radio"
          aria-checked={menit === 0}
          onClick={() => pilih(0)}
          className={`mt-2 min-h-12 w-full rounded-2xl text-sm font-semibold transition-transform duration-(--gerak-kilat) active:scale-[0.97] ${menit === 0 ? 'bg-accent text-on-accent shadow-button' : 'bg-surface-2 text-muted hover:bg-line-soft'}`}
        >
          Jangan ingatkan
        </button>
        <button
          type="button"
          onClick={kalender}
          className="mt-3 flex min-h-12 w-full items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2 text-left transition-colors hover:bg-line-soft active:bg-line-soft"
        >
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-ink">
            <Icon name="kalender" size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Simpan ke Kalender</span>
            <span className="block text-sm text-muted">Berbunyi walau Jaminin ditutup</span>
          </span>
          <Icon name="kanan" size={18} className="shrink-0 text-muted" />
        </button>
        {error && (
          <Notice tone="error" className="mt-3">
            {error}
          </Notice>
        )}
        <div className="mt-4 space-y-3 text-sm text-pretty text-muted">
          <p>{catatan}</p>
          {izin === 'default' && (
            <Button small icon={<Icon name="bunyi" />} onClick={() => void enableNotifications().then(setIzin)}>
              Nyalakan kabar pesanan
            </Button>
          )}
        </div>
      </Dialog>
    </>
  )
}
