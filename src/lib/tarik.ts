// Tarik ke bawah untuk menutup lembar bawah, seperti lembar di iOS dan aplikasi pesan antar besar.
// Hanya di layar sempit (lembar menempel di bawah) dan hanya saat isi lembar sudah di posisi paling atas,
// supaya menggulir isi lembar tetap bekerja seperti biasa.
import { GERAK, kubik, LAJU_AWAL_LEMBAR, LEMBAR } from './gerak'

const LEBAR = '(min-width: 640px)'

export function pasangTarikTutup(el: HTMLElement, tutup: () => void) {
  let y0 = 0
  let x0 = 0
  let dy = 0
  // Jejak 100 ms terakhir untuk laju lepas; satu selisih antar-sentuhan terlalu bergetar untuk dipakai.
  let jejak: { y: number; t: number }[] = []
  let siap = false
  let menarik = false

  const lepasGaya = () => {
    delete el.dataset.menarik
    el.style.removeProperty('transform')
    el.style.removeProperty('--tarik')
  }

  const mulai = (e: TouchEvent) => {
    // Roda jam juga digulir tegak, jadi sentuhan di dalamnya tidak dianggap tarikan menutup lembar.
    const diRoda = (e.target as Element | null)?.closest?.('[data-tanpa-tarik]')
    siap = e.touches.length === 1 && !diRoda && !matchMedia(LEBAR).matches && !el.hasAttribute('data-tutup')
    menarik = false
    if (!siap) return
    y0 = e.touches[0].clientY
    x0 = e.touches[0].clientX
    dy = 0
    jejak = [{ y: y0, t: e.timeStamp }]
  }

  const gerak = (e: TouchEvent) => {
    if (!siap) return
    const y = e.touches[0].clientY
    const d = y - y0
    if (!menarik) {
      if (Math.abs(d) < 6 && Math.abs(e.touches[0].clientX - x0) < 6) return
      // Ambil alih hanya untuk tarikan tegak ke bawah dari puncak isi; selain itu biarkan peramban menggulir.
      if (d <= 0 || el.scrollTop > 0 || Math.abs(e.touches[0].clientX - x0) > Math.abs(d)) {
        siap = false
        return
      }
      menarik = true
      el.dataset.menarik = ''
      y0 = y
    }
    e.preventDefault()
    jejak.push({ y, t: e.timeStamp })
    while (jejak.length > 2 && e.timeStamp - jejak[0].t > 100) jejak.shift()
    dy = Math.max(0, y - y0)
    el.style.transform = `translateY(${dy}px)`
    el.style.setProperty('--tarik', String(Math.min(dy / el.offsetHeight, 1)))
  }

  const selesai = (e: TouchEvent) => {
    if (!menarik) {
      siap = false
      return
    }
    siap = menarik = false
    delete el.dataset.menarik
    const awal = jejak[0]
    const akhir = jejak[jejak.length - 1]
    // Jari yang sempat diam sebelum diangkat tidak dihitung sebagai lemparan.
    const laju = akhir.t > awal.t && e.timeStamp - akhir.t < 100 ? (akhir.y - awal.y) / (akhir.t - awal.t) : 0
    // Lepas cukup jauh atau dilempar cepat ke bawah: tutup dari posisi sekarang. Lamanya dihitung supaya laju awal kurva
    // lembar sama dengan laju jari, jadi lembar langsung meluncur tanpa berhenti sesaat.
    if (dy > Math.min(140, el.offsetHeight * 0.3) || laju > 0.5) {
      const sisa = Math.max(el.offsetHeight - dy, 0)
      const lama = laju > 0 ? (LAJU_AWAL_LEMBAR * sisa) / laju : GERAK.sedang
      el.style.setProperty('--lama-tutup', `${Math.round(Math.min(Math.max(lama, GERAK.cepat), GERAK.sedang))}ms`)
      tutup()
      return
    }
    const kembali = el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration: GERAK.sedang, easing: kubik(LEMBAR) })
    lepasGaya()
    kembali.finished.catch(() => {})
  }

  el.addEventListener('touchstart', mulai, { passive: true })
  el.addEventListener('touchmove', gerak, { passive: false })
  el.addEventListener('touchend', selesai)
  el.addEventListener('touchcancel', selesai)
  return {
    copot() {
      el.removeEventListener('touchstart', mulai)
      el.removeEventListener('touchmove', gerak)
      el.removeEventListener('touchend', selesai)
      el.removeEventListener('touchcancel', selesai)
      lepasGaya()
    },
  }
}
