import { WalletIcon } from '@phosphor-icons/react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { SlotPicker, useSlots } from '@/components/SlotPicker'
import { Button, ButtonLink, Card, Choice, EmptyState, Field, Input, Notice, PageHeader, TextArea, useNow } from '@/components/ui'
import { demo, getState, useDemo } from '@/demo/store'
import { nextOpenSlot, NOTE_LIMIT, SERVICE_FEE, slotsFor } from '@/demo/rules'
import { addDays, clockLabel, wibDate } from '@/demo/time'
import type { Order } from '@/demo/types'
import { cartMaxPrep, cartSubtotal, clearCart, forgetSlot, recalledSlot, useCart } from '@/lib/cart'
import { errorCode, errorMessage } from '@/lib/errors'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/checkout')({
  component: Checkout,
})

function Checkout() {
  const navigate = useNavigate()
  const state = useDemo()
  const cart = useCart()
  const now = useNow(5_000)
  const today = wibDate(now)
  const tenant = state.tenants.find((t) => t.id === cart?.tenantId)

  const recalled = recalledSlot()
  const [date, setDate] = useState(() => (recalled && (recalled.date === today || recalled.date === addDays(today, 1)) ? recalled.date : today))
  const [picked, setPicked] = useState<number | null>(null)
  const [offer, setOffer] = useState<{ from: number; to: number } | null>(null)
  const [pickupName, setPickupName] = useState('Pembeli')
  const [dining, setDining] = useState<Order['dining']>('bungkus')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const maxPrep = cartMaxPrep(cart)
  const slots = useSlots(tenant ?? state.tenants[0], date, maxPrep)
  const open = tenant ? slots.filter((s) => s.status === 'tersedia') : []
  // Jam pilihan dari beranda terpilih kalau masih ada, atau jam terdekat sesudahnya. Tanpa pilihan, jam tercepat
  // langsung terpilih supaya pembeli cukup mengubahnya kalau mau jam lain.
  const fromHome = recalled?.date === date ? open.find((s) => s.minutes >= Number(recalled.time)) : undefined
  const slot = (picked !== null ? open.find((s) => s.minutes === picked) : undefined) ?? fromHome ?? open[0] ?? null
  // Jam dari beranda yang ternyata penuh juga ditawari jam berikutnya, sama seperti memilih jam penuh di daftar.
  const homeFull = picked === null && fromHome && recalled ? slots.find((s) => s.minutes === Number(recalled.time) && s.status === 'penuh') : undefined
  const shownOffer = offer && slot?.minutes === offer.to ? offer : homeFull && fromHome ? { from: homeFull.minutes, to: fromHome.minutes } : null
  const unpaid = state.orders.find((o) => o.buyer === 'pembeli' && o.status === 'menunggu_bayar')

  if (!cart || !tenant) {
    return (
      <EmptyState
        title="Keranjang masih kosong"
        action={
          <ButtonLink to="/" variant="primary">
            Pilih tenant
          </ButtonLink>
        }
      />
    )
  }

  const subtotal = cartSubtotal(cart)
  const total = subtotal + SERVICE_FEE

  function choose(minutes: number) {
    setError(null)
    const s = slots.find((x) => x.minutes === minutes)
    if (s && s.status !== 'tersedia') {
      const next = nextOpenSlot(slots, minutes)
      setOffer(next ? { from: minutes, to: next.minutes } : null)
      if (next) setPicked(next.minutes)
      else setError(`Jam ${clockLabel(minutes)} penuh dan tidak ada jam lain sesudahnya. Coba pilih besok.`)
      return
    }
    setOffer(null)
    setPicked(minutes)
  }

  function submit() {
    if (!cart || !slot) {
      setError('Pilih jam ambil dulu.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const orderId = demo.createOrder({
        tenantId: cart.tenantId,
        pickupDate: date,
        pickupMinutes: slot.minutes,
        lines: cart.lines.map((l) => ({ itemId: l.menuItemId, optionIds: l.optionIds, quantity: l.quantity })),
        pickupName,
        dining,
        note,
      })
      clearCart()
      forgetSlot()
      void navigate({ to: '/bayar/$orderId', params: { orderId } })
    } catch (e) {
      const code = errorCode(e)
      if (code === 'slot_full' && tenant) {
        // Kuota jam itu habis di tab lain tepat sebelum pesanan dibuat: tawarkan jam berikutnya yang masih ada.
        const next = nextOpenSlot(slotsFor(tenant, getState().orders, date, maxPrep, Date.now()), slot.minutes)
        setOffer(next ? { from: slot.minutes, to: next.minutes } : null)
        setPicked(next ? next.minutes : null)
        if (!next) setError(errorMessage(e))
      } else {
        setError(errorMessage(e))
        if (code === 'slot_too_soon' || code === 'slot_closed') setPicked(null)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Checkout" description={cart.tenantName} back={{ to: '/keranjang', label: 'Kembali ke keranjang' }} />
      <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          <Card>
            <h2 className="mb-1 text-lg font-bold">Jam ambil</h2>
            <p className="mb-3 text-sm text-muted">Pesananmu disiapkan untuk jam ini. Tiap jam punya kuota supaya dapur tidak kewalahan.</p>
            <SlotPicker
              tenant={tenant}
              maxPrep={maxPrep}
              date={date}
              onDateChange={(d) => {
                setDate(d)
                setPicked(null)
                setOffer(null)
              }}
              value={slot?.minutes ?? null}
              onChange={choose}
            />
            {shownOffer && (
              <Notice tone="warn" className="mt-3">
                Jam {clockLabel(shownOffer.from)} penuh. Jam berikutnya yang masih ada, {clockLabel(shownOffer.to)}, sudah dipilih.
              </Notice>
            )}
          </Card>

          <Card className="space-y-4">
            <Field label="Nama pengambil" hint="Boleh nama teman yang mengambilkan. Penjual mencocokkan nama ini dan kode ambil.">
              {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={pickupName} onChange={(e) => setPickupName(e.target.value)} maxLength={40} autoComplete="name" />}
            </Field>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Makan di mana?</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <Choice name="dining" value="bungkus" checked={dining === 'bungkus'} onChange={() => setDining('bungkus')}>
                  Bungkus
                </Choice>
                <Choice name="dining" value="di_sini" checked={dining === 'di_sini'} onChange={() => setDining('di_sini')}>
                  Makan di sini
                </Choice>
              </div>
            </fieldset>
            <Field label="Catatan untuk penjual" optional hint={`Sisa ${NOTE_LIMIT - note.length} karakter`}>
              {(p) => <TextArea id={p.id} aria-describedby={p.describedBy} value={note} onChange={(e) => setNote(e.target.value.slice(0, NOTE_LIMIT))} maxLength={NOTE_LIMIT} rows={3} />}
            </Field>
          </Card>
        </div>

        <aside className="md:sticky md:top-28 md:self-start">
          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Ringkasan</h2>
            <ul className="space-y-1 text-sm">
              {cart.lines.map((l) => (
                <li key={l.key} className="flex justify-between gap-2">
                  <span>
                    {l.quantity}x {l.name}
                    {l.optionLabels.length > 0 && <span className="block text-muted">{l.optionLabels.join(', ')}</span>}
                  </span>
                  <span className="tabular shrink-0">{rupiah(l.unitPrice * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 border-t border-line-soft pt-3 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular">{rupiah(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Biaya layanan</dt>
                <dd className="tabular">{rupiah(SERVICE_FEE)}</dd>
              </div>
              <div className="flex justify-between border-t border-line-soft pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd className="tabular">{rupiah(total)}</dd>
              </div>
            </dl>
            {error && (
              <Notice tone="error">
                {error}
                {unpaid && (
                  <Link to="/bayar/$orderId" params={{ orderId: unpaid.id }} className="mt-1 block font-semibold underline">
                    Buka pesanan yang belum dibayar
                  </Link>
                )}
              </Notice>
            )}
            <Button variant="primary" full icon={<WalletIcon />} busy={busy} busyText="Memproses..." onClick={submit} disabled={!slot}>
              {slot ? `Bayar ${rupiah(total)}` : 'Pilih jam dulu'}
            </Button>
            <p className="text-xs text-muted">Bayar dalam 5 menit. Kalau lewat, pesanan batal otomatis dan kuota jamnya dilepas.</p>
          </Card>
        </aside>
      </div>
    </div>
  )
}
