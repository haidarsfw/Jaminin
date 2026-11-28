import { createFileRoute, redirect } from '@tanstack/react-router'

// Keranjang sudah menyatu dengan checkout. Alamat lama tetap jalan.
export const Route = createFileRoute('/keranjang')({
  beforeLoad: () => {
    throw redirect({ to: '/checkout', replace: true })
  },
})
