import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bezier, GERAK, KELUAR, KURVA_PEGAS, kubik, LAJU_AWAL_LEMBAR, LEMBAR, pegas, PUDAR } from '../../src/lib/gerak'

const css = readFileSync(new URL('../../src/styles.css', import.meta.url), 'utf8')
const token = (nama: string) => css.match(new RegExp(`--${nama}:\\s*([^;]+);`))?.[1].trim()

describe('token gerak', () => {
  it('CSS dan TypeScript memakai nilai yang sama', () => {
    for (const [nama, ms] of Object.entries(GERAK)) expect(token(`gerak-${nama}`)).toBe(`${ms}ms`)
    expect(token('kurva-pegas')).toBe(KURVA_PEGAS)
    expect(token('kurva-keluar')).toBe(kubik(KELUAR))
    expect(token('kurva-pudar')).toBe(kubik(PUDAR))
    expect(token('kurva-lembar')).toBe(kubik(LEMBAR))
  })

  it('tidak ada durasi atau kurva lepas di luar token', () => {
    // Pengecualian yang disengaja: jeda kecil antarbagian (0, 40, 80, 150 ms) dan durasi nol untuk Kurangi gerak.
    const lepas = css
      .split('\n')
      .filter((b) => /\b(transition|animation)(-duration)?\s*:/.test(b) || /^\s+(opacity|translate|scale|top|right|bottom|left|inset)\s/.test(b))
      .filter((b) => /\b\d+ms\b|cubic-bezier|\bease\b/.test(b.replace(/\b(0|40|80)ms\b/g, '')))
      .filter((b) => !b.includes('0.01ms'))
    expect(lepas).toEqual([])
  })

  it('kurva lembar tidak memantul dan laju awalnya dari titik kendali pertama', () => {
    // Titik kendali tegak tidak melewati 0 sampai 1, jadi lembar tidak pernah melewati tujuan.
    expect(Math.min(LEMBAR[1], LEMBAR[3])).toBeGreaterThanOrEqual(0)
    expect(Math.max(LEMBAR[1], LEMBAR[3])).toBeLessThanOrEqual(1)
    expect(LAJU_AWAL_LEMBAR).toBeCloseTo(2, 5)
    expect(css).not.toMatch(/kurva-pantul|cubic-bezier\([^)]*1\.\d+/)
  })

  it('fungsi pegas mengikuti titik linear() dan selesai di 1', () => {
    expect(pegas(0)).toBe(0)
    expect(pegas(1)).toBe(1)
    expect(pegas(0.5)).toBeCloseTo(0.938, 3)
    expect(pegas(2)).toBe(1)
  })
})

describe('bezier', () => {
  it('sama dengan cubic-bezier CSS di titik ujung dan monoton', () => {
    const f = bezier(LEMBAR)
    expect(f(0)).toBe(0)
    expect(f(1)).toBe(1)
    let lalu = 0
    for (let i = 1; i <= 100; i++) {
      const y = f(i / 100)
      expect(y).toBeGreaterThanOrEqual(lalu)
      expect(y).toBeLessThanOrEqual(1)
      lalu = y
    }
  })
  it('melaju di awal seperti kurva lembar (kemiringan sekitar 2)', () => {
    const f = bezier(LEMBAR)
    expect(f(0.01) / 0.01).toBeCloseTo(LAJU_AWAL_LEMBAR, 0)
    // Kurva linear sebagai pembanding: y = x.
    expect(bezier([0.25, 0.25, 0.75, 0.75])(0.37)).toBeCloseTo(0.37, 3)
  })
})
