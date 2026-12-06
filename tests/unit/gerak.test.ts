import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GERAK, KELUAR, KURVA_PEGAS, kubik, PANTUL, pegas, PUDAR } from '../../src/lib/gerak'

const css = readFileSync(new URL('../../src/styles.css', import.meta.url), 'utf8')
const token = (nama: string) => css.match(new RegExp(`--${nama}:\\s*([^;]+);`))?.[1].trim()

describe('token gerak', () => {
  it('CSS dan TypeScript memakai nilai yang sama', () => {
    for (const [nama, ms] of Object.entries(GERAK)) expect(token(`gerak-${nama}`)).toBe(`${ms}ms`)
    expect(token('kurva-pegas')).toBe(KURVA_PEGAS)
    expect(token('kurva-keluar')).toBe(kubik(KELUAR))
    expect(token('kurva-pudar')).toBe(kubik(PUDAR))
    expect(token('kurva-pantul')).toBe(kubik(PANTUL))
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

  it('fungsi pegas mengikuti titik linear() dan selesai di 1', () => {
    expect(pegas(0)).toBe(0)
    expect(pegas(1)).toBe(1)
    expect(pegas(0.5)).toBeCloseTo(0.938, 3)
    expect(pegas(2)).toBe(1)
  })
})
