// iPhone kadang menutup PWA yang ditinggal ke aplikasi lain, lalu memuatnya ulang saat dibuka lagi. Alamatnya tetap,
// tetapi posisi gulir hilang. Posisi disimpan saat aplikasi ditinggal dan dipulihkan kalau dibuka lagi dalam 30 menit.
const KUNCI = 'jaminin:posisi'
const BATAS = 30 * 60 * 1000
const alamat = () => location.pathname + location.search

export function simpanPosisi() {
  const simpan = () => {
    try {
      localStorage.setItem(KUNCI, JSON.stringify({ alamat: alamat(), y: Math.round(window.scrollY), waktu: Date.now() }))
    } catch {
      // Penyimpanan penuh atau diblokir: aplikasi tetap jalan, hanya posisinya tidak dipulihkan.
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') simpan()
  })
  window.addEventListener('pagehide', simpan)
}

export function pulihkanPosisi() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as { alamat: string; y: number; waktu: number } | null
    localStorage.removeItem(KUNCI)
    if (data && data.alamat === alamat() && data.y > 0 && Date.now() - data.waktu < BATAS) window.scrollTo(0, data.y)
  } catch {
    // Data rusak diabaikan.
  }
}
