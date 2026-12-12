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

// Fungsi waktu dari titik cubic-bezier, untuk gerak yang dijalankan sendiri tiap bingkai (gulir roda jam), supaya
// kurvanya persis sama dengan yang dipakai CSS. x dicari dengan Newton lalu bagi dua kalau Newton tidak menyatu.
export function bezier([x1, y1, x2, y2]: readonly number[]): (t: number) => number {
  const kx = (s: number) => ((1 - 3 * x2 + 3 * x1) * s + (3 * x2 - 6 * x1)) * s * s + 3 * x1 * s
  const ky = (s: number) => ((1 - 3 * y2 + 3 * y1) * s + (3 * y2 - 6 * y1)) * s * s + 3 * y1 * s
  const dx = (s: number) => (3 * (1 - 3 * x2 + 3 * x1) * s + 2 * (3 * x2 - 6 * x1)) * s + 3 * x1
  return (t) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    let s = t
    for (let i = 0; i < 6; i++) {
      const d = dx(s)
      if (Math.abs(d) < 1e-6) break
      s -= (kx(s) - t) / d
    }
    if (s < 0 || s > 1 || Math.abs(kx(s) - t) > 1e-4) {
      let lo = 0
      let hi = 1
      s = t
      for (let i = 0; i < 30; i++) {
        if (kx(s) < t) lo = s
        else hi = s
        s = (lo + hi) / 2
      }
    }
    return ky(s)
  }
}

// Motion tidak membaca linear() dari CSS, jadi pegasnya diberikan sebagai fungsi dengan titik yang sama.
export function pegas(t: number) {
  const n = TITIK_PEGAS.length - 1
  const x = Math.min(Math.max(t, 0), 1) * n
  const i = Math.min(Math.floor(x), n - 1)
  return TITIK_PEGAS[i] + (TITIK_PEGAS[i + 1] - TITIK_PEGAS[i]) * (x - i)
}

// Motion memakai detik, CSS dan Web Animations memakai milidetik.
export const detik = (ms: number) => ms / 1000
