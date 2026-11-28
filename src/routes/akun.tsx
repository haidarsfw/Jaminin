import { ArrowCounterClockwiseIcon, BellRingingIcon, DownloadSimpleIcon, SignOutIcon } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Card, Choice, confirmDialog, Field, Input, Notice, PageHeader } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clearCart } from '@/lib/cart'
import { errorMessage } from '@/lib/errors'
import { isAppleMobile, isInstalled, promptInstall, useInstallPrompt } from '@/lib/install'
import { enableNotifications, notificationPermission } from '@/lib/notify'
import { ACCOUNTS } from '@/lib/roles'
import { getThemePref, setThemePref, type ThemePref } from '@/lib/theme'

export const Route = createFileRoute('/akun')({
  component: AccountPage,
})

function AccountPage() {
  const state = useDemo()
  const navigate = useNavigate()
  const [theme, setTheme] = useState<ThemePref>(getThemePref())
  const [resetDone, setResetDone] = useState(false)
  const account = ACCOUNTS.find((a) => a.id === state.accountId)!

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <PageHeader title="Akun" description={`Masuk sebagai ${account.name}`} />
      {state.accountId === 'pembeli' && <BuyerProfile />}
      <AlertsCard />
      <Card className="space-y-2">
        <h2 className="text-lg font-bold">Tampilan</h2>
        <fieldset className="grid gap-2 sm:grid-cols-3">
          <legend className="sr-only">Tema</legend>
          {(
            [
              ['sistem', 'Ikuti perangkat'],
              ['terang', 'Terang'],
              ['gelap', 'Gelap'],
            ] as const
          ).map(([value, label]) => (
            <Choice
              key={value}
              name="tema"
              value={value}
              checked={theme === value}
              onChange={() => {
                setTheme(value)
                setThemePref(value)
              }}
            >
              {label}
            </Choice>
          ))}
        </fieldset>
      </Card>
      <Card className="space-y-3">
        <h2 className="text-lg font-bold">Demo</h2>
        <p className="text-sm text-muted">Reset mengembalikan semua tenant, menu, dan pesanan ke data contoh hari ini. Keranjang ikut dikosongkan.</p>
        {resetDone && <Notice tone="success">Data demo sudah kembali ke awal.</Notice>}
        <Button
          icon={<ArrowCounterClockwiseIcon />}
          variant="danger"
          full
          onClick={async () => {
            if (!(await confirmDialog('Reset demo? Semua pesanan yang dibuat selama demo akan dihapus.'))) return
            demo.reset()
            clearCart()
            setResetDone(true)
          }}
        >
          Reset demo
        </Button>
      </Card>
      <Button
        icon={<SignOutIcon />}
        full
        onClick={() => {
          demo.logout()
          void navigate({ to: '/masuk', replace: true })
        }}
      >
        Keluar
      </Button>
    </div>
  )
}

function BuyerProfile() {
  const state = useDemo()
  const [name, setName] = useState(state.profile.name)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  function saveName() {
    try {
      demo.setProfile({ name })
      setMessage({ tone: 'success', text: 'Nama tersimpan. Checkout berikutnya memakai nama ini.' })
    } catch (e) {
      setMessage({ tone: 'error', text: errorMessage(e) })
    }
  }

  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-bold">Profil</h2>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          saveName()
        }}
      >
        <Field label="Nama untuk pengambilan" hint="Nama ini yang dilihat penjual saat kamu mengambil pesanan.">
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="name" />}
        </Field>
        <Button type="submit" small disabled={name.trim() === state.profile.name}>
          Simpan nama
        </Button>
      </form>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <fieldset className="space-y-2 border-t border-line-soft pt-4">
        <legend className="text-sm font-semibold">Ingatkan sebelum jam ambil</legend>
        <div className="grid grid-cols-3 gap-2">
          {([5, 10, 15] as const).map((m) => (
            <Choice key={m} name="pengingat" value={String(m)} checked={state.profile.reminderMinutes === m} onChange={() => demo.setProfile({ reminderMinutes: m })}>
              {m} menit
            </Choice>
          ))}
        </div>
      </fieldset>
    </Card>
  )
}

// Kabar di luar aplikasi dan pemasangan ke layar utama (PRD 11.3).
function AlertsCard() {
  const [permission, setPermission] = useState(notificationPermission())
  const installPrompt = useInstallPrompt()
  const installed = isInstalled()
  const apple = isAppleMobile()

  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-bold">Kabar dan pemasangan</h2>
      {permission === 'granted' ? (
        <Notice tone="success">Kabar sudah nyala. Kabar pesanan muncul di perangkat ini saat Jaminin terbuka di latar.</Notice>
      ) : permission === 'denied' ? (
        <Notice tone="warn">Kabar diblokir di pengaturan browser. Izinkan notifikasi untuk situs ini kalau ingin menerima kabar.</Notice>
      ) : permission === 'tidak_didukung' ? (
        <p className="text-sm text-muted">
          {apple && !installed ? 'Di iPhone dan iPad, kabar hanya bisa dinyalakan setelah Jaminin dipasang ke layar utama.' : 'Browser ini belum mendukung kabar dari aplikasi web.'}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted">Supaya kabar "siap diambil" muncul walau kamu sedang membuka aplikasi lain.</p>
          <Button icon={<BellRingingIcon />} full onClick={() => void enableNotifications().then(setPermission)}>
            Nyalakan kabar
          </Button>
        </>
      )}
      {!installed &&
        (installPrompt ? (
          <Button icon={<DownloadSimpleIcon />} full onClick={() => void promptInstall()}>
            Pasang Jaminin di perangkat ini
          </Button>
        ) : apple ? (
          <p className="text-sm">
            Pasang ke layar utama: ketuk tombol <strong>Bagikan</strong> di Safari, lalu pilih <strong>Tambah ke Layar Utama</strong>.
          </p>
        ) : null)}
      {installed && <p className="text-sm text-muted">Jaminin sudah terpasang di perangkat ini.</p>}
    </Card>
  )
}
