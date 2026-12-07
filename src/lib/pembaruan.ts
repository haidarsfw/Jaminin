import { registerSW } from 'virtual:pwa-register'

// Versi baru diunduh diam-diam, langsung aktif, lalu halaman yang terbuka dimuat ulang sekali supaya perubahan
// langsung tampil tanpa muat ulang paksa (keputusan Haidar, 7 Desember 2026). Data demo ada di localStorage, jadi
// muat ulang tidak menghapus pesanan atau keranjang.
let memuatUlang = false

function muatUlang(): void {
  if (memuatUlang) return
  memuatUlang = true
  window.location.reload()
}

// Service worker mengunduh seluruh aplikasi (sekitar 2 MB) untuk dipakai tanpa sinyal. Di kunjungan pertama
// pendaftarannya menunggu foto di layar pertama selesai dimuat (paling lama 4 detik), supaya unduhan besar itu tidak
// berebut jaringan dengan yang sedang dilihat.
export function daftarPembaruan(): void {
  if (!('serviceWorker' in navigator)) return
  const sudahDikendalikan = !!navigator.serviceWorker.controller
  if (sudahDikendalikan) {
    // Pengendali berganti berarti versi baru sudah aktif. Kunjungan pertama tidak dihitung karena belum ada versi lama.
    navigator.serviceWorker.addEventListener('controllerchange', muatUlang, { once: true })
    // Versi yang diunduh oleh kode lama (sebelum 7 Desember) masih menunggu: aktifkan sekarang.
    void navigator.serviceWorker.getRegistration().then((reg) => {
      reg?.waiting?.postMessage({ type: 'SKIP_WAITING' })
    })
  }
  const daftar = () => {
    registerSW({
      immediate: true,
      onRegisteredSW(_url, reg) {
        if (!reg) return
        // Gagal saat tanpa sinyal tidak apa-apa; dicoba lagi di pengecekan berikutnya.
        const cek = () => {
          if (document.visibilityState === 'visible' && navigator.onLine) reg.update().catch(() => {})
        }
        // PWA di HP jarang dimuat ulang: cek versi baru tiap menit selama terbuka dan tiap kali kembali dibuka.
        setInterval(cek, 60_000)
        document.addEventListener('visibilitychange', cek)
        window.addEventListener('focus', cek)
      },
    })
  }
  if (sudahDikendalikan) {
    daftar()
    return
  }
  const setelahFoto = () => {
    const batas = Date.now() + 4000
    const cek = () => {
      const menunggu = [...document.images].some((img) => !img.complete && img.loading !== 'lazy')
      if (menunggu && Date.now() < batas) setTimeout(cek, 250)
      else daftar()
    }
    cek()
  }
  if (document.readyState === 'complete') setelahFoto()
  else window.addEventListener('load', setelahFoto, { once: true })
}
