import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/bricolage-grotesque'
import './styles.css'
import { jenisTransisi } from '@/lib/arah'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { demo } from './demo/store'
import { hangatkanFoto } from './lib/foto'
import { pantauPop, pantauRiwayat } from './lib/kembali'
import { pantauMasukan } from './lib/masukan'
import { pasangPindahTab } from './lib/pindahTab'
import { pulihkanPosisi, simpanPosisi } from './lib/posisi'
import { kunciGestur } from './lib/sentuh'
import { daftarPembaruan } from './lib/pembaruan'
import { initTheme } from './lib/theme'
import { routeTree } from './routeTree.gen'

initTheme()
pantauMasukan()
kunciGestur()
simpanPosisi()
pantauPop()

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

pantauRiwayat(router.history)
pasangPindahTab(router)

daftarPembaruan()

// Semua halaman dimuat di latar setelah aplikasi tampil, supaya ketukan pertama ke halaman mana pun tidak menunggu
// potongan kodenya diunduh dan dibaca dulu.
const muatSemuaHalaman = () => {
  for (const route of Object.values(router.routesById)) if (route) Promise.resolve(router.loadRouteChunk(route)).catch(() => {})
  hangatkanFoto()
}
// Safari belum punya requestIdleCallback.
if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(muatSemuaHalaman, { timeout: 2000 })
else setTimeout(muatSemuaHalaman, 1200)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

// Layar awal di index.html memudar setelah isi aplikasi tergambar, paling lama sekitar 3 detik.
const tutupLayarAwal = (sisa: number) => {
  if (!document.getElementById('isi') && sisa > 0) return void requestAnimationFrame(() => tutupLayarAwal(sisa - 1))
  pulihkanPosisi()
  requestAnimationFrame(() => {
    const layar = document.getElementById('layar-awal')
    layar?.classList.add('pergi')
    setTimeout(() => layar?.remove(), 250)
  })
}
requestAnimationFrame(() => tutupLayarAwal(180))
