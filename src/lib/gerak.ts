// Token gerak yang sama dengan :root di src/styles.css (pilihan Haidar lewat Video 65), untuk Motion dan Web Animations.
// Yang masuk atau berpindah memakai pegas, yang hanya memudar memakai kurva pudar, dan lembar bawah memakai kurva
// lembar untuk buka, tutup, dan lepas tarikan. Tidak ada gerak yang memantul (keputusan Haidar, 12 Desember).
export const GERAK = { kilat: 120, cepat: 200, sedang: 320, lambat: 420 } as const

// Pegas tanpa pantulan yang terlihat (rasio redaman 0,9), dicuplik di titik yang sama dengan --kurva-pegas.
export const TITIK_PEGAS = [
  0, 0.042, 0.14, 0.261, 0.386, 0.504, 0.608, 0.697, 0.771, 0.83, 0.876, 0.911, 0.938, 0.958, 0.973, 0.983, 0.99, 0.995,
  0.998, 1, 1.001, 1.001, 1.001, 1.002, 1,
] as const

export const KURVA_PEGAS = `linear(${TITIK_PEGAS.join(', ')})`
export const KELUAR = [0.4, 0, 1, 1] as const
export const PUDAR = [0.22, 1, 0.36, 1] as const
// Kurva lembar bawah: langsung melaju lalu melambat rata (kuadrat) tanpa lewat. Kemiringan awalnya 1 / 0,5,
// dipakai tarik.ts supaya lembar yang dilepas meneruskan laju jari, bukan berhenti dulu lalu jatuh.
export const LEMBAR = [0.5, 1, 0.89, 1] as const
export const LAJU_AWAL_LEMBAR = LEMBAR[1] / LEMBAR[0]

export const kubik = (k: readonly number[]) => `cubic-bezier(${k.join(', ')})`

// Motion tidak membaca linear() dari CSS, jadi pegasnya diberikan sebagai fungsi dengan titik yang sama.
export function pegas(t: number) {
  const n = TITIK_PEGAS.length - 1
  const x = Math.min(Math.max(t, 0), 1) * n
  const i = Math.min(Math.floor(x), n - 1)
  return TITIK_PEGAS[i] + (TITIK_PEGAS[i + 1] - TITIK_PEGAS[i]) * (x - i)
}

// Motion memakai detik, CSS dan Web Animations memakai milidetik.
export const detik = (ms: number) => ms / 1000
