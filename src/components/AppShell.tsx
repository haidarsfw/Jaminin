import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as m from 'motion/react-m'
import { demo, useDemo } from '@/demo/store'
import type { DemoState, Notice, Role } from '@/demo/types'
import { cartCount, cartSubtotal, useCart } from '@/lib/cart'
import { rupiah } from '@/lib/format'
import { useGlass } from '@/lib/glass'
import { showSystemNotice } from '@/lib/notify'
import { ACCOUNTS, homeOf, routeRole } from '@/lib/roles'
import { Logo, LogoMark } from './Brand'
import { Icon, type IconName } from './icons'
import { ConfirmHost, Dialog } from './ui'

const loadMotionFeatures = () => import('@/lib/motionFeatures').then((r) => r.default)
const GlassTabBar = lazy(() => import('./Glass'))

type NavItem = { to: string; label: string; icon: IconName; exact?: boolean }

const NAV: Record<Role, NavItem[]> = {
  pembeli: [
    { to: '/', label: 'Beranda', icon: 'beranda', exact: true },
    { to: '/pesanan', label: 'Pesanan', icon: 'pesanan' },
    { to: '/notifikasi', label: 'Notifikasi', icon: 'notifikasi' },
    { to: '/akun', label: 'Akun', icon: 'akun' },
  ],
  penjual: [
    { to: '/penjual', label: 'Pesanan', icon: 'papan', exact: true },
    { to: '/penjual/menu', label: 'Menu', icon: 'menu' },
    { to: '/penjual/setoran', label: 'Setoran', icon: 'setoran' },
    { to: '/notifikasi', label: 'Notifikasi', icon: 'notifikasi' },
    { to: '/akun', label: 'Akun', icon: 'akun' },
  ],
  tim: [
    { to: '/tim', label: 'Ringkasan', icon: 'ringkasan', exact: true },
    { to: '/tim/penjual', label: 'Penjual', icon: 'toko' },
    { to: '/tim/laporan', label: 'Laporan', icon: 'laporan' },
    { to: '/notifikasi', label: 'Notifikasi', icon: 'notifikasi' },
    { to: '/akun', label: 'Akun', icon: 'akun' },
  ],
}

const ROLE_ICON: Record<Role, IconName> = { pembeli: 'pembeli', penjual: 'toko', tim: 'tim' }

export function unreadByRole(state: DemoState): Record<Role, number> {
  const counts: Record<Role, number> = { pembeli: 0, penjual: 0, tim: 0 }
  for (const n of state.notices) if (!n.read) counts[n.to] += 1
  return counts
}

// Kerangka aplikasi. HP: kepala biru tua dengan logo dan tombol ganti akun, navigasi di bawah. iPad dan laptop:
// navigasi di sisi kiri dan isi selebar layar (keputusan Haidar). Bilah keranjang melayang di atas navigasi.
export function AppShell({ children }: { children: ReactNode }) {
  const state = useDemo()
  const { pathname } = useLocation()
  const cart = useCart()
  const role = state.accountId
  const unread = unreadByRole(state)
  const onLogin = pathname === '/masuk'
  const chrome = !onLogin && !!role
  // Checkout dan bayar adalah alur fokus: navigasi bawah disembunyikan supaya tombol bayar menempel di bawah.
  const focusFlow = pathname === '/checkout' || pathname.startsWith('/bayar')
  const showCartBar = role === 'pembeli' && !!cart && routeRole(pathname) === 'pembeli' && !['/keranjang', '/checkout'].includes(pathname) && !pathname.startsWith('/bayar')

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <div className={`min-h-dvh ${chrome ? 'md:pl-24 lg:pl-64' : ''}`}>
          <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-surface focus:p-3">
            Lewati ke isi
          </a>
          {chrome && (
            <>
              <header className="on-brand safe-top sticky top-0 z-30 bg-brand text-on-brand [view-transition-name:app-header] md:hidden">
                <div className="flex h-14 items-center gap-2 px-4">
                  <Link to={homeOf(role)} className="flex min-h-11 items-center" aria-label="jaminin, ke halaman utama">
                    <Logo size={28} />
                  </Link>
                  <div className="ml-auto">
                    <AccountSwitch current={role} unread={unread} />
                  </div>
                </div>
              </header>
              <SideNav role={role} unread={unread} />
            </>
          )}
          {role && !onLogin && <NoticeToast role={role} notices={state.notices} />}

          <main id="isi" className={`mx-auto w-full max-w-6xl px-4 md:px-8 ${chrome ? 'pt-4 pb-40 md:pt-8 md:pb-24' : 'pb-10'}`}>
            {children}
          </main>

          <AnimatePresence>
            {showCartBar && cart && (
              <m.div
                key="bilah-keranjang"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 px-3 md:bottom-6 md:left-24 lg:left-64"
              >
                <Link to="/checkout" className="mx-auto flex min-h-14 max-w-md items-center justify-between gap-3 rounded-full bg-accent py-2 pr-5 pl-2.5 text-on-accent shadow-float">
                  <span className="flex min-w-0 items-center gap-3 font-bold">
                    <m.span
                      key={cartCount(cart)}
                      initial={{ scale: 0.6 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', duration: 0.35, bounce: 0.5 }}
                      className="tabular flex size-9 shrink-0 items-center justify-center rounded-full bg-kuning text-sm text-on-kuning"
                      aria-hidden="true"
                    >
                      {cartCount(cart)}
                    </m.span>
                    <span className="truncate">
                      <span className="sr-only">Keranjang ({cartCount(cart)}) · </span>
                      <span aria-hidden="true">Keranjang · </span>
                      {cart.tenantName}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-extrabold">{rupiah(cartSubtotal(cart))}</span>
                </Link>
              </m.div>
            )}
          </AnimatePresence>

          {chrome && !focusFlow && <BottomNav role={role} unread={unread} />}
          <ConfirmHost />
        </div>
      </LazyMotion>
    </MotionConfig>
  )
}

function NavBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <m.span
      key={count}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', duration: 0.3, bounce: 0.4 }}
      aria-hidden="true"
      className="tabular absolute -top-1 left-1/2 ml-1.5 min-w-5 rounded-full bg-danger px-1 text-center text-[0.6875rem] leading-5 font-bold text-white dark:text-on-kuning"
    >
      {count > 9 ? '9+' : count}
    </m.span>
  )
}

function BottomNav({ role, unread }: { role: Role; unread: Record<Role, number> }) {
  const glass = useGlass()
  const { pathname } = useLocation()
  if (glass) {
    const current = NAV[role].find((i) => (i.exact ? pathname === i.to : pathname.startsWith(i.to)))?.to ?? null
    return (
      <div className="safe-bottom fixed inset-x-0 bottom-2 z-30 flex justify-center px-3 md:hidden">
        <Suspense fallback={null}>
          <GlassTabBar value={current} items={NAV[role].map((i) => ({ value: i.to, label: i.label, icon: <Icon name={i.icon} size={24} active={i.to === current} /> }))} />
        </Suspense>
      </div>
    )
  }
  return (
    <nav aria-label="Menu utama" className="safe-bottom fixed inset-x-0 bottom-0 z-30 rounded-t-[1.75rem] bg-surface shadow-[0_-1px_0_var(--c-line-soft),0_-8px_24px_-12px_rgb(26_33_43/0.18)] [view-transition-name:app-tabbar] md:hidden">
      <ul className="mx-auto flex max-w-lg">
        {NAV[role].map((item) => (
          <li key={item.to} className="min-w-0 flex-1">
            <Link
              to={item.to}
              activeOptions={{ exact: item.exact }}
              aria-label={item.icon === 'notifikasi' && unread[role] > 0 ? `${item.label}, ${unread[role]} belum dibaca` : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center text-[0.6875rem] font-semibold text-muted"
              activeProps={{ className: '!text-ink font-extrabold', 'aria-current': 'page' }}
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon name={item.icon} size={24} active={isActive} />
                    {item.icon === 'notifikasi' && <NavBadge count={unread[role]} />}
                  </span>
                  {item.label}
                </>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function SideNav({ role, unread }: { role: Role; unread: Record<Role, number> }) {
  return (
    <aside className="on-brand fixed inset-y-0 left-0 z-30 hidden w-24 flex-col bg-brand text-on-brand md:flex lg:w-64">
      <Link to={homeOf(role)} className="flex h-20 items-center justify-center gap-2 px-4 lg:justify-start lg:px-6" aria-label="jaminin, ke halaman utama">
        <span className="lg:hidden">
          <LogoMark size={36} />
        </span>
        <span className="hidden lg:inline-flex">
          <Logo size={32} />
        </span>
      </Link>
      <nav aria-label="Menu utama" className="flex-1 px-3">
        <ul className="space-y-1">
          {NAV[role].map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact }}
                aria-label={item.icon === 'notifikasi' && unread[role] > 0 ? `${item.label}, ${unread[role]} belum dibaca` : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[0.6875rem] font-semibold text-on-brand-muted transition-colors hover:bg-white/10 hover:text-on-brand lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm"
                activeProps={{ className: '!bg-white/12 !text-on-brand font-extrabold', 'aria-current': 'page' }}
              >
                {({ isActive }) => (
                  <>
                    <span className="relative">
                      <Icon name={item.icon} size={24} active={isActive} />
                      {item.icon === 'notifikasi' && <NavBadge count={unread[role]} />}
                    </span>
                    {item.label}
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-3 pb-6">
        <AccountSwitch current={role} unread={unread} wide />
      </div>
    </aside>
  )
}

// Ganti akun demo dalam satu ketukan. Notifikasi akun lain ditandai titik, supaya saat demo di satu perangkat
// terlihat kapan perlu pindah, misalnya ke Penjual setelah pembeli membayar.
function AccountSwitch({ current, unread, wide = false }: { current: Role; unread: Record<Role, number>; wide?: boolean }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const state = useDemo()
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
        aria-label={`${ACCOUNTS.find((a) => a.id === current)?.name}, ganti akun${elsewhere > 0 ? `, ada ${elsewhere} notifikasi di akun lain` : ''}`}
        className={`relative flex min-h-11 items-center gap-2 rounded-full bg-white/12 px-3.5 text-sm font-bold whitespace-nowrap text-on-brand transition-colors hover:bg-white/20 ${
          wide ? 'w-full justify-center lg:justify-start' : ''
        }`}
      >
        <Icon name={ROLE_ICON[current]} size={18} />
        <span className={wide ? 'hidden lg:inline' : ''}>{ACCOUNTS.find((a) => a.id === current)?.name}</span>
        <Icon name="bawah" size={16} className={`text-on-brand-muted ${wide ? 'hidden lg:block lg:ml-auto' : ''}`} />
        {elsewhere > 0 && <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-brand bg-kuning" />}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Ganti akun" subtitle="Satu perangkat cukup untuk seluruh alur demo.">
        <ul className="space-y-2 pb-2">
          {ACCOUNTS.map((a) => {
            const active = a.id === current
            const count = active ? 0 : unread[a.id]
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => choose(a.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-3xl border px-3.5 py-2.5 text-left transition-colors ${
                    active ? 'border-accent bg-accent-soft' : 'border-transparent bg-surface-2 hover:bg-line-soft'
                  }`}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-surface">
                    <Icon name={ROLE_ICON[a.id]} size={24} active={active} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{a.name}</span>
                    <span className="block text-sm text-muted">{a.description}</span>
                  </span>
                  {count > 0 && <span className="tabular shrink-0 rounded-full bg-kuning px-2 text-xs leading-6 font-bold text-on-kuning">{count} baru</span>}
                  {active && <Icon name="centang" size={20} />}
                </button>
              </li>
            )
          })}
        </ul>
      </Dialog>
    </>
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
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4.25rem)] z-40 flex justify-center px-3 md:top-4 md:justify-end md:px-4">
      <AnimatePresence mode="wait">
        {toast && toast.to === role && (
          <m.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-3xl bg-surface p-3.5 shadow-float"
          >
            <Icon name="notifikasi" size={22} active className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{toast.title}</p>
              <p className="text-sm">{toast.body}</p>
              <button
                type="button"
                className="mt-1 min-h-11 text-sm font-bold text-accent underline underline-offset-4"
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
              <Icon name="tutup" size={20} />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
