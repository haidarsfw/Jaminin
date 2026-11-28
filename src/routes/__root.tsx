import { createRootRoute, Outlet } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { AccountGate } from '@/components/Guard'
import { ButtonLink, EmptyState } from '@/components/ui'
import { demo } from '@/demo/store'

export const Route = createRootRoute({
  component: Root,
  notFoundComponent: NotFound,
})

// Aturan berbasis waktu (batas bayar 5 menit, pemberitahuan jam ambil) diperiksa tiap detik.
function Root() {
  useEffect(() => {
    demo.tick()
    const id = window.setInterval(() => demo.tick(), 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <AppShell>
      <AccountGate>
        <Outlet />
      </AccountGate>
    </AppShell>
  )
}

function NotFound() {
  return (
    <EmptyState
      title="Halaman tidak ditemukan"
      body="Alamat ini tidak ada di Jaminin."
      action={
        <ButtonLink to="/" variant="primary">
          Ke beranda
        </ButtonLink>
      }
    />
  )
}
