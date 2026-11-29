import '@fontsource-variable/plus-jakarta-sans'
import './styles.css'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { initGlassFromUrl, initGlassToneFromUrl } from './lib/glass'
import { initTheme } from './lib/theme'
import { routeTree } from './routeTree.gen'

initTheme()
initGlassFromUrl()
initGlassToneFromUrl()

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  // Pindah halaman memudar halus di browser yang mendukung View Transitions; browser lain langsung berpindah.
  defaultViewTransition: true,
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
