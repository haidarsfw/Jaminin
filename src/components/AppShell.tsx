import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, useIsPresent, usePresenceData } from 'motion/react'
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
import { AngkaGulir, ConfirmHost, Dialog, useWide } from './ui'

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

// Tab bawah di HP tanpa Notifikasi: lonceng di kepala atas seperti GoFood dan Grab (keputusan Haidar), supaya menu
// bawah penjual dan tim muat di HP 320 px. Menu samping di iPad dan laptop tetap memuat Notifikasi.
const tabsOf = (role: Role) => NAV[role].filter((i) => i.icon !== 'notifikasi')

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

// Alamat halaman yang sedang tampil. useLocation sudah berganti ke alamat tujuan sebelum halaman baru selesai dimuat,
// sehingga kepala dan menu bawah ikut berganti lebih dulu dan tampak berkedip di atas halaman lama saat transisi.
function useHalaman() {
  return useRouterState({ select: (s) => s.matches[s.matches.length - 1]?.pathname ?? s.location.pathname })
}

// Kerangka aplikasi. HP: kepala biru tua dengan logo dan tombol ganti akun, navigasi di bawah. iPad dan laptop:
// navigasi di sisi kiri dan isi selebar layar (keputusan Haidar). Bilah keranjang melayang di atas navigasi bawah,
// atau di dasar layar pada halaman tanpa navigasi bawah.
export function AppShell({ children }: { children: ReactNode }) {
  const state = useDemo()
  const pathname = useHalaman()
  const cart = useCart()
  const role = state.accountId
  const unread = unreadByRole(state)
  const onLogin = pathname === '/masuk'
  const chrome = !onLogin && !!role
  // Seperti Gojek: menu bawah hanya ada di halaman tujuan utama tiap peran. Halaman di dalamnya (tenant, checkout,
  // bayar, detail pesanan) memakai tombol kembali di atas dan tombol aksi yang menempel di bawah.
  const path = pathname.replace(/\/$/, '') || '/'
  const topLevel = !!role && tabsOf(role).some((i) => i.to === path)
  // Di iPad dan laptop menu samping tetap ada di halaman dalam (panduan Apple dan Android), kecuali checkout dan
  // bayar: alur tertutup tanpa menu, hanya logo dan tombol kembali (pola enclosed checkout).
  const focusFlow = path === '/checkout' || path.startsWith('/bayar')
  const rail = chrome && !focusFlow
  const section = role ? sectionOf(role, path) : null
  const wide = useWide()
  const [ciut, setCiut] = useSideCollapsed()
  // Menu bawah HP mengecil saat digulir ke bawah (iOS 26). Ketukan pada lingkaran kaca membukanya lagi.
  const [scrolledDown, openMenu] = useScrolledDown(pathname)
  const small = topLevel && scrolledDown
  // Di layar lebar keranjang ada di menu samping (keputusan Haidar), jadi bilah melayang hanya untuk HP dan iPad tegak.
  const showCartBar =
    role === 'pembeli' && !!cart && routeRole(pathname) === 'pembeli' && !['/keranjang', '/checkout'].includes(pathname) && !pathname.startsWith('/bayar') && !(wide && rail)
  // Apakah bilah keranjang terakhir muncul atau pergi karena pindah halaman (bukan karena isi keranjang berubah).
  const [jejakBilah, setJejakBilah] = useState({ path: pathname, tampil: showCartBar, dariRute: false })
  let bilahDariRute = jejakBilah.dariRute
  if (jejakBilah.path !== pathname || jejakBilah.tampil !== showCartBar) {
    bilahDariRute = jejakBilah.path !== pathname
    setJejakBilah({ path: pathname, tampil: showCartBar, dariRute: bilahDariRute })
  }

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        {/* Isi berjarak 1,5rem dari menu samping (pilihan Haidar, foto 26): tepi menu 0,75rem + lebar menu + 1,5rem - padding main 2rem. */}
        <div className={`min-h-dvh transition-[padding] duration-300 ease-(--ease-out) ${rail ? (ciut ? 'md:pl-[6.25rem]' : 'md:pl-[6.25rem] lg:pl-[16.25rem]') : ''}`}>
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
                  <div className="ml-auto flex items-center">
                    <Link
                      to="/notifikasi"
                      aria-label={unread[role] > 0 ? `Notifikasi, ${unread[role]} belum dibaca` : 'Notifikasi'}
                      className="flex size-11 items-center justify-center rounded-full text-on-brand transition-colors hover:bg-white/10 active:bg-white/15"
                    >
                      <span className="relative">
                        <Icon name="notifikasi" size={24} />
                        <NavBadge count={unread[role]} ring="ring-brand" />
                      </span>
                    </Link>
                    <AccountSwitch current={role} unread={unread} />
                  </div>
                </div>
              </header>
              ) : (
                // Halaman dalam di HP tanpa kepala, seperti Gojek. Status bar PWA iPhone selalu bertulisan putih,
                // jadi area di belakangnya tetap biru tua. Di browser biasa tingginya nol.
                <div aria-hidden="true" className="fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-brand md:hidden" />
              )}
              {rail && <SideNav role={role} unread={unread} section={section} ciut={ciut} onToggle={() => setCiut(!ciut)} />}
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

          <main id="isi" className={`mx-auto w-full max-w-[100rem] px-4 md:px-8 ${chrome ? `${topLevel ? 'pt-4' : 'pt-[calc(1rem+env(safe-area-inset-top))]'} ${focusFlow ? 'md:pt-2' : 'md:pt-8'} md:pb-24 ${topLevel ? (showCartBar ? 'pb-44' : 'pb-32') : showCartBar ? 'pb-32' : 'pb-12'}` : 'pb-10'}`}>
            {children}
          </main>

          <AnimatePresence custom={bilahDariRute}>
            {showCartBar && cart && (
              <BilahGerak
                key="bilah-keranjang"
                className={`bilah-keranjang fixed inset-x-0 z-20 px-4 transition-[bottom,padding] duration-300 ease-(--ease-out) md:bottom-6 ${rail ? 'md:left-[6.25rem]' : ''} ${
                  small ? 'bottom-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[5.25rem]' : topLevel ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))]' : 'bottom-[calc(0.75rem+env(safe-area-inset-bottom))]'
                }`}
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
                      <span aria-hidden="true" className="block text-base font-bold whitespace-nowrap">
                        {small ? 'Keranjang' : 'Lihat keranjang'}
                      </span>
                      {!small && <span className="block text-sm text-pretty opacity-85">Ambil di {cart.tenantName}</span>}
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-lg font-extrabold">
                    <AngkaGulir teks={rupiah(cartSubtotal(cart))} nilai={cartSubtotal(cart)} />
                  </span>
                </Link>
              </BilahGerak>
            )}
          </AnimatePresence>

          {chrome && topLevel && <BottomNav role={role} section={section} small={small} onExpand={openMenu} />}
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

const SPRING = { type: 'spring' as const, stiffness: 520, damping: 40, mass: 0.8 }

function BottomNav({ role, section, small, onExpand }: { role: Role; section: string | null; small: boolean; onExpand: () => void }) {
  const tabs = tabsOf(role)
  const active = tabs.find((i) => i.to === section) ?? tabs[0]
  return (
    <div className="bilah-menu safe-bottom pointer-events-none fixed inset-x-0 bottom-2 z-30 flex justify-center px-3 md:hidden">
      <AnimatePresence>
        {small && (
          <m.div
            key="menu-kecil"
            initial={{ opacity: 0, scale: 0.4, x: 56 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.4, x: 56 }}
            transition={SPRING}
            className="pointer-events-auto absolute bottom-0 left-3 origin-left"
          >
            <button
              type="button"
              onClick={onExpand}
              aria-label={`Buka menu, sedang di ${active.label}`}
              className="menu-mini flex size-16 items-center justify-center rounded-full text-ink transition-transform active:scale-95"
            >
              <Icon name={active.icon} size={26} active />
            </button>
          </m.div>
        )}
      </AnimatePresence>
      {/* Saat mengecil, menu penuh tidak bisa dijangkau papan ketik atau pembaca layar (inert). */}
      <m.div
        className="pointer-events-auto relative origin-bottom-left"
        animate={small ? { scale: 0.3, opacity: 0, x: -120 } : { scale: 1, opacity: 1, x: 0 }}
        transition={SPRING}
        inert={small}
        style={{ pointerEvents: small ? 'none' : 'auto' }}
      >
        <GlassTabBar value={section} items={tabs.map((i) => ({ value: i.to, label: i.label, icon: <Icon name={i.icon} size={26} /> }))} />
      </m.div>
    </div>
  )
}

// Menu samping kaca yang melayang (iPadOS 26, macOS). Di iPad tegak selalu rel ikon; di layar lebar bisa diciutkan.
function SideNav({ role, unread, section, ciut, onToggle }: { role: Role; unread: Record<Role, number>; section: string | null; ciut: boolean; onToggle: () => void }) {
  const lebar = !ciut
  return (
    <aside
      className={`on-brand samping-kaca fixed top-3 bottom-3 left-3 z-30 hidden flex-col overflow-hidden rounded-[1.75rem] text-on-brand transition-[width] duration-300 ease-(--ease-out) md:flex ${lebar ? 'w-24 lg:w-64' : 'w-24'}`}
    >
      <div className={`flex h-20 shrink-0 items-center px-3 ${lebar ? 'justify-center lg:justify-between lg:pl-5' : 'justify-center'}`}>
        <Link to={homeOf(role)} className="flex min-h-11 min-w-11 items-center justify-center" aria-label="jaminin, ke halaman utama">
          <span className={lebar ? 'lg:hidden' : ''}>
            <LogoMark size={34} />
          </span>
          {lebar && (
            <span className="hidden lg:inline-flex">
              <Logo size={28} />
            </span>
          )}
        </Link>
        {lebar && <ToggleSide onToggle={onToggle} ciut={false} />}
      </div>
      {!lebar && (
        <div className="mb-2 hidden justify-center lg:flex">
          <ToggleSide onToggle={onToggle} ciut />
        </div>
      )}
      <nav aria-label="Menu utama" className="flex-1 overflow-y-auto px-2">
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
                  title={lebar ? undefined : item.label}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-xs transition-colors hover:bg-white/10 hover:text-on-brand ${
                    lebar ? 'lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm' : ''
                  } ${on ? 'bg-white/14 font-bold text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]' : 'font-semibold text-on-brand-muted'}`}
                >
                  <span className="relative">
                    <Icon name={item.icon} size={24} active={on} />
                    {item.icon === 'notifikasi' && <NavBadge count={unread[role]} ring="ring-brand" />}
                  </span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      {role === 'pembeli' && <SideCart lebar={lebar} />}
      <div className="p-2.5 pb-4">
        <AccountSwitch current={role} unread={unread} wide ciut={!lebar} />
      </div>
    </aside>
  )
}

function ToggleSide({ onToggle, ciut }: { onToggle: () => void; ciut: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={ciut ? 'Lebarkan menu samping' : 'Ciutkan menu samping'}
      title={`${ciut ? 'Lebarkan' : 'Ciutkan'} (Ctrl atau Cmd + B)`}
      className="hidden size-11 items-center justify-center rounded-full text-on-brand-muted transition-colors hover:bg-white/10 hover:text-on-brand lg:flex"
    >
      <Icon name="samping" size={22} />
    </button>
  )
}

// Bilah keranjang yang muncul atau pergi karena pindah halaman digerakkan View Transition bersama halamannya. Motion
// hanya menggerakkannya saat isi keranjang berubah di halaman yang sama, supaya bilah tidak tertinggal memudar di atas
// tombol Bayar sesudah pindah ke checkout.
function BilahGerak({ className, children }: { className: string; children: ReactNode }) {
  const hadir = useIsPresent()
  const dariRute = usePresenceData() === true
  const lepas = !hadir && dariRute
  return (
    <m.div
      initial={dariRute ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={lepas ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 24, transition: { duration: 0.15 } }}
      transition={{ duration: 0.32, ease: EASE }}
      className={lepas ? `invisible ${className.replace('bilah-keranjang', '')}` : className}
    >
      {children}
    </m.div>
  )
}

// Keranjang di menu samping pada layar lebar, supaya tidak pernah menutupi isi halaman (keputusan Haidar).
function SideCart({ lebar }: { lebar: boolean }) {
  const cart = useCart()
  const pathname = useHalaman()
  if (!cart || pathname === '/checkout') return null
  return (
    <div className="hidden px-2.5 lg:block">
      <Link
        to="/checkout"
        aria-label={`Keranjang (${cartCount(cart)}) · ${rupiah(cartSubtotal(cart))} · ambil di ${cart.tenantName}`}
        className={`flex items-center gap-3 rounded-2xl bg-kuning text-on-kuning shadow-raised transition-transform active:scale-[0.98] ${lebar ? 'p-3' : 'justify-center p-2'}`}
      >
        <m.span
          key={cartCount(cart)}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={SPRING}
          aria-hidden="true"
          className="tabular flex size-10 shrink-0 items-center justify-center rounded-full bg-on-kuning font-bold text-kuning"
        >
          {cartCount(cart)}
        </m.span>
        {lebar && (
          <span aria-hidden="true" className="min-w-0 flex-1 leading-tight">
            <span className="block font-bold">Lihat keranjang</span>
            <span className="block truncate text-sm">{cart.tenantName}</span>
            <span className="tabular block text-lg font-extrabold">
              <AngkaGulir teks={rupiah(cartSubtotal(cart))} nilai={cartSubtotal(cart)} />
            </span>
          </span>
        )}
      </Link>
    </div>
  )
}

// Menu samping: ciut otomatis di bawah 1280 px, pilihan pengguna diingat. Ctrl atau Cmd + B mengganti.
function useSideCollapsed(): [boolean, (v: boolean) => void] {
  const [ciut, setState] = useState(() => {
    try {
      const saved = localStorage.getItem('jaminin:samping')
      if (saved) return saved === 'ciut'
    } catch {
      // Penyimpanan diblokir: pakai bawaan menurut lebar layar.
    }
    return window.innerWidth < 1280
  })
  const set = (v: boolean) => {
    setState(v)
    try {
      localStorage.setItem('jaminin:samping', v ? 'ciut' : 'lebar')
    } catch {
      // Pilihan tidak diingat, tapi tetap berlaku di sesi ini.
    }
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setState((v) => {
          try {
            localStorage.setItem('jaminin:samping', v ? 'lebar' : 'ciut')
          } catch {
            // Abaikan.
          }
          return !v
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return [ciut, set]
}

// Arah gulir: true setelah menggulir ke bawah melewati kepala, false saat menggulir ke atas atau di dekat puncak.
// Statusnya terikat pada alamat halaman, jadi pindah halaman selalu dimulai dengan menu terbuka.
function useScrolledDown(pathname: string): [boolean, () => void] {
  const [state, setState] = useState({ path: pathname, down: false })
  useEffect(() => {
    let last = window.scrollY
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        const dy = y - last
        const next = y < 64 ? false : dy > 6 ? true : dy < -6 ? false : null
        // Hanya ubah status kalau berbeda, supaya kerangka tidak dirender ulang di setiap frame gulir.
        if (next !== null) setState((prev) => (prev.path === pathname && prev.down === next ? prev : { path: pathname, down: next }))
        last = y
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])
  return [state.path === pathname && state.down, () => setState({ path: pathname, down: false })]
}

// Ganti akun demo dalam satu ketukan. Notifikasi akun lain ditandai titik, supaya saat demo di satu perangkat
// terlihat kapan perlu pindah, misalnya ke Penjual setelah pembeli membayar.
function AccountSwitch({ current, unread, wide = false, ciut = false }: { current: Role; unread: Record<Role, number>; wide?: boolean; ciut?: boolean }) {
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
            ? `relative flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white/12 text-sm font-semibold whitespace-nowrap text-on-brand transition-colors hover:bg-white/20 ${ciut ? 'px-0' : 'px-4 lg:justify-start'}`
            : '-mr-2 relative flex h-11 items-center gap-1 rounded-full px-2 text-on-brand transition-colors hover:bg-white/10 active:bg-white/15'
        }
      >
        {/* Di HP cukup ikon peran dan panah kecil (pilihan Haidar); nama akun tetap terbaca lewat label aksesibel. */}
        <Icon name={ROLE_ICON[current]} size={wide ? 18 : 22} />
        {wide && !ciut && <span className="hidden lg:inline">{ACCOUNTS.find((a) => a.id === current)?.name}</span>}
        <Icon name="bawah" size={16} className={`text-on-brand-muted ${wide ? (ciut ? 'hidden' : 'hidden lg:ml-auto lg:block') : ''}`} />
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
  const pathname = useHalaman()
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
