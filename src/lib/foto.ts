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
