import { useEffect, useState } from 'react'

// Daftar muncul berurutan hanya saat halamannya pertama kali tampil di sesi ini, supaya kunjungan berikutnya terasa instan.
const sudahTampil = new Set<string>()

export function useMunculSekali(nama: string) {
  const [pertama] = useState(() => !sudahTampil.has(nama))
  useEffect(() => {
    sudahTampil.add(nama)
  }, [nama])
  return pertama ? 'muncul-urut' : ''
}
