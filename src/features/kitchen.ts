// Tanpa alias @/ karena modul ini juga dipakai uji unit yang dikompilasi dengan tsconfig.node.json.
import { useEffect, useRef, useState } from 'react'

// Pesanan yang masih perlu dimasak: sudah dibayar dan belum siap diambil.
const PREP_STATUSES = new Set(['diterima', 'disiapkan'])

type PrepLineInput = { name: string; quantity: number; options: readonly { name: string }[] }
type PrepOrder = { status: string; pickupMinutes: number; lines: readonly PrepLineInput[] }

export type PrepLine = { label: string; quantity: number }
export type PrepSlot<O extends PrepOrder> = { minutes: number; orders: O[]; lines: PrepLine[]; portions: number }

export function itemLabel(item: PrepLineInput): string {
  return item.options.length > 0 ? `${item.name} (${item.options.map((o) => o.name).join(', ')})` : item.name
}

// Ringkasan porsi per jam ambil, contoh "Untuk 11.05: 3x Chicken Katsu, 2x Teriyaki".
export function prepSummary<O extends PrepOrder>(orders: readonly O[]): PrepSlot<O>[] {
  const slots = new Map<number, { orders: O[]; counts: Map<string, number> }>()
  for (const order of orders) {
    if (!PREP_STATUSES.has(order.status)) continue
    let slot = slots.get(order.pickupMinutes)
    if (!slot) {
      slot = { orders: [], counts: new Map() }
      slots.set(order.pickupMinutes, slot)
    }
    slot.orders.push(order)
    for (const line of order.lines) {
      const label = itemLabel(line)
      slot.counts.set(label, (slot.counts.get(label) ?? 0) + line.quantity)
    }
  }
  return [...slots.entries()]
    .sort(([a], [b]) => a - b)
    .map(([minutes, slot]) => {
      const lines = [...slot.counts.entries()]
        .map(([label, quantity]) => ({ label, quantity }))
        .sort((a, b) => b.quantity - a.quantity || a.label.localeCompare(b.label, 'id'))
      return { minutes, orders: slot.orders, lines, portions: lines.reduce((sum, line) => sum + line.quantity, 0) }
    })
}

export type WakeLockState = 'unsupported' | 'pending' | 'active' | 'inactive'

// Menjaga layar tetap menyala selama halaman terbuka. Sistem melepas kunci saat halaman tersembunyi, jadi kunci
// diminta ulang saat terlihat lagi. Safari hanya memberi kunci dari ketukan, jadi setiap ketukan juga mencoba lagi.
export function useWakeLock(): { state: WakeLockState; request: () => void } {
  const supported = 'wakeLock' in navigator
  const [state, setState] = useState<'pending' | 'active' | 'inactive'>('pending')
  const acquireRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (!supported) return
    let lock: WakeLockSentinel | null = null
    let pending = false
    let stopped = false

    function acquire() {
      if (stopped || pending || (lock && !lock.released) || document.visibilityState !== 'visible') return
      pending = true
      navigator.wakeLock.request('screen').then(
        (sentinel) => {
          pending = false
          if (stopped) {
            void sentinel.release().catch(() => undefined)
            return
          }
          lock = sentinel
          sentinel.addEventListener('release', () => setState('inactive'), { once: true })
          setState('active')
        },
        () => {
          // Ditolak tanpa ketukan, saat hemat baterai, atau karena kebijakan browser. Tidak dicatat sebagai galat.
          pending = false
          setState('inactive')
        },
      )
    }

    acquireRef.current = acquire
    acquire()
    document.addEventListener('visibilitychange', acquire)
    document.addEventListener('click', acquire)
    document.addEventListener('keydown', acquire)
    return () => {
      stopped = true
      acquireRef.current = () => {}
      document.removeEventListener('visibilitychange', acquire)
      document.removeEventListener('click', acquire)
      document.removeEventListener('keydown', acquire)
      if (lock && !lock.released) void lock.release().catch(() => undefined)
    }
  }, [supported])

  return { state: supported ? state : 'unsupported', request: () => acquireRef.current() }
}
