import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '@/components/icons'
import { Button, Card, Choice, ChoiceGroup, Field, Input, Notice, PageHeader, Stepper } from '@/components/ui'
import { NAME_LIMIT, normalizePhone, PREP_LIMIT } from '@/demo/rules'
import { demo, useDemo } from '@/demo/store'
import type { Tenant } from '@/demo/types'
import { errorMessage, MESSAGES } from '@/lib/errors'
import { rupiah } from '@/lib/format'
import { homeOf } from '@/lib/roles'
import { bunyi } from '@/lib/sound'

export const Route = createFileRoute('/daftar-mitra')({
  component: HalamanDaftarMitra,
})

const JENIS: { value: Tenant['type']; label: string }[] = [
  { value: 'makanan', label: 'Makanan' },
  { value: 'minuman', label: 'Minuman' },
  { value: 'keduanya', label: 'Makanan dan minuman' },
]

type Isian = 'name' | 'ownerName' | 'phone' | 'itemName' | 'price'

const namaSah = (v: string) => {
  const n = v.trim().replace(/\s+/g, ' ').length
  return n >= NAME_LIMIT.min && n <= NAME_LIMIT.max
}
const hargaSah = (n: number) => Number.isInteger(n) && n >= 1000 && n <= 500000 && n % 500 === 0

// Daftar jadi mitra: calon penjual mendaftar tanpa akun. Pendaftar muncul di akun Tim Jaminin, menu Penjual, dan
// tampil untuk pembeli setelah disetujui.
function HalamanDaftarMitra() {
  const { accountId } = useDemo()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [type, setType] = useState<Tenant['type']>('makanan')
  const [ownerName, setOwnerName] = useState('')
  const [phone, setPhone] = useState('')
  const [itemName, setItemName] = useState('')
  const [price, setPrice] = useState('')
  const [prep, setPrep] = useState(5)
  const [errors, setErrors] = useState<Partial<Record<Isian, string>>>({})
  const [failed, setFailed] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const judulRef = useRef<HTMLHeadingElement>(null)
  const harga = Number(price || 0)

  // Fokus pindah ke judul hasil supaya pembaca layar langsung mendengarnya.
  useEffect(() => {
    if (sent) judulRef.current?.focus()
  }, [sent])

  const ubah = (field: Isian, set: (v: string) => void) => (v: string) => {
    set(v)
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function kirim(e: FormEvent) {
    e.preventDefault()
    const found: Partial<Record<Isian, string>> = {}
    if (!namaSah(name)) found.name = MESSAGES.invalid_name
    if (!namaSah(ownerName)) found.ownerName = MESSAGES.invalid_name
    if (!normalizePhone(phone)) found.phone = MESSAGES.invalid_phone
    if (!namaSah(itemName)) found.itemName = MESSAGES.invalid_name
    if (!hargaSah(harga)) found.price = MESSAGES.invalid_price
    setErrors(found)
    const first = (Object.keys(found) as Isian[])[0]
    if (first) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    try {
      const tenant = demo.registerTenant({ name, type, ownerName, phone, item: { name: itemName, price: harga, prepMinutes: prep } })
      bunyi.serah()
      setFailed(null)
      setSent(tenant)
      window.scrollTo({ top: 0 })
    } catch (err) {
      const code = (err as { code?: string }).code
      if (code === 'tenant_name_taken') {
        setErrors({ name: errorMessage(err) })
        formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus()
      } else setFailed(errorMessage(err))
    }
  }

  const back = accountId ? { to: homeOf(accountId), label: 'Kembali' } : { to: '/masuk' as const, label: 'Kembali ke halaman Masuk' }

  if (sent) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title="Daftar jadi mitra" back={back} />
        <Card className="flex flex-col items-center gap-3 py-8 text-center md:py-10">
          <span className="flex size-16 items-center justify-center rounded-full bg-ok-soft text-ok">
            <Icon name="centang" size={32} />
          </span>
          <h2 tabIndex={-1} ref={judulRef} className="font-display text-2xl leading-tight font-bold outline-none">
            Pendaftaran terkirim
          </h2>
          <p className="max-w-sm text-pretty text-muted">Tim Jaminin akan memeriksanya. {sent} tampil untuk pembeli setelah disetujui.</p>
          <p className="max-w-sm text-sm text-pretty text-muted">Di prototipe ini, pendaftaran bisa disetujui dari akun Tim Jaminin, menu Penjual.</p>
          <div className="mt-3 flex w-full max-w-sm flex-col gap-2">
            {!accountId && (
              <Button variant="primary" full onClick={() => void navigate({ to: '/masuk', replace: true })}>
                Kembali ke halaman Masuk
              </Button>
            )}
            <Button
              full
              icon={<Icon name="tim" />}
              onClick={() => {
                demo.login('tim')
                void navigate({ to: '/tim/penjual', replace: true })
              }}
            >
              Periksa sebagai Tim Jaminin
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Daftar jadi mitra" description="Untuk tenant di kantin BINUS @Bekasi. Tenant tampil untuk pembeli setelah pendaftarannya disetujui tim Jaminin." back={back} />
      <form ref={formRef} noValidate onSubmit={kirim} className="space-y-4">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold">Tenant</h2>
          <Field label="Nama tenant" error={errors.name}>
            {(p) => (
              <Input id={p.id} name="name" aria-describedby={p.describedBy} invalid={p.invalid} value={name} onChange={(e) => ubah('name', setName)(e.target.value)} maxLength={NAME_LIMIT.max} autoComplete="organization" />
            )}
          </Field>
          <fieldset className="space-y-1.5">
            <legend className="mb-1.5 text-sm font-semibold">Jenis</legend>
            <ChoiceGroup>
              {JENIS.map((j) => (
                <Choice key={j.value} name="type" value={j.value} checked={type === j.value} onChange={() => setType(j.value)}>
                  {j.label}
                </Choice>
              ))}
            </ChoiceGroup>
          </fieldset>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold">Pemilik</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nama pemilik" error={errors.ownerName}>
              {(p) => (
                <Input id={p.id} name="ownerName" aria-describedby={p.describedBy} invalid={p.invalid} value={ownerName} onChange={(e) => ubah('ownerName', setOwnerName)(e.target.value)} maxLength={NAME_LIMIT.max} autoComplete="name" />
              )}
            </Field>
            <Field label="Nomor HP" hint={errors.phone ? undefined : 'Diawali 08 atau 62.'} error={errors.phone}>
              {(p) => (
                <Input
                  id={p.id}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  aria-describedby={p.describedBy}
                  invalid={p.invalid}
                  value={phone}
                  onChange={(e) => ubah('phone', setPhone)(e.target.value.replace(/[^\d+\s-]/g, ''))}
                  maxLength={18}
                  autoComplete="tel"
                />
              )}
            </Field>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-lg font-bold">Menu pertama</h2>
            <p className="text-sm text-muted">Pembeli melihat menu ini setelah pendaftaran disetujui.</p>
          </div>
          <Field label="Nama menu" error={errors.itemName}>
            {(p) => <Input id={p.id} name="itemName" aria-describedby={p.describedBy} invalid={p.invalid} value={itemName} onChange={(e) => ubah('itemName', setItemName)(e.target.value)} maxLength={NAME_LIMIT.max} />}
          </Field>
          <div className="grid gap-4 md:grid-cols-2 md:items-start">
            <Field label="Harga (Rp)" hint={harga > 0 ? `${rupiah(harga)}, kelipatan Rp500.` : 'Kelipatan Rp500, misalnya 15000.'} error={errors.price}>
              {(p) => (
                <Input
                  id={p.id}
                  name="price"
                  inputMode="numeric"
                  aria-describedby={p.describedBy}
                  invalid={p.invalid}
                  value={price}
                  onChange={(e) => ubah('price', setPrice)(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="tabular"
                />
              )}
            </Field>
            <div className="space-y-1.5">
              <p className="text-sm font-semibold" aria-hidden="true">
                Lama menyiapkan
              </p>
              <Stepper label="Lama menyiapkan" value={prep} onChange={setPrep} min={PREP_LIMIT.min} max={PREP_LIMIT.max} unit="menit" />
            </div>
          </div>
        </Card>

        {failed && <Notice tone="error">{failed}</Notice>}
        <Button type="submit" variant="primary" full large icon={<Icon name="kirim" />}>
          Kirim pendaftaran
        </Button>
      </form>
    </div>
  )
}
