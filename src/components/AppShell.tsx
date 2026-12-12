import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Fragment, memo, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, useIsPresent, usePresenceData } from 'motion/react'
import * as m from 'motion/react-m'
import { demo, useDemo } from '@/demo/store'
import type { DemoState, Notice, NoticeKind, Role } from '@/demo/types'
import { cartCount, cartSubtotal, useCart } from '@/lib/cart'
import { rupiah } from '@/lib/format'
import { detik, GERAK, KELUAR, pegas } from '@/lib/gerak'
import { showSystemNotice } from '@/lib/notify'
import { ketukTabAktif } from '@/lib/pindahTab'
import { bunyi } from '@/lib/sound'
import { ACCOUNTS, homeOf } from '@/lib/roles'
import { Logo, LogoMark } from './Brand'
import { GlassTabBar, KacaLatar } from './Glass'
import { TarikSegar } from './TarikSegar'
import { bukaTanya, LembarTanya, TombolTanya, useTanyaBuka, useTanyaLaptop } from './TanyaJaminin'
import { Icon, type IconName } from './icons'
import { AngkaGulir, ConfirmHost, Dialog, useMedia } from './ui'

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
    { to: '/penjual/laporan', label: 'Laporan', icon: 'ringkasan' },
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
// Pembeli di HP mendapat tab Tanya yang membuka lembar Tanya Jaminin, bukan halaman (pilihan Haidar 9 Desember). Nilainya
// tanpa garis miring, jadi GlassTabBar merendernya sebagai tombol. Di iPad dan laptop gantinya pil di pojok Beranda.
// Disimpan sekali per peran supaya pil menu (memo) tidak dirender ulang dan kacanya tidak menggambar ulang rim.
const TABS: Record<Role, NavItem[]> = {
  pembeli: [NAV.pembeli[0], NAV.pembeli[1], { to: 'tanya', label: 'Tanya', icon: 'obrolan' }, NAV.pembeli[3]],
  penjual: NAV.penjual.filter((i) => i.icon !== 'notifikasi'),
  tim: NAV.tim.filter((i) => i.icon !== 'notifikasi'),
}
const tabsOf = (role: Role) => TABS[role]

// Bagian menu yang sedang aktif. Halaman tenant, checkout, dan bayar termasuk Beranda, supaya menu samping tetap
// menandai bagiannya saat pembeli masuk ke halaman dalam.
function sectionOf(role: Role, path: string): string | null {
  if (path === '/bantuan') return '/akun'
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
  const [ciut, setCiut] = useSideCollapsed()
  // Menu bawah HP mengecil jadi pil ikon saat digulir ke bawah (iOS 26). Ketukan pada pil membukanya lagi.
  const [scrolledDown, openMenu] = useScrolledDown(pathname)
  const small = topLevel && scrolledDown
  const akarRef = useRef<HTMLDivElement>(null)
  // Lebar kedua angka total dipakai CSS: yang besar untuk ruang teks bilah penuh, yang kecil untuk lebar pil keranjang.
  const ukurTotalPenuh = useUkurLebar(akarRef, '--total-penuh')
  const ukurTotalKecil = useUkurLebar(akarRef, '--total-kecil')
  // Bilah keranjang hanya di Beranda dan halaman tenant, tempat orang memilih menu, tanpa ikon keranjang di kepala
  // tab lain (keputusan Haidar, 6 Desember malam). Di iPad dan laptop letaknya di tengah area isi.
  const tempatBelanja = path === '/' || path.startsWith('/tenant/')
  const showCartBar = role === 'pembeli' && !!cart && tempatBelanja
  // Pil Tanya Jaminin (I5, I6) di pojok kanan bawah Beranda pembeli, hanya iPad dan laptop. Di HP lewat tab Tanya.
  const tanyaPojok = role === 'pembeli' && path === '/'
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
        {/* Isi berjarak 27 px dari menu samping di laptop (pilihan Haidar 5 Desember, dikunci lagi 8 Desember setelah skala
            huruf naik): tepi menu 0,75rem + lebar menu + 1,35rem - padding main 2rem. */}
        <div ref={akarRef} className={`geser-isi min-h-dvh ${rail ? (ciut ? 'md:pl-[6.1rem]' : 'md:pl-[6.1rem] lg:pl-[14.1rem]') : ''}`}>
          <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-surface focus:p-3">
            Lewati ke isi
          </a>
          {chrome && (
            <>
              {topLevel ? (
              <header className="on-brand safe-top sticky top-0 z-30 bg-brand text-on-brand md:hidden">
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
          <TarikSegar aktif={chrome && topLevel} />

          <main id="isi" className={`mx-auto w-full max-w-[100rem] px-4 md:px-8 ${chrome ? `${topLevel ? 'pt-4' : 'pt-[calc(1rem+env(safe-area-inset-top))]'} ${focusFlow ? 'md:pt-2' : 'md:pt-8'} ${showCartBar ? (tanyaPojok ? 'md:pb-44' : 'md:pb-32') : 'md:pb-24'} ${topLevel ? (showCartBar ? 'pb-44' : 'pb-32') : showCartBar ? 'pb-32' : 'pb-12'}` : onLogin ? 'pb-10' : 'pt-[calc(1rem+env(safe-area-inset-top))] pb-10 md:pt-8'}`}>
            {children}
          </main>

          <AnimatePresence custom={bilahDariRute}>
            {showCartBar && cart && (
              <BilahGerak
                key="bilah-keranjang"
                className={`bilah-keranjang fixed inset-x-0 z-[31] px-4 max-[22.5rem]:px-3 transition-[bottom] duration-(--gerak-sedang) ease-(--kurva-pegas) md:bottom-6 md:px-8 ${rail ? (ciut ? 'md:left-[6.1rem]' : 'md:left-[6.1rem] lg:left-[14.1rem]') : ''} ${
                  topLevel ? `bottom-[calc(5rem+var(--dasar-menu))] ${small ? 'keranjang-kecil' : ''}` : 'bottom-(--dasar-bilah)'
                }`}
              >
                <Link
                  to="/checkout"
                  className="keranjang-tautan kaca relative mx-auto flex min-h-16 w-full max-w-xl items-center py-2 pr-[calc(var(--total-penuh,6rem)+var(--kanan-penuh)+12px)] pl-16 transition-transform active:scale-[0.99]"
                >
                  {/* Latar, bulatan ikon, dan total ada di satu lapisan yang menyusut jadi pil di samping menu kecil. */}
                  <span className="keranjang-latar" aria-hidden="true">
                    <span data-keranjang-tujuan className="keranjang-angka flex size-10 items-center justify-center rounded-full">
                      <Icon name="keranjang" size={22} />
                      <span className="keranjang-lencana tabular">
                        <AngkaGulir teks={String(cartCount(cart))} nilai={cartCount(cart)} />
                      </span>
                    </span>
                    <span ref={ukurTotalPenuh} className="keranjang-total total-penuh tabular text-lg font-extrabold max-[22.5rem]:text-base">
                      <AngkaGulir teks={rupiah(cartSubtotal(cart))} nilai={cartSubtotal(cart)} />
                    </span>
                    <span ref={ukurTotalKecil} className="keranjang-total total-kecil tabular text-base font-bold">
                      <AngkaGulir teks={rupiah(cartSubtotal(cart))} nilai={cartSubtotal(cart)} />
                    </span>
                  </span>
                  <KacaLatar className="keranjang-rim" />
                  <span className="keranjang-teks relative min-w-0 leading-tight font-semibold">
                    <span className="sr-only">Keranjang ({cartCount(cart)}) · </span>
                    <span aria-hidden="true" className="block truncate text-base font-bold">
                      Lihat keranjang
                    </span>
                    <span className="block truncate text-sm opacity-85">
                      <span className="sr-only">Ambil di </span>
                      {cart.tenantName}
                    </span>
                    <span className="sr-only">, total {rupiah(cartSubtotal(cart))}</span>
                  </span>
                </Link>
              </BilahGerak>
            )}
          </AnimatePresence>

          {chrome && topLevel && <BottomNav role={role} section={section} small={small} berdampingan={small && showCartBar} onExpand={openMenu} />}
          {chrome && tanyaPojok && <TombolTanya naik={showCartBar} />}
          {chrome && role === 'pembeli' && <LembarTanya halaman={pathname} naik={showCartBar} />}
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
      transition={{ duration: detik(GERAK.cepat), ease: pegas }}
      aria-hidden="true"
      className={`absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-danger ring-2 ${ring}`}
    />
  )
}

function BottomNav({ role, section, small, berdampingan, onExpand }: { role: Role; section: string | null; small: boolean; berdampingan: boolean; onExpand: () => void }) {
  const tabs = tabsOf(role)
  const pilih = tabs.findIndex((t) => t.to === section)
  // Menu mengecil jadi pil ikon di tengah (pilihan Haidar, foto 55). Bilah glisse tidak pernah berubah ukuran: saat
  // mengecil, tiruannya (PilMenu) mengambil alih dan hanya bergeser dengan translate, sehingga tiap bingkai ringan.
  // Fokus papan ketik ke tautan menu membukanya lagi. Kalau ada keranjang, pil bergeser ke kiri memberi tempat pil
  // keranjang di sampingnya (pilihan Haidar, foto 58).
  return (
    <div
      data-kecil={small || undefined}
      data-berdampingan={berdampingan || undefined}
      className="bilah-menu pointer-events-none fixed inset-x-0 bottom-(--dasar-menu) z-30 flex justify-center px-3 md:hidden"
      style={{ '--n': tabs.length, '--pilih': pilih } as CSSProperties}
    >
      <div className="relative">
        <div className="menu-penuh" onFocusCapture={small ? onExpand : undefined}>
          <MenuGlisse tabs={tabs} section={section} />
        </div>
        <PilMenu tabs={tabs} pilih={pilih} onExpand={onExpand} />
      </div>
    </div>
  )
}

// Dibungkus memo supaya bilah glisse tidak mengukur ulang dirinya setiap kali menu mengecil atau membesar.
const MenuGlisse = memo(function MenuGlisse({ tabs, section }: { tabs: NavItem[]; section: string | null }) {
  return <GlassTabBar value={section} items={tabs.map((i) => ({ value: i.to, label: i.label, icon: <Icon name={i.icon} size={26} /> }))} onAksi={bukaTanya} />
})

// Tiruan menu bawah yang tampil selama mengecil dan saat kecil, digambar persis seperti bilah glisse supaya pergantian
// keduanya tidak terlihat. Pembaca layar tetap memakai tautan asli di bilah glisse.
const PilMenu = memo(function PilMenu({ tabs, pilih, onExpand }: { tabs: NavItem[]; pilih: number; onExpand: () => void }) {
  return (
    <div aria-hidden="true" className="pil-menu kaca" onClick={onExpand}>
      <span className="pil-latar" />
      <KacaLatar className="pil-rim pil-rim-penuh" />
      <KacaLatar className="pil-rim pil-rim-kecil" />
      {tabs.map((t, i) => (
        <span key={t.to} className="pil-tab" data-pilih={i === pilih || undefined} style={{ '--i': i } as CSSProperties}>
          <span className="lg-tab-icon">
            <Icon name={t.icon} size={26} />
          </span>
          <span className="lg-tab-label">{t.label}</span>
        </span>
      ))}
      {pilih >= 0 && <span className="pil-sorot" />}
    </div>
  )
})

// Menu samping kaca yang melayang (iPadOS 26, macOS). Di iPad tegak selalu rel ikon; di layar lebar bisa diciutkan.
// Rel hanya berisi ikon (permintaan Haidar); nama menu tetap dibaca pembaca layar dan muncul sebagai tooltip.
function SideNav({ role, unread, section, ciut, onToggle }: { role: Role; unread: Record<Role, number>; section: string | null; ciut: boolean; onToggle: () => void }) {
  const lebar = !ciut
  const layarLebar = useMedia('(min-width: 64rem)')
  const rel = ciut || !layarLebar
  return (
    <aside
      className={`on-brand samping-kaca fixed top-3 bottom-3 left-3 z-30 hidden flex-col overflow-hidden rounded-[1.75rem] text-on-brand transition-[width] duration-(--gerak-sedang) ease-(--kurva-pegas) md:flex ${lebar ? 'w-24 lg:w-56' : 'w-24'}`}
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
              <Fragment key={item.to}>
                {role === 'pembeli' && item.icon === 'akun' && <TanyaSamping lebar={lebar} rel={rel} />}
                <li>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: true }}
                    onClick={(e) => ketukTabAktif(e, item.to)}
                    aria-current={on ? 'page' : undefined}
                    aria-label={item.icon === 'notifikasi' && unread[role] > 0 ? `${item.label}, ${unread[role]} belum dibaca` : undefined}
                    title={rel ? item.label : undefined}
                    className={`mx-auto flex size-14 items-center justify-center rounded-2xl transition-colors hover:bg-white/10 hover:text-on-brand ${
                      lebar ? 'lg:mx-0 lg:w-full lg:justify-start lg:gap-3 lg:px-3 lg:text-sm' : ''
                    } ${on ? 'bg-white/14 font-bold text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]' : 'font-semibold text-on-brand-muted'}`}
                  >
                    <span className="relative">
                      <Icon name={item.icon} size={24} active={on} />
                      {item.icon === 'notifikasi' && <NavBadge count={unread[role]} ring="ring-brand" />}
                    </span>
                    <span className={lebar ? 'sr-only lg:not-sr-only lg:whitespace-nowrap' : 'sr-only'}>{item.label}</span>
                  </Link>
                </li>
              </Fragment>
            )
          })}
        </ul>
      </nav>
      <div className="p-2.5 pb-4">
        <AccountSwitch current={role} unread={unread} wide ciut={!lebar} />
      </div>
    </aside>
  )
}

// Item Tanya di menu samping pembeli, hanya laptop (iPad memakai ikon pojok). Tombol, bukan tautan, karena membuka panel
// di atas halaman yang sedang dibuka.
function TanyaSamping({ lebar, rel }: { lebar: boolean; rel: boolean }) {
  const buka = useTanyaBuka()
  const laptop = useTanyaLaptop()
  if (!laptop) return null
  return (
    <li>
      <button
        type="button"
        onClick={bukaTanya}
        aria-haspopup="dialog"
        aria-expanded={buka}
        title={rel ? 'Tanya Jaminin' : undefined}
        className={`mx-auto flex size-14 items-center justify-center rounded-2xl transition-colors hover:bg-white/10 hover:text-on-brand ${
          lebar ? 'lg:mx-0 lg:w-full lg:justify-start lg:gap-3 lg:px-3 lg:text-sm' : ''
        } ${buka ? 'bg-white/14 font-bold text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]' : 'font-semibold text-on-brand-muted'}`}
      >
        <Icon name="obrolan" size={24} active={buka} />
        <span className={lebar ? 'sr-only lg:not-sr-only lg:whitespace-nowrap' : 'sr-only'}>Tanya</span>
      </button>
    </li>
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
      // Naik pekat dari bawah (dari balik menu bawah), tidak memudar, supaya tidak pernah tembus menimpa isi halaman.
      initial={dariRute ? false : { y: '150%' }}
      animate={{ y: 0 }}
      exit={lepas ? { opacity: 0, transition: { duration: 0 } } : { y: '150%', transition: { duration: detik(GERAK.cepat), ease: KELUAR } }}
      transition={{ duration: detik(GERAK.sedang), ease: pegas }}
      className={lepas ? `invisible ${className.replace('bilah-keranjang', '')}` : className}
    >
      {children}
    </m.div>
  )
}

// Jarak isi ke menu samping hanya beranimasi saat pengguna menciutkan atau melebarkan menu. Saat menu muncul karena
// pindah halaman (dari checkout atau bayar), isi langsung di tempatnya, supaya tidak bergeser di tengah transisi.
let geserSelesai = 0
function tandaiGeserSamping() {
  document.documentElement.dataset.geserSamping = ''
  clearTimeout(geserSelesai)
  geserSelesai = window.setTimeout(() => delete document.documentElement.dataset.geserSamping, GERAK.sedang + 100)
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
    tandaiGeserSamping()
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
        tandaiGeserSamping()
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
// Statusnya terikat pada alamat halaman, jadi pindah halaman selalu dimulai dengan menu terbuka. Lompatan gulir sesaat
// setelah pindah halaman (posisi tab yang diingat, posisi setelah dimuat ulang) bukan gulir pengguna, jadi diabaikan:
// menu hanya mengecil saat pengguna sendiri menggulir ke bawah (permintaan Haidar, 8 Desember 2026).
const TENANG_MS = 400
function useScrolledDown(pathname: string): [boolean, () => void] {
  const [state, setState] = useState({ path: pathname, down: false })
  useEffect(() => {
    let last = window.scrollY
    let ticking = false
    const mulai = performance.now()
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        // Dibatasi ke rentang gulir yang sah: pantulan karet iOS di dasar halaman bukan gulir ke atas, jadi menu
        // dan keranjang tidak ikut membesar saat menyentuh dasar.
        const maks = document.documentElement.scrollHeight - window.innerHeight
        const y = Math.min(Math.max(window.scrollY, 0), Math.max(maks, 0))
        if (performance.now() - mulai < TENANG_MS) {
          last = y
          ticking = false
          return
        }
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
  const buka = useCallback(() => setState({ path: pathname, down: false }), [pathname])
  return [state.path === pathname && state.down, buka]
}

// Lebar sebuah elemen ditulis ke variabel CSS di akar kerangka, untuk ukuran yang dihitung CSS.
function useUkurLebar(akarRef: RefObject<HTMLDivElement | null>, nama: string) {
  return useCallback(
    (el: HTMLElement | null) => {
      if (!el) return
      // Ditunda ke bingkai berikutnya: variabel ini ikut mengubah ukuran rim kaca yang juga diamati glisse, dan mengubahnya
      // di dalam callback memicu peringatan "ResizeObserver loop" di Safari.
      let bingkai = 0
      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(bingkai)
        bingkai = requestAnimationFrame(() => akarRef.current?.style.setProperty(nama, `${el.offsetWidth}px`))
      })
      ro.observe(el)
      return () => {
        cancelAnimationFrame(bingkai)
        ro.disconnect()
      }
    },
    [akarRef, nama],
  )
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

// Kabar ini sudah berbunyi dari tindakan pemakainya sendiri (bayar, batal) atau dari dering pesanan baru penjual.
const TANPA_KABAR = new Set<NoticeKind>(['pesanan_diterima', 'uang_kembali', 'pesanan_baru'])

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
    if (document.visibilityState === 'visible') {
      if (fresh.kind === 'siap_diambil') bunyi.siap()
      else if (!TANPA_KABAR.has(fresh.kind)) bunyi.kabar()
    }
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
            exit={{ opacity: 0, y: -8, transition: { duration: detik(GERAK.cepat), ease: KELUAR } }}
            transition={{ duration: detik(GERAK.sedang), ease: pegas }}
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
