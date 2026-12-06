import { useSyncExternalStore } from 'react'
import { registerSW } from 'virtual:pwa-register'

// Versi baru diunduh diam-diam lalu aktif saat Jaminin dibuka ulang, seperti aplikasi bawaan (keputusan Haidar,
// 6 Desember 2026). Selama menunggu, Akun menawarkan tombol untuk memasangnya sekarang.
let siap = false
let pasang: ((reload?: boolean) => Promise<void>) | null = null
const listeners = new Set<() => void>()

// Service worker mengunduh seluruh aplikasi (sekitar 2 MB) untuk dipakai tanpa sinyal. Pendaftarannya menunggu foto di
// layar pertama selesai dimuat (paling lama 4 detik), supaya unduhan besar itu tidak berebut jaringan dengan yang
// sedang dilihat. Kunjungan berikutnya sudah dilayani service worker, jadi jeda ini tidak terasa.
export function daftarPembaruan(): void {
  const daftar = () => {
    pasang = registerSW({
      immediate: true,
      onNeedRefresh() {
        siap = true
        listeners.forEach((l) => l())
      },
    })
  }
  const setelahFoto = () => {
    const batas = Date.now() + 4000
    const cek = () => {
      const menunggu = [...document.images].some((img) => !img.complete && img.loading !== 'lazy')
      if (menunggu && Date.now() < batas) setTimeout(cek, 250)
      else daftar()
    }
    cek()
  }
  if (document.readyState === 'complete') setelahFoto()
  else window.addEventListener('load', setelahFoto, { once: true })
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
