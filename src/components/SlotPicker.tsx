import { useDemo } from '@/demo/store'
import { slotsFor, type Slot } from '@/demo/rules'
import { addDays, clockLabel, wibDate } from '@/demo/time'
import type { Tenant } from '@/demo/types'
import { Notice, Select, Tabs, useNow } from './ui'

// Jam ambil 5 menit untuk hari ini atau besok dalam satu daftar pilihan yang dikelompokkan per jam, dengan sisa kuota.
// Jam yang penuh tetap terlihat tetapi tidak bisa dipilih. Jam sebelum jam tercepat tidak ditampilkan.
export function useSlots(tenant: Tenant, date: string, maxPrep: number): Slot[] {
  const state = useDemo()
  const now = useNow(5_000)
  return slotsFor(tenant, state.orders, date, maxPrep, now)
}

export function SlotPicker({
  tenant,
  maxPrep,
  date,
  onDateChange,
  value,
  onChange,
}: {
  tenant: Tenant
  maxPrep: number
  date: string
  onDateChange: (d: string) => void
  value: number | null
  onChange: (minutes: number) => void
}) {
  const now = useNow(5_000)
  const today = wibDate(now)
  const visible = useSlots(tenant, date, maxPrep).filter((s) => s.status !== 'lewat')
  const open = visible.filter((s) => s.status === 'tersedia')
  const selected = open.find((s) => s.minutes === value)
  const byHour = new Map<number, Slot[]>()
  for (const s of visible) byHour.set(Math.floor(s.minutes / 60), [...(byHour.get(Math.floor(s.minutes / 60)) ?? []), s])

  function label(s: Slot): string {
    if (s.status === 'penuh') return `${clockLabel(s.minutes)} · penuh`
    return [clockLabel(s.minutes), s === open[0] ? 'paling cepat' : null, `sisa ${s.remaining}`].filter(Boolean).join(' · ')
  }

  return (
    <div className="space-y-3">
      <Tabs
        label="Hari ambil"
        value={date}
        onChange={onDateChange}
        items={[
          { value: today, label: 'Hari ini' },
          { value: addDays(today, 1), label: 'Besok' },
        ]}
      />
      {open.length === 0 ? (
        <Notice tone="warn">Tidak ada jam ambil yang tersisa {date === today ? 'hari ini. Coba pilih besok.' : 'besok.'}</Notice>
      ) : (
        <label className="block space-y-1">
          <span className="block text-sm font-semibold">Jam ambil</span>
          <Select value={selected ? String(selected.minutes) : ''} onChange={(e) => onChange(Number(e.target.value))}>
            {!selected && <option value="">Pilih jam</option>}
            {[...byHour.entries()].map(([hour, slots]) => (
              <optgroup key={hour} label={`Jam ${String(hour).padStart(2, '0')}`}>
                {slots.map((s) => (
                  <option key={s.minutes} value={s.minutes} disabled={s.status !== 'tersedia'}>
                    {label(s)}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
          <span className="block text-sm text-muted">
            Bisa dipilih {clockLabel(open[0].minutes)} sampai {clockLabel(open[open.length - 1].minutes)}. Jam tercepat sudah memperhitungkan 5 menit untuk bayar, batas waktu pesan, dan lama menyiapkan
            menu terlama.
          </span>
        </label>
      )}
    </div>
  )
}
