import 'glisse/styles.css'
import { Link, useRouter, type LinkProps } from '@tanstack/react-router'
import { SegmentedControl, Switch as SakelarKaca } from 'glisse'
import { MAX_QUANTITY } from '@/demo/rules'
import { useMundur } from '@/lib/kembali'
import { bunyi } from '@/lib/sound'
import { pasangTarikTutup } from '@/lib/tarik'
import { useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type CSSProperties, type KeyboardEvent as KeyboardEventReact, type ReactNode } from 'react'
import { LogoMark } from './Brand'
import { Icon, type IconName } from './icons'

// Komponen dasar gaya superapp Jaminin (Gojek dan Apple sebagai acuan Haidar): tombol dan chip bulat penuh, kartu 24 px
// dengan garis tipis dan bayangan lembut, isi di dalam kartu bersudut 12 px (sudut bertingkat). Huruf: judul 700,
// label dan tombol 600, isi 400. Target sentuh minimal 44 px.

type Variant = 'primary' | 'secondary' | 'danger' | 'garisBahaya' | 'quiet' | 'kuning' | 'gelap'

const variantClass: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent border border-accent shadow-button hover:brightness-110 dark:hover:brightness-95',
  secondary: 'bg-surface-2 text-ink border border-line-soft hover:bg-line-soft',
  danger: 'bg-danger-soft text-danger border border-transparent hover:brightness-95',
  // Aksi merusak yang kecil di dalam daftar (Tandai habis): bergaris supaya terbaca sebagai tombol, bukan label status.
  garisBahaya: 'bg-transparent text-danger border border-danger/50 hover:bg-danger-soft',
  quiet: 'bg-transparent text-accent border border-transparent underline-offset-4 hover:underline',
  kuning: 'bg-kuning text-on-kuning border border-kuning shadow-button hover:brightness-95',
  // Untuk tombol di atas bidang kuning: biru tua gelap di kedua tema.
  gelap: 'bg-on-kuning text-kuning border border-on-kuning hover:brightness-125',
}

export function buttonClass(variant: Variant = 'secondary', full = false, small = false, large = false): string {
  return [
    // Label panjang turun ke baris kedua di wadah sempit, bukan keluar dari tombol (foto Haidar, 13 Desember).
    'inline-flex max-w-full items-center justify-center gap-2 rounded-full py-2 text-center leading-tight text-balance font-semibold [&>svg]:shrink-0 transition-[transform,scale,background-color,color,filter] active:scale-[0.97] disabled:active:scale-100',
    'disabled:cursor-not-allowed disabled:opacity-60',
    // Tombol berikon di depan: sisi teks sedikit lebih lega dari sisi ikon supaya teks tidak terasa mepet ke kanan.
    small
      ? 'min-h-11 px-4 text-sm has-[>svg:first-child]:pr-5 has-[>svg:first-child]:pl-3.5'
      : large
        ? 'min-h-14 px-6 text-lg has-[>svg:first-child]:pr-7 has-[>svg:first-child]:pl-5'
        : 'min-h-12 px-5 text-base has-[>svg:first-child]:pr-6 has-[>svg:first-child]:pl-4.5',
    full ? 'w-full' : '',
    variantClass[variant],
  ].join(' ')
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  full?: boolean
  small?: boolean
  // Tombol besar untuk layar dapur yang dipakai dengan tangan sibuk.
  large?: boolean
  busy?: boolean
  busyText?: string
  icon?: ReactNode
}

export function Button({ variant = 'secondary', full, small, large, busy, busyText, icon, children, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={`${buttonClass(variant, full, small, large)} ${className}`} disabled={busy || rest.disabled} aria-busy={busy || undefined} {...rest}>
      {icon}
      {busy && busyText ? busyText : children}
    </button>
  )
}

export function ButtonLink({ variant = 'secondary', full, small, icon, className = '', children, ...props }: LinkProps & { variant?: Variant; full?: boolean; small?: boolean; icon?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Link {...props} className={`${buttonClass(variant, full, small)} ${className}`}>
      {icon}
      {children}
    </Link>
  )
}

export function Card({ children, className = '', as: As = 'section', id }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' | 'li'; id?: string }) {
  return (
    <As id={id} className={`kartu rounded-3xl bg-surface p-4 md:p-5 ${className}`}>
      {children}
    </As>
  )
}

export function PageHeader({
  title,
  description,
  back,
  pita,
}: {
  title: string
  description?: ReactNode
  // Pita biru yang menyambung bilah atas HP, hanya untuk halaman tab (styles.css, .pita-kepala).
  pita?: boolean
  // phoneOnly: tombol kembali hanya di HP, karena di iPad dan laptop menu samping sudah menunjukkan jalan pulang.
  back?: { to: LinkProps['to']; params?: LinkProps['params']; label: string; phoneOnly?: boolean }
}) {
  const router = useRouter()
  const mundur = useMundur()
  return (
    <header className={`mb-4 flex items-start gap-2 ${pita ? 'pita-kepala max-md:mb-6 max-md:text-on-brand' : ''}`}>
      {back && (
        <Link
          to={back.to}
          params={back.params}
          onClick={(e) => {
            if (mundur(router.buildLocation({ to: back.to, params: back.params }).pathname)) e.preventDefault()
          }}
          aria-label={back.label}
          title={back.label}
          className={`-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface-2 ${back.phoneOnly ? 'md:hidden' : ''}`}>
          <Icon name="kembali" size={22} />
        </Link>
      )}
      <div className="min-w-0 flex-1 pt-1.5">
        <h1 className="text-2xl leading-tight font-bold">{title}</h1>
        {description && <div className={`mt-1 text-sm text-muted ${pita ? 'max-md:text-on-brand-muted' : ''}`}>{description}</div>}
      </div>
    </header>
  )
}

type Tone = 'info' | 'warn' | 'error' | 'success'

const toneClass: Record<Tone, string> = {
  info: 'bg-surface-2 border-line-soft text-ink',
  warn: 'bg-warn-bg border-warn-ink/30 text-warn-ink',
  error: 'bg-danger-soft border-danger/30 text-danger',
  success: 'bg-ok-soft border-ok/30 text-ink',
}

// Ikon ikut membedakan nada, supaya status tidak hanya dibedakan lewat warna.
const toneIcon: Record<Tone, IconName> = { info: 'info', warn: 'peringatan', error: 'peringatan', success: 'selesai' }

export function Notice({ tone = 'info', title, children, className = '', onDismiss }: { tone?: Tone; title?: string; children?: ReactNode; className?: string; onDismiss?: () => void }) {
  const ToneIcon = toneIcon[tone]
  return (
    // Lebar mengikuti panjang teks: catatan pendek tidak dibentangkan selebar kartu.
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex w-fit max-w-full gap-2 rounded-2xl border px-3.5 py-2.5 text-sm ${title ? 'items-start' : 'items-center'} ${toneClass[tone]} ${className}`}>
      <Icon name={ToneIcon} size={18} className={`shrink-0 ${title ? 'mt-px' : ''} ${tone === 'success' ? 'text-ok' : ''}`} />
      <div className="min-w-0 text-pretty">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label={'Tutup'} className="-my-2.5 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg opacity-80 hover:opacity-100">
          <Icon name="tutup" size={18} />
        </button>
      )}
    </div>
  )
}

export function LoadingState({ text }: { text?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-10 text-center text-muted">
      <LogoMark size={40} putar />
      <span>{text ?? 'Memuat...'}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-danger/40 bg-danger-soft p-4">
      <p className="font-semibold text-danger">{'Gagal memuat'}</p>
      <p className="mt-1 text-sm text-ink">{message ?? 'Coba lagi sebentar lagi.'}</p>
      {onRetry && (
        <Button className="mt-3" small onClick={onRetry}>
          {'Coba lagi'}
        </Button>
      )}
    </div>
  )
}

// Ikon keadaan kosong dipilih dari judulnya, supaya ke-18 pemakai tidak perlu diubah satu per satu.
const IKON_KOSONG: [RegExp, IconName][] = [
  [/notifikasi/i, 'notifikasi'],
  [/keranjang/i, 'keranjang'],
  [/laporan/i, 'laporan'],
  [/setoran/i, 'setoran'],
  [/pendaftar|tenant/i, 'toko'],
  [/cocok/i, 'cari'],
  [/disiapkan/i, 'masak'],
  [/siap diambil/i, 'serahkan'],
  [/pesanan/i, 'pesanan'],
]

export function EmptyState({ title, body, action, ikon }: { title: string; body?: ReactNode; action?: ReactNode; ikon?: IconName }) {
  const nama = ikon ?? IKON_KOSONG.find(([pola]) => pola.test(title))?.[1] ?? 'info'
  // Keadaan kosong diberi ikon tanpa lingkaran latar (Haidar menolak lingkaran kuning, 8 Desember), supaya tidak hanya
  // kotak putih berisi teks.
  return (
    <div className="kartu rounded-3xl bg-surface px-6 py-10 text-center">
      <span aria-hidden="true" className="kosong-ikon mx-auto mb-3 grid place-items-center text-muted">
        <Icon name={nama} size={36} />
      </span>
      <p className="font-semibold">{title}</p>
      {body && <div className="mx-auto mt-1 max-w-sm text-sm text-muted">{body}</div>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

const controlClass =
  'block w-full rounded-xl border border-line-soft bg-surface-2 px-4 text-base text-ink placeholder:text-muted disabled:opacity-60 aria-[invalid=true]:border-danger focus-visible:border-accent focus-visible:bg-surface'

export function Field({
  label,
  hint,
  error,
  children,
  optional,
}: {
  label: string
  hint?: ReactNode
  error?: string | null
  optional?: boolean
  children: (props: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
}) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> ({'opsional'})</span>}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function Input(props: React.ComponentProps<'input'> & { invalid?: boolean }) {
  const { invalid, className = '', ...rest } = props
  return <input {...rest} aria-invalid={invalid || undefined} className={`${controlClass} min-h-12 ${className}`} />
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  const { invalid, className = '', ...rest } = props
  return <textarea {...rest} aria-invalid={invalid || undefined} className={`${controlClass} min-h-24 py-2 ${className}`} />
}

// Daftar pilihan berkelompok seperti lembar metode bayar: satu wadah bersudut dengan garis pemisah antarbaris.
// Menggantikan kotak terpisah berbingkai kuning dengan radio bawaan browser (keputusan Haidar, 7 Desember).
export function ChoiceGroup({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line-soft overflow-hidden rounded-2xl border border-line-soft bg-surface-2">{children}</div>
}

// Satu baris pilihan di dalam ChoiceGroup. Tetap input radio atau kotak centang sungguhan (tersembunyi) untuk papan ketik
// dan pembaca layar; tandanya digambar sendiri di kanan: titik untuk pilih satu, kotak centang untuk pilih beberapa.
export function Choice({
  name,
  value,
  checked,
  onChange,
  type = 'radio',
  children,
  disabled,
}: {
  name: string
  value: string
  checked: boolean
  onChange: (checked: boolean) => void
  type?: 'radio' | 'checkbox'
  children: ReactNode
  disabled?: boolean
}) {
  return (
    <label
      className={`flex min-h-13 items-center gap-3 px-4 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent ${
        checked ? 'bg-[color-mix(in_srgb,var(--c-kuning)_16%,transparent)] dark:bg-[color-mix(in_srgb,var(--c-kuning)_10%,transparent)]' : 'hover:bg-line-soft'
      } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.target.checked)
          bunyi.pilih()
        }}
        className="sr-only"
      />
      <span className={`min-w-0 flex-1 ${checked ? 'font-semibold' : ''}`}>{children}</span>
      {type === 'radio' ? (
        <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-(--gerak-kilat) ${checked ? 'border-accent' : 'border-line'}`}>
          <span className={`size-3 rounded-full bg-accent transition-[scale,opacity] duration-(--gerak-kilat) ${checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors duration-(--gerak-kilat) ${checked ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}
        >
          <Icon name="centang" size={16} className={`transition-[scale,opacity] duration-(--gerak-kilat) ${checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
        </span>
      )}
    </label>
  )
}

// Bunyi diputar setelah perubahan, jadi menyalakan Efek suara di Akun langsung terdengar sebagai tandanya.
function ubahSakelar(onChange: (on: boolean) => void, on: boolean) {
  onChange(on)
  bunyi.sakelar(on)
}

// Pilihan ya atau tidak di formulir (contoh Minta alat makan): baris berikon dengan kotak centang yang sama dengan
// ChoiceGroup. Mengetuk di mana saja pada baris ikut mencentang (keputusan Haidar, 7 Desember).
export function Centang({ checked, onChange, judul, keterangan, disabled, ikon }: { checked: boolean; onChange: (checked: boolean) => void; judul: string; keterangan?: string; disabled?: boolean; ikon?: IconName }) {
  const id = useId()
  return (
    <label
      className={`flex min-h-12 items-center gap-3 rounded-2xl has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-describedby={keterangan ? `${id}-k` : undefined}
        onChange={(e) => {
          onChange(e.target.checked)
          bunyi.pilih()
        }}
        className="sr-only"
      />
      {ikon && (
        <span aria-hidden="true" className="kotak-ikon flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-ink">
          <Icon name={ikon} size={20} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{judul}</span>
        {keterangan && (
          <span id={`${id}-k`} className="block text-sm text-muted">
            {keterangan}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`mr-1 flex size-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors duration-(--gerak-kilat) ${checked ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}
      >
        <Icon name="centang" size={16} className={`transition-[scale,opacity] duration-(--gerak-kilat) ${checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
      </span>
    </label>
  )
}

// Sakelar kaca (glisse, seperti iOS 26) hanya untuk pengaturan di Akun, sama dengan menu bawah yang juga kaca.
// Teksnya lewat label aksesibel. Bidang sentuhnya 76 x 44 px.
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return <SakelarKaca checked={checked} onCheckedChange={(on) => ubahSakelar(onChange, on)} aria-label={label} className="mx-2" />
}

// Sakelar ringkas untuk baris daftar di luar pengaturan (contoh menu tersedia di halaman penjual): lebih kecil dan
// netral dari sakelar kaca, dengan bidang sentuh 56 x 44 px (keputusan Haidar, 7 Desember).
export function Sakelar({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => ubahSakelar(onChange, !checked)}
      className="sakelar group flex h-11 w-14 shrink-0 items-center justify-center rounded-full"
    >
      <span aria-hidden="true" className="sakelar-jalur" data-nyala={checked || undefined}>
        <span className="sakelar-tombol" />
      </span>
    </button>
  )
}

// Foto makanan, atau tempat fotonya kalau belum ada: kotak polos berikon dengan ukuran yang sama,
// supaya kartu tidak bergeser saat foto ditambahkan. Gambar hanya hiasan karena namanya sudah tertulis di sebelahnya.
// kecil: berkas 320 px di /foto/kecil untuk thumbnail sampai 80 px yang tidak ikut animasi foto berpindah atau lembar
// rincian menu (keduanya memakai berkas 640 px yang sama supaya langsung tampil). utama: foto besar di layar pertama
// didahulukan. Foto tidak dimuat malas, supaya tidak muncul belakangan saat digulir (permintaan 29).
export function FoodPhoto({
  src,
  className = '',
  iconSize = 28,
  slug,
  kecil = false,
  utama = false,
}: {
  src?: string | null
  className?: string
  iconSize?: number
  slug?: string
  kecil?: boolean
  utama?: boolean
}) {
  if (src)
    return (
      <img
        src={kecil && src.startsWith('/foto/') ? src.replace('/foto/', '/foto/kecil/') : src}
        data-foto-slug={slug}
        alt=""
        fetchPriority={utama ? 'high' : undefined}
        className={`shrink-0 rounded-xl bg-surface-2 object-cover outline-1 -outline-offset-1 outline-line-soft ${className}`}
      />
    )
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-xl bg-surface-2 text-muted ${className}`}>
      <Icon name="menu" size={iconSize} />
    </span>
  )
}

// Angka yang berubah bergulir seperti odometer: digit lama keluar ke atas dan digit baru masuk dari bawah saat
// bertambah, sebaliknya saat berkurang. Awalan dan akhiran yang sama ("Rp", ".000") diam. Pembaca layar mendapat
// teks utuh, bukan digit satu per satu.
export function AngkaGulir({ teks, nilai }: { teks: string; nilai: number }) {
  const [jejak, setJejak] = useState({ teks, nilai, lalu: teks, naik: true, versi: 0 })
  let j = jejak
  if (jejak.teks !== teks) {
    j = { teks, nilai, lalu: jejak.teks, naik: nilai >= jejak.nilai, versi: jejak.versi + 1 }
    setJejak(j)
  }
  const lalu = j.versi > 0 ? j.lalu : teks
  let awal = 0
  while (awal < lalu.length && awal < teks.length && lalu[awal] === teks[awal]) awal++
  let akhir = 0
  while (akhir < lalu.length - awal && akhir < teks.length - awal && lalu[lalu.length - 1 - akhir] === teks[teks.length - 1 - akhir]) akhir++
  const tengah = teks.slice(awal, teks.length - akhir)
  const tengahLalu = lalu.slice(awal, lalu.length - akhir)
  const arah = j.naik ? 'angka-sel' : 'angka-sel turun'
  return (
    <>
      <span aria-hidden="true">
        {teks.slice(0, awal)}
        {Array.from(tengah, (c, i) => {
          const dariKanan = tengah.length - 1 - i
          const lama = tengahLalu[tengahLalu.length - 1 - dariKanan]
          return (
            <span key={`${dariKanan}-${j.versi}`} className={arah}>
              {lama !== undefined && <span className="angka-lama">{lama}</span>}
              <span className="angka-baru">{c}</span>
            </span>
          )
        })}
        {teks.slice(teks.length - akhir)}
      </span>
      <span className="sr-only">{teks}</span>
    </>
  )
}

// Penghitung jumlah berbentuk kapsul. compact: versi melayang di atas foto menu, berwarna aksen.
export function Stepper({
  value,
  onChange,
  min = 0,
  max = MAX_QUANTITY,
  step = 1,
  unit,
  format,
  label,
  compact = false,
  masuk = false,
  className = '',
}: {
  value: number
  onChange: (v: number) => void | boolean | Promise<void | boolean>
  min?: number
  max?: number
  step?: number
  unit?: string
  // Tampilan angka selain angka polos, misalnya rupiah.
  format?: (v: number) => string
  label: string
  compact?: boolean
  // Baru muncul karena ketukan Tambah: melebar halus dari ukuran tombol.
  masuk?: boolean
  className?: string
}) {
  // onChange boleh mengembalikan false (atau janji false) kalau perubahan dibatalkan, misalnya lewat konfirmasi.
  function ubahJumlah(v: number) {
    void Promise.resolve(onChange(v)).then((jadi) => {
      if (jadi === false) return
      if (v > value) bunyi.tambah()
      else if (v === 0) bunyi.hapus()
      else bunyi.kurang()
    })
  }
  const shell = compact ? 'bg-accent text-on-accent shadow-raised' : 'border border-line-soft bg-surface-2 text-ink'
  // compact: 120 x 44 px, sama persis dengan tombol Tambah di foto menu, jadi pergantiannya tidak menggeser apa pun.
  const btn = `flex size-11 items-center justify-center rounded-full transition-[transform,scale,background-color] active:scale-95 disabled:opacity-40 ${compact ? 'hover:bg-white/15' : 'hover:bg-line-soft'}`
  return (
    <div className={`inline-flex items-center rounded-full ${compact ? 'w-30 justify-between' : 'p-0.5'} ${masuk ? 'stepper-masuk' : ''} ${shell} ${className}`} role="group" aria-label={label}>
      <button type="button" className={btn} aria-label="Kurangi" onClick={() => ubahJumlah(Math.max(min, value - step))} disabled={value <= min}>
        <Icon name={compact && value - step < 1 ? 'hapus' : 'kurang'} size={18} />
      </button>
      <span className={`tabular text-center font-bold whitespace-nowrap ${format ? 'min-w-24 px-2' : unit ? 'min-w-20 px-2' : 'min-w-7'}`} aria-live="polite">
        <AngkaGulir teks={format ? format(value) : String(value)} nilai={value} />
        {unit ? ` ${unit}` : ''}
      </span>
      <button type="button" className={btn} aria-label="Tambah" onClick={() => ubahJumlah(Math.min(max, value + step))} disabled={value >= max}>
        <Icon name="tambah" size={18} />
      </button>
    </div>
  )
}

// full: layar penuh di HP dan panel tinggi di iPad atau laptop, untuk isi dengan bagian bawah tetap seperti jendela chat.
// onExited: dipanggil setelah gerak tutup selesai saat induk sendiri yang mengubah open menjadi false.
export function Dialog({ open, onClose, onExited, title, subtitle, aksi, ikon, full, children }: { open: boolean; onClose: () => void; onExited?: () => void; title: string; subtitle?: string; aksi?: ReactNode; ikon?: ReactNode; full?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  // Klik di latar gelap di luar kotak menutup jendela. Tekanan harus mulai dan selesai di luar kotak,
  // supaya menyeret pilihan teks dari dalam kotak ke luar tidak ikut menutup.
  const pressedOutside = useRef(false)
  const outside = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return false
    const r = e.currentTarget.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }
  // Isi tetap ada selama jendela turun keluar, baru dilepas setelah gerak tutup selesai.
  const [rendered, setRendered] = useState(open)
  if (open && !rendered) setRendered(true)
  const closing = useRef(false)

  // Gerak tutup lalu tutup sungguhan. Dipakai saat induk mengubah open menjadi false dan saat pembeli menutup sendiri
  // (tombol Tutup, ketuk latar, Esc), supaya jendela yang dipasang bersyarat oleh induknya juga sempat turun keluar.
  function animateOut(el: HTMLDialogElement, then: () => void) {
    if (closing.current) return () => {}
    closing.current = true
    el.dataset.tutup = ''
    let done = false
    const finish = () => {
      if (done) return
      done = true
      el.removeEventListener('animationend', onEnd)
      window.clearTimeout(t)
      delete el.dataset.tutup
      closing.current = false
      el.close()
      // Sisa posisi tarikan dilepas setelah jendela tertutup, jadi gerak keluar mulai dari posisi jari terakhir.
      el.style.removeProperty('transform')
      el.style.removeProperty('--tarik')
      el.style.removeProperty('--lama-tutup')
      then()
    }
    const onEnd = (e: AnimationEvent) => {
      if (e.target === el) finish()
    }
    el.addEventListener('animationend', onEnd)
    // Cadangan kalau animationend tidak datang (tab di latar). Dibuat longgar supaya gerak yang diperlambat tidak terpotong.
    const t = window.setTimeout(finish, 1000)
    return finish
  }

  function requestClose() {
    const el = ref.current
    if (!el?.open) return onClose()
    animateOut(el, () => {
      setRendered(false)
      onClose()
    })
  }

  const tutupDariTarikan = useEffectEvent(() => requestClose())
  useEffect(() => {
    const el = ref.current
    if (!el || full) return
    const tarik = pasangTarikTutup(el, tutupDariTarikan)
    return tarik.copot
  }, [full])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open) {
      if (!el.open) el.showModal()
      return
    }
    if (el.open)
      animateOut(el, () => {
        setRendered(false)
        onExited?.()
      })
    // onExited sengaja tidak menjadi pemicu: cukup yang terbaru saat gerak tutup selesai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        // Esc tidak langsung menutup: jendela turun dulu lewat jalur tutup yang sama.
        e.preventDefault()
        requestClose()
      }}
      onPointerDown={(e) => {
        pressedOutside.current = outside(e)
      }}
      onClick={(e) => {
        if (pressedOutside.current && outside(e)) requestClose()
        pressedOutside.current = false
      }}
      aria-labelledby={titleId}
      className={
        full
          ? 'm-0 h-dvh max-h-none w-full max-w-none overflow-hidden overscroll-contain bg-surface p-0 text-ink shadow-float sm:m-auto sm:h-[min(44rem,calc(100dvh-2rem))] sm:w-[min(32rem,calc(100vw-2rem))] lg:w-[min(38rem,calc(100vw-4rem))] sm:rounded-[2rem]'
          : 'safe-bottom mx-0 mt-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[2rem] bg-surface p-0 text-ink shadow-float sm:m-auto sm:max-h-[calc(100dvh-2rem)] sm:w-[min(32rem,calc(100vw-2rem))] lg:w-[min(38rem,calc(100vw-4rem))] sm:rounded-[2rem]'
      }
    >
      {rendered && (
        <div className={full ? 'flex h-full flex-col' : 'px-5 pb-6 sm:px-7 sm:pb-7'}>
          {!full && <div aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line-soft sm:hidden" />}
          <div className={`flex items-start justify-between gap-3 ${full ? 'items-center border-b border-line-soft pt-[max(0.375rem,env(safe-area-inset-top))] pr-2 pb-1.5 pl-4' : 'sticky top-0 z-10 -mx-5 mb-2 rounded-t-[2rem] bg-surface pt-2 pr-3 pb-1 pl-5 sm:-mx-7 sm:mb-3 sm:pt-5 sm:pr-4 sm:pl-7'}`}>
            <div className="flex min-w-0 items-center gap-3">
              {/* Foto atau tanda lawan bicara di kepala chat, seperti aplikasi pesan. */}
              {ikon}
              {/* Setinggi tombol Tutup, supaya judul satu baris sejajar dengan tombol di kanan. */}
              <div className="flex min-h-11 min-w-0 flex-col justify-center">
                <h2 id={titleId} className="text-lg leading-snug font-bold text-balance">
                  {title}
                </h2>
                {/* Subjudul panjang turun ke baris berikut, tidak dipotong dengan titik-titik. */}
                {subtitle && <p className="text-sm text-pretty text-muted">{subtitle}</p>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {aksi}
              <button
                type="button"
                onClick={requestClose}
                aria-label={'Tutup'}
                className={`flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink`}
              >
                <Icon name="tutup" size={22} />
              </button>
            </div>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

// Konfirmasi di dalam aplikasi sebagai pengganti window.confirm ("localhost says ...").
// Tombolnya "Kembali" dan "Ya, lanjutkan", supaya tidak tertukar dengan kata Batal pada "Batalkan pesanan?".
type ConfirmLabels = { title?: string; cancel?: string; confirm?: string }
let pendingConfirm: ({ message: string; resolve: (ok: boolean) => void } & ConfirmLabels) | null = null
const confirmListeners = new Set<() => void>()
const emitConfirm = () => confirmListeners.forEach((l) => l())

export function confirmDialog(message: string, labels: ConfirmLabels = {}): Promise<boolean> {
  pendingConfirm?.resolve(false)
  return new Promise((resolve) => {
    pendingConfirm = { message, resolve, ...labels }
    emitConfirm()
  })
}

export function ConfirmHost() {
  const request = useSyncExternalStore(
    (l) => {
      confirmListeners.add(l)
      return () => {
        confirmListeners.delete(l)
      }
    },
    () => pendingConfirm,
  )
  function answer(ok: boolean) {
    const r = pendingConfirm
    pendingConfirm = null
    emitConfirm()
    r?.resolve(ok)
  }
  return (
    <Dialog open={!!request} onClose={() => answer(false)} title={request?.title ?? 'Yakin?'}>
      <p>{request?.message}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button full onClick={() => answer(false)}>
          {request?.cancel ?? 'Kembali'}
        </Button>
        <Button full variant="primary" onClick={() => answer(true)}>
          {request?.confirm ?? 'Ya, lanjutkan'}
        </Button>
      </div>
    </Dialog>
  )
}

// Pil pilihan meluncur ke tab yang diketuk, bukan berganti warna di tempat. Posisinya diukur ulang saat ukuran berubah.
// Peran radio dipakai untuk pilihan yang tidak mengganti isi panel, misalnya urutan atau status laporan.
export function Tabs<T extends string>({
  value,
  onChange,
  items,
  label,
  besar = false,
  peran = 'tab',
  penuh = false,
}: {
  value: T
  onChange: (v: T) => void
  items: { value: T; label: string }[]
  label: string
  besar?: boolean
  peran?: 'tab' | 'radio'
  penuh?: boolean
}) {
  const wadah = useRef<HTMLDivElement>(null)
  const [pil, setPil] = useState<{ x: number; w: number } | null>(null)
  useLayoutEffect(() => {
    const el = wadah.current
    if (!el) return
    const ukur = () => {
      const b = el.querySelector<HTMLElement>('[data-pilih]')
      setPil(b ? { x: b.offsetLeft, w: b.offsetWidth } : null)
    }
    ukur()
    const ro = new ResizeObserver(ukur)
    ro.observe(el)
    return () => ro.disconnect()
  }, [value])
  return (
    <div ref={wadah} role={peran === 'tab' ? 'tablist' : 'radiogroup'} aria-label={label} className={`relative max-w-full gap-1 overflow-x-auto rounded-full border border-line-soft bg-surface-2 p-1 ${penuh ? 'flex w-full' : 'inline-flex'}`}>
      {pil && (
        <span
          aria-hidden="true"
          style={{ width: pil.w, transform: `translateX(${pil.x}px)` }}
          className="absolute top-1 bottom-1 left-0 rounded-full bg-accent shadow-button transition-[transform,width] duration-(--gerak-sedang) ease-(--kurva-pegas)"
        />
      )}
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role={peran}
          aria-selected={peran === 'tab' ? value === item.value : undefined}
          aria-checked={peran === 'radio' ? value === item.value : undefined}
          data-pilih={value === item.value || undefined}
          onClick={() => {
            if (item.value !== value) bunyi.pilih()
            onChange(item.value)
          }}
          className={`relative rounded-full font-semibold ${penuh ? 'min-w-0 flex-1 px-2' : besar ? 'shrink-0 px-6' : 'shrink-0 px-5'} transition-colors duration-(--gerak-sedang) ${besar ? 'min-h-12 text-base' : 'min-h-11 text-sm'} ${value === item.value ? `text-on-accent ${pil ? '' : 'bg-accent shadow-button'}` : 'text-muted hover:text-ink'}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

// Pilihan kecil di balik satu tombol ikon, misalnya Urutkan di Beranda (butir 76): tombolnya cukup ikon, pilihannya
// muncul sebagai menu kecil di bawah tombol, rata kanan. Tutup lewat pilihan, ketuk di luar, atau Esc.
export function MenuIkon<T extends string>({ label, ikon, value, onChange, items }: { label: string; ikon: IconName; value: T; onChange: (v: T) => void; items: { value: T; label: string }[] }) {
  const [tahap, setTahap] = useState<'tutup' | 'buka' | 'menutup'>('tutup')
  const tombol = useRef<HTMLButtonElement>(null)
  const daftar = useRef<HTMLDivElement>(null)
  const id = useId()
  const timer = useRef<number | undefined>(undefined)
  const tutup = useCallback((fokus: boolean) => {
    setTahap((t) => (t === 'buka' ? 'menutup' : t))
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTahap('tutup'), 120)
    if (fokus) tombol.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (tahap !== 'buka') return
    const luar = (e: PointerEvent) => {
      const t = e.target as Node
      if (!daftar.current?.contains(t) && !tombol.current?.contains(t)) tutup(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tutup(true)
    }
    document.addEventListener('pointerdown', luar)
    document.addEventListener('keydown', esc)
    daftar.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('pointerdown', luar)
      document.removeEventListener('keydown', esc)
    }
  }, [tahap, tutup])
  const pilihan = items.find((i) => i.value === value)
  function geser(e: KeyboardEventReact<HTMLDivElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const semua = [...(daftar.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    const i = semua.indexOf(document.activeElement as HTMLElement)
    const n = semua.length
    const ke = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n
    semua[ke]?.focus()
  }
  return (
    <div className="relative">
      <button
        ref={tombol}
        type="button"
        aria-haspopup="menu"
        aria-expanded={tahap === 'buka'}
        aria-controls={tahap === 'tutup' ? undefined : id}
        aria-label={`${label}: ${pilihan?.label ?? ''}`}
        title={label}
        onClick={() => (tahap === 'buka' ? tutup(false) : setTahap('buka'))}
        className={`relative flex size-10 items-center justify-center rounded-full transition-[background-color,scale] duration-(--gerak-kilat) before:absolute before:-inset-0.5 active:scale-95 ${tahap === 'buka' ? 'bg-accent text-on-accent' : 'kartu bg-surface text-ink hover:bg-surface-2'}`}
      >
        <Icon name={ikon} size={20} />
      </button>
      {tahap !== 'tutup' && (
        <div
          ref={daftar}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={geser}
          data-menutup={tahap === 'menutup' || undefined}
          className="menu-kecil absolute top-full right-0 z-40 mt-2 w-48 rounded-2xl border border-line-soft bg-surface p-1.5 shadow-float"
        >
          <p aria-hidden="true" className="px-3 pt-1.5 pb-1 text-xs font-semibold text-muted">
            {label}
          </p>
          {items.map((it) => {
            const aktif = it.value === value
            return (
              <button
                key={it.value}
                type="button"
                role="menuitemradio"
                aria-checked={aktif}
                onClick={() => {
                  if (!aktif) {
                    bunyi.pilih()
                    onChange(it.value)
                  }
                  tutup(true)
                }}
                className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold outline-none hover:bg-surface-2 focus-visible:bg-surface-2 ${aktif ? 'text-ink' : 'text-muted'}`}
              >
                <span className="min-w-0 flex-1">{it.label}</span>
                {aktif && <Icon name="centang" size={18} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Pilihan tunggal berbentuk kapsul bersegmen (seperti iOS), tetap radio sungguhan untuk papan ketik dan pembaca layar.
// Pilihan di antara beberapa nilai: kontrol bersegmen kaca (glisse, seperti iOS 26). Lebarnya penuh, segmen dibagi rata.
export function Segmented<T extends string>({ label, value, onChange, items }: { label: string; value: T; onChange: (v: T) => void; items: { value: T; label: string }[] }) {
  const id = useId()
  return (
    <div>
      <p id={id} className="mb-2 text-sm font-semibold">
        {label}
      </p>
      <div className="segmen" style={{ '--n': items.length } as CSSProperties}>
        <SegmentedControl
          aria-labelledby={id}
          items={items}
          value={value}
          onValueChange={(v) => {
            onChange(v as T)
            bunyi.pilih()
          }}
        />
      </div>
    </div>
  )
}

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
  )
}

// Layar lebar (iPad mendatar dan laptop, 1024 px ke atas): tata letak panel samping dipakai di sini.
export function useWide(): boolean {
  return useMedia('(min-width: 64rem)')
}

// Memaksa semua useNow membaca jam saat ini juga, misalnya ketika tombol mendapati jam ambil baru saja lewat.
export function segarkanJam(): void {
  window.dispatchEvent(new Event('jam-segar'))
}

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, intervalMs)
    window.addEventListener('jam-segar', tick)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('jam-segar', tick)
    }
  }, [intervalMs])
  return now
}

export function StatusText({ children, tone = 'info' }: { children: ReactNode; tone?: Tone }) {
  const cls =
    tone === 'success' ? 'bg-ok-soft text-ok' : tone === 'warn' ? 'bg-warn-bg text-warn-ink' : tone === 'error' ? 'bg-danger-soft text-danger' : 'bg-surface-2 text-ink'
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs leading-none font-semibold ${cls}`}>{children}</span>
}

// Tanda potongan promo jam sepi (I4), misalnya "\u221210%". Hijau karena berarti hemat.
export function TandaPromo({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`tabular inline-block rounded-md bg-ok-soft px-1.5 py-0.5 text-xs leading-tight font-bold whitespace-nowrap text-ok ${className}`}>{children}</span>
}
