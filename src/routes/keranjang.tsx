import { ClockIcon } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { Button, ButtonLink, Card, confirmDialog, EmptyState, PageHeader, Stepper } from '@/components/ui'
import { cartSubtotal, clearCart, setQuantity, useCart } from '@/lib/cart'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/keranjang')({
  component: CartPage,
})

function CartPage() {
  const cart = useCart()

  if (!cart) {
    return (
      <>
        <PageHeader title="Keranjang" />
        <EmptyState
          title="Keranjang masih kosong"
          body="Pilih tenant, lalu tambahkan menu yang ingin kamu pesan."
          action={
            <ButtonLink to="/" variant="primary">
              Pilih tenant
            </ButtonLink>
          }
        />
      </>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Keranjang" description={`Dari ${cart.tenantName}`} back={{ to: '/tenant/$slug', params: { slug: cart.tenantSlug }, label: 'Tambah menu' }} />
      <ul className="space-y-2">
        {cart.lines.map((line) => (
          <li key={line.key}>
            <Card as="div" className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{line.name}</p>
                {line.optionLabels.length > 0 && <p className="text-sm text-muted">{line.optionLabels.join(', ')}</p>}
                <p className="tabular text-sm">{rupiah(line.unitPrice)}</p>
              </div>
              <Stepper value={line.quantity} onChange={(q) => setQuantity(line.key, q)} label={`Jumlah ${line.name}`} />
            </Card>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between text-lg">
        <span className="font-semibold">Subtotal</span>
        <span className="tabular font-bold">{rupiah(cartSubtotal(cart))}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Biaya layanan Rp1.000 ditambahkan saat checkout.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <ButtonLink icon={<ClockIcon />} to="/checkout" variant="primary" full>
          Pilih jam ambil
        </ButtonLink>
        <Button
          variant="quiet"
          full
          onClick={async () => {
            if (await confirmDialog('Kosongkan keranjang?')) clearCart()
          }}
        >
          Kosongkan keranjang
        </Button>
      </div>
    </div>
  )
}
