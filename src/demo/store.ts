// Penyimpanan data demo di perangkat (localStorage), dibagikan ke semua tab di browser yang sama.
// Data dibuat ulang otomatis kalau tanggalnya sudah lewat, supaya demo setiap hari mulai dari keadaan yang sama.
import { useSyncExternalStore } from 'react'
import * as engine from './engine'
import { freshState, rolloverState, segarkanTeksTenant, STATE_VERSION } from './seed'
import { wibDate } from './time'
import type { CardBrand, DemoState, PayMethod, PihakChat, ReportCategory, ReportStatus, Role } from './types'

const KEY = 'jaminin:demo'
const listeners = new Set<() => void>()
// Teks terakhir yang dibaca atau ditulis tab ini, untuk tahu apakah tab lain sudah mengubah data.
let lastRaw: string | null = null
let state: DemoState = load()

// Data dari penyimpanan bisa rusak atau dari versi lama; bentuk dasarnya dicek sebelum dipakai.
function looksValid(x: unknown): x is DemoState {
  const d = x as DemoState
  return (
    !!d &&
    typeof d === 'object' &&
    typeof d.version === 'number' &&
    typeof d.seedDate === 'string' &&
    Array.isArray(d.tenants) &&
    Array.isArray(d.orders) &&
    Array.isArray(d.notices) &&
    Array.isArray(d.reports) &&
    !!d.profile &&
    typeof d.counters === 'object'
  )
}

function load(): DemoState {
  const now = Date.now()
  try {
    const raw = localStorage.getItem(KEY)
    lastRaw = raw
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (looksValid(parsed) && parsed.version === STATE_VERSION && parsed.seedDate === wibDate(now)) {
        const segar = segarkanTeksTenant(parsed)
        if (segar !== parsed) persist(segar)
        return segar
      }
      // Dibuka lagi di hari berikutnya: pesanan Pembeli yang masih berjalan ikut dibawa.
      if (looksValid(parsed) && parsed.version === STATE_VERSION) {
        const next = rolloverState(parsed, now)
        persist(next)
        return next
      }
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
    const raw = JSON.stringify(next)
    localStorage.setItem(KEY, raw)
    lastRaw = raw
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

// Sebelum mengubah data, ambil dulu perubahan dari tab lain yang belum sampai lewat event storage,
// supaya dua tab (misalnya pembeli dan penjual) tidak saling menimpa.
function refresh(): void {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw !== null && raw !== lastRaw) state = load()
  } catch {
    // Penyimpanan diblokir: pakai data di memori.
  }
}

// Menjalankan satu perubahan pada salinan state. Kalau aturan menolak, state lama tetap dipakai.
function run<T>(change: (draft: DemoState, now: number) => T): T {
  refresh()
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
  setPayMethod: (orderId: string, method: PayMethod) => run((s, now) => void engine.setPayMethod(s, orderId, method, now)),
  addCard: (brand: CardBrand, last4: string) => run((s) => engine.addCard(s, brand, last4)),
  removeCard: (cardId: string) => run((s) => engine.removeCard(s, cardId)),
  cancel: (orderId: string) => run((s, now) => engine.cancelOrder(s, orderId, now).status),
  confirmReceived: (orderId: string) => run((s, now) => void engine.confirmReceived(s, orderId, now)),
  setStatus: (orderId: string, status: 'disiapkan' | 'siap') => run((s, now) => void engine.sellerSetStatus(s, orderId, status, now)),
  setSlot: (tenantId: string, date: string, minutes: number, status: 'disiapkan' | 'siap') => run((s, now) => engine.sellerSetSlot(s, tenantId, date, minutes, status, now)),
  reschedule: (orderId: string, date: string, minutes: number) => run((s, now) => void engine.rescheduleOrder(s, orderId, date, minutes, now)),
  setOrderReminder: (orderId: string, minutes: 0 | 5 | 10 | 15) => run((s, now) => void engine.setOrderReminder(s, orderId, minutes, now)),
  setPaused: (tenantId: string, paused: boolean, minutes: number | null = null) => run((s, now) => engine.setPaused(s, tenantId, paused, minutes, now)),
  updateItem: (itemId: string, change: { price?: number; prepMinutes?: number }) => run((s) => engine.updateItem(s, itemId, change)),
  updateTenantSettings: (tenantId: string, settings: Parameters<typeof engine.updateTenantSettings>[2]) => run((s) => engine.updateTenantSettings(s, tenantId, settings)),
  setProfile: (profile: Partial<DemoState['profile']>) => run((s) => engine.setProfile(s, profile)),
  markLineSoldOut: (orderId: string, itemId: string) => run((s, now) => void engine.markLineSoldOut(s, orderId, itemId, now)),
  resolveSoldOut: (orderId: string, itemId: string, replacementId: string | null) => run((s, now) => void engine.resolveSoldOut(s, orderId, itemId, replacementId, now)),
  sendChat: (orderId: string, from: PihakChat, text: string) => run((s, now) => engine.sendChat(s, orderId, from, text, now)),
  readChat: (orderId: string, siapa: PihakChat) => run((s, now) => engine.readChat(s, orderId, siapa, now)),
  createReport: (orderId: string, category: ReportCategory, story: string) => run((s, now) => engine.createReport(s, orderId, category, story, now).id),
  updateReport: (reportId: string, change: { reply?: string; status?: ReportStatus }) => run((s, now) => void engine.updateReport(s, reportId, change, now)),
  manualRefund: (orderId: string, amount: number, reason: string) => run((s, now) => void engine.manualRefund(s, orderId, amount, reason, now)),
  handover: (orderId: string, code: string) => run((s, now) => void engine.handover(s, orderId, code, now)),
  setItemAvailable: (itemId: string, available: boolean) => run((s) => engine.setItemAvailable(s, itemId, available)),
  registerTenant: (input: engine.NewTenantInput) => run((s, now) => engine.registerTenant(s, input, now).name),
  reviewTenant: (tenantId: string, approve: boolean, reason = '') => run((s, now) => engine.reviewTenant(s, tenantId, approve, reason, now)),
  markRead: (ids: string[]) =>
    run((s) => {
      const set = new Set(ids)
      for (const n of s.notices) if (set.has(n.id)) n.read = true
    }),
  reset: () => {
    refresh()
    const { accountId, profile } = state
    state = freshState(Date.now())
    state.accountId = accountId
    // Nama pengambilan, pengingat, metode bayar, dan kartu milik pembeli, jadi tidak ikut direset. Pilihan terakhir
    // berasal dari pesanan yang dihapus, jadi ikut dibuang (disetujui Haidar 7 Desember).
    const { terakhir: _, ...tetap } = profile
    state.profile = tetap
    persist(state)
    emit()
  },
  tick: () => {
    refresh()
    const draft = structuredClone(state)
    if (wibDate(Date.now()) !== draft.seedDate) {
      state = rolloverState(draft, Date.now())
      persist(state)
      emit()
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
