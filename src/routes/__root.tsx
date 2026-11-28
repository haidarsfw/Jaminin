import { createRootRoute, Outlet, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { AccountGate } from '@/components/Guard'
import { Button, ButtonLink, EmptyState } from '@/components/ui'
import { demo } from '@/demo/store'
import { clearCart } from '@/lib/cart'

export const Route = createRootRoute({
  component: Root,
  notFoundComponent: NotFound,
  errorComponent: Crashed,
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

// Galat tak terduga (misalnya data demo di browser rusak) tidak boleh berakhir di layar kosong saat presentasi.
function Crashed({ reset }: ErrorComponentProps) {
  return (
    <main className="mx-auto max-w-md p-6">
      <EmptyState
        title="Ada yang tidak beres"
        body="Coba muat ulang. Kalau masih terjadi, kembalikan data demo ke awal."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="primary"
              onClick={() => {
                reset()
                window.location.reload()
              }}
            >
              Muat ulang
            </Button>
            <Button
              onClick={() => {
                demo.reset()
                clearCart()
                window.location.assign('/')
              }}
            >
              Reset data demo
            </Button>
          </div>
        }
      />
    </main>
  )
}

