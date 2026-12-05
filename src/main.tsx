import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/bricolage-grotesque'
import './styles.css'
import { jenisTransisi } from '@/lib/arah'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { demo } from './demo/store'
import { initTheme } from './lib/theme'
import { routeTree } from './routeTree.gen'

initTheme()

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

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
