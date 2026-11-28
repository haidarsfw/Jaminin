import { ShoppingBagIcon, StorefrontIcon, UsersThreeIcon, type Icon } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { demo } from '@/demo/store'
import type { Role } from '@/demo/types'
import { ACCOUNTS, homeOf, routeRole } from '@/lib/roles'

export const Route = createFileRoute('/masuk')({
  validateSearch: (search: Record<string, unknown>): { next?: string } =>
    typeof search.next === 'string' && search.next.startsWith('/') && !search.next.startsWith('//') ? { next: search.next } : {},
  component: LoginPage,
})

const ICON: Record<Role, Icon> = { pembeli: ShoppingBagIcon, penjual: StorefrontIcon, tim: UsersThreeIcon }

function LoginPage() {
  const navigate = useNavigate()
  const { next } = Route.useSearch()

  function enter(role: Role) {
    demo.login(role)
    // Kembali ke halaman yang tadi dibuka kalau halaman itu memang milik akun ini.
    const target = next && (routeRole(next.split('?')[0]) ?? role) === role ? next : homeOf(role)
    void navigate({ href: target, replace: true })
  }

  return (
    <div className="mx-auto flex min-h-[80dvh] max-w-md flex-col justify-center gap-6 py-8">
      <header className="space-y-2">
        <p className="text-3xl font-extrabold tracking-tight">Jaminin</p>
        <h1 className="text-xl font-bold">Masuk</h1>
        <p className="text-muted">Pilih akun demo. Kamu bisa ganti akun kapan saja dari tombol di kanan atas.</p>
      </header>
      <ul className="space-y-3">
        {ACCOUNTS.map((a) => {
          const AccountIcon = ICON[a.id]
          return (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => enter(a.id)}
                className="flex min-h-20 w-full items-center gap-4 rounded-xl border border-line bg-surface px-4 py-3 text-left transition-colors hover:bg-canvas"
              >
                <AccountIcon size={30} />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold">{a.name}</span>
                  <span className="block text-sm text-muted">{a.description}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-muted">Pembayaran di prototipe ini simulasi, tidak memakai uang sungguhan.</p>
    </div>
  )
}
