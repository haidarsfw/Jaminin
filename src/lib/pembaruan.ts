import { useSyncExternalStore } from 'react'
import { registerSW } from 'virtual:pwa-register'

// Versi baru diunduh diam-diam lalu aktif saat Jaminin dibuka ulang, seperti aplikasi bawaan (keputusan Haidar,
// 6 Desember 2026). Selama menunggu, Akun menawarkan tombol untuk memasangnya sekarang.
let siap = false
let memasang = false
let disentuh = false
let pasang: ((reload?: boolean) => Promise<void>) | null = null
const listeners = new Set<() => void>()

function terapkan(sw: ServiceWorker): void {
  if (memasang) return
  memasang = true
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
  sw.postMessage({ type: 'SKIP_WAITING' })
}

// Service worker mengunduh seluruh aplikasi (sekitar 2 MB) untuk dipakai tanpa sinyal. Pendaftarannya menunggu foto di
// layar pertama selesai dimuat (paling lama 4 detik), supaya unduhan besar itu tidak berebut jaringan dengan yang
// sedang dilihat. Kunjungan berikutnya sudah dilayani service worker, jadi jeda ini tidak terasa.
export function daftarPembaruan(): void {
  if (!('serviceWorker' in navigator)) return
  // Versi yang sudah terunduh di kunjungan sebelumnya langsung dipasang saat Jaminin dibuka atau dimuat ulang. Tanpa
  // ini, versi lama tetap tampil selama masih ada tab atau jendela Jaminin yang terbuka.
  void navigator.serviceWorker.getRegistration().then((reg) => {
    if (reg?.waiting) terapkan(reg.waiting)
  })
  const tandai = () => {
    disentuh = true
  }
  window.addEventListener('pointerdown', tandai, { once: true, capture: true, passive: true })
  window.addEventListener('keydown', tandai, { once: true, capture: true })
  const daftar = () => {
    pasang = registerSW({
      immediate: true,
      onNeedRefresh() {
        // Selesai terunduh sesaat setelah dibuka dan layar belum disentuh: pasang sekarang, sebelum pembeli mulai memesan.
        if (!disentuh && performance.now() < 10_000 && !memasang) {
          memasang = true
          void pasang?.(true)
          return
        }
        siap = true
        listeners.forEach((l) => l())
      },
      onRegisteredSW(_url, reg) {
        // PWA di HP jarang dimuat ulang, jadi cek versi baru tiap kali Jaminin kembali dibuka dari aplikasi lain.
        document.addEventListener('visibilitychange', () => {
          // Gagal saat tanpa sinyal tidak apa-apa; dicoba lagi di kunjungan berikutnya.
          if (document.visibilityState === 'visible') reg?.update().catch(() => {})
        })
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
  memasang = true
  void pasang?.(true)
}
