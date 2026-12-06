// Perubahan susunan kartu (pesanan penjual pindah status) lewat view transition berjenis "papan": kartu yang pergi
// meluncur keluar dan kartu serta kepala jam lain bergeser ke tempat barunya (styles.css, bagian papan). Tanpa
// dukungan jenis transisi atau saat Kurangi gerak menyala, susunan langsung berubah.
import { flushSync } from 'react-dom'

const didukung = () => typeof document.startViewTransition === 'function' && typeof ViewTransition !== 'undefined' && 'types' in ViewTransition.prototype

// naik: nama kartu yang diketuk. Lapisan transisi bawaan mengikuti urutan lama, jadi kartu yang pindah kolom akan
// lewat di bawah kartu lain kalau tidak dinaikkan selama transisi.
export function geserPapan(ubah: () => void, naik?: string) {
  if (!didukung() || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ubah()
    return
  }
  const gaya = naik ? Object.assign(document.createElement('style'), { textContent: `::view-transition-group(${naik}) { z-index: 1; }` }) : null
  if (gaya) document.head.append(gaya)
  const t = document.startViewTransition({ update: () => flushSync(ubah), types: ['papan'] })
  t.finished.finally(() => gaya?.remove())
}

// Nama transisi harus berupa ident CSS, jadi karakter selain huruf, angka, garis bawah, dan tanda hubung diganti.
export const namaPapan = (awalan: string, id: string | number) => `${awalan}-${String(id).replace(/[^\w-]/g, '_')}`
