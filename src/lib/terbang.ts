// Umpan balik tambah ke keranjang: foto menu terbang melengkung ke lencana jumlah keranjang, lalu lencananya berdenyut
// saat foto mendarat. Hanya transform dan opacity yang digerakkan, jadi ringan di HP murah.
import { GERAK, kubik, PANTUL } from './gerak'

const TUJUAN = '[data-keranjang-tujuan]'

let terakhir: { key: string; at: number } | null = null

// Stepper yang baru muncul karena ketukan Tambah boleh bergerak masuk; stepper yang muncul karena halaman dibuka tidak.
export function tandaiTambah(key: string) {
  terakhir = { key, at: performance.now() }
}

export function baruDitambah(key: string) {
  return terakhir !== null && terakhir.key === key && performance.now() - terakhir.at < 600
}

function tujuanTampak(): HTMLElement | null {
  const semua = [...document.querySelectorAll<HTMLElement>(TUJUAN)]
  return semua.find((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0) ?? null
}

export function denyutKeranjang() {
  const el = tujuanTampak()
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], {
    duration: GERAK.sedang,
    easing: kubik(PANTUL),
  })
}

export function terbangKeKeranjang(dari: Element | null) {
  const foto = dari?.querySelector('img')
  if (!foto || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    requestAnimationFrame(() => requestAnimationFrame(denyutKeranjang))
    return
  }
  const a = foto.getBoundingClientRect()
  // Tunggu dua frame: saat barang pertama ditambah, bilah keranjang baru dipasang dan belum punya posisi.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const tujuan = tujuanTampak()
      const b = tujuan?.getBoundingClientRect() ?? new DOMRect(window.innerWidth / 2 - 20, window.innerHeight - 60, 40, 40)
      const ukuran = Math.min(a.width, a.height, 112)
      const x0 = a.left + a.width / 2 - ukuran / 2
      const y0 = a.top + a.height / 2 - ukuran / 2
      const dx = b.left + b.width / 2 - (x0 + ukuran / 2)
      const dy = b.top + b.height / 2 - (y0 + ukuran / 2)
      const akhir = 28 / ukuran

      // Lapisan luar bergerak mendatar, lapisan dalam bergerak tegak dengan kurva berbeda, jadi jalurnya melengkung.
      const luar = document.createElement('div')
      luar.setAttribute('aria-hidden', 'true')
      // Popover masuk lapisan teratas, jadi foto tetap terlihat di atas lembar rincian menu yang sedang turun keluar.
      const atas = 'showPopover' in luar
      if (atas) luar.popover = 'manual'
      luar.style.cssText = `position:fixed;inset:auto;left:${x0}px;top:${y0}px;width:${ukuran}px;height:${ukuran}px;margin:0;padding:0;border:0;background:transparent;overflow:visible;z-index:60;pointer-events:none;will-change:transform`
      const dalam = document.createElement('div')
      dalam.style.cssText = 'width:100%;height:100%;will-change:transform'
      const salin = document.createElement('img')
      salin.src = foto.currentSrc || foto.src
      salin.alt = ''
      salin.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:9999px;box-shadow:0 10px 30px rgb(10 14 20 / 0.35)'
      dalam.append(salin)
      luar.append(dalam)
      document.body.append(luar)
      if (atas) luar.showPopover()

      // Durasi mengikuti token lambat. Dua kurva berbeda untuk sumbu mendatar dan tegak sengaja dipertahankan, karena
      // perbedaan itulah yang membuat jalurnya melengkung seperti dilempar.
      const lama = GERAK.lambat
      luar.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: lama, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'forwards' })
      dalam.animate(
        [
          { transform: 'translateY(0) scale(1)', opacity: 1 },
          { transform: `translateY(${Math.min(-40, dy * 0.15)}px) scale(${(1 + akhir) / 2})`, opacity: 1, offset: 0.3 },
          { transform: `translateY(${dy}px) scale(${akhir})`, opacity: 0.9 },
        ],
        { duration: lama, easing: 'cubic-bezier(0.55, 0, 0.75, 0.4)', fill: 'forwards' },
      ).finished.then(
        () => {
          luar.remove()
          denyutKeranjang()
        },
        () => luar.remove(),
      )
    }),
  )
}
