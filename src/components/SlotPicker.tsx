import { useLayoutEffect, useRef, useState } from 'react'
import { useDemo } from '@/demo/store'
import { slotsFor, type Slot } from '@/demo/rules'
import { addDays, clockLabel, wibDate } from '@/demo/time'
import type { Tenant } from '@/demo/types'
import { bunyi } from '@/lib/sound'
import { Notice, Tabs, useNow } from './ui'

export function useSlots(tenant: Tenant, date: string, maxPrep: number): Slot[] {
  const state = useDemo()
  const now = useNow(5_000)
  return slotsFor(tenant, state.orders, date, maxPrep, now)
}

// Jam ambil dipilih dua langkah: jam dulu, lalu menit tiap 5 menit dengan sisa kuotanya. Daftar ratusan jam dalam
// satu menu tarik-turun sulit dipakai di HP (temuan Baymard untuk situs pesan antar), jadi tiap langkah cukup
// beberapa tombol. Jam penuh tetap terlihat dan bisa diketuk; induknya lalu menawarkan jam berikutnya.
// Menit tampil satu deret geser, bukan kisi 3 x 4, supaya pemilih tidak memenuhi layar (permintaan 11).
export function SlotPicker({
  tenant,
  maxPrep,
  date,
  onDateChange,
  value,
  onChange,
  exclude,
}: {
  tenant: Tenant
  maxPrep: number
  date: string
  onDateChange: (d: string) => void
  value: number | null
  onChange: (minutes: number) => void
  // Jam ambil pesanan yang sedang digeser: ditandai "sekarang" dan tidak bisa dipilih.
  exclude?: { date: string; minutes: number }
}) {
  const now = useNow(5_000)
  const today = wibDate(now)
  const visible = useSlots(tenant, date, maxPrep).filter((s) => s.status !== 'lewat')
  const open = visible.filter((s) => s.status === 'tersedia')
  const hours = [...new Set(visible.map((s) => Math.floor(s.minutes / 60)))]
  const selectedHour = value !== null ? Math.floor(value / 60) : open.length > 0 ? Math.floor(open[0].minutes / 60) : (hours[0] ?? 0)
  // Jam yang diketuk pembeli berlaku selama pilihan jam ambil belum berubah. Kalau induknya memilih jam lain
  // (misalnya tawaran jam berikutnya di jam sesudahnya), tampilan ikut ke jam itu.
  const [hourPick, setHourPick] = useState<{ date: string; hour: number; value: number | null } | null>(null)
  const hour = hourPick?.date === date && hourPick.value === value && hours.includes(hourPick.hour) ? hourPick.hour : selectedHour
  const inHour = visible.filter((s) => Math.floor(s.minutes / 60) === hour)
  const paused = visible.length > 0 && visible.every((s) => s.status === 'tutup')
  const adaJam = open.length > 0
  const hourRow = useRef<HTMLDivElement>(null)
  const minuteRow = useRef<HTMLDivElement>(null)
  // Saat jam atau hari berganti, deret digeser supaya pilihan yang aktif terlihat tanpa pembeli harus mencarinya.
  // Hanya geser mendatar; scrollIntoView ikut menggulir halaman.
  useLayoutEffect(() => {
    tengahkan(hourRow.current, '[aria-pressed="true"]')
    tengahkan(minuteRow.current, '[aria-checked="true"]', '[data-ada]')
  }, [hour, date, adaJam])
  // Menit yang diketuk di tepi deret (tertutup pudar) digeser masuk secukupnya, tidak ke tengah.
  useLayoutEffect(() => tampakkan(minuteRow.current, '[aria-checked="true"]'), [value])

  return (
    <div className="min-w-0 space-y-3">
      <Tabs
        label="Hari ambil"
        value={date}
        onChange={(d) => {
          setHourPick(null)
          onDateChange(d)
        }}
        items={[
          { value: today, label: 'Hari ini' },
          { value: addDays(today, 1), label: 'Besok' },
        ]}
      />
      {paused ? (
        <Notice tone="warn">{tenant.name} sedang tutup sementara dan belum menerima pesanan baru.</Notice>
      ) : !adaJam ? (
        <Notice tone="warn">Tidak ada jam ambil yang tersisa {date === today ? 'hari ini. Coba pilih besok.' : 'besok.'}</Notice>
      ) : (
        <>
          <div ref={hourRow} role="group" aria-label="Jam" className="geser-baris no-scrollbar relative -mx-1 flex snap-none gap-2 overflow-x-auto px-1">
            {hours.map((h) => {
              const anyOpen = visible.some((s) => Math.floor(s.minutes / 60) === h && s.status === 'tersedia')
              return (
                <button
                  key={h}
                  type="button"
                  aria-pressed={h === hour}
                  onClick={() => {
                    if (h !== hour) bunyi.pilih()
                    setHourPick({ date, hour: h, value })
                  }}
                  className={`tabular min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-transform duration-(--gerak-kilat) active:scale-[0.97] ${
                    h === hour ? 'bg-accent text-on-accent' : anyOpen ? 'bg-surface-2 text-ink hover:bg-line-soft' : 'bg-surface-2 text-muted line-through decoration-1'
                  }`}
                >
                  {String(h).padStart(2, '0')}.00
                  {!anyOpen && <span className="sr-only"> (penuh)</span>}
                </button>
              )
            })}
          </div>
          <div ref={minuteRow} role="radiogroup" aria-label={`Jam ambil pukul ${String(hour).padStart(2, '0')}`} className="geser-baris no-scrollbar relative -mx-1 flex snap-none gap-2 overflow-x-auto px-1">
            {inHour.map((s) => {
              const current = exclude?.date === date && exclude.minutes === s.minutes
              const selected = value === s.minutes
              const full = s.status !== 'tersedia'
              return (
                <button
                  key={s.minutes}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`${clockLabel(s.minutes)}, ${current ? 'jam sekarang' : full ? 'penuh' : `sisa ${s.remaining}`}`}
                  disabled={current}
                  data-ada={!full && !current ? '' : undefined}
                  onClick={() => {
                    if (!selected) bunyi.pilih()
                    onChange(s.minutes)
                  }}
                  className={`flex min-h-14 w-18 shrink-0 flex-col items-center justify-center rounded-2xl px-1 py-1 transition-transform duration-(--gerak-kilat) active:scale-[0.97] disabled:cursor-not-allowed ${
                    selected ? 'bg-accent text-on-accent' : full || current ? 'bg-surface-2 text-muted' : 'bg-surface-2 text-ink hover:bg-line-soft'
                  }`}
                >
                  <span className={`tabular font-bold ${full && !selected ? 'line-through decoration-1' : ''}`}>{clockLabel(s.minutes)}</span>
                  <span className="text-xs font-semibold">{current ? 'sekarang' : full ? 'penuh' : `sisa ${s.remaining}`}</span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

// Menggeser deret mendatar supaya tombol terpilih (atau tombol pertama yang masih bisa dipilih) ada di tengah.
function tengahkan(deret: HTMLElement | null, pilihan: string, cadangan?: string) {
  if (!deret) return
  const el = deret.querySelector<HTMLElement>(pilihan) ?? (cadangan ? deret.querySelector<HTMLElement>(cadangan) : null)
  deret.scrollLeft = el ? Math.max(0, el.offsetLeft - (deret.clientWidth - el.offsetWidth) / 2) : 0
}

// Selebar tepi pudar .geser-baris (2,5rem), ditambah sedikit ruang.
const TEPI = 48

function tampakkan(deret: HTMLElement | null, pilihan: string) {
  const el = deret?.querySelector<HTMLElement>(pilihan)
  if (!deret || !el) return
  const kiri = el.offsetLeft - TEPI
  const kanan = el.offsetLeft + el.offsetWidth + TEPI - deret.clientWidth
  const tujuan = kiri < deret.scrollLeft ? kiri : kanan > deret.scrollLeft ? kanan : null
  if (tujuan === null) return
  const halus = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  deret.scrollTo({ left: Math.max(0, tujuan), behavior: halus ? 'smooth' : 'instant' })
}
