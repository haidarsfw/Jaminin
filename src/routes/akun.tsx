import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Icon, type IconName } from '@/components/icons'
import { useState, type ReactNode } from 'react'
import { Button, confirmDialog, Dialog, Field, Input, Notice, PageHeader, Segmented, Toggle } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clearCart } from '@/lib/cart'
import { errorMessage } from '@/lib/errors'
import { isAppleMobile, isInstalled, promptInstall, useInstallPrompt } from '@/lib/install'
import { enableNotifications, notificationPermission } from '@/lib/notify'
import { tautanWa, WA_TAMPIL, WA_TANYA } from '@/lib/bantuan'
import { ACCOUNTS } from '@/lib/roles'
import { bunyi, setBunyi, useBunyi } from '@/lib/sound'
import { getThemePref, setThemePref, type ThemePref } from '@/lib/theme'

export const Route = createFileRoute('/akun')({
  component: AccountPage,
})

// Akun bergaya pengaturan iOS (pilihan Haidar): kepala profil, lalu kelompok baris berikon dengan judul kecil.
// Baris yang membuka sesuatu berpanah; pengaturan sederhana langsung di barisnya.
function AccountPage() {
  const state = useDemo()
  const navigate = useNavigate()
  const [theme, setTheme] = useState<ThemePref>(getThemePref())
  const [resetDone, setResetDone] = useState(false)
  const bunyiNyala = useBunyi()
  const account = ACCOUNTS.find((a) => a.id === state.accountId)!
  const buyer = state.accountId === 'pembeli'
  const name = buyer ? state.profile.name : account.name

  return (
    <div className="mx-auto max-w-xl space-y-6 lg:max-w-5xl">
      <PageHeader pita title="Akun" />
      {/* Laptop: profil dan pengaturan pengambilan di kiri, tampilan dan demo di kanan. */}
      <div className="space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0">
      <div className="min-w-0 space-y-6">
      <section aria-label="Profil" className="kartu flex items-center gap-4 rounded-3xl bg-surface p-4">
        <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-kuning font-display text-2xl font-bold text-on-kuning">
          {name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-xl leading-tight font-bold">{name}</span>
          <span className="mt-0.5 block text-sm text-muted">{account.name}</span>
        </span>
      </section>

      {buyer && <PickupSettings />}
      <AlertsGroup />
      </div>
      <div className="min-w-0 space-y-6">

      <Group title="Suara" footer={buyer ? 'Bunyi pendek saat menambah menu, mengirim pesan, membayar, dan saat pesanan siap diambil. Di iPhone, bunyi ikut sakelar senyap di samping HP.' : 'Bunyi saat ada pesanan baru, saat menandai siap, dan saat serah terima. Di iPhone, bunyi ikut sakelar senyap di samping HP.'}>
        <li className="flex min-h-14 items-center gap-3 px-4 py-2">
          <span aria-hidden="true" className="kotak-ikon flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-ink">
            <Icon name="suara" size={20} />
          </span>
          <span className="min-w-0 flex-1">Efek suara</span>
          <Toggle checked={bunyiNyala} onChange={setBunyi} label="Efek suara" />
        </li>
      </Group>

      <Group title="Tampilan">
        <li className="px-4 py-3">
          <Segmented
            label="Tema"
            value={theme}
            onChange={(v) => {
              setTheme(v)
              setThemePref(v)
            }}
            items={[
              { value: 'sistem', label: 'Perangkat' },
              { value: 'terang', label: 'Terang' },
              { value: 'gelap', label: 'Gelap' },
            ]}
          />
        </li>
      </Group>

      <Group title="Bantuan" footer={`WhatsApp tim Jaminin: ${WA_TAMPIL}`}>
        <Row icon="tanya" label="Pertanyaan umum" onClick={() => void navigate({ to: '/bantuan', search: { untuk: state.accountId === 'penjual' ? 'penjual' : 'pembeli' } })} />
        <Row icon="obrolan" label="Hubungi tim Jaminin" href={tautanWa(WA_TANYA)} />
      </Group>

      <Group title="Demo" footer={resetDone ? <Notice tone="success">Data demo sudah kembali ke awal.</Notice> : 'Mengembalikan semua tenant, menu, dan pesanan ke data contoh hari ini. Keranjang dan pilihan terakhir ikut dikosongkan.'}>
        <Row
          icon="ulang"
          label="Reset demo"
          danger
          onClick={async () => {
            if (!(await confirmDialog('Reset demo? Semua pesanan yang dibuat selama demo akan dihapus.'))) return
            demo.reset()
            clearCart()
            setResetDone(true)
          }}
        />
      </Group>

      <Button
        icon={<Icon name="keluar" />}
        full
        onClick={() => {
          demo.logout()
          void navigate({ to: '/masuk', replace: true })
        }}
      >
        Keluar
      </Button>
      </div>
      </div>
    </div>
  )
}

function Group({ title, footer, children }: { title: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 px-4 text-sm font-semibold text-muted">{title}</h2>
      <ul className="kartu divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface">{children}</ul>
      {footer && <div className="mt-2 px-4 text-sm text-muted">{footer}</div>}
    </section>
  )
}

function Row({ icon, label, value, onClick, href, danger }: { icon: IconName; label: string; value?: string; onClick?: () => void; href?: string; danger?: boolean }) {
  const inner = (
    <>
      <span aria-hidden="true" className={`kotak-ikon flex size-9 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-danger-soft text-danger' : 'bg-accent-soft text-ink'}`}>
        <Icon name={icon} size={20} />
      </span>
      <span className={`min-w-0 flex-1 ${danger ? 'font-semibold text-danger' : ''}`}>{label}</span>
      {value && <span className="shrink-0 text-sm text-muted">{value}</span>}
      {(onClick || href) && !danger && <Icon name="kanan" size={18} className="shrink-0 text-muted" />}
    </>
  )
  const cls = 'flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left'
  return (
    <li>
      {href ? (
        // Tautan keluar (WhatsApp) terbuka di jendela baru.
        <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} transition-colors hover:bg-surface-2 active:bg-surface-2`}>
          {inner}
          <span className="sr-only">, terbuka di jendela baru</span>
        </a>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={`${cls} transition-colors hover:bg-surface-2 active:bg-surface-2`}>
          {inner}
        </button>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </li>
  )
}

const REMINDERS = [5, 10, 15] as const

function PickupSettings() {
  const state = useDemo()
  const [editing, setEditing] = useState<'nama' | 'pengingat' | null>(null)
  const [name, setName] = useState(state.profile.name)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  function saveName() {
    try {
      demo.setProfile({ name })
      setError(null)
      setSaved(true)
      setEditing(null)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <>
      <Group title="Pengambilan" footer={saved ? 'Nama tersimpan. Checkout berikutnya memakai nama ini.' : 'Nama pengambil dilihat penjual saat kamu mengambil pesanan. Pengingat muncul sebelum jam ambilmu.'}>
        <Row
          icon="pembeli"
          label="Nama pengambil"
          value={state.profile.name}
          onClick={() => {
            setName(state.profile.name)
            setError(null)
            setEditing('nama')
          }}
        />
        <Row icon="jam" label="Pengingat jam ambil" value={`${state.profile.reminderMinutes} menit`} onClick={() => setEditing('pengingat')} />
      </Group>

      <Dialog open={editing === 'nama'} onClose={() => setEditing(null)} title="Nama pengambil">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            saveName()
          }}
        >
          <Field label="Nama untuk pengambilan" hint="Nama ini yang dilihat penjual saat kamu mengambil pesanan." error={error}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="name" />}
          </Field>
          <Button type="submit" variant="primary" full disabled={name.trim() === '' || name.trim() === state.profile.name}>
            Simpan nama
          </Button>
        </form>
      </Dialog>

      <Dialog open={editing === 'pengingat'} onClose={() => setEditing(null)} title="Ingatkan sebelum jam ambil">
        <p className="mb-3 text-sm text-pretty text-muted">Berlaku untuk semua pesanan yang pengingatnya belum kamu ubah sendiri.</p>
        {/* Ubin seperti lembar pengingat di halaman pesanan (versi C pilihan Haidar), bukan daftar radio. */}
        <div role="radiogroup" aria-label="Menit sebelum jam ambil" className="grid grid-cols-3 gap-2">
          {REMINDERS.map((m) => {
            const pilihan = state.profile.reminderMinutes === m
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={pilihan}
                aria-label={`${m} menit sebelum jam ambil`}
                onClick={() => {
                  if (!pilihan) bunyi.pilih()
                  demo.setProfile({ reminderMinutes: m })
                  setEditing(null)
                }}
                className={`flex min-h-18 flex-col items-center justify-center rounded-2xl px-1 py-2 transition-transform duration-(--gerak-kilat) active:scale-[0.97] ${pilihan ? 'bg-accent text-on-accent shadow-button' : 'bg-surface-2 text-ink hover:bg-line-soft'}`}
              >
                <span className="tabular text-xl font-extrabold">{m}</span>
                <span className="text-xs font-semibold">menit</span>
              </button>
            )
          })}
        </div>
      </Dialog>
    </>
  )
}

// Kabar di luar aplikasi dan pemasangan ke layar utama (PRD 11.3).
function AlertsGroup() {
  const [permission, setPermission] = useState(notificationPermission())
  const [appleHelp, setAppleHelp] = useState(false)
  const installPrompt = useInstallPrompt()
  const installed = isInstalled()
  const apple = isAppleMobile()

  const alertValue = permission === 'granted' ? 'Nyala' : permission === 'denied' ? 'Diblokir' : permission === 'tidak_didukung' ? 'Tidak didukung' : 'Mati'
  const footer =
    permission === 'denied'
      ? 'Diblokir di pengaturan browser. Izinkan notifikasi untuk situs ini.'
      : permission === 'tidak_didukung'
        ? apple && !installed
          ? 'Di iPhone dan iPad, baru bisa dinyalakan setelah Jaminin dipasang ke layar utama.'
          : 'Browser ini belum mendukung notifikasi dari aplikasi web.'
        : permission === 'granted'
          ? 'Muncul di perangkat ini saat Jaminin terbuka di latar.'
          : 'Supaya "siap diambil" tetap muncul walau kamu sedang membuka aplikasi lain.'

  const adaPasang = installed || !!installPrompt || apple

  return (
    <>
      <Group title={adaPasang ? 'Kabar dan pemasangan' : 'Kabar'} footer={footer}>
        <Row icon="bunyi" label="Kabar pesanan" value={alertValue} onClick={permission === 'default' ? () => void enableNotifications().then(setPermission) : undefined} />
        {installed ? (
          <Row icon="unduh" label="Pasang di layar utama" value="Terpasang" />
        ) : installPrompt ? (
          <Row icon="unduh" label="Pasang di layar utama" onClick={() => void promptInstall()} />
        ) : apple ? (
          <Row icon="unduh" label="Pasang di layar utama" onClick={() => setAppleHelp(true)} />
        ) : null}
      </Group>
      <Dialog open={appleHelp} onClose={() => setAppleHelp(false)} title="Pasang di layar utama">
        <p>
          Ketuk tombol <strong>Bagikan</strong> di Safari, lalu pilih <strong>Tambah ke Layar Utama</strong>.
        </p>
      </Dialog>
    </>
  )
}
