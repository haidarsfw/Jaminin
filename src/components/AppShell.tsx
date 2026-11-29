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
import { Logo, LogoMark } from './Brand'
import { GlassTabBar } from './Glass'
import { Icon, type IconName } from './icons'
import { ConfirmHost, Dialog, useWide } from './ui'

// Satu kurva gerak untuk seluruh aplikasi (sama dengan --ease-out di CSS): cepat di awal, halus di akhir, tanpa pantulan.
const EASE = [0.22, 1, 0.36, 1] as const

const loadMotionFeatures = () => import('@/lib/motionFeatures').then((r) => r.default)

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

// Bagian menu yang sedang aktif. Halaman tenant, checkout, dan bayar termasuk Beranda, supaya menu samping tetap
// menandai bagiannya saat pembeli masuk ke halaman dalam.
function sectionOf(role: Role, path: string): string | null {
  if (role === 'pembeli' && (path.startsWith('/tenant') || path === '/checkout' || path.startsWith('/bayar'))) return '/'
  return NAV[role].find((i) => (i.exact ? path === i.to : path.startsWith(i.to)))?.to ?? null
}

const ROLE_ICON: Record<Role, IconName> = { pembeli: 'pembeli', penjual: 'toko', tim: 'tim' }

export function unreadByRole(state: DemoState): Record<Role, number> {
  const counts: Record<Role, number> = { pembeli: 0, penjual: 0, tim: 0 }
  for (const n of state.notices) if (!n.read) counts[n.to] += 1
  return counts
}

// Kerangka aplikasi. HP: kepala biru tua dengan logo dan tombol ganti akun, navigasi di bawah. iPad dan laptop:
// navigasi di sisi kiri dan isi selebar layar (keputusan Haidar). Bilah keranjang melayang di atas navigasi bawah,
// atau di dasar layar pada halaman tanpa navigasi bawah.
export function AppShell({ children }: { children: ReactNode }) {
  const state = useDemo()
  const { pathname } = useLocation()
  const cart = useCart()
  const role = state.accountId
  const unread = unreadByRole(state)
  const onLogin = pathname === '/masuk'
  const chrome = !onLogin && !!role
  // Seperti Gojek: menu bawah hanya ada di halaman tujuan utama tiap peran. Halaman di dalamnya (tenant, checkout,
  // bayar, detail pesanan) memakai tombol kembali di atas dan tombol aksi yang menempel di bawah.
  const path = pathname.replace(/\/$/, '') || '/'
  const topLevel = !!role && NAV[role].some((i) => i.to === path)
  // Di iPad dan laptop menu samping tetap ada di halaman dalam (panduan Apple dan Android), kecuali checkout dan
  // bayar: alur tertutup tanpa menu, hanya logo dan tombol kembali (pola enclosed checkout).
  const focusFlow = path === '/checkout' || path.startsWith('/bayar')
  const rail = chrome && !focusFlow
  const section = role ? sectionOf(role, path) : null
  const wide = useWide()
  // Di layar lebar halaman tenant punya panel keranjang sendiri, jadi bilah melayang tidak perlu.
  const showCartBar =
    role === 'pembeli' && !!cart && routeRole(pathname) === 'pembeli' && !['/keranjang', '/checkout'].includes(pathname) && !pathname.startsWith('/bayar') && !(wide && pathname.startsWith('/tenant'))

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <div className={`min-h-dvh ${rail ? 'md:pl-24 lg:pl-64' : ''}`}>
          <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-surface focus:p-3">
            Lewati ke isi
          </a>
          {chrome && (
            <>
              {topLevel ? (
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
              ) : (
                // Halaman dalam di HP tanpa kepala, seperti Gojek. Status bar PWA iPhone selalu bertulisan putih,
                // jadi area di belakangnya tetap biru tua. Di browser biasa tingginya nol.
                <div aria-hidden="true" className="fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-brand md:hidden" />
              )}
              {rail && <SideNav role={role} unread={unread} section={section} />}
              {focusFlow && (
                <header className="hidden md:block">
                  <div className="mx-auto flex h-16 max-w-6xl items-center px-8 text-ink">
                    <Link to={homeOf(role)} className="flex min-h-11 items-center" aria-label="jaminin, ke halaman utama">
                      <Logo size={28} />
                    </Link>
                  </div>
                </header>
              )}
            </>
          )}
          {role && !onLogin && <NoticeToast role={role} notices={state.notices} withHeader={topLevel} />}

          <main id="isi" className={`mx-auto w-full max-w-6xl px-4 md:px-8 ${chrome ? `${topLevel ? 'pt-4' : 'pt-[calc(1rem+env(safe-area-inset-top))]'} ${focusFlow ? 'md:pt-2' : 'md:pt-8'} md:pb-24 ${topLevel ? (showCartBar ? 'pb-44' : 'pb-32') : showCartBar ? 'pb-32' : 'pb-12'}` : 'pb-10'}`}>
            {children}
          </main>

          <AnimatePresence>
            {showCartBar && cart && (
              <m.div
                key="bilah-keranjang"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24, transition: { duration: 0.15 } }}
                transition={{ duration: 0.32, ease: EASE }}
                className={`fixed inset-x-0 z-20 px-4 md:bottom-6 ${rail ? 'md:left-24 lg:left-64' : ''} ${topLevel ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))]' : 'bottom-[calc(0.75rem+env(safe-area-inset-bottom))]'}`}
              >
                <Link to="/checkout" className="mx-auto flex min-h-16 w-full max-w-xl items-center justify-between gap-3 rounded-full bg-accent py-2 pr-6 pl-3 text-on-accent shadow-float transition-transform active:scale-[0.99]">
                  <span className="flex min-w-0 items-center gap-3 font-semibold">
                    <m.span
                      key={cartCount(cart)}
                      initial={{ scale: 0.85 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      className="tabular flex size-10 shrink-0 items-center justify-center rounded-full bg-kuning text-base font-bold text-on-kuning"
                      aria-hidden="true"
                    >
                      {cartCount(cart)}
                    </m.span>
                    <span className="min-w-0 leading-tight">
                      <span className="sr-only">Keranjang ({cartCount(cart)}) · </span>
                      <span aria-hidden="true" className="block text-base font-bold">
                        Lihat keranjang
                      </span>
                      <span className="block text-sm text-pretty opacity-85">Ambil di {cart.tenantName}</span>
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-display text-lg font-bold">{rupiah(cartSubtotal(cart))}</span>
                </Link>
              </m.div>
            )}
          </AnimatePresence>

          {chrome && topLevel && <BottomNav role={role} unread={unread} section={section} />}
          <ConfirmHost />
        </div>
      </LazyMotion>
    </MotionConfig>
  )
}

// Titik merah kecil yang menimpa sudut kanan atas ikon, seperti lencana di Gojek dan tab iOS. Jumlahnya dibacakan
// lewat label aksesibel menu, jadi titiknya sendiri hanya penanda.
function NavBadge({ count, ring }: { count: number; ring: string }) {
  if (count === 0) return null
  return (
    <m.span
      key={count}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2, ease: EASE }}
      aria-hidden="true"
      className={`absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-danger ring-2 ${ring}`}
    />
  )
}

function BottomNav({ role, unread, section }: { role: Role; unread: Record<Role, number>; section: string | null }) {
  return (
    <div className="bilah-menu safe-bottom pointer-events-none fixed inset-x-0 bottom-2 z-30 flex justify-center px-3 md:hidden">
      <div className="pointer-events-auto relative">
        <GlassTabBar
          value={section}
          items={NAV[role].map((i) => ({
            value: i.to,
            label: i.label,
            icon: (
              <span className="relative">
                <Icon name={i.icon} size={24} />
                {i.icon === 'notifikasi' && <NavBadge count={unread[role]} ring="ring-white dark:ring-surface" />}
              </span>
            ),
          }))}
        />
      </div>
    </div>
  )
}

function SideNav({ role, unread, section }: { role: Role; unread: Record<Role, number>; section: string | null }) {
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
          {NAV[role].map((item) => {
            const on = item.to === section
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  activeOptions={{ exact: true }}
                  aria-current={on ? 'page' : undefined}
                  aria-label={item.icon === 'notifikasi' && unread[role] > 0 ? `${item.label}, ${unread[role]} belum dibaca` : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-xs transition-colors hover:bg-white/10 hover:text-on-brand lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm ${
                    on ? 'bg-white/12 font-bold text-on-brand' : 'font-semibold text-on-brand-muted'
                  }`}
                >
                  <span className="relative">
                    <Icon name={item.icon} size={24} active={on} />
                    {item.icon === 'notifikasi' && <NavBadge count={unread[role]} ring="ring-brand" />}
                  </span>
                  {item.label}
                </Link>
              </li>
            )
          })}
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
        className={
          wide
            ? 'relative flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white/12 px-4 text-sm font-semibold whitespace-nowrap text-on-brand transition-colors hover:bg-white/20 lg:justify-start'
            : '-mr-2 relative flex h-11 items-center gap-1 rounded-full px-2 text-on-brand transition-colors hover:bg-white/10 active:bg-white/15'
        }
      >
        {/* Di HP cukup ikon peran dan panah kecil (pilihan Haidar); nama akun tetap terbaca lewat label aksesibel. */}
        <Icon name={ROLE_ICON[current]} size={wide ? 18 : 22} />
        {wide && <span className="hidden lg:inline">{ACCOUNTS.find((a) => a.id === current)?.name}</span>}
        <Icon name="bawah" size={16} className={`text-on-brand-muted ${wide ? 'hidden lg:ml-auto lg:block' : ''}`} />
        {elsewhere > 0 && (
          <span aria-hidden="true" className={`absolute size-3 rounded-full border-2 border-brand bg-kuning ${wide ? '-top-0.5 -right-0.5' : 'top-1.5 left-6'}`} />
        )}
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
                    <span className="block font-semibold">{a.name}</span>
                    <span className="block text-sm text-muted">{a.description}</span>
                  </span>
                  {count > 0 && <span className="tabular shrink-0 rounded-full bg-kuning px-2 text-xs leading-6 font-semibold text-on-kuning">{count} baru</span>}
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
function NoticeToast({ role, notices, withHeader }: { role: Role; notices: Notice[]; withHeader: boolean }) {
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
    // Kabar tentang halaman atau pesanan yang sedang dibuka sudah terlihat di halaman itu sendiri.
    else if (fresh.url.split('?')[0] !== pathname && !(fresh.orderId && pathname.includes(fresh.orderId))) setToast(fresh)
  }, [notices, role, pathname])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <div
      role="status"
      className={`pointer-events-none fixed inset-x-0 z-40 flex ${withHeader ? 'top-[calc(env(safe-area-inset-top)+4.25rem)]' : 'top-[calc(env(safe-area-inset-top)+0.75rem)]'} justify-center px-3 md:top-4 md:justify-end md:px-4`}
    >
      <AnimatePresence mode="wait">
        {toast && toast.to === role && (
          <m.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.32, ease: EASE }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 kartu rounded-3xl bg-surface p-3.5 shadow-float"
          >
            <Icon name="notifikasi" size={22} active className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{toast.title}</p>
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
              <Icon name="tutup" size={20} />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
