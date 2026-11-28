import {
  BellIcon,
  CaretDownIcon,
  ChartBarIcon,
  ChatTextIcon,
  CheckIcon,
  ClipboardTextIcon,
  ForkKnifeIcon,
  HouseIcon,
  IconContext,
  ReceiptIcon,
  ShoppingBagIcon,
  StorefrontIcon,
  UserCircleIcon,
  UsersThreeIcon,
  WalletIcon,
  XIcon,
  type Icon,
} from '@phosphor-icons/react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as m from 'motion/react-m'
import { demo, useDemo } from '@/demo/store'
import type { DemoState, Notice, Role } from '@/demo/types'
import { cartCount, cartSubtotal, useCart } from '@/lib/cart'
import { rupiah } from '@/lib/format'
import { showSystemNotice } from '@/lib/notify'
import { ACCOUNTS, homeOf, routeRole } from '@/lib/roles'
import { ConfirmHost, Dialog } from './ui'

const loadMotionFeatures = () => import('@/lib/motionFeatures').then((r) => r.default)

type NavItem = { to: string; label: string; icon: Icon; exact?: boolean }

const NAV: Record<Role, NavItem[]> = {
  pembeli: [
    { to: '/', label: 'Beranda', icon: HouseIcon, exact: true },
    { to: '/pesanan', label: 'Pesanan', icon: ReceiptIcon },
    { to: '/akun', label: 'Akun', icon: UserCircleIcon },
  ],
  penjual: [
    { to: '/penjual', label: 'Pesanan', icon: ClipboardTextIcon, exact: true },
    { to: '/penjual/menu', label: 'Menu', icon: ForkKnifeIcon },
    { to: '/penjual/setoran', label: 'Setoran', icon: WalletIcon },
    { to: '/akun', label: 'Akun', icon: UserCircleIcon },
  ],
  tim: [
    { to: '/tim', label: 'Ringkasan', icon: ChartBarIcon, exact: true },
    { to: '/tim/penjual', label: 'Penjual', icon: StorefrontIcon },
    { to: '/tim/laporan', label: 'Laporan', icon: ChatTextIcon },
    { to: '/akun', label: 'Akun', icon: UserCircleIcon },
  ],
}

const ROLE_ICON: Record<Role, Icon> = { pembeli: ShoppingBagIcon, penjual: StorefrontIcon, tim: UsersThreeIcon }

// Ikon hanya penanda visual; nama tombol dan tautan tetap dari teksnya.
const iconDefaults = { size: 20, 'aria-hidden': true, className: 'shrink-0' } as const

export function unreadByRole(state: DemoState): Record<Role, number> {
  const counts: Record<Role, number> = { pembeli: 0, penjual: 0, tim: 0 }
  for (const n of state.notices) if (!n.read) counts[n.to] += 1
  return counts
}

export function AppShell({ children }: { children: ReactNode }) {
  const state = useDemo()
  const { pathname } = useLocation()
  const cart = useCart()
  const role = state.accountId
  const unread = unreadByRole(state)
  const onLogin = pathname === '/masuk'
  const showCartBar = role === 'pembeli' && !!cart && routeRole(pathname) === 'pembeli' && !['/keranjang', '/checkout'].includes(pathname) && !pathname.startsWith('/bayar')

  return (
    <IconContext.Provider value={iconDefaults}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadMotionFeatures} strict>
          <div className="flex min-h-dvh flex-col">
            <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3">
              Lewati ke isi
            </a>
            {!onLogin && role && (
              <header className="safe-top sticky top-0 z-30 border-b border-line-soft bg-canvas [view-transition-name:app-header]">
                <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2">
                  <Link to={homeOf(role)} className="flex min-h-11 items-center" aria-label="Jaminin, ke halaman utama">
                    <span className="text-xl font-extrabold tracking-tight">Jaminin</span>
                  </Link>
                  <div className="ml-auto flex items-center gap-1">
                    <AccountSwitch current={role} unread={unread} />
                    <NoticeLink unread={unread[role]} />
                  </div>
                </div>
                <nav aria-label="Menu utama" className="mx-auto hidden max-w-6xl gap-1 px-4 pb-2 md:flex">
                  {NAV[role].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      activeOptions={{ exact: item.exact }}
                      className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted hover:text-ink"
                      activeProps={{ className: 'bg-surface text-ink border border-line-soft', 'aria-current': 'page' }}
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon weight={isActive ? 'fill' : 'regular'} />
                          {item.label}
                        </>
                      )}
                    </Link>
                  ))}
                </nav>
              </header>
            )}
            {role && !onLogin && <NoticeToast role={role} notices={state.notices} />}

            <main id="isi" className={`mx-auto w-full max-w-6xl flex-1 px-4 pt-4 ${onLogin || !role ? 'pb-10' : 'pb-40 md:pb-24'}`}>
              {children}
            </main>

            <AnimatePresence>
              {showCartBar && cart && (
                <m.div
                  key="bilah-keranjang"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16, transition: { duration: 0.15 } }}
                  transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
                  className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 px-4 md:bottom-4"
                >
                  <Link to="/checkout" className="mx-auto flex min-h-12 max-w-md items-center justify-between gap-3 rounded-xl bg-accent px-4 text-on-accent">
                    <span className="flex min-w-0 items-center gap-2 font-semibold">
                      <ShoppingBagIcon size={22} />
                      <span className="truncate">
                        Keranjang ({cartCount(cart)}) · {cart.tenantName}
                      </span>
                    </span>
                    <span className="tabular font-bold">{rupiah(cartSubtotal(cart))}</span>
                  </Link>
                </m.div>
              )}
            </AnimatePresence>

            {!onLogin && role && (
              <nav aria-label="Menu utama" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line-soft bg-surface [view-transition-name:app-tabbar] md:hidden">
                <ul className="mx-auto flex max-w-md">
                  {NAV[role].map((item) => (
                    <li key={item.to} className="min-w-0 flex-1">
                      <Link
                        to={item.to}
                        activeOptions={{ exact: item.exact }}
                        className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 pt-1 text-center text-xs font-semibold text-muted"
                        activeProps={{ className: 'text-accent', 'aria-current': 'page' }}
                      >
                        {({ isActive }) => (
                          <>
                            <item.icon size={24} weight={isActive ? 'fill' : 'regular'} />
                            {item.label}
                          </>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <ConfirmHost />
          </div>
        </LazyMotion>
      </MotionConfig>
    </IconContext.Provider>
  )
}

// Ganti akun demo dalam satu ketukan. Notifikasi akun lain ditandai titik, supaya saat demo di satu perangkat
// terlihat kapan perlu pindah, misalnya ke Penjual setelah pembeli membayar.
function AccountSwitch({ current, unread }: { current: Role; unread: Record<Role, number> }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const state = useDemo()
  const CurrentIcon = ROLE_ICON[current]
  const elsewhere = ACCOUNTS.reduce((sum, a) => (a.id === current ? sum : sum + unread[a.id]), 0)

  function choose(role: Role) {
    setOpen(false)
    if (role === current) return
    demo.login(role)
    // Penjual langsung diarahkan ke tenant dengan pesanan baru terakhir.
    const latest = role === 'penjual' ? state.notices.find((n) => n.to === 'penjual' && !n.read && n.tenantId) : undefined
    void navigate({ to: homeOf(role), search: latest?.tenantId ? { tenant: latest.tenantId } : {} })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="relative flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-canvas"
      >
        <CurrentIcon size={18} />
        <span>
          {ACCOUNTS.find((a) => a.id === current)?.name}
          {elsewhere > 0 && <span className="sr-only">, ada {elsewhere} notifikasi di akun lain</span>}
        </span>
        <CaretDownIcon size={16} className="text-muted" />
        {elsewhere > 0 && <span aria-hidden="true" className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-canvas bg-accent" />}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Ganti akun">
        <ul className="space-y-2">
          {ACCOUNTS.map((a) => {
            const RoleIcon = ROLE_ICON[a.id]
            const active = a.id === current
            const count = active ? 0 : unread[a.id]
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => choose(a.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${active ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:bg-canvas'}`}
                >
                  <RoleIcon size={26} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{a.name}</span>
                    <span className="block text-sm text-muted">{a.description}</span>
                  </span>
                  {count > 0 && <span className="tabular shrink-0 rounded-full bg-accent px-2 text-xs leading-6 font-bold text-on-accent">{count} baru</span>}
                  {active && <CheckIcon size={20} weight="bold" />}
                </button>
              </li>
            )
          })}
        </ul>
      </Dialog>
    </>
  )
}

function NoticeLink({ unread }: { unread: number }) {
  return (
    <Link
      to="/notifikasi"
      aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
      className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-ink"
      activeProps={{ className: 'text-accent', 'aria-current': 'page' }}
    >
      {({ isActive }) => (
        <>
          <BellIcon size={22} weight={isActive ? 'fill' : 'regular'} />
          {unread > 0 && (
            <m.span
              key={unread}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.3, bounce: 0.4 }}
              aria-hidden="true"
              className="tabular min-w-6 rounded-full bg-accent px-1.5 text-center text-xs leading-6 font-bold text-on-accent"
            >
              {unread > 9 ? '9+' : unread}
            </m.span>
          )}
        </>
      )}
    </Link>
  )
}

// Notifikasi baru untuk akun yang sedang dipakai tampil sebentar di atas. Notifikasi yang sudah ada saat halaman
// dibuka tidak ditampilkan lagi, dan halaman tujuan yang sedang terbuka tidak perlu ditutupi toast.
function NoticeToast({ role, notices }: { role: Role; notices: Notice[] }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const seen = useRef<Set<string> | null>(null)
  const [toast, setToast] = useState<Notice | null>(null)

  useEffect(() => {
    if (!seen.current) {
      seen.current = new Set(notices.map((n) => n.id))
      return
    }
    const fresh = notices.find((n) => !seen.current!.has(n.id) && n.to === role && !n.read)
    for (const n of notices) seen.current.add(n.id)
    if (!fresh) return
    // Jaminin sedang di latar: kabar tampil sebagai notifikasi perangkat kalau pembeli sudah menyalakan kabar.
    if (document.visibilityState === 'hidden') void showSystemNotice(fresh)
    else if (fresh.url.split('?')[0] !== pathname) setToast(fresh)
  }, [notices, role, pathname])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4rem)] z-40 flex justify-center px-3 sm:justify-end sm:px-4">
      <AnimatePresence mode="wait">
        {toast && toast.to === role && (
          <m.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-surface p-3 shadow-lg"
          >
            <BellIcon size={22} weight="fill" className="mt-0.5 shrink-0 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{toast.title}</p>
              <p className="text-sm">{toast.body}</p>
              <button
                type="button"
                className="mt-1 min-h-11 text-sm font-semibold text-accent underline underline-offset-4"
                onClick={() => {
                  setToast(null)
                  demo.markRead([toast.id])
                  void navigate({ href: toast.url })
                }}
              >
                Lihat
              </button>
            </div>
            <button type="button" onClick={() => setToast(null)} className="-mt-1 -mr-1 flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-canvas" aria-label="Tutup">
              <XIcon size={20} />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
