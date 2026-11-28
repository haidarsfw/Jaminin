import { ClockIcon } from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { Button, confirmDialog } from '@/components/ui'
import { useDemo } from '@/demo/store'
import type { Order } from '@/demo/types'
import { getCart, lineKey, rememberSlot, restoreCart } from '@/lib/cart'

// Pesanan yang gugur sebelum dibayar bisa dipesan lagi: isinya kembali ke keranjang, lalu pembeli memilih jam lagi.
export function RetryOrderButton({ order, label = 'Pilih jam lagi' }: { order: Order; label?: string }) {
  const navigate = useNavigate()
  const tenant = useDemo().tenants.find((t) => t.id === order.tenantId)
  if (!tenant) return null

  async function retry() {
    const cart = getCart()
    const same =
      cart?.tenantId === order.tenantId &&
      cart.lines.length === order.lines.length &&
      order.lines.every((l) => cart.lines.some((c) => c.key === lineKey(l.itemId, l.options.map((o) => o.id)) && c.quantity === l.quantity))
    if (cart && !same && !(await confirmDialog(`Ganti keranjang? Isi keranjang dari ${cart.tenantName} akan diganti dengan isi pesanan ini.`))) return
    restoreCart(order, tenant!)
    rememberSlot(order.pickupDate, String(order.pickupMinutes))
    void navigate({ to: '/checkout' })
  }

  return (
    <Button variant="primary" full icon={<ClockIcon />} onClick={() => void retry()}>
      {label}
    </Button>
  )
}
