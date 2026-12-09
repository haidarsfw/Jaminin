/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare let self: ServiceWorkerGlobalScope

// Seluruh aplikasi disimpan di perangkat, jadi demo tetap jalan tanpa sinyal setelah dibuka sekali.
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
// Poster presentasi (/a, /b) adalah halaman terpisah di public/poster, dan /api/ adalah Vercel Function, jadi
// keduanya tidak dibelokkan ke aplikasi.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/[ab]\/?$/, /^\/poster\//, /^\/api\//] }))

// Versi baru langsung aktif begitu terunduh, lalu halaman yang terbuka dimuat ulang oleh pembaruan.ts (keputusan
// Haidar, 7 Desember 2026: perubahan harus tampil tanpa muat ulang paksa atau hapus cache).
self.addEventListener('install', () => {
  void self.skipWaiting()
})
self.addEventListener('message', (event) => {
  if ((event.data as { type?: string } | null)?.type === 'SKIP_WAITING') void self.skipWaiting()
})
clientsClaim()

// Mengetuk kabar membuka halaman tujuannya di jendela Jaminin yang sudah ada, atau jendela baru.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data as { url?: string } | null)?.url ?? '/'
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of windows) {
        if ('focus' in client) {
          try {
            const focused = await client.focus()
            await focused.navigate(url)
            return
          } catch {
            // Jendela yang belum dikendalikan service worker tidak bisa dipindah halamannya; buka jendela baru.
          }
        }
      }
      await self.clients.openWindow(url)
    })(),
  )
})
