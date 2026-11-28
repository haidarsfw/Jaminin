import { useLocation, useNavigate } from '@tanstack/react-router'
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
export function AccountGate({ children }: { children: ReactNode }) {
  const { accountId } = useDemo()
  const { pathname, href } = useLocation()
  if (pathname === '/masuk') return <>{children}</>
  if (!accountId) return <Redirect href={`/masuk?next=${encodeURIComponent(href)}`} />
  const needed = routeRole(pathname)
  if (needed && needed !== accountId) return <SwitchPrompt role={needed} />
  return <>{children}</>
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
