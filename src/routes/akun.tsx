import { ArrowCounterClockwiseIcon, SignOutIcon } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Card, Choice, confirmDialog, Notice, PageHeader } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clearCart } from '@/lib/cart'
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
