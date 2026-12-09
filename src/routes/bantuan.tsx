import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { TombolWa } from '@/components/TombolWa'
import { PageHeader, Tabs } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { CATATAN_PROTOTIPE, FAQ, WA_TAMPIL, WA_TANYA, type PihakFaq } from '@/lib/bantuan'

export const Route = createFileRoute('/bantuan')({
  validateSearch: (search: Record<string, unknown>): { untuk?: PihakFaq } => (search.untuk === 'penjual' ? { untuk: 'penjual' } : search.untuk === 'pembeli' ? { untuk: 'pembeli' } : {}),
  component: HalamanBantuan,
})

// Pertanyaan umum (I8, permintaan dosen): dua daftar, Pembeli dan Penjual, masing-masing urut alur pakai. Bisa dibuka
// tanpa akun dari halaman Masuk. Dari Akun, tab yang terbuka mengikuti akun yang dipakai.
function HalamanBantuan() {
  const { accountId } = useDemo()
  const navigate = useNavigate()
  const { untuk } = Route.useSearch()
  const pihak: PihakFaq = untuk ?? (accountId === 'penjual' ? 'penjual' : 'pembeli')

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Pertanyaan umum" back={accountId ? { to: '/akun', label: 'Kembali ke Akun' } : { to: '/masuk', label: 'Kembali ke halaman Masuk' }} />
      <Tabs
        label="Pertanyaan untuk"
        penuh
        value={pihak}
        onChange={(v) => void navigate({ to: '/bantuan', search: { untuk: v }, replace: true, resetScroll: false })}
        items={[
          { value: 'pembeli', label: 'Pembeli' },
          { value: 'penjual', label: 'Penjual' },
        ]}
      />
      <ul key={pihak} className="kartu mt-4 divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface">
        {FAQ[pihak].map((f) => (
          <li key={f.tanya}>
            <details className="faq group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 font-semibold transition-colors hover:bg-surface-2 md:px-5 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 text-pretty">{f.tanya}</span>
                <Icon name="bawah" size={20} className="text-muted transition-transform duration-(--gerak-sedang) ease-(--kurva-pegas) group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-pretty text-muted md:px-5">{f.jawab}</p>
            </details>
          </li>
        ))}
      </ul>

      <section aria-labelledby="judul-hubungi" className="kartu mt-6 rounded-3xl bg-surface p-4 md:p-5">
        <h2 id="judul-hubungi" className="text-lg font-bold">
          Belum terjawab?
        </h2>
        <p className="mt-1 text-sm text-muted">Tanyakan langsung ke tim Jaminin lewat WhatsApp di {WA_TAMPIL}.</p>
        <TombolWa teks={WA_TANYA} className="mt-3" />
      </section>

      <p className="mt-6 px-1 text-sm text-muted">{CATATAN_PROTOTIPE}</p>
    </div>
  )
}
