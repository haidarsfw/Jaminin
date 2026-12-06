// Pindah antartab lewat menu bawah atau menu samping. Isi tab lama dipotret sebelum diganti, lalu potret itu memudar
// keluar di atas isi tab baru yang sudah tampil penuh, jadi tidak ada kedip kosong dan tidak ada jeda sebelum pindah.
// Setiap tab juga mengingat posisi gulirnya sendiri seperti tab di iOS.
import type { AnyRouter } from '@tanstack/react-router'
import { GERAK, kubik, PUDAR } from './gerak'
import { kedalaman } from './arah'

const posisi = new Map<string, number>()
let potret: HTMLElement | null = null

const antartab = (dari: string | undefined, ke: string) => !!dari && dari !== ke && kedalaman(dari) === 0 && kedalaman(ke) === 0

function buangPotret() {
  potret?.remove()
  potret = null
}

function potretIsi() {
  buangPotret()
  const isi = document.getElementById('isi')
  if (!isi || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = isi.getBoundingClientRect()
  const salinan = isi.cloneNode(true) as HTMLElement
  salinan.removeAttribute('id')
  salinan.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  salinan.setAttribute('aria-hidden', 'true')
  salinan.inert = true
  // Di bawah kepala biru, menu bawah, dan bilah keranjang (z-30), di atas isi tab baru.
  salinan.style.cssText = `position:fixed;top:${r.top}px;left:${r.left}px;width:${r.width}px;margin:0;z-index:20;pointer-events:none;background:var(--c-canvas)`
  document.body.append(salinan)
  potret = salinan
}

export function pasangPindahTab(router: AnyRouter) {
  router.subscribe('onBeforeNavigate', (e) => {
    if (!antartab(e.fromLocation?.pathname, e.toLocation.pathname)) return
    posisi.set(e.fromLocation!.pathname, window.scrollY)
    potretIsi()
  })
  // Didaftarkan setelah pemulih gulir bawaan router, jadi posisi tab yang diingat menang atas lompat ke atas.
  router.subscribe('onRendered', (e) => {
    if (!antartab(e.fromLocation?.pathname, e.toLocation.pathname)) return buangPotret()
    window.scrollTo(0, posisi.get(e.toLocation.pathname) ?? 0)
    const p = potret
    if (!p) return
    p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GERAK.cepat, easing: kubik(PUDAR), fill: 'forwards' }).finished.then(
      () => p.remove(),
      () => p.remove(),
    )
    potret = null
  })
}

// Mengetuk tab yang sedang terbuka menggulir halus ke atas, seperti tab di iOS. Di puncak, ketukan berjalan seperti biasa.
export function ketukTabAktif(e: { preventDefault: () => void }, href: string) {
  if (window.location.pathname !== href || window.scrollY === 0) return
  e.preventDefault()
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
