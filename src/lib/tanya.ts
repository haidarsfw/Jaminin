// Klien Tanya Jaminin (I5, I6). Data demo ada di browser, jadi daftar menu yang benar-benar bisa dipesan beserta jam
// ambil tercepatnya dikirim bersama pertanyaan; fungsi /api/tanya hanya meneruskannya ke DeepSeek.
import { firstAvailable } from '@/demo/rules'
import { clockFromMs, clockLabel, longDateLabel, wibDate } from '@/demo/time'
import type { DemoState } from '@/demo/types'
import { FAQ } from './bantuan'

export const TANYA_MAKS = 300
export const TANYA_TIDAK_TERSEDIA = 'Tanya Jaminin sedang tidak tersedia.'
export const TANYA_CATATAN = 'Dijawab AI, bisa keliru.'
const KUNCI_JEJAK = 'jaminin:tanya'
const BATAS = { jumlah: 10, jendela: 10 * 60_000 }
const WAKTU_TUNGGU = 22_000

export type HasilTanya = { jawaban: string; menu: string[] }

export function katalogTanya(state: DemoState, now: number) {
  const today = wibDate(now)
  return state.tenants
    .filter((t) => t.status === 'disetujui' && !t.paused)
    .flatMap((t) =>
      t.items
        .filter((i) => i.available)
        .map((i) => {
          const jam = firstAvailable(t, state.orders, i.prepMinutes, now)
          const kategori = [t.categories.find((c) => c.id === i.categoryId)?.name, ...i.tags].filter(Boolean).join(', ').slice(0, 40) || 'Menu'
          return {
            id: i.id,
            nama: i.name,
            tenant: t.name,
            harga: i.price,
            siapkan: i.prepMinutes,
            jam: jam ? `${jam.date === today ? 'hari ini' : 'besok'} ${clockLabel(jam.minutes)}` : null,
            kategori,
          }
        }),
    )
}

// Batas di perangkat ini sama dengan batas di server, supaya pertanyaan yang pasti ditolak tidak dikirim.
function jejak(now: number): number[] {
  try {
    const list = JSON.parse(localStorage.getItem(KUNCI_JEJAK) ?? '[]') as unknown
    return Array.isArray(list) ? list.filter((t): t is number => typeof t === 'number' && now - t < BATAS.jendela) : []
  } catch {
    return []
  }
}

function catat(list: number[]): void {
  try {
    localStorage.setItem(KUNCI_JEJAK, JSON.stringify(list))
  } catch {
    // Penyimpanan diblokir: batas server tetap berlaku.
  }
}

export async function tanyaJaminin(pertanyaan: string, state: DemoState, now: number): Promise<HasilTanya> {
  const teks = pertanyaan.trim().slice(0, TANYA_MAKS)
  const sudah = jejak(now)
  if (sudah.length >= BATAS.jumlah) throw new Error('batas')
  catat([...sudah, now])
  const res = await fetch('/api/tanya', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pertanyaan: teks,
      waktu: `${longDateLabel(wibDate(now))}, ${clockFromMs(now)} WIB`,
      menu: katalogTanya(state, now),
      faq: FAQ.pembeli,
    }),
    signal: AbortSignal.timeout(WAKTU_TUNGGU),
  })
  if (!res.ok) throw new Error('tidak_tersedia')
  const data = (await res.json()) as Partial<HasilTanya>
  if (typeof data.jawaban !== 'string' || !Array.isArray(data.menu)) throw new Error('tidak_tersedia')
  return { jawaban: data.jawaban, menu: data.menu.filter((x): x is string => typeof x === 'string') }
}
