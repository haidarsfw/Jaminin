import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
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

// Halaman pembuka demo: logo, slogan, contoh tiket kode ambil (yang didapat pembeli), dan akun demo.
// Pembeli dijadikan pilihan utama karena penguji bingung harus memilih akun yang mana (keputusan Haidar, 11 Desember 2026).
function LoginPage() {
  const navigate = useNavigate()
  const { next } = Route.useSearch()
  const pembeli = ACCOUNTS.find((a) => a.id === 'pembeli')
  const lainnya = ACCOUNTS.filter((a) => a.id !== 'pembeli')

  function enter(role: Role) {
    demo.login(role)
    // Kembali ke halaman yang tadi dibuka kalau halaman itu memang milik akun ini.
    const target = next && (routeRole(next.split('?')[0]) ?? role) === role ? next : homeOf(role)
    void navigate({ href: target, replace: true })
  }

  return (
    // iPad mendatar dan laptop: layar terbelah, panel biru tua dengan slogan dan tiket di kiri, pilihan akun di kanan.
    <div className="-mx-4 flex min-h-dvh flex-col md:mx-0 md:min-h-[calc(100dvh-2.5rem)] md:justify-center md:pt-10 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-10">
      <section className="on-brand rounded-b-[2.5rem] bg-brand bg-(image:--brand-shade) px-6 pt-[calc(3.5rem+env(safe-area-inset-top))] text-on-brand shadow-raised md:rounded-[2.5rem] md:px-10 md:pt-14 md:pb-20 lg:mt-0 lg:flex lg:items-center lg:rounded-[2.5rem] lg:px-10 lg:py-16">
        <div className="mx-auto w-full max-w-md md:max-w-none lg:max-w-md">
          <div className="flex items-center gap-3">
            <LogoMark size={56} />
            <Wordmark className="text-[2.5rem] leading-none" />
          </div>
          <h1 className="mt-8 font-display text-[2rem] leading-tight font-bold md:mt-12 md:text-[3rem] lg:mt-8 lg:text-[2.25rem]">Pesan dulu, ambil tanpa antre.</h1>
          <p className="mt-2 text-on-brand-muted md:text-lg">Pilih jam ambil tiap 5 menit, bayar di muka, lalu ambil sendiri di kantin BINUS @Bekasi.</p>
          {/* Contoh tiket yang didapat pembeli setelah membayar, selebar teks di atasnya supaya simetris. */}
          <div aria-hidden="true" className="tiket-bayang relative mt-8 -mb-16 w-full -rotate-2 md:-mb-36 lg:mt-12 lg:mb-0">
            <div className="tiket grid grid-cols-[minmax(0,1fr)_var(--sobek)] rounded-3xl bg-kuning text-on-kuning [--sobek:6.5rem] md:[--sobek:8rem]">
              <div className="min-w-0 p-5">
                <p className="text-sm font-semibold">Kode ambil</p>
                <p className="tabular mt-2 text-[2rem] leading-tight font-extrabold tracking-[0.12em] min-[380px]:text-[2.5rem] md:text-[3rem]">J4M1</p>
                <p className="mt-2 text-sm font-semibold">#003 · ambil 11.10</p>
              </div>
              <div className="flex items-center justify-center p-3">
                <div className="rounded-xl bg-white p-1.5">
                  <QRCodeSVG value="https://jaminin-demo.vercel.app" size={64} level="L" className="md:size-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto w-full max-w-md flex-1 px-4 pt-28 pb-6 md:max-w-none md:flex-none md:px-0 md:pt-[8.5rem] md:pb-0 lg:flex lg:flex-col lg:justify-center lg:px-0 lg:pt-6" aria-labelledby="judul-masuk">
        <h2 id="judul-masuk" className="text-lg font-bold md:text-2xl">
          Mau coba sebagai siapa?
        </h2>
        <p className="mt-1 text-sm text-muted md:text-base">Baru pertama kali? Mulai dari Pembeli.</p>
        {pembeli && (
          <button
            type="button"
            onClick={() => enter('pembeli')}
            className="on-brand mt-4 flex min-h-24 w-full items-center gap-4 rounded-3xl bg-brand bg-(image:--brand-shade) px-5 py-4 text-left text-on-brand shadow-raised transition-[transform,scale] active:scale-[0.99] md:mt-6 md:p-6"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-kuning text-on-kuning">
              <Icon name="pembeli" size={28} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-bold md:text-2xl">{pembeli.name}</span>
              <span className="block text-sm text-on-brand-muted md:text-base">{pembeli.description}</span>
            </span>
            <Icon name="kanan" size={22} />
          </button>
        )}
        <h3 className="mt-6 text-sm font-semibold text-muted md:text-base">Lihat dari sisi lain</h3>
        <ul className="mt-2 grid grid-cols-2 gap-3">
          {lainnya.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => enter(a.id)}
                className="kartu flex h-full min-h-16 w-full items-center gap-3 rounded-2xl bg-surface px-3 py-3 text-left transition-[transform,scale,background-color] hover:bg-surface-2 active:scale-[0.99] md:px-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-2">
                  <Icon name={ICON[a.id]} size={22} />
                </span>
                <span className="font-bold">{a.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted md:text-base">Coba pesan sebagai Pembeli, lalu ganti ke Penjual lewat tombol akun untuk melihat pesananmu masuk.</p>
        <p className="mt-6 text-sm text-muted md:text-base">Pembayaran di prototipe ini simulasi, tanpa uang sungguhan.</p>
        <div className="mt-2 -ml-1 flex flex-wrap gap-x-6">
          <Link to="/bantuan" className="inline-flex min-h-11 items-center gap-2 px-1 font-semibold text-accent underline-offset-4 hover:underline">
            <Icon name="tanya" />
            Pertanyaan umum
          </Link>
          <Link to="/daftar-mitra" className="inline-flex min-h-11 items-center gap-2 px-1 font-semibold text-accent underline-offset-4 hover:underline">
            <Icon name="toko" />
            Daftar jadi mitra
          </Link>
        </div>
      </section>
    </div>
  )
}
