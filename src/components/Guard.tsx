import { useLocation, useNavigate, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'
import { demo, useDemo } from '@/demo/store'
import type { Role } from '@/demo/types'
import { ACCOUNTS, routeRole } from '@/lib/roles'
import { Button, EmptyState, LoadingState } from './ui'

// Navigasi bawaan router mengulang pengalihan setiap kali dirender ulang, jadi pengalihan dijalankan sekali per pemasangan.
export function Redirect({ href }: { href: string }) {
  const navigate = useNavigate()
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    void navigate({ href, replace: true })
  }, [navigate, href])
  return <LoadingState />
}

// Setiap halaman butuh akun demo. Halaman milik peran lain menawarkan pindah akun dalam satu ketukan,
// misalnya saat membuka notifikasi penjual dari akun pembeli.
// Saat berpindah, useLocation sudah menunjuk alamat tujuan, sementara Outlet masih merender halaman lama sampai
// perpindahan tuntas. Penjaga memeriksa halaman yang sedang dirender, supaya halaman lama tidak tampil tanpa akun
// (misalnya sesudah Keluar) atau dengan akun peran lain (sesudah ganti akun).
export function AccountGate({ children }: { children: ReactNode }) {
  const { accountId } = useDemo()
  const target = useLocation()
  const shown = useRouterState({ select: (s) => s.matches[s.matches.length - 1]?.pathname ?? s.location.pathname })
  // Halaman indeks seperti /penjual dan /tim tercatat di router dengan garis miring di akhir (/penjual/).
  const moving = tanpaGarisAkhir(shown) !== tanpaGarisAkhir(target.pathname)
  // Halaman Masuk, Pertanyaan umum, dan Daftar jadi mitra bisa dibuka tanpa akun.
  if (shown === '/masuk' || shown === '/bantuan' || shown === '/daftar-mitra') return <>{children}</>
  if (!accountId) return moving ? <LoadingState /> : <Redirect href={`/masuk?next=${encodeURIComponent(target.href)}`} />
  const needed = routeRole(shown)
  if (needed && needed !== accountId) return moving ? <LoadingState /> : <SwitchPrompt role={needed} />
  return <>{children}</>
}

function tanpaGarisAkhir(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

function SwitchPrompt({ role }: { role: Role }) {
  const account = ACCOUNTS.find((a) => a.id === role)!
  return (
    <EmptyState
      title={`Halaman ini untuk akun ${account.name}`}
      body={account.description}
      action={
        <Button variant="primary" onClick={() => demo.login(role)}>
          Ganti ke akun {account.name}
        </Button>
      }
    />
  )
}
