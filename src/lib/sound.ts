// Efek suara dibuat dengan Web Audio, tanpa berkas, jadi tetap jalan tanpa sinyal. Browser hanya mengizinkan bunyi
// setelah ada ketukan, jadi suara dinyalakan pada ketukan pertama di mana pun dalam aplikasi.
// Bawaannya nyala untuk semua peran dan bisa dimatikan di halaman Akun (pilihan Haidar, 6 Desember 2026).
import { useSyncExternalStore } from 'react'

const KEY = 'jaminin:bunyi'
let audio: AudioContext | null = null
let nyala = baca()
const listeners = new Set<() => void>()

function baca(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'mati'
  } catch {
    return true
  }
}

function unlock(): void {
  try {
    audio = audio ?? new AudioContext()
    // Firefox menolak resume() kalau halaman ditinggal sebelum selesai; penolakan itu wajar dan tidak perlu dicatat.
    if (audio.state !== 'running') audio.resume().catch(() => undefined)
  } catch {
    audio = null
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    nyala = baca()
    for (const fn of listeners) fn()
  })
}

export function audioReady(): boolean {
  return !!audio && audio.state === 'running'
}

export function setBunyi(on: boolean): void {
  nyala = on
  try {
    localStorage.setItem(KEY, on ? 'nyala' : 'mati')
  } catch {
    // Mode privat: pilihan berlaku selama halaman terbuka.
  }
  for (const fn of listeners) fn()
}

export function useBunyi(): boolean {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => nyala,
    () => true,
  )
}

// Getar hanya ada di HP Android. iPhone tidak mendukung getar dari web, dan browser menolak getar sebelum
// pengguna pernah mengetuk halaman.
function getar(pola: number[]): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate(pola)
}

function nada(frek: number, mulai: number, lama: number, kuat = 0.12, jenis: OscillatorType = 'sine'): void {
  if (!audio || audio.state !== 'running') return
  const t = audio.currentTime + mulai
  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = jenis
  osc.frequency.setValueAtTime(frek, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(kuat, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  osc.connect(g).connect(audio.destination)
  osc.start(t)
  osc.stop(t + lama + 0.02)
}

// Ketukan Tambah beruntun dalam satu detik naik sedikit nadanya, supaya terasa hidup tanpa menambah jenis bunyi.
let tambahTerakhir = 0
let tambahNaik = 0

export const bunyi = {
  tambah(): void {
    if (!nyala) return
    const now = performance.now()
    tambahNaik = now - tambahTerakhir < 1000 ? Math.min(tambahNaik + 1, 6) : 0
    tambahTerakhir = now
    nada(740 * (1 + tambahNaik * 0.04), 0, 0.09, 0.08)
    getar([12])
  },
  berhasil(): void {
    if (!nyala) return
    nada(1047, 0, 0.18)
    nada(1568, 0.12, 0.3)
    getar([15, 60, 25])
  },
  gagal(): void {
    if (!nyala) return
    nada(440, 0, 0.16, 0.1, 'triangle')
    nada(330, 0.12, 0.22, 0.1, 'triangle')
    getar([40, 60, 40])
  },
  // Pembeli: pesanan siap diambil.
  siap(): void {
    if (!nyala) return
    nada(784, 0, 0.16)
    nada(988, 0.13, 0.16)
    nada(1319, 0.26, 0.32)
    getar([20, 70, 20, 70, 30])
  },
  // Tarik untuk menyegarkan: dua detak jam pelan, seperti jarum yang diputar.
  segar(): void {
    if (!nyala) return
    nada(1320, 0, 0.05, 0.05, 'triangle')
    nada(990, 0.09, 0.07, 0.05, 'triangle')
    getar([10])
  },
  // Penjual: pesanan diserahkan.
  serah(): void {
    if (!nyala) return
    nada(1175, 0, 0.22, 0.1)
    getar([15])
  },
}

// Dering pesanan baru di halaman penjual, diulang oleh OrderAlarm sampai penjual menekan Lihat.
export function beep(): void {
  if (!nyala) return
  getar([180, 80, 180])
  nada(880, 0, 0.2, 0.4)
  nada(1175, 0.25, 0.2, 0.4)
}
