// Penyimpanan data demo di perangkat (localStorage), dibagikan ke semua tab di browser yang sama.
// Data dibuat ulang otomatis kalau tanggalnya sudah lewat, supaya demo setiap hari mulai dari keadaan yang sama.
import { useSyncExternalStore } from 'react'
import * as engine from './engine'
import { freshState, STATE_VERSION } from './seed'
import { wibDate } from './time'
import type { DemoState, Role } from './types'

const KEY = 'jaminin:demo'
const listeners = new Set<() => void>()
let state: DemoState = load()

function load(): DemoState {
  const now = Date.now()
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed.version === STATE_VERSION && parsed.seedDate === wibDate(now)) return parsed
    }
  } catch {
    // Data rusak atau penyimpanan diblokir: mulai dari data contoh.
  }
  const fresh = freshState(now)
  persist(fresh)
  return fresh
}

function persist(next: DemoState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Mode privat: data tetap ada selama halaman terbuka.
  }
}

function emit(): void {
  for (const fn of listeners) fn()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    state = load()
    emit()
  })
}

export function getState(): DemoState {
  return state
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// Menjalankan satu perubahan pada salinan state. Kalau aturan menolak, state lama tetap dipakai.
function run<T>(change: (draft: DemoState, now: number) => T): T {
  const draft = structuredClone(state)
  const result = change(draft, Date.now())
  state = draft
  persist(state)
  emit()
  return result
}

export const demo = {
  login: (account: Role) => run((s) => void (s.accountId = account)),
  logout: () => run((s) => void (s.accountId = null)),
  createOrder: (input: engine.NewOrderInput) => run((s, now) => engine.createOrder(s, input, now).id),
  pay: (orderId: string) => run((s, now) => engine.payOrder(s, orderId, now).id),
  cancel: (orderId: string) => run((s, now) => engine.cancelOrder(s, orderId, now).status),
  confirmReceived: (orderId: string) => run((s, now) => void engine.confirmReceived(s, orderId, now)),
  setStatus: (orderId: string, status: 'disiapkan' | 'siap') => run((s, now) => void engine.sellerSetStatus(s, orderId, status, now)),
  setSlot: (tenantId: string, date: string, minutes: number, status: 'disiapkan' | 'siap') => run((s, now) => engine.sellerSetSlot(s, tenantId, date, minutes, status, now)),
  reschedule: (orderId: string, date: string, minutes: number) => run((s, now) => void engine.rescheduleOrder(s, orderId, date, minutes, now)),
  setPaused: (tenantId: string, paused: boolean) => run((s) => engine.setPaused(s, tenantId, paused)),
  updateTenantSettings: (tenantId: string, settings: { quota?: number; cutoffMinutes?: number }) => run((s) => engine.updateTenantSettings(s, tenantId, settings)),
  setProfile: (profile: Partial<DemoState['profile']>) => run((s) => engine.setProfile(s, profile)),
  handover: (orderId: string, code: string) => run((s, now) => void engine.handover(s, orderId, code, now)),
  setItemAvailable: (itemId: string, available: boolean) => run((s) => engine.setItemAvailable(s, itemId, available)),
  reviewTenant: (tenantId: string, approve: boolean, reason = '') => run((s, now) => engine.reviewTenant(s, tenantId, approve, reason, now)),
  markRead: (ids: string[]) =>
    run((s) => {
      const set = new Set(ids)
      for (const n of s.notices) if (set.has(n.id)) n.read = true
    }),
  reset: () => {
    const { accountId, profile } = state
    state = freshState(Date.now())
    state.accountId = accountId
    // Nama pengambilan dan menit pengingat milik pembeli, bukan data contoh, jadi tidak ikut direset.
    state.profile = profile
    persist(state)
    emit()
  },
  tick: () => {
    const draft = structuredClone(state)
    if (wibDate(Date.now()) !== draft.seedDate) {
      demo.reset()
      return
    }
    if (engine.tick(draft, Date.now())) {
      state = draft
      persist(state)
      emit()
    }
  },
}

export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getState, getState)
}
