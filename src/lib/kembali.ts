import { useRouter, type RouterHistory } from '@tanstack/react-router'
import { useCallback } from 'react'

// Alamat tiap entri riwayat sesi ini, menurut nomor urut yang disimpan TanStack Router di history.state.
const jejak = new Map<number, string>()
const nomor = (h: RouterHistory) => Number(h.location.state.__TSR_index ?? 0)

export function pantauRiwayat(h: RouterHistory) {
  const catat = () => jejak.set(nomor(h), h.location.pathname)
  catat()
  h.subscribe(catat)
}

// Mundur atau maju lewat riwayat (gestur dan tombol kembali HP, tombol browser) tidak diberi animasi pindah halaman.
// iPhone sudah menggeser halamannya sendiri selama gestur, jadi animasi kedua akan menampilkan lagi halaman yang baru
// ditinggal lalu memutarnya ulang, seolah halaman sebelumnya dimuat ulang. Hanya tombol kembali di aplikasi yang
// memakai animasi mundur.
let pop: { tombol: boolean; waktu: number } | null = null
let dariTombol = false

// Dipanggil sebelum router dibuat dan memakai fase tangkap, supaya penanda sudah terpasang sebelum router menangani
// popstate yang sama.
export function pantauPop() {
  window.addEventListener(
    'popstate',
    () => {
      pop = { tombol: dariTombol, waktu: performance.now() }
      dariTombol = false
    },
    { capture: true },
  )
}

// Penanda dilepas setelah perpindahannya selesai digambar.
export function selesaiPindah() {
  pop = null
  dariTombol = false
}

// null: perpindahan biasa (ketukan tautan). Selain itu: mundur atau maju lewat riwayat, dari tombol aplikasi atau bukan.
// Penanda yang tertinggal lebih dari 1 detik (popstate tanpa perpindahan halaman) diabaikan.
export const popBerjalan = () => (pop && performance.now() - pop.waktu < 1000 ? pop : null)

// Tombol kembali di aplikasi mundur lewat riwayat kalau halaman sebelumnya memang tujuannya, supaya posisi gulir
// halaman itu pulih seperti tombol kembali di Gojek. Mengembalikan false kalau tidak bisa (dibuka dari tautan langsung).
export function useMundur() {
  const router = useRouter()
  return useCallback(
    (tujuan: string) => {
      const h = router.history
      const i = nomor(h)
      if (i === 0 || jejak.get(i - 1) !== tujuan) return false
      dariTombol = true
      h.back()
      return true
    },
    [router],
  )
}
