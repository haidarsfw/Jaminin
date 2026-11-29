import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { QRCodeSVG } from 'qrcode.react'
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

// Halaman pembuka demo: logo, slogan, contoh tiket kode ambil (yang didapat pembeli), dan tiga akun demo.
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
    // iPad mendatar dan laptop: layar terbelah, panel biru tua dengan slogan dan tiket di kiri, pilihan akun di kanan.
    <div className="-mx-4 flex min-h-dvh flex-col md:-mx-8 lg:mx-0 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-10 lg:py-8">
      <section className="on-brand safe-top rounded-b-[2.5rem] bg-brand bg-(image:--brand-shade) px-6 pt-14 text-on-brand shadow-raised md:pt-20 lg:flex lg:items-center lg:rounded-[2.5rem] lg:px-10 lg:py-16">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center gap-3">
            <LogoMark size={56} />
            <Wordmark className="text-[2.5rem] leading-none" />
          </div>
          <h1 className="mt-8 font-display text-[2rem] leading-tight font-bold">Pesan dulu, ambil tanpa antre.</h1>
          <p className="mt-2 text-on-brand-muted">Pilih jam ambil tiap 5 menit, bayar di muka, lalu ambil sendiri di kantin BINUS @Bekasi.</p>
          {/* Contoh tiket yang didapat pembeli setelah membayar, selebar teks di atasnya supaya simetris. */}
          <div aria-hidden="true" className="tiket-bayang relative mt-8 -mb-16 w-full -rotate-2 lg:mt-12 lg:mb-0">
            <div className="tiket grid grid-cols-[minmax(0,1fr)_var(--sobek)] rounded-3xl bg-kuning text-on-kuning [--sobek:6.5rem] md:[--sobek:8rem]">
              <div className="min-w-0 p-5">
                <p className="text-sm font-semibold">Kode ambil</p>
                <p className="tabular mt-2 font-display text-[2rem] leading-tight font-bold tracking-[0.12em] min-[380px]:text-[2.5rem] md:text-[3rem]">J4M1</p>
                <p className="mt-2 text-sm font-semibold">#003 · ambil 11.10</p>
              </div>
              <div className="flex items-center justify-center p-3">
                <div className="rounded-xl bg-white p-1.5">
                  <QRCodeSVG value="https://jaminin.vercel.app" size={64} level="L" className="md:size-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto w-full max-w-md flex-1 px-4 pt-24 pb-6 lg:flex lg:flex-col lg:justify-center lg:px-0 lg:pt-6" aria-labelledby="judul-masuk">
        <h2 id="judul-masuk" className="text-lg font-bold">
          Masuk sebagai
        </h2>
        <p className="mt-1 text-sm text-muted">Akun demo bisa diganti kapan saja dari tombol akun.</p>
        <ul className="mt-4 space-y-3">
          {ACCOUNTS.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => enter(a.id)}
                className="flex min-h-20 w-full items-center gap-4 kartu rounded-3xl bg-surface px-4 py-3 text-left transition hover:bg-surface-2 active:scale-[0.99]"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-kuning text-on-kuning">
                  <Icon name={ICON[a.id]} size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold">{a.name}</span>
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
