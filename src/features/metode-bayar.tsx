import { useId, useState, type ReactNode } from 'react'
import { Icon } from '@/components/icons'
import { Button, Dialog, Field, Input, Notice } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import type { CardBrand, PayMethod } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { BANK_NAMES, BANKS, cardBrand, checkCard, formatCardNumber, formatExpiry, methodHint, methodName, sameMethod, WALLET_NAMES, WALLETS, type CardCheck } from '@/lib/metode'

// Pilih metode bayar simulasi (Baymard: dikelompokkan, yang paling umum di atas dan terpilih bawaan).
// Satu ketukan memilih lalu lembar menutup sendiri, seperti GoFood.

// Logo resmi di public/logo-bayar: Wikimedia Commons (domain publik atau CC0) dan pedoman merek ShopeePay.
// Angkanya rasio lebar banding tinggi setelah ruang kosong dipotong.
const RASIO = { qris: 2.63, gopay: 4.63, ovo: 3.21, dana: 3.5, shopeepay: 2.45, bca: 3.19, mandiri: 3.43, bni: 3.45, bri: 4.25, visa: 3.09, mastercard: 1.62, jcb: 1.3, amex: 1 }
type LogoKey = keyof typeof RASIO
const CARD_BRANDS: CardBrand[] = ['Visa', 'Mastercard', 'JCB', 'Amex']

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

const UKURAN = {
  xs: { kotak: 'h-6 w-9 rounded-md', luas: 150, maxW: 30, maxH: 16, ikon: 14 },
  sm: { kotak: 'h-9 w-12 rounded-lg', luas: 300, maxW: 40, maxH: 22, ikon: 20 },
  md: { kotak: 'h-10 w-14 rounded-xl', luas: 420, maxW: 46, maxH: 26, ikon: 22 },
  lg: { kotak: 'h-12 w-16 rounded-2xl', luas: 560, maxW: 54, maxH: 32, ikon: 26 },
}

// Ubin logo selalu putih di kedua tema karena warna logo merek dibuat untuk latar terang.
// Lebar logo diatur dari luas tampaknya, jadi GoPay yang memanjang tidak terlihat lebih berat dari Amex yang persegi.
export function LogoMetode({ kunci, size = 'md', alt = '' }: { kunci: LogoKey | null; size?: keyof typeof UKURAN; alt?: string }) {
  const u = UKURAN[size]
  if (!kunci)
    return (
      <span aria-hidden="true" className={`flex shrink-0 items-center justify-center bg-surface text-ink ring-1 ring-line-soft ring-inset ${u.kotak}`}>
        <Icon name="kalender" size={u.ikon} />
      </span>
    )
  const r = RASIO[kunci]
  const w = Math.min(Math.sqrt(u.luas * r), u.maxW, u.maxH * r)
  return (
    <span aria-hidden={alt ? undefined : true} className={`flex shrink-0 items-center justify-center bg-white ring-1 ring-black/8 ring-inset dark:ring-0 ${u.kotak}`}>
      <img src={`/logo-bayar/${kunci}.svg`} alt={alt} width={Math.round(w)} height={Math.round(w / r)} decoding="async" draggable={false} />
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
        <div role="radiogroup" aria-label="Metode pembayaran" className="space-y-5 pt-1">
          {error && <Notice tone="error">{error}</Notice>}
          <Kelompok judul="Disarankan">{row({ kind: 'qris' })}</Kelompok>
          <Kelompok judul="Dompet digital">{WALLETS.map((w) => row({ kind: 'wallet', wallet: w }))}</Kelompok>
          <Kelompok judul="Virtual account">{BANKS.map((b) => row({ kind: 'va', bank: b }))}</Kelompok>
          <Kelompok judul="Kartu debit atau kredit">
            {cards.map((c) =>
              row(
                { kind: 'card', cardId: c.id, brand: c.brand, last4: c.last4 },
                <button
                  type="button"
                  onClick={() => demo.removeCard(c.id)}
                  aria-label={`Hapus ${c.brand} •••• ${c.last4}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line-soft hover:text-danger"
                >
                  <Icon name="hapus" size={20} />
                </button>,
              ),
            )}
            <button type="button" onClick={() => setView('kartu')} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-line-soft/60">
              <span aria-hidden="true" className="flex h-10 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-line text-muted">
                <Icon name="tambah" size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Tambah kartu</span>
                <span className="mt-1 flex gap-1.5">
                  {CARD_BRANDS.map((b) => (
                    <LogoMetode key={b} kunci={brandKey(b)} size="xs" />
                  ))}
                </span>
              </span>
            </button>
          </Kelompok>
          <Kelompok judul="Bayar nanti">{row({ kind: 'paylater' })}</Kelompok>
          <p className="text-sm text-muted">Demo: tidak ada uang yang ditarik dan data kartu tidak dikirim ke mana pun.</p>
        </div>
      )}
    </Dialog>
  )
}

function Kelompok({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section aria-label={judul}>
      <h3 className="mb-2 px-1 text-sm font-semibold text-muted">{judul}</h3>
      <div className="divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface-2">{children}</div>
    </section>
  )
}

function MetodeRow({ name, method, checked, onPick, extra }: { name: string; method: PayMethod; checked: boolean; onPick: (m: PayMethod) => void; extra?: ReactNode }) {
  const label = method.kind === 'va' ? BANK_NAMES[method.bank] : method.kind === 'wallet' ? WALLET_NAMES[method.wallet] : methodName(method)
  return (
    <div className={`flex items-center gap-1 pr-2 transition-colors ${checked ? 'bg-[color-mix(in_srgb,var(--c-kuning)_16%,transparent)] dark:bg-[color-mix(in_srgb,var(--c-kuning)_10%,transparent)]' : ''}`}>
      <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 pl-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent">
        <input type="radio" name={name} checked={checked} onChange={() => onPick(method)} className="peer sr-only" />
        <LogoMetode kunci={logoKey(method)} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{label}</span>
          <span className="block text-sm text-muted">{methodHint(method)}</span>
        </span>
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-line peer-checked:border-brand dark:peer-checked:border-kuning [&>span]:scale-50 [&>span]:opacity-0 peer-checked:[&>span]:scale-100 peer-checked:[&>span]:opacity-100"
        >
          <span className="size-3 rounded-full bg-brand transition-[scale,opacity] duration-150 dark:bg-kuning" />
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

// Baris "Bayar dengan" di checkout dan halaman bayar: logo, nama metode, lalu Ganti yang membuka lembar pilihan.
// compact untuk bilah bayar di HP: satu baris tanpa keterangan.
export function PilihMetode({ value, onPick, compact = false }: { value: PayMethod; onPick: (m: PayMethod) => void; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Ganti metode bayar, sekarang ${methodName(value)}`}
        className={`flex w-full items-center gap-3 text-left transition-transform active:scale-[0.98] ${compact ? 'min-h-11 rounded-2xl' : 'min-h-16 rounded-3xl bg-surface-2 p-3 pr-4'}`}
      >
        <LogoMetode kunci={logoKey(value)} size={compact ? 'sm' : 'md'} />
        <span className="min-w-0 flex-1">
          {!compact && <span className="block text-sm text-muted">Bayar dengan</span>}
          <span className="block truncate font-semibold">{compact ? `Bayar dengan ${methodName(value)}` : methodName(value)}</span>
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
