import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

// Bagian bersama chat pembeli-penjual dan Tanya Jaminin (butir 105, 13 Desember): gelembung, kotak ketik, catatan
// sistem, dan titik mengetik, supaya kedua chat terasa sebagai satu aplikasi pesan yang sama.

// Lingkaran berisi huruf depan nama, dipakai saat lawan bicara tidak punya foto.
export function Inisial({ nama, besar = false }: { nama: string; besar?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-display font-bold text-ink uppercase ${besar ? 'size-16 text-2xl' : 'size-10 text-base'}`}>
      {nama.trim().charAt(0) || '?'}
    </span>
  )
}

// Catatan dari aplikasi di tengah percakapan, bukan pesan dari salah satu pihak.
export function CatatanSistem({ children }: { children: ReactNode }) {
  return <p className="mx-auto w-fit max-w-[88%] rounded-2xl bg-surface-2 px-3.5 py-1.5 text-center text-xs leading-snug text-pretty text-muted">{children}</p>
}

// Satu gelembung. Gelembung beruntun dari pengirim yang sama merapat; ekor kecil hanya di gelembung terakhir.
export function Gelembung({ milikku, awal, akhir, baru, children }: { milikku: boolean; awal: boolean; akhir: boolean; baru?: boolean; children: ReactNode }) {
  const sudut = milikku ? `${awal ? '' : 'rounded-tr-lg'} ${akhir ? 'rounded-br-md' : 'rounded-br-lg'}` : `${awal ? '' : 'rounded-tl-lg'} ${akhir ? 'rounded-bl-md' : 'rounded-bl-lg'}`
  const warna = milikku ? 'bg-accent text-on-accent shadow-button' : 'kartu bg-surface text-ink'
  return <div className={`w-fit max-w-full rounded-[1.375rem] px-4 py-2.5 text-pretty break-words ${warna} ${sudut} ${baru ? (milikku ? 'pesan-masuk origin-bottom-right' : 'pesan-masuk origin-bottom-left') : ''}`}>{children}</div>
}

// Pilihan cepat sebagai ubin sama besar dalam kisi, bergaya baris Ingatkan di detail pesanan, supaya rapi dan simetris di
// semua lebar (foto Haidar, 13 Desember: chip berukuran acak menumpuk tidak rapi). Ikon disembunyikan di kisi tersempit.
export function UbinCepat({ ikon, label, onClick }: { ikon: IconName; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-2.5 rounded-2xl bg-surface-2 px-3 py-2 text-left text-sm leading-snug font-semibold text-balance transition-[scale,background-color] duration-(--gerak-kilat) hover:bg-line-soft active:scale-[0.97] active:bg-line-soft"
    >
      <Icon name={ikon} size={20} className="shrink-0 text-muted @max-xs:hidden" />
      <span className="min-w-0 flex-1">{label}</span>
    </button>
  )
}

// Tiga titik yang berdenyut bergantian selama jawaban disiapkan. Gerak dimatikan kalau pengguna meminta gerak dikurangi.
export function TitikMengetik({ label }: { label: string }) {
  return (
    <span role="status" className="titik-ketik flex h-6 items-center gap-1.5 px-1">
      <span />
      <span />
      <span />
      <span className="sr-only">{label}</span>
    </span>
  )
}

// Kotak ketik berbentuk pil dengan tombol kirim di dalamnya. Bingkai menebal saat kotak aktif.
export function KotakKetik({
  id,
  label,
  value,
  onChange,
  onSubmit,
  placeholder,
  maks,
  bisaKirim,
  labelKirim,
  invalid,
  describedBy,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  placeholder: string
  maks: number
  bisaKirim: boolean
  labelKirim: string
  invalid?: boolean
  describedBy?: string
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      className={`flex items-center gap-1 rounded-[1.75rem] border bg-surface-2 py-1 pr-1 pl-4 transition-[border-color,background-color,box-shadow] duration-(--gerak-kilat) has-[input:focus-visible]:bg-surface has-[input:focus-visible]:shadow-[0_0_0_1px_var(--c-accent)] ${invalid ? 'border-danger' : 'border-line-soft has-[input:focus-visible]:border-accent'}`}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maks))}
        placeholder={placeholder}
        maxLength={maks}
        autoComplete="off"
        enterKeyHint="send"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus-visible:outline-none"
      />
      <button
        type="submit"
        aria-label={labelKirim}
        disabled={!bisaKirim}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-button transition-[scale,opacity] duration-(--gerak-kilat) active:scale-[0.92] disabled:bg-line-soft disabled:text-muted disabled:shadow-none disabled:active:scale-100"
      >
        <Icon name="kirim" size={20} />
      </button>
    </form>
  )
}
