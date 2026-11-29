import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Icon } from '@/components/icons'
import { useState } from 'react'
import { Button, Card, confirmDialog, Field, Input, Notice, PageHeader, Segmented } from '@/components/ui'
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
      <Card>
        <h2 className="mb-3 text-lg font-extrabold">Tampilan</h2>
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
      </Card>
      <Card className="space-y-3">
        <h2 className="text-lg font-extrabold">Demo</h2>
        <p className="text-sm text-muted">Reset mengembalikan semua tenant, menu, dan pesanan ke data contoh hari ini. Keranjang ikut dikosongkan.</p>
        {resetDone && <Notice tone="success">Data demo sudah kembali ke awal.</Notice>}
        <Button
          icon={<Icon name="ulang" />}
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
      <h2 className="text-lg font-extrabold">Profil</h2>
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
      <div className="border-t border-line-soft pt-4">
        <Segmented
          label="Ingatkan sebelum jam ambil"
          value={state.profile.reminderMinutes}
          onChange={(m) => demo.setProfile({ reminderMinutes: m })}
          items={[
            { value: 5, label: '5 menit' },
            { value: 10, label: '10 menit' },
            { value: 15, label: '15 menit' },
          ]}
        />
      </div>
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
      <h2 className="text-lg font-extrabold">Kabar dan pemasangan</h2>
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
          <Button icon={<Icon name="bunyi" />} full onClick={() => void enableNotifications().then(setPermission)}>
            Nyalakan kabar
          </Button>
        </>
      )}
      {!installed &&
        (installPrompt ? (
          <Button icon={<Icon name="unduh" />} full onClick={() => void promptInstall()}>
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
