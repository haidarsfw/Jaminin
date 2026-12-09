import { createFileRoute, redirect } from '@tanstack/react-router'

// Setoran sudah menjadi bagian dari Laporan (I10). Alamat lama dari kabar setoran tetap jalan.
export const Route = createFileRoute('/penjual/setoran')({
  beforeLoad: () => {
    throw redirect({ to: '/penjual/laporan', replace: true })
  },
})
