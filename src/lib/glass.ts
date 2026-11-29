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

// Warna kaca yang dibandingkan untuk Haidar: biru tua dengan pil kuning, putih dengan pil kuning, putih dengan pil
// biru tua. Dipilih lewat ?warna=biru|kuning|putih saat perbandingan.
export type GlassTone = 'biru' | 'kuning' | 'putih'
const TONE_KEY = 'jaminin:kaca-warna'

export function glassTone(): GlassTone {
  try {
    const v = localStorage.getItem(TONE_KEY)
    return v === 'kuning' || v === 'putih' ? v : 'biru'
  } catch {
    return 'biru'
  }
}

export function initGlassToneFromUrl(): void {
  const warna = new URLSearchParams(window.location.search).get('warna')
  if (warna === 'biru' || warna === 'kuning' || warna === 'putih') {
    try {
      localStorage.setItem(TONE_KEY, warna)
    } catch {
      // Tanpa penyimpanan, warna kembali ke bawaan.
    }
  }
}

