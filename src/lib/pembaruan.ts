import { useSyncExternalStore } from 'react'
import { registerSW } from 'virtual:pwa-register'

// Versi baru diunduh diam-diam lalu aktif saat Jaminin dibuka ulang, seperti aplikasi bawaan (keputusan Haidar,
// 6 Desember 2026). Selama menunggu, Akun menawarkan tombol untuk memasangnya sekarang.
let siap = false
let pasang: ((reload?: boolean) => Promise<void>) | null = null
const listeners = new Set<() => void>()

export function daftarPembaruan(): void {
  pasang = registerSW({
    immediate: true,
    onNeedRefresh() {
      siap = true
      listeners.forEach((l) => l())
    },
  })
}

export function useVersiBaru(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => siap,
    () => false,
  )
}

export function pasangVersiBaru(): void {
  void pasang?.(true)
}
