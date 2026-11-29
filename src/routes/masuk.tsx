import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { LogoMark, Wordmark } from '@/components/Brand'
import { Icon, type IconName } from '@/components/icons'
import { demo } from '@/demo/store'
import type { Role } from '@/demo/types'
import { ACCOUNTS, homeOf, routeRole } from '@/lib/roles'

export const Route = createFileRoute('/masuk')({
  validateSearch: (search: Record<string, unknown>): { next?: string } =>
    typeof search.next === 'string' && search.next.startsWith('/') && !search.next.startsWith('//') ? { next: search.next } : {},
  component: LoginPage,
})

const ICON: Record<Role, IconName> = { pembeli: 'pembeli', penjual: 'toko', tim: 'tim' }

// Halaman pembuka demo: logo, slogan, dan tiga akun demo. Satu ketukan langsung masuk.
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
    <div className="-mx-4 flex min-h-dvh flex-col md:-mx-8">
      <section className="on-brand safe-top rounded-b-[2.5rem] bg-brand px-6 pt-14 pb-12 text-on-brand md:pt-20">
        <div className="mx-auto max-w-md">
          <div className="flex items-center gap-3">
            <LogoMark size={56} />
            <Wordmark className="text-[2.5rem] leading-none" />
          </div>
          <h1 className="mt-8 text-[1.75rem] leading-tight font-extrabold tracking-[-0.01em]">Pesan dulu, ambil tanpa antre.</h1>
          <p className="mt-2 text-on-brand-muted">Pilih jam ambil tiap 5 menit, bayar di muka, lalu ambil sendiri di kantin BINUS @Bekasi.</p>
        </div>
      </section>
      <section className="mx-auto w-full max-w-md flex-1 px-4 py-6" aria-labelledby="judul-masuk">
        <h2 id="judul-masuk" className="text-lg font-extrabold">
          Masuk sebagai
        </h2>
        <p className="mt-1 text-sm text-muted">Akun demo bisa diganti kapan saja dari tombol akun.</p>
        <ul className="mt-4 space-y-3">
          {ACCOUNTS.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => enter(a.id)}
                className="flex min-h-20 w-full items-center gap-4 rounded-3xl bg-surface px-4 py-3 text-left transition hover:bg-surface-2 active:scale-[0.99]"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-kuning text-on-kuning">
                  <Icon name={ICON[a.id]} size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-extrabold">{a.name}</span>
                  <span className="block text-sm text-muted">{a.description}</span>
                </span>
                <Icon name="kanan" size={20} className="text-muted" />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">Pembayaran di prototipe ini simulasi, tanpa uang sungguhan.</p>
      </section>
    </div>
  )
}
