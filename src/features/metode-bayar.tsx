import { useId, useState, type ReactNode } from 'react'
import { Icon } from '@/components/icons'
import { Button, Dialog, Field, Input, Notice } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import type { CardBrand, PayMethod } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { BANK_NAMES, BANKS, cardBrand, checkCard, formatCardNumber, formatExpiry, HINT_DOMPET, HINT_VA, methodHint, methodName, sameMethod, WALLET_NAMES, WALLETS, type CardCheck } from '@/lib/metode'
import { bunyi } from '@/lib/sound'

// Pilih metode bayar simulasi (Baymard: dikelompokkan, yang paling umum di atas dan terpilih bawaan).
// Satu ketukan memilih lalu lembar menutup sendiri, seperti GoFood.

// Logo resmi di public/logo-bayar: Wikimedia Commons (domain publik atau CC0), pedoman merek ShopeePay (ShopeePay dan SPayLater),
// serta situs resmi Kredivo, Akulaku, dan Atome.
// r: rasio lebar banding tinggi setelah ruang kosong dipotong. tinta: bagian kotak logo yang berwarna, diukur dari berkasnya.
const LOGO = {
  qris: { r: 2.63, tinta: 0.43 },
  gopay: { r: 4.63, tinta: 0.38 },
  ovo: { r: 3.21, tinta: 0.38 },
  dana: { r: 3.5, tinta: 0.35 },
  shopeepay: { r: 2.45, tinta: 0.35 },
  bca: { r: 3.19, tinta: 0.45 },
  mandiri: { r: 3.43, tinta: 0.29 },
  bni: { r: 3.45, tinta: 0.47 },
  bri: { r: 4.25, tinta: 0.33 },
  visa: { r: 3.09, tinta: 0.48 },
  mastercard: { r: 1.62, tinta: 0.8 },
  jcb: { r: 1.3, tinta: 0.55 },
  amex: { r: 1, tinta: 0.96 },
  spaylater: { r: 5.14, tinta: 0.26 },
  kredivo: { r: 3.03, tinta: 0.32 },
  akulaku: { r: 4.62, tinta: 0.27 },
  atome: { r: 5.29, tinta: 0.33 },
}
type LogoKey = keyof typeof LOGO
const CARD_BRANDS: CardBrand[] = ['Visa', 'Mastercard', 'JCB', 'Amex']
// Layanan PayLater yang ditampilkan di bawah nama, sebanyak merek kartu (usulan, perlu persetujuan: Atome menggantikan GoPayLater
// karena berkas logo resmi GoPayLater tidak tersedia).
const PAYLATER: LogoKey[] = ['spaylater', 'kredivo', 'akulaku', 'atome']

export function logoKey(m: PayMethod): LogoKey | null {
  switch (m.kind) {
    case 'qris':
      return 'qris'
    case 'wallet':
      return m.wallet
    case 'va':
      return m.bank
    case 'card':
      return brandKey(m.brand)
    default:
      return null
  }
}

export function brandKey(b: CardBrand): LogoKey {
  return b.toLowerCase() as LogoKey
}

// Logo yang bagian gelapnya tidak terbaca di latar gelap punya versi putih ({kunci}-gelap.svg).
const PUNYA_GELAP = new Set<LogoKey>(['qris', 'gopay', 'ovo', 'bca', 'mandiri', 'bni', 'bri', 'visa', 'atome'])

// Ukuran optik: luas logo dikali akar kepadatan tintanya dibuat sama (luas), lalu dibatasi kotak w x h.
// Dengan begitu logo yang lebar atau padat seperti OVO dan BCA tidak terasa lebih besar dari GoPay atau DANA.
const UKURAN = {
  xs: { w: 56, h: 14, luas: 290, ikon: 14 },
  sm: { w: 52, h: 20, luas: 333, ikon: 18 },
  md: { w: 64, h: 24, luas: 480, ikon: 22 },
  lg: { w: 92, h: 34, luas: 960, ikon: 28 },
}

// putih: selalu versi putih, untuk latar yang gelap di kedua tema seperti kartu bernuansa merek.
// rata: logo ditaruh di tengah kotak selebar tetap, supaya logo sebaris rapi dan teks sesudahnya sejajar antarbaris.
// susut: logo boleh mengecil seimbang kalau barisnya tidak muat, misalnya empat logo PayLater di HP 360 px.
export function LogoMetode({ kunci, size = 'md', alt = '', putih = false, rata = false, susut = false }: { kunci: LogoKey | null; size?: keyof typeof UKURAN; alt?: string; putih?: boolean; rata?: boolean; susut?: boolean }) {
  const u = UKURAN[size]
  const kotak = rata ? { width: u.w, height: u.h } : undefined
  const tengah = rata ? 'justify-center' : ''
  if (!kunci)
    return (
      <span aria-hidden="true" style={kotak} className={`flex shrink-0 items-center text-ink ${tengah}`}>
        <Icon name="kalender" size={u.ikon} />
      </span>
    )
  const { r, tinta } = LOGO[kunci]
  const w = Math.min(u.w, u.h * r, Math.sqrt((u.luas * r) / Math.sqrt(tinta)))
  const gelap = PUNYA_GELAP.has(kunci)
  const img = (src: string, className?: string) => (
    <img src={src} alt={alt} width={Math.round(w)} height={Math.round(w / r)} className={[susut && 'h-auto max-w-full', className].filter(Boolean).join(' ') || undefined} decoding="async" draggable={false} />
  )
  return (
    <span aria-hidden={alt ? undefined : true} style={kotak} className={`flex items-center ${susut ? 'min-w-0' : 'shrink-0'} ${tengah}`}>
      {gelap && putih ? (
        img(`/logo-bayar/${kunci}-gelap.svg`)
      ) : (
        <>
          {img(`/logo-bayar/${kunci}.svg`, gelap ? 'dark:hidden' : undefined)}
          {gelap && img(`/logo-bayar/${kunci}-gelap.svg`, 'hidden dark:block')}
        </>
      )}
    </span>
  )
}

export function MetodeSheet({ open, onClose, value, onPick }: { open: boolean; onClose: () => void; value: PayMethod; onPick: (m: PayMethod) => void }) {
  const state = useDemo()
  const cards = state.profile.cards ?? []
  const [view, setView] = useState<'daftar' | 'kartu'>('daftar')
  const [error, setError] = useState<string | null>(null)
  const name = useId()

  function pick(m: PayMethod) {
    setError(null)
    try {
      onPick(m)
      // Jeda singkat supaya titik pilihan sempat terisi sebelum lembar turun.
      window.setTimeout(onClose, 160)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function close() {
    setView('daftar')
    setError(null)
    onClose()
  }

  const row = (m: PayMethod, extra?: ReactNode) => (
    <MetodeRow key={methodName(m)} name={name} method={m} checked={sameMethod(m, value)} onPick={pick} extra={extra} />
  )

  return (
    <Dialog open={open} onClose={close} title={view === 'kartu' ? 'Tambah kartu' : 'Metode pembayaran'} subtitle="Simulasi, tidak ada uang yang ditarik">
      {view === 'kartu' ? (
        <TambahKartu
          onBatal={() => setView('daftar')}
          onSimpan={(m) => {
            setView('daftar')
            pick(m)
          }}
        />
      ) : (
        <div role="radiogroup" aria-label="Metode pembayaran" className="space-y-6 pt-1">
          {error && <Notice tone="error">{error}</Notice>}
          <Kelompok judul="Disarankan">{row({ kind: 'qris' })}</Kelompok>
          <Kelompok judul="Dompet digital" keterangan={HINT_DOMPET}>{WALLETS.map((w) => row({ kind: 'wallet', wallet: w }))}</Kelompok>
          <Kelompok judul="Virtual account" keterangan={HINT_VA}>{BANKS.map((b) => row({ kind: 'va', bank: b }))}</Kelompok>
          <Kelompok judul="Kartu debit atau kredit">
            {cards.map((c) =>
              row(
                { kind: 'card', cardId: c.id, brand: c.brand, last4: c.last4 },
                <button
                  type="button"
                  onClick={() => {
                    demo.removeCard(c.id)
                    bunyi.hapus()
                  }}
                  aria-label={`Hapus ${c.brand} •••• ${c.last4}`}
                  className="mr-1 flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line-soft hover:text-danger"
                >
                  <Icon name="hapus" size={20} />
                </button>,
              ),
            )}
            <button type="button" onClick={() => setView('kartu')} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-line-soft/60">
              <span aria-hidden="true" className="flex w-16 shrink-0 justify-center">
                <span className="flex h-8 w-12 items-center justify-center rounded-lg border-2 border-dashed border-line text-muted">
                  <Icon name="tambah" size={18} />
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Tambah kartu</span>
                <LogoBaris kunci={CARD_BRANDS.map(brandKey)} />
              </span>
            </button>
          </Kelompok>
          <Kelompok judul="Bayar nanti">{row({ kind: 'paylater' })}</Kelompok>
        </div>
      )}
    </Dialog>
  )
}

function LogoBaris({ kunci }: { kunci: LogoKey[] }) {
  return (
    <span className="mt-1.5 flex items-center gap-2">
      {kunci.map((k) => (
        <LogoMetode key={k} kunci={k} size="xs" susut />
      ))}
    </span>
  )
}

// Keterangan yang sama untuk semua isi kelompok ditulis sekali di judul, bukan diulang di tiap baris.
function Kelompok({ judul, keterangan, children }: { judul: string; keterangan?: string; children: ReactNode }) {
  return (
    <section aria-label={judul}>
      <div className="mb-2.5 px-1">
        <h3 className="font-semibold">{judul}</h3>
        {keterangan && <p className="text-sm text-muted">{keterangan}</p>}
      </div>
      <div className="divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface-2">{children}</div>
    </section>
  )
}

// Logo di slot selebar sama supaya nama di semua baris mulai dari garis yang sama.
// Padding kiri dan kanan sama (16px) supaya titik pilihan tidak mepet ke tepi.
function MetodeRow({ name, method, checked, onPick, extra }: { name: string; method: PayMethod; checked: boolean; onPick: (m: PayMethod) => void; extra?: ReactNode }) {
  const nama = method.kind === 'wallet' ? WALLET_NAMES[method.wallet] : method.kind === 'va' ? BANK_NAMES[method.bank] : methodName(method)
  const keterangan = method.kind === 'qris' ? methodHint(method) : null
  return (
    <div className={`flex items-center transition-colors ${checked ? 'bg-[color-mix(in_srgb,var(--c-kuning)_16%,transparent)] dark:bg-[color-mix(in_srgb,var(--c-kuning)_10%,transparent)]' : ''}`}>
      <label
        className={`flex min-h-15 min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 pl-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent ${extra ? 'pr-2' : 'pr-4'}`}
      >
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={() => {
            bunyi.pilih()
            onPick(method)
          }}
          className="peer sr-only"
        />
        <LogoMetode kunci={logoKey(method)} rata />
        <span className="min-w-0 flex-1">
          <span className={`block font-semibold ${method.kind === 'card' ? 'tabular' : ''}`}>{nama}</span>
          {keterangan && <span className="block text-sm text-muted">{keterangan}</span>}
          {method.kind === 'paylater' && <LogoBaris kunci={PAYLATER} />}
        </span>
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-line peer-checked:border-brand dark:peer-checked:border-kuning [&>span]:scale-50 [&>span]:opacity-0 peer-checked:[&>span]:scale-100 peer-checked:[&>span]:opacity-100"
        >
          <span className="size-3 rounded-full bg-brand transition-[scale,opacity] duration-(--gerak-kilat) dark:bg-kuning" />
        </span>
      </label>
      {extra}
    </div>
  )
}

function TambahKartu({ onBatal, onSimpan }: { onBatal: () => void; onSimpan: (m: PayMethod) => void }) {
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  // Galat per kolom baru ditampilkan setelah kolom ditinggalkan atau tombol simpan diketuk.
  const [touched, setTouched] = useState<Record<keyof CardCheck, boolean>>({ number: false, expiry: false, cvc: false })
  const [error, setError] = useState<string | null>(null)
  const check = checkCard(number, expiry, cvc, new Date())
  const brand = cardBrand(number)
  const show = (k: keyof CardCheck) => (touched[k] ? check[k] : undefined)

  function simpan() {
    setTouched({ number: true, expiry: true, cvc: true })
    if (check.number || check.expiry || check.cvc || !brand) return
    try {
      const card = demo.addCard(brand, number.replace(/\D/g, '').slice(-4))
      bunyi.kirim()
      onSimpan({ kind: 'card', cardId: card.id, brand: card.brand, last4: card.last4 })
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <form
      noValidate
      className="space-y-4 pt-1"
      onSubmit={(e) => {
        e.preventDefault()
        simpan()
      }}
    >
      <Field label="Nomor kartu" error={show('number')} hint="Kartu uji: 4242 4242 4242 4242 berhasil, 4000 0000 0000 0002 ditolak.">
        {(p) => (
          <span className="relative block">
            <Input
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="0000 0000 0000 0000"
              value={number}
              onChange={(e) => setNumber(formatCardNumber(e.target.value))}
              onBlur={() => number && setTouched((t) => ({ ...t, number: true }))}
              className="tabular pr-16 tracking-wide"
            />
            {brand && (
              <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2">
                <LogoMetode kunci={brandKey(brand)} size="sm" alt={brand} />
              </span>
            )}
          </span>
        )}
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Masa berlaku" error={show('expiry')}>
          {(p) => (
            <Input
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="BB/TT"
              value={expiry}
              onChange={(e) => setExpiry((prev) => formatExpiry(e.target.value, prev))}
              onBlur={() => expiry && setTouched((t) => ({ ...t, expiry: true }))}
              className="tabular"
            />
          )}
        </Field>
        <Field label="CVV" error={show('cvc')} hint={brand === 'Amex' ? '4 digit di depan kartu' : '3 digit di belakang kartu'}>
          {(p) => (
            <Input
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={brand === 'Amex' ? '0000' : '000'}
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, brand === 'Amex' ? 4 : 3))}
              onBlur={() => cvc && setTouched((t) => ({ ...t, cvc: true }))}
              className="tabular"
            />
          )}
        </Field>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <p className="text-sm text-muted">Yang disimpan di perangkat ini hanya merek dan 4 digit terakhir. CVV tidak pernah disimpan.</p>
      <div className="baris-tombol">
        <Button onClick={onBatal}>Kembali</Button>
        <Button type="submit" variant="primary">
          Simpan dan pakai
        </Button>
      </div>
    </form>
  )
}

// Baris "Bayar dengan" di checkout dan halaman bayar: logo metode, lalu Ganti yang membuka lembar pilihan.
// compact untuk bilah bayar di HP: satu baris tanpa keterangan.
export function PilihMetode({ value, onPick, compact = false }: { value: PayMethod; onPick: (m: PayMethod) => void; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  // Nama yang sudah tertulis di logo tidak diulang; yang ditulis hanya keterangan yang tidak ada di logo.
  const detail = value.kind === 'va' ? 'Virtual account' : value.kind === 'card' ? `•••• ${value.last4}` : value.kind === 'paylater' ? 'PayLater' : null
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Ganti metode bayar, sekarang ${methodName(value)}`}
        className={`flex w-full items-center gap-3 text-left transition-transform active:scale-[0.98] ${compact ? 'min-h-11 rounded-2xl' : 'min-h-16 rounded-3xl bg-surface-2 px-4 py-3'}`}
      >
        <span className="min-w-0 flex-1">
          {!compact && <span className="block text-sm text-muted">Bayar dengan</span>}
          <span className={`flex min-w-0 items-center gap-2 ${compact ? '' : 'mt-1'}`}>
            {compact && <span className="shrink-0 font-semibold">Bayar dengan</span>}
            <LogoMetode kunci={logoKey(value)} size={compact ? 'sm' : 'md'} />
            {detail && <span className="truncate font-semibold">{detail}</span>}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-0.5 text-sm font-bold text-accent">
          Ganti
          <Icon name="kanan" size={18} />
        </span>
      </button>
      <MetodeSheet open={open} onClose={() => setOpen(false)} value={value} onPick={onPick} />
    </>
  )
}
