import { getState } from '@/demo/store'

// Browser tanpa service worker: semua foto (29 berkas, sekitar 0,9 MB) diminta di latar setelah aplikasi tampil, supaya
// halaman tenant dan rincian menu langsung menampilkan fotonya. Dengan service worker, foto sudah ikut disimpan saat
// pemasangan, jadi permintaan ini hanya mengunduh dua kali dan berebut jaringan dengan foto yang sedang dilihat.
// Objeknya sengaja tidak disimpan: iPhone lebih cepat menutup PWA yang memakai banyak memori saat ditinggal.
export function hangatkanFoto() {
  if ('serviceWorker' in navigator) return
  const { tenants } = getState()
  const alamat = new Set(tenants.flatMap((t) => [t.photo, ...t.items.map((i) => i.photo)]).filter((s): s is string => !!s))
  for (const src of alamat) {
    const img = new Image()
    img.src = src
    img.decode().catch(() => {})
  }
}

// Foto besar tenant dan beberapa foto menu teratas didekode sebelum halaman tenant tampil (loader rute, yang juga
// berjalan saat jari baru menyentuh kartu), supaya foto sudah ada di gambar pertama transisi, bukan kotak abu-abu yang
// terisi belakangan. Paling lama 300 ms, lalu halaman tetap dibuka. Delapan foto terakhir dipegang supaya tetap siap.
const siap = new Map<string, HTMLImageElement>()

function dekode(src: string) {
  let img = siap.get(src)
  if (!img) {
    img = new Image()
    img.src = src
    siap.set(src, img)
    while (siap.size > 8) siap.delete(siap.keys().next().value!)
  }
  return img.decode().catch(() => {})
}

export function siapkanFotoTenant(slug: string): Promise<void> {
  const tenant = getState().tenants.find((t) => t.slug === slug)
  if (!tenant) return Promise.resolve()
  const alamat = [tenant.photo, ...tenant.items.slice(0, 4).map((i) => i.photo)].filter((s): s is string => !!s)
  return Promise.race([Promise.all(alamat.map(dekode)).then(() => {}), new Promise<void>((r) => setTimeout(r, 300))])
}
