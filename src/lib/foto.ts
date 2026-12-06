import { getState } from '@/demo/store'

// Semua foto (29 berkas kecil, sekitar 0,9 MB) diminta di latar setelah aplikasi tampil, supaya halaman tenant dan
// rincian menu langsung menampilkan fotonya dari cache tanpa kotak kosong. Objeknya sengaja tidak disimpan: iPhone
// lebih cepat menutup PWA yang memakai banyak memori saat ditinggal ke aplikasi lain.
export function hangatkanFoto() {
  const { tenants } = getState()
  const alamat = new Set(tenants.flatMap((t) => [t.photo, ...t.items.map((i) => i.photo)]).filter((s): s is string => !!s))
  for (const src of alamat) {
    const img = new Image()
    img.src = src
    img.decode().catch(() => {})
  }
}
