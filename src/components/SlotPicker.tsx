import { useState } from 'react'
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
      ) : open.length === 0 ? (
        <Notice tone="warn">Tidak ada jam ambil yang tersisa {date === today ? 'hari ini. Coba pilih besok.' : 'besok.'}</Notice>
      ) : (
        <>
          <div role="group" aria-label="Jam" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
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
                  className={`tabular min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors active:scale-[0.97] ${
                    h === hour ? 'bg-accent text-on-accent' : anyOpen ? 'bg-surface-2 text-ink hover:bg-line-soft' : 'bg-surface-2 text-muted line-through decoration-1'
                  }`}
                >
                  {String(h).padStart(2, '0')}.00
                  {!anyOpen && <span className="sr-only"> (penuh)</span>}
                </button>
              )
            })}
          </div>
          <div role="radiogroup" aria-label={`Jam ambil pukul ${String(hour).padStart(2, '0')}`} className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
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
                  onClick={() => {
                    if (!selected) bunyi.pilih()
                    onChange(s.minutes)
                  }}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 py-1 transition active:scale-[0.97] disabled:cursor-not-allowed ${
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
