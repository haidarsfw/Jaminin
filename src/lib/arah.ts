import { popBerjalan } from './kembali'

// Arah pindah halaman untuk View Transitions. Tab utama sejajar (pudar), alur pesan bergerak maju dari tenant sampai
// detail pesanan, dan kembali ke tab utama bergerak mundur.
const TAB = new Set(['/', '/pesanan', '/notifikasi', '/akun', '/masuk', '/penjual', '/penjual/menu', '/penjual/setoran', '/tim', '/tim/penjual', '/tim/laporan'])

export function kedalaman(path: string): number {
  if (TAB.has(path)) return 0
  if (path.startsWith('/tenant/')) return 1
  if (path === '/keranjang' || path === '/checkout') return 2
  if (path.startsWith('/bayar/')) return 3
  if (path.startsWith('/pesanan/')) return 4
  return 1
}

// Perubahan pencarian di alamat yang sama (ketik di kotak cari, ganti tenant penjual) tidak memakai transisi.
// Dari layar Pembayaran berhasil ke kode ambil: layar berhasil larut memperlihatkan tiket, tanpa geser halaman.
let keBerhasil = false

export function tandaiBerhasil() {
  keBerhasil = true
}

export function jenisTransisi(info: { fromLocation?: { pathname: string }; toLocation: { pathname: string }; pathChanged: boolean }): string[] | false {
  if (!info.pathChanged || !info.fromLocation) return false
  const pop = popBerjalan()
  if (pop && !pop.tombol) return false
  if (keBerhasil) {
    keBerhasil = false
    return ['berhasil']
  }
  const dari = kedalaman(info.fromLocation.pathname)
  const ke = kedalaman(info.toLocation.pathname)
  // Antartab tidak memakai View Transition: potret halaman menutupi menu bawah, sehingga pil aktifnya tidak bisa
  // meluncur dan kacanya kehilangan buram. Isi tab baru cukup memudar masuk (AppShell).
  if (dari === 0 && ke === 0) return false
  const arah = ke > dari ? 'maju' : ke < dari ? 'mundur' : 'ganti'
  const pasangan = [info.fromLocation.pathname, info.toLocation.pathname]
  const foto = pasangan.includes('/') && pasangan.some((p) => p.startsWith('/tenant/'))
  return foto ? [arah, 'foto'] : [arah]
}

// Foto tenant yang diketuk ikut berpindah menjadi foto besar di halaman tenant, dan kembali ke kartunya saat mundur.
let fotoTerakhir: string | null = null

function aktifkan(img: Element | null) {
  document.querySelectorAll('[data-foto-aktif]').forEach((n) => n.removeAttribute('data-foto-aktif'))
  if (!img) return
  img.setAttribute('data-foto-aktif', '')
  document.documentElement.style.setProperty('--foto-r-kartu', `${sudutTampak(img)}px`)
}

// Sudut foto seperti yang terlihat: sudut foto itu sendiri, atau sudut kartu yang memotongnya.
function sudutTampak(img: Element) {
  let el: Element | null = img
  for (let i = 0; el && i < 4; i++, el = el.parentElement) {
    const gaya = getComputedStyle(el)
    const r = parseFloat(gaya.borderTopLeftRadius) || 0
    if (r > 0 && (el === img || gaya.overflow !== 'visible')) return r
  }
  return 0
}

export function tandaiFoto(slug: string, el: Element) {
  fotoTerakhir = slug
  aktifkan(el.querySelector('img'))
}

export function pulihkanFoto() {
  if (fotoTerakhir) aktifkan(document.querySelector(`img[data-foto-slug="${CSS.escape(fotoTerakhir)}"]`))
}

// Kode ambil keluar seperti karcis dicetak hanya sekali, saat datang dari tombol Bayar sekarang.
let karcisTercetak: string | null = null

export function tandaiKarcis(orderId: string) {
  karcisTercetak = orderId
}

export function karcisBaru(orderId: string) {
  return karcisTercetak === orderId
}

export function lupakanKarcis() {
  karcisTercetak = null
}
