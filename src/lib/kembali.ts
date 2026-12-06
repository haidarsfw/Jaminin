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

// Tombol kembali di aplikasi mundur lewat riwayat kalau halaman sebelumnya memang tujuannya, supaya posisi gulir
// halaman itu pulih seperti tombol kembali di Gojek. Mengembalikan false kalau tidak bisa (dibuka dari tautan langsung).
export function useMundur() {
  const router = useRouter()
  return useCallback(
    (tujuan: string) => {
      const h = router.history
      const i = nomor(h)
      if (i === 0 || jejak.get(i - 1) !== tujuan) return false
      h.back()
      return true
    },
    [router],
  )
}
