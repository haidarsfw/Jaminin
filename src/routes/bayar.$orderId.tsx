import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'
import { Button, ButtonLink, Card, confirmDialog, EmptyState, Notice, PageHeader, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockLabel, dayLabel, mmss, wibDate } from '@/demo/time'
import { brandKey, LogoMetode, logoKey, PilihMetode } from '@/features/metode-bayar'
import { RetryOrderButton } from '@/features/retry'
import { tandaiBerhasil, tandaiKarcis } from '@/lib/arah'
import { errorCode, errorMessage } from '@/lib/errors'
import { rupiah } from '@/lib/format'
import { bunyi } from '@/lib/sound'
import { BANK_NAMES, groupDigits, methodName, methodOf, vaNumber, WALLET_NAMES } from '@/lib/metode'
import type { CardBrand, PayMethod, VaBank, Wallet } from '@/demo/types'

export const Route = createFileRoute('/bayar/$orderId')({
  component: PayPage,
})

// Halaman bayar simulasi: hitung mundur 5 menit, cara bayar sesuai metode (QR, persetujuan dompet, nomor virtual
// account, kartu, PayLater), dan satu tombol yang menggantikan aplikasi bank selama demo di satu perangkat.
function PayPage() {
  const { orderId } = Route.useParams()
  const navigate = useNavigate()
  const state = useDemo()
  const now = useNow(250)
  const [error, setError] = useState<string | null>(null)
  // Selama pindah ke halaman pesanan, layar bayar tetap tampil supaya transisi tidak memotret layar "Pembayaran diterima".
  const [pergi, setPergi] = useState(false)
  // Alasan pembayaran gagal (ditolak di dompet atau kartu ditolak). Pesanan tetap menunggu bayar.
  const [gagal, setGagal] = useState<string | null>(null)
  const [tahap, setTahap] = useState<'awal' | 'setuju'>('awal')
  const [sibuk, setSibuk] = useState(false)
  const [berhasil, setBerhasil] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const o = state.orders.find((x) => x.id === orderId && x.buyer === 'pembeli')
  if (!o) return <EmptyState title="Pesanan tidak ditemukan" />
  const tenant = state.tenants.find((t) => t.id === o.tenantId)

  if (o.paidAt && !pergi) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <Notice tone="success" title="Pembayaran diterima">
          Pesananmu sudah masuk ke {tenant?.name}.
        </Notice>
        <ButtonLink to="/pesanan/$orderId" params={{ orderId: o.id }} variant="primary" full>
          Lihat pesanan
        </ButtonLink>
      </div>
    )
  }

  const secondsLeft = Math.max(0, (o.payDeadline - now) / 1000)
  if (!o.paidAt && (o.status === 'kedaluwarsa' || secondsLeft === 0)) {
    const cancelled = o.endReason === 'dibatalkan_pembeli'
    return (
      <div className="mx-auto max-w-md space-y-4">
        <PageHeader title={cancelled ? 'Pesanan dibatalkan' : 'Waktu bayar habis'} back={{ to: '/pesanan', label: 'Semua pesanan' }} />
        <p className="text-muted">{cancelled ? 'Pesanan dibatalkan sebelum dibayar. Tidak ada biaya.' : 'Jam ambilnya sudah dilepas untuk pembeli lain. Isi pesananmu masih ada dan bisa dipesan lagi.'}</p>
        <RetryOrderButton order={o} label={cancelled ? 'Pesan lagi' : 'Pilih jam lagi'} />
        <ButtonLink to="/tenant/$slug" params={{ slug: tenant?.slug ?? '' }} variant="quiet" full>
          Lihat menu {tenant?.name}
        </ButtonLink>
      </div>
    )
  }

  const urgent = secondsLeft <= 60
  const method = methodOf(o)
  const order = o

  function lunas() {
    setError(null)
    setPergi(true)
    try {
      demo.pay(order.id)
    } catch (e) {
      setPergi(false)
      if (errorCode(e) === 'card_declined') gagalkan('Bank menolak kartu ini (simulasi).')
      else setError(errorMessage(e))
      return
    }
    bunyi.berhasil()
    tandaiKarcis(order.id)
    // Tanda berhasil tampil 1,5 detik di atas layar bayar (butir 78 dan 85), lalu larut ke kode ambil. Ketuk untuk melewatinya.
    setBerhasil(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(keKodeAmbil, 1500)
  }

  function keKodeAmbil() {
    window.clearTimeout(timer.current)
    tandaiBerhasil()
    void navigate({ to: '/pesanan/$orderId', params: { orderId: order.id }, replace: true })
  }

  function gagalkan(alasan: string) {
    bunyi.gagal()
    setGagal(alasan)
  }

  function ganti(m: PayMethod) {
    setError(null)
    setGagal(null)
    setTahap('awal')
    demo.setPayMethod(order.id, m)
  }

  // Metode selain QRIS diberi jeda singkat seperti menunggu jawaban penyedia, supaya terasa diproses.
  function proses(then: () => void) {
    setSibuk(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setSibuk(false)
      then()
    }, 700)
  }

  const label = gagal
    ? 'Coba lagi'
    : method.kind === 'qris'
      ? `Bayar sekarang ${rupiah(o.total)}`
      : method.kind === 'wallet'
        ? tahap === 'setuju'
          ? `Setujui ${rupiah(o.total)}`
          : `Buka ${WALLET_NAMES[method.wallet]}`
        : method.kind === 'va'
          ? 'Saya sudah transfer'
          : method.kind === 'card'
            ? `Bayar ${rupiah(o.total)}`
            : `Setujui PayLater ${rupiah(o.total)}`

  function utama() {
    if (gagal) {
      setGagal(null)
      setTahap('awal')
      return
    }
    if (method.kind === 'qris' || method.kind === 'va') return lunas()
    if (method.kind === 'wallet' && tahap === 'awal') return proses(() => setTahap('setuju'))
    proses(lunas)
  }

  return (
    <div className="mx-auto max-w-md space-y-4 md:max-w-4xl">
      <PageHeader title="Bayar pesanan" description={`${tenant?.name} · ambil ${dayLabel(o.pickupDate, wibDate(now)).toLowerCase()} ${clockLabel(o.pickupMinutes)}`} back={{ to: '/pesanan', label: 'Semua pesanan' }} />
      {/* HP: status, lalu cara bayar, lalu tombol. iPad dan laptop: cara bayar di kiri, status dan tombol di kanan. */}
      <div className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
        <Card className="space-y-5 md:col-start-2 md:row-start-1">
          <div className="space-y-2" role="timer" aria-live="off" aria-label={`Sisa waktu bayar ${mmss(secondsLeft)}`}>
            <div className="flex items-end justify-between gap-3">
              <span>
                <span className="block text-sm text-muted">Sisa waktu bayar</span>{' '}
                <span className={`tabular text-[2rem] leading-tight font-extrabold ${urgent ? 'text-danger' : ''}`}>{mmss(secondsLeft)}</span>
              </span>
              <span className="mb-1 rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold">Simulasi</span>
            </div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-2">
              {/* Mengikuti jam: berkurang rata tiap detik, jadi sengaja di luar token gerak. */}
              <div
                className={`h-full w-full origin-left rounded-full transition-transform duration-1000 ease-linear ${urgent ? 'bg-danger' : 'bg-kuning'}`}
                style={{ transform: `scaleX(${secondsLeft / 300})` }}
              />
            </div>
          </div>
          <div className="border-t border-dashed border-line-soft pt-5 text-center md:text-left">
            <p className="text-sm text-muted">Total bayar</p>
            <p className="tabular mt-1 text-[2.5rem] leading-tight font-extrabold tracking-[-0.02em]">{rupiah(o.total)}</p>
          </div>
        </Card>
        <Card className="md:col-start-1 md:row-span-2 md:row-start-1">
          {gagal ? (
            <Gagal alasan={gagal} />
          ) : method.kind === 'qris' ? (
            <PanelQris kode={o.paymentCode} />
          ) : method.kind === 'wallet' ? (
            <PanelDompet wallet={method.wallet} tahap={tahap} tenant={tenant?.name ?? ''} total={o.total} />
          ) : method.kind === 'va' ? (
            <PanelVa bank={method.bank} nomor={vaNumber(o.paymentCode, method.bank)} />
          ) : method.kind === 'card' ? (
            <PanelKartu brand={method.brand} last4={method.last4} />
          ) : (
            <PanelPaylater total={o.total} now={now} />
          )}
        </Card>
        <div className="space-y-4 md:col-start-2 md:row-start-2">
          <PilihMetode value={method} onPick={ganti} />
          <Button variant="primary" full large className="kilau-tombol" icon={<Icon name={gagal ? 'ulang' : 'bayar'} />} busy={sibuk} busyText={method.kind === 'wallet' && tahap === 'awal' ? `Membuka ${WALLET_NAMES[method.wallet as Wallet]}...` : 'Memproses...'} onClick={utama}>
            {label}
          </Button>
          {method.kind === 'wallet' && tahap === 'setuju' && !gagal && (
            <Button full disabled={sibuk} onClick={() => gagalkan(`Pembayaran ditolak di ${WALLET_NAMES[method.wallet]} (simulasi).`)}>
              Tolak
            </Button>
          )}
          {error && <Notice tone="error">{error}</Notice>}
          <Button
            variant="danger"
            full
            onClick={async () => {
              if (!(await confirmDialog('Batalkan pesanan ini? Belum ada uang yang dibayar.'))) return
              setError(null)
              try {
                demo.cancel(o.id)
                bunyi.batal()
              } catch (e) {
                setError(errorMessage(e))
              }
            }}
          >
            Batalkan pesanan
          </Button>
        </div>
      </div>
      {berhasil && (
        <div role="status" onClick={keKodeAmbil} className="layar-berhasil fixed inset-0 z-[60] flex items-center justify-center bg-canvas px-6">
          <div className="text-center">
            <svg aria-hidden="true" viewBox="0 0 64 64" className="berhasil-ikon mx-auto size-24 text-ok" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="32" cy="32" r="27" className="fill-ok-soft stroke-none" />
              <circle cx="32" cy="32" r="27" pathLength="1" className="garis-gambar" style={{ ['--lama' as string]: 'var(--gerak-lambat)' }} />
              <path d="M20.5 33.5l7.5 7.5 15.5-17" pathLength="1" className="garis-gambar" style={{ ['--tunda' as string]: 'var(--gerak-sedang)' }} />
            </svg>
            <p className="mt-4 font-display text-3xl leading-tight font-bold">Pembayaran berhasil</p>
            <p className="tabular mt-1 text-lg font-semibold">
              {rupiah(o.total)} · {methodName(method)}
            </p>
            <p className="mt-1 text-sm text-muted">Membuka kode ambil</p>
          </div>
        </div>
      )}
    </div>
  )
}

function PanelQris({ kode }: { kode: string }) {
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto w-fit rounded-3xl border border-line-soft bg-white p-4">
        <QRCodeSVG value={`JMNPAY:${kode}`} size={200} level="M" aria-label={`QR simulasi untuk kode bayar ${kode}`} className="lg:size-64" />
      </div>
      <p className="text-sm text-muted">QR simulasi, bukan QRIS sungguhan.</p>
      <div className="rounded-2xl bg-surface-2 p-3">
        <p className="text-sm text-muted">Kode bayar</p>
        <p className="tabular text-[2rem] font-extrabold tracking-[0.18em]">{kode}</p>
      </div>
    </div>
  )
}

function KepalaPanel({ method, judul, isi }: { method: PayMethod; judul: string; isi: string }) {
  return (
    <div className="space-y-3">
      <LogoMetode kunci={logoKey(method)} size="lg" />
      <div>
        <p className="text-lg leading-tight font-bold">{judul}</p>
        <p className="text-sm text-muted">{isi}</p>
      </div>
    </div>
  )
}

function PanelDompet({ wallet, tahap, tenant, total }: { wallet: Wallet; tahap: 'awal' | 'setuju'; tenant: string; total: number }) {
  const nama = WALLET_NAMES[wallet]
  if (tahap === 'awal')
    return (
      <div className="space-y-4">
        <KepalaPanel method={{ kind: 'wallet', wallet }} judul="Dompet digital" isi="Setujui pembayaran di aplikasinya" />
        <p className="text-muted">Di aplikasi asli, kamu akan diarahkan ke {nama} untuk menyetujui pembayaran. Di demo ini, persetujuannya muncul di sini.</p>
      </div>
    )
  return (
    <div className="space-y-4">
      <KepalaPanel method={{ kind: 'wallet', wallet }} judul="Menunggu persetujuanmu" isi="Persetujuan simulasi" />
      <dl className="space-y-1.5 rounded-2xl bg-surface-2 p-4 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="shrink-0 text-muted">Bayar ke</dt>
          <dd className="text-right font-semibold">Jaminin · {tenant}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">Jumlah</dt>
          <dd className="tabular text-xl font-extrabold">{rupiah(total)}</dd>
        </div>
      </dl>
    </div>
  )
}

function PanelVa({ bank: kode, nomor }: { bank: VaBank; nomor: string }) {
  const bank = BANK_NAMES[kode]
  const [tersalin, setTersalin] = useState(false)
  useEffect(() => {
    if (!tersalin) return
    const t = window.setTimeout(() => setTersalin(false), 1500)
    return () => window.clearTimeout(t)
  }, [tersalin])
  return (
    <div className="space-y-4">
      <KepalaPanel method={{ kind: 'va', bank: kode }} judul="Virtual account" isi="Transfer tepat sesuai total" />
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 p-4">
        <span className="min-w-0">
          <span className="block text-sm text-muted">Nomor virtual account</span>
          <span className="tabular block text-xl font-extrabold tracking-wide">{groupDigits(nomor)}</span>
        </span>
        <Button
          small
          onClick={() => {
            void navigator.clipboard?.writeText(nomor).catch(() => {})
            setTersalin(true)
          }}
        >
          {tersalin ? 'Tersalin' : 'Salin'}
        </Button>
      </div>
      <details className="group rounded-2xl bg-surface-2">
        <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 font-semibold">
          Cara bayar lewat m-banking
          <Icon name="bawah" size={20} className="transition-transform group-open:rotate-180" />
        </summary>
        <ol className="list-decimal space-y-1 pr-4 pb-4 pl-9 text-sm text-muted">
          <li>Buka aplikasi m-banking {bank}.</li>
          <li>Pilih Transfer, lalu Virtual Account.</li>
          <li>Tempel nomor di atas dan cek nama tenant.</li>
          <li>Masukkan PIN untuk menyelesaikan.</li>
        </ol>
      </details>
      <details className="group rounded-2xl bg-surface-2">
        <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 font-semibold">
          Cara bayar lewat ATM
          <Icon name="bawah" size={20} className="transition-transform group-open:rotate-180" />
        </summary>
        <ol className="list-decimal space-y-1 pr-4 pb-4 pl-9 text-sm text-muted">
          <li>Masukkan kartu dan PIN di ATM {bank}.</li>
          <li>Pilih Transfer, lalu Virtual Account.</li>
          <li>Masukkan nomor di atas, lalu konfirmasi.</li>
        </ol>
      </details>
    </div>
  )
}

function PanelKartu({ brand, last4 }: { brand: CardBrand; last4: string }) {
  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-[1.586] w-full max-w-[17rem] overflow-hidden rounded-3xl bg-brand bg-(image:--brand-shade) p-5 text-on-brand">
        <LogoMetode kunci={brandKey(brand)} alt={brand} putih />
        <span className="tabular absolute bottom-5 left-5 text-xl font-bold tracking-[0.18em]">•••• {last4}</span>
      </div>
      <p className="text-muted">Kartu tersimpan. Di aplikasi asli, bank bisa meminta kode OTP sebelum pembayaran selesai.</p>
    </div>
  )
}

function PanelPaylater({ total, now }: { total: number; now: number }) {
  const [y, m] = wibDate(now).split('-').map(Number)
  const tempo = new Date(Date.UTC(m === 12 ? y + 1 : y, m % 12, 1))
  const tanggal = tempo.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <div className="space-y-4">
      <KepalaPanel method={{ kind: 'paylater' }} judul="PayLater" isi="Bayar bulan depan" />
      <dl className="space-y-1.5 rounded-2xl bg-surface-2 p-4 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Tagihan</dt>
          <dd className="tabular font-semibold">{rupiah(total)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Jatuh tempo</dt>
          <dd className="font-semibold">{tanggal}</dd>
        </div>
      </dl>
      <p className="text-sm text-muted">Simulasi: tidak ada tagihan sungguhan.</p>
    </div>
  )
}

function Gagal({ alasan }: { alasan: string }) {
  return (
    <div role="alert" className="space-y-3 py-2 text-center">
      <svg aria-hidden="true" viewBox="0 0 64 64" className="mx-auto size-20 text-danger" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <circle cx="32" cy="32" r="26" pathLength="1" className="garis-gambar opacity-30" />
        <path d="M23 23l18 18" pathLength="1" className="garis-gambar" style={{ ['--tunda' as string]: 'var(--gerak-cepat)' }} />
        <path d="M41 23 23 41" pathLength="1" className="garis-gambar" style={{ ['--tunda' as string]: 'var(--gerak-sedang)' }} />
      </svg>
      <h2 className="text-xl font-bold">Pembayaran belum masuk</h2>
      <p className="text-muted">{alasan} Tidak ada uang yang terpotong. Coba lagi atau ganti metode.</p>
    </div>
  )
}
