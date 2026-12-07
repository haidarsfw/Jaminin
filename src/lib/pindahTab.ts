// Pindah antartab lewat menu bawah atau menu samping. Pita biru kepala halaman langsung berganti seperti tab iOS,
// lalu isi di bawahnya memudar masuk sambil naik sedikit. Isi tab lama tidak ikut memudar, jadi teks dua halaman tidak
// pernah tampak bertumpuk. Setiap tab juga mengingat posisi gulirnya sendiri seperti tab di iOS.
import type { AnyRouter } from '@tanstack/react-router'
import { flushSync } from 'react-dom'
import { GERAK, KURVA_PEGAS } from './gerak'
import { kedalaman } from './arah'
import { popBerjalan, selesaiPindah } from './kembali'

const posisi = new Map<string, number>()

const antartab = (dari: string | undefined, ke: string) => !!dari && dari !== ke && kedalaman(dari) === 0 && kedalaman(ke) === 0
const gerakDikurangi = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Semua bagian isi halaman kecuali pita biru kepala: saudara pita di setiap tingkat sampai #isi.
function isiTanpaPita(isi: HTMLElement): Element[] {
  const pita = isi.querySelector('.pita-kepala, [data-pita]')
  if (!pita) return [...isi.children]
  const hasil: Element[] = []
  for (let el: Element | null = pita; el && el !== isi; el = el.parentElement)
    for (const s of el.parentElement?.children ?? []) if (s !== el) hasil.push(s)
  return hasil
}

function isiMasuk() {
  const isi = document.getElementById('isi')
  if (!isi || gerakDikurangi()) return
  for (const el of isiTanpaPita(isi))
    el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: GERAK.cepat, easing: KURVA_PEGAS })
}

export function pasangPindahTab(router: AnyRouter) {
  router.subscribe('onBeforeNavigate', (e) => {
    if (!antartab(e.fromLocation?.pathname, e.toLocation.pathname)) return
    posisi.set(e.fromLocation!.pathname, window.scrollY)
  })
  // Didaftarkan setelah pemulih gulir bawaan router, jadi posisi tab yang diingat menang atas lompat ke atas.
  router.subscribe('onRendered', (e) => {
    queueMicrotask(selesaiPindah)
    if (!antartab(e.fromLocation?.pathname, e.toLocation.pathname)) return
    window.scrollTo(0, posisi.get(e.toLocation.pathname) ?? 0)
    // Gestur kembali HP sudah menampilkan tab sebelumnya, jadi isinya tidak dimasukkan ulang.
    if (!popBerjalan()) isiMasuk()
  })
}

// Perubahan besar di halaman yang sama, misalnya ganti tenant penjual, masuk dengan cara yang sama seperti pindah tab.
export function pudarSilang(ubah: () => void) {
  flushSync(ubah)
  isiMasuk()
}

// Mengetuk tab yang sedang terbuka menggulir halus ke atas, seperti tab di iOS. Di puncak, ketukan berjalan seperti biasa.
export function ketukTabAktif(e: { preventDefault: () => void }, href: string) {
  if (window.location.pathname !== href || window.scrollY === 0) return
  e.preventDefault()
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
