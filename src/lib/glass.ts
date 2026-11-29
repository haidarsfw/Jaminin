import { useSyncExternalStore } from 'react'

// Gaya kaca (glisse, Liquid Glass) untuk dibandingkan dengan gaya datar. Hanya bilah navigasi bawah dan tombol
// bulat di atas foto yang berubah. Dipilih lewat ?gaya=kaca atau ?gaya=datar, lalu diingat di perangkat.
const KEY = 'jaminin:gaya'
const listeners = new Set<() => void>()

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === 'kaca'
  } catch {
    return false
  }
}

export function setGlass(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, 'kaca')
    else localStorage.removeItem(KEY)
  } catch {
    // Tanpa penyimpanan, gaya kembali datar saat dimuat ulang.
  }
  listeners.forEach((l) => l())
}

export function initGlassFromUrl(): void {
  const gaya = new URLSearchParams(window.location.search).get('gaya')
  if (gaya === 'kaca') setGlass(true)
  if (gaya === 'datar') setGlass(false)
}

export function useGlass(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    read,
    () => false,
  )
}
