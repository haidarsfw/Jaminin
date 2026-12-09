import { createFileRoute } from '@tanstack/react-router'
import { Icon, type IconName } from '@/components/icons'
import { QRCodeSVG } from 'qrcode.react'
import { TombolWa } from '@/components/TombolWa'
import { ChatPesanan, TombolChat } from '@/components/ChatPesanan'
import { waLapor } from '@/lib/bantuan'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { keadaanRuas, Ruas } from '@/components/Langkah'
import { KodeBesar } from '@/components/KodeBesar'
import { RodaJam, useSlots } from '@/components/SlotPicker'
import { Button, ButtonLink, Card, Choice, ChoiceGroup, confirmDialog, Dialog, EmptyState, Field, FoodPhoto, Notice, PageHeader, StatusText, TextArea, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { chatBelumDibaca, chatTerbuka, reminderOf, replacementsFor } from '@/demo/engine'
import { canBuyerReschedule, jamTerdekat, paidAmount, pickupMs, promoLabel } from '@/demo/rules'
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
import { bunyi } from '@/lib/sound'
import { isiQr } from '@/lib/qrPesanan'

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
  const [chat, setChat] = useState(false)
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

  const tiket = active && o.pickupCode
  const kode = isiQr(o)

  return (
    <div className="mx-auto max-w-2xl space-y-4 lg:max-w-5xl">
      <PageHeader
        title={`${tenant?.name ?? ''} ${orderNo(o.number)}`}
        back={{ to: '/pesanan', label: 'Semua pesanan' }}
      />

      {/* Bilah langkah selalu paling atas, di atas tiket, dan selebar halaman di laptop (butir 79). */}
      <Timeline order={o} />

      {/* Laptop: tiket dan tempat ambil (atau ringkasan pesanan yang sudah berakhir) di kiri; rincian dan tombol di kanan.
          Pesanan yang sudah berakhir dibuat sama tinggi supaya tidak berat sebelah (butir 80). */}
      <div className={`space-y-4 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0 ${tiket ? 'lg:items-start' : 'lg:items-stretch'}`}>
        <div className="flex min-w-0 flex-col gap-4">
          {notReadyAtPickup && (
            <Notice tone="warn" title="Pesanan belum siap di jam ambil">
              <p>Kamu boleh menunggu sebentar, atau membatalkan dengan uang kembali penuh termasuk biaya layanan.</p>
              <Button icon={<Icon name="batal" />} className="mt-2" variant="danger" small onClick={() => void cancel('Batalkan pesanan? Uang kembali penuh termasuk biaya layanan.')}>
                Batalkan, uang kembali penuh
              </Button>
            </Notice>
          )}

          {o.soldOut && <SoldOutPanel order={o} onCancel={() => void cancel('Batalkan seluruh pesanan? Uang kembali penuh termasuk biaya layanan.')} />}

          {!active && <RingkasStatus order={o} tenant={tenant} today={today} />}

          {tiket && (
            <>
              <div className={`tiket-bayang transition-transform duration-(--gerak-kilat) has-[.tiket-tombol:active]:scale-[0.98] ${cetak ? 'karcis-cetak' : ''}`}>
                <div className="tiket grid grid-cols-[minmax(0,1fr)_var(--sobek)] rounded-3xl text-on-kuning [--sobek:7rem] min-[380px]:[--sobek:8.5rem]">
                  {/* Tiket memuat kode, jam ambil, dan nama pengambil, jadi terisi rata dari kiri ke kanan (butir 77). */}
                  <div className="@container flex min-w-0 flex-col p-5">
                    <p className="text-sm font-semibold text-on-kuning/75">{o.status === 'siap' ? 'Tunjukkan kode ini ke penjual' : 'Kode ambil'}</p>
                    <p data-testid="kode-ambil" className="tabular mt-1.5 mb-4 font-display text-[2.25rem] leading-none font-extrabold tracking-[0.1em] min-[380px]:text-[2.75rem]">
                      {o.pickupCode}
                    </p>
                    {/* Tiket sempit (HP 320 px): jam ambil dan nama ditumpuk supaya tidak terpotong. */}
                    <dl className="mt-auto grid grid-cols-1 gap-x-3 gap-y-2 border-t border-dashed border-on-kuning/25 pt-3 @[11rem]:grid-cols-2">
                      <div className="min-w-0">
                        <dt className="text-xs font-semibold text-on-kuning/70">Jam ambil</dt>
                        <dd className="tabular text-xl leading-tight font-extrabold">{clockLabel(o.pickupMinutes)}</dd>
                        <dd className="text-xs font-semibold text-on-kuning/75">
                          <span role={beforePickup && o.pickupDate === today ? 'timer' : undefined}>
                            {beforePickup && o.pickupDate === today ? sisaWaktu((atPickup - now) / 1000) : dayLabel(o.pickupDate, today)}
                          </span>
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-xs font-semibold text-on-kuning/70">Atas nama</dt>
                        <dd className="text-xl leading-tight font-extrabold break-words">{o.pickupName}</dd>
                        <dd className="tabular text-xs font-semibold text-on-kuning/75">Pesanan {orderNo(o.number)}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="tiket-potongan flex flex-col items-center justify-center gap-1.5 p-3">
                    {/* Saat diperbesar, kotak QR "terlepas" dari tiket: tempatnya tinggal garis putus-putus. */}
                    <div ref={qrRef} className={`rounded-xl p-1.5 ${besar ? 'outline-2 -outline-offset-2 outline-on-kuning/30 outline-dashed' : 'tiket-qr bg-white'}`}>
                      <QRCodeSVG value={kode} size={88} level="L" aria-label={`QR kode ambil ${o.pickupCode}`} className={`size-18 min-[380px]:size-22 ${besar ? 'invisible' : ''}`} />
                    </div>
                    <p aria-hidden="true" className="text-center text-xs leading-tight font-semibold text-on-kuning/70">Ketuk untuk perbesar</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      bunyi.kodeBuka()
                      setBesar(true)
                    }}
                    aria-label="Perbesar kode ambil untuk ditunjukkan ke penjual"
                    className="tiket-tombol absolute inset-0 rounded-3xl"
                  />
                </div>
              </div>
              {besar && tenant && (
                <KodeBesar
                  nilai={kode}
                  kode={o.pickupCode!}
                  baris={`${orderNo(o.number)} atas nama ${o.pickupName}`}
                  jam={`Jam ambil ${dayLabel(o.pickupDate, today).toLowerCase()} ${clockLabel(o.pickupMinutes)}`}
                  tempat={`${tenant.name}, ${tenant.kiosk.replace(/^Kantin BINUS @Bekasi, k/, 'K')}`}
                  sumber={qrRef}
                  onClose={() => setBesar(false)}
                />
              )}
              <Card className="space-y-4">
                {tenant && (
                  <div className="flex items-center gap-3">
                    <FoodPhoto src={tenant.photo} kecil className="size-12" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-muted">Ambil di</p>
                      <p className="font-semibold">{tenant.name}</p>
                      <p className="flex items-start gap-1 text-sm text-muted">
                        <Icon name="lokasi" size={16} className="mt-0.5 shrink-0" />
                        <span>{tenant.kiosk}</span>
                      </p>
                    </div>
                  </div>
                )}
                {o.rescheduledFrom && <p className="text-sm text-muted">Jam ambil digeser dari {clockLabel(o.rescheduledFrom.minutes)}.</p>}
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
                  {chatTerbuka(o) && <TombolChat belum={chatBelumDibaca(o, 'pembeli')} label="Chat penjual" onClick={() => setChat(true)} />}
                </div>
                {shared && (
                  <Notice tone="info" onDismiss={() => setShared(null)}>
                    {shared}
                  </Notice>
                )}
              </Card>
            </>
          )}

          {active && <InstallNudge />}
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card className={`flex flex-col gap-4 ${tiket ? '' : 'lg:flex-1'}`}>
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
              {/* Nama pengambil sudah ada di tiket, dan tempat ambil sudah ada di kartu ringkasan pesanan yang berakhir. */}
              {!tiket && <Row label="Atas nama">{o.pickupName}</Row>}
              {o.note && <Row label="Catatan">{o.note}</Row>}
              <Row label="Dipesan">{`${dayLabel(wibDate(o.createdAt), today)}, ${clockFromMs(o.createdAt)}`}</Row>
              {o.paidAt && <Row label="Bayar dengan">{methodName(methodOf(o))} (simulasi)</Row>}
            </dl>
            {/* Kalau kartu ini direntang setinggi ringkasan di sebelahnya, jumlah uang turun ke dasar seperti struk. */}
            <dl className="mt-auto space-y-1.5 border-t border-dashed border-line pt-3 text-sm">
              <Row label="Subtotal">{rupiah(o.subtotal)}</Row>
              {o.promo && o.discount ? <Row label={`Promo jam sepi (${promoLabel(o.promo)})`}>{`\u2212${rupiah(o.discount)}`}</Row> : null}
              <Row label="Biaya layanan">{rupiah(o.serviceFee)}</Row>
              {o.packagingFee ? <Row label="Biaya bungkus">{rupiah(o.packagingFee)}</Row> : null}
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

          {((o.status === 'disiapkan' || o.status === 'siap') && !o.soldOut) || canCancelEarly ? (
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
          ) : null}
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
      {chat && <ChatPesanan order={o} sebagai="pembeli" lawan={tenant?.name ?? 'penjual'} subjudul={`${orderNo(o.number)} atas nama ${o.pickupName}`} onClose={() => setChat(false)} />}
    </div>
  )
}

// Ringkasan pesanan yang belum berjalan atau sudah berakhir: foto tenant, status besar, uang kembali, dan tempat ambil.
// Mengisi kolom kiri di laptop supaya halaman tidak kosong sebelah (butir 80).
function RingkasStatus({ order: o, tenant, today }: { order: Order; tenant?: Tenant; today: string }) {
  const saat = (ms?: number) => (ms ? `${dayLabel(wibDate(ms), today)}, ${clockFromMs(ms)}` : '')
  const isi: { ikon: IconName; nada: string; judul: string; waktu?: string; sorot?: string; teks: ReactNode; aksi?: ReactNode } =
    o.status === 'selesai'
      ? {
          ikon: 'selesai',
          nada: 'bg-ok-soft text-ok',
          judul: 'Pesanan sudah diambil',
          waktu: o.completedAt ? saat(o.completedAt) : undefined,
          sorot: `${rupiah(paidAmount(o))} · ${methodName(methodOf(o))}`,
          teks: o.refunded > 0 ? `Uang kembali ${rupiah(o.refunded)} sudah dikirim.` : 'Selamat menikmati. Isi pesanan ini bisa dipesan lagi dengan satu ketukan.',
        }
      : o.status === 'dibatalkan'
        ? {
            ikon: 'batal',
            nada: 'bg-danger-soft text-danger',
            judul: 'Pesanan dibatalkan',
            waktu: o.cancelledAt ? saat(o.cancelledAt) : undefined,
            sorot: `Uang kembali ${rupiah(o.refunded)}`,
            teks: `${o.endReason === 'belum_siap_jam_ambil' ? 'Belum siap di jam ambil.' : o.endReason === 'menu_habis' ? 'Menunya habis.' : 'Sebelum penjual mulai menyiapkan.'} Seluruh pembayaran, termasuk biaya layanan, masuk lagi ke ${methodName(methodOf(o))} (simulasi).`,
          }
        : o.status === 'kedaluwarsa'
          ? {
              ikon: 'jam',
              nada: 'bg-surface-2 text-muted',
              judul: o.endReason === 'dibatalkan_pembeli' ? 'Dibatalkan sebelum dibayar' : 'Waktu bayar habis',
              teks: `${o.endReason === 'dibatalkan_pembeli' ? 'Tidak ada biaya.' : 'Jam ambilnya sudah dilepas untuk pembeli lain.'} Isi pesanan ini bisa dipesan lagi.`,
              aksi: <RetryOrderButton order={o} label={o.endReason === 'dibatalkan_pembeli' ? 'Pesan lagi' : 'Pilih jam lagi'} />,
            }
          : {
              ikon: 'bayar',
              nada: 'bg-warn-bg text-warn-ink',
              judul: 'Belum dibayar',
              waktu: `Bayar sebelum ${clockFromMs(o.payDeadline)}`,
              teks: 'Pesanan baru dikirim ke penjual setelah dibayar.',
              aksi: (
                <ButtonLink to="/bayar/$orderId" params={{ orderId: o.id }} variant="primary" full icon={<Icon name="qr" />}>
                  Lanjut bayar
                </ButtonLink>
              ),
            }
  return (
    <section aria-label="Ringkasan pesanan" className="kartu flex flex-col overflow-hidden rounded-3xl bg-surface lg:flex-1">
      <FoodPhoto src={tenant?.photo} className="aspect-[5/2] w-full !rounded-none !outline-0 lg:aspect-[2/1]" iconSize={40} />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className={`flex size-12 shrink-0 items-center justify-center rounded-full ${isi.nada}`}>
            <Icon name={isi.ikon} size={26} />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl leading-tight font-bold">{isi.judul}</h2>
            {isi.waktu && <p className="tabular mt-0.5 text-sm text-muted">{isi.waktu}</p>}
          </div>
        </div>
        {isi.sorot && <p className="tabular font-display text-2xl leading-tight font-bold">{isi.sorot}</p>}
        <p className="text-sm text-pretty text-muted">{isi.teks}</p>
        {isi.aksi}
        {tenant && (
          <p className="mt-auto flex items-start gap-2 border-t border-dashed border-line pt-3 text-sm">
            <Icon name="lokasi" size={18} className="mt-0.5 shrink-0 text-muted" />
            <span>
              <span className="font-semibold">{tenant.name}</span>, {tenant.kiosk}
            </span>
          </p>
        )}
      </div>
    </section>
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
  const tenant = useDemo().tenants.find((t) => t.id === o.tenantId)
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
          <p className="pt-1 text-center text-sm text-muted">Perlu jawaban cepat?</p>
          <TombolWa teks={waLapor(o.pickupCode ?? orderNo(o.number), tenant?.name ?? 'tenant')} label="Chat tim Jaminin di WhatsApp" />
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
  const [error, setError] = useState<string | null>(null)
  const maxPrep = Math.max(0, ...o.lines.map((l) => l.prepMinutes))
  const slots = useSlots(tenant, date, maxPrep)
  const current = date === o.pickupDate ? o.pickupMinutes : undefined
  // Jam terdekat sesudah jam ambil sekarang langsung terpilih. Kalau jam pilihan pembeli penuh atau terlewat selagi
  // dialog terbuka, jam terdekat sesudahnya yang dipilihkan dan pergeserannya diberitahukan.
  const chosen = jamTerdekat(slots, picked ?? current ?? null, current)
  const lepas = picked !== null && chosen !== picked ? slots.find((s) => s.minutes === picked) : undefined
  const today = wibDate(useNow(5_000))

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
      <div className="space-y-4">
        <RodaJam
          tenant={tenant}
          maxPrep={maxPrep}
          date={date}
          onDateChange={(d) => {
            setDate(d)
            setPicked(null)
            setError(null)
          }}
          value={chosen}
          onChange={(m) => {
            setError(null)
            setPicked(m)
          }}
          exclude={{ date: o.pickupDate, minutes: o.pickupMinutes }}
        />
        {lepas && chosen !== null && (
          <Notice tone="warn">
            {lepas.status === 'penuh'
              ? `Jam ${clockLabel(lepas.minutes)} baru saja penuh. Jam ${clockLabel(chosen)} sudah dipilih.`
              : `Jam ${clockLabel(lepas.minutes)} terlalu mepet, pesananmu tidak sempat disiapkan. Jam ${clockLabel(chosen)} sudah dipilih.`}
          </Notice>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <Button variant="primary" full large disabled={chosen === null} onClick={save}>
          {chosen === null ? 'Tidak ada jam tersisa' : `Geser ke ${date === today ? '' : 'besok '}${clockLabel(chosen)}`}
        </Button>
      </div>
    </Dialog>
  )
}

// Satu kalimat per langkah yang tidak mengulang teks lain di halaman (tiket sudah bilang tunjukkan kode, bagian bawah
// sudah menjelaskan batal dan geser jam).
const KETERANGAN_LANGKAH = ['Pesanan sudah masuk ke penjual.', 'Penjual sedang menyiapkan pesananmu.', 'Pesanan sudah menunggu di kios.']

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
      {/* Pesanan yang sudah diambil diberi judul oleh kartu ringkasan di bawahnya, jadi di sini cukup bilahnya. */}
      {o.status !== 'selesai' && (
        <>
          <p className="font-bold">{steps[langkah]?.label}</p>
          <p className="mb-3 text-sm text-pretty text-muted">{KETERANGAN_LANGKAH[langkah]}</p>
        </>
      )}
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
      if (m !== menit) bunyi.pilihJam()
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
