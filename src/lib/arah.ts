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
export function jenisTransisi(info: { fromLocation?: { pathname: string }; toLocation: { pathname: string }; pathChanged: boolean }): string[] | false {
  if (!info.pathChanged || !info.fromLocation) return false
  const dari = kedalaman(info.fromLocation.pathname)
  const ke = kedalaman(info.toLocation.pathname)
  const arah = ke > dari ? 'maju' : ke < dari ? 'mundur' : 'ganti'
  const pasangan = [info.fromLocation.pathname, info.toLocation.pathname]
  const foto = pasangan.includes('/') && pasangan.some((p) => p.startsWith('/tenant/'))
  return foto ? [arah, 'foto'] : [arah]
}

// Foto tenant yang diketuk ikut berpindah menjadi foto besar di halaman tenant, dan kembali ke kartunya saat mundur.
let fotoTerakhir: string | null = null

export function tandaiFoto(slug: string, el: Element) {
  fotoTerakhir = slug
  document.querySelectorAll('[data-foto-aktif]').forEach((n) => n.removeAttribute('data-foto-aktif'))
  el.querySelector('img')?.setAttribute('data-foto-aktif', '')
}

export function pulihkanFoto() {
  if (!fotoTerakhir) return
  document.querySelectorAll('[data-foto-aktif]').forEach((n) => n.removeAttribute('data-foto-aktif'))
  document.querySelector(`img[data-foto-slug="${CSS.escape(fotoTerakhir)}"]`)?.setAttribute('data-foto-aktif', '')
}
