import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/bricolage-grotesque'
import './styles.css'
import { jenisTransisi } from '@/lib/arah'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { demo } from './demo/store'
import { pantauMasukan } from './lib/masukan'
import { daftarPembaruan } from './lib/pembaruan'
import { initTheme } from './lib/theme'
import { routeTree } from './routeTree.gen'

initTheme()
pantauMasukan()

// Tautan langsung ke akun demo, misalnya /?akun=penjual saat presentasi memakai dua perangkat.
const akun = new URLSearchParams(window.location.search).get('akun')
if (akun === 'pembeli' || akun === 'penjual' || akun === 'tim') demo.login(akun)

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  // Pindah halaman berarah di browser yang mendukung View Transitions; browser lain langsung berpindah.
  defaultViewTransition: { types: jenisTransisi },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

daftarPembaruan()

// Semua halaman dimuat di latar setelah aplikasi tampil, supaya ketukan pertama ke halaman mana pun tidak menunggu
// potongan kodenya diunduh dan dibaca dulu.
const muatSemuaHalaman = () => {
  for (const route of Object.values(router.routesById)) if (route) Promise.resolve(router.loadRouteChunk(route)).catch(() => {})
}
// Safari belum punya requestIdleCallback.
if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(muatSemuaHalaman, { timeout: 2000 })
else setTimeout(muatSemuaHalaman, 1200)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
