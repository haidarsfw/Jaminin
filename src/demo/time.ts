// Semua aturan jam memakai WIB (UTC+7, tanpa musim panas), jadi cukup geser 7 jam dari UTC.
// Modul ini tanpa alias @/ supaya bisa diuji Vitest langsung.

const OFFSET_MS = 7 * 60 * 60 * 1000
export const MINUTE = 60 * 1000
export const SLOT_MINUTES = 5

function shifted(ms: number): Date {
  return new Date(ms + OFFSET_MS)
}

const pad = (n: number) => String(n).padStart(2, '0')

// Tanggal WIB dalam bentuk YYYY-MM-DD.
export function wibDate(ms: number): string {
  const d = shifted(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

// Menit sejak tengah malam WIB, boleh pecahan (detik ikut dihitung).
export function wibMinutes(ms: number): number {
  const d = shifted(ms)
  return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`
}

// Waktu epoch untuk tanggal WIB dan menit sejak tengah malam.
export function wibToMs(date: string, minutes: number): number {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d) - OFFSET_MS + minutes * MINUTE
}

// Dibulatkan ke kelipatan 5 menit berikutnya; tepat di kelipatan 5 menit tidak berubah.
export function ceilToSlot(ms: number): number {
  const step = SLOT_MINUTES * MINUTE
  return Math.ceil(ms / step) * step
}

// "11.10" untuk tampilan, mengikuti penulisan jam di Indonesia.
export function clockLabel(minutes: number): string {
  const whole = Math.round(minutes)
  return `${pad(Math.floor(whole / 60) % 24)}.${pad(whole % 60)}`
}

export function clockFromMs(ms: number): string {
  return clockLabel(Math.floor(wibMinutes(ms)))
}

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

// "Hari ini", "Besok", "Kemarin", atau "Senin, 30 November".
export function dayLabel(date: string, today: string): string {
  if (date === today) return 'Hari ini'
  if (date === addDays(today, 1)) return 'Besok'
  if (date === addDays(today, -1)) return 'Kemarin'
  const [y, m, d] = date.split('-').map(Number)
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return `${DAYS[weekday]}, ${d} ${MONTHS[m - 1]}`
}

// "13 Des" untuk tiket kode ambil.
export function shortDateLabel(date: string): string {
  const [, m, d] = date.split('-').map(Number)
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`
}

export function longDateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return `${DAYS[weekday]}, ${d} ${MONTHS[m - 1]} ${y}`
}

// Hitung mundur dalam kata, supaya tidak terbaca sebagai jam (20:48 mirip pukul 20.48).
export function sisaWaktu(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  if (s < 60) return `${s} detik lagi`
  const menit = Math.ceil(s / 60)
  if (menit < 60) return `${menit} menit lagi`
  const jam = Math.floor(menit / 60)
  return menit % 60 ? `${jam} jam ${menit % 60} menit lagi` : `${jam} jam lagi`
}

export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  return `${Math.floor(s / 60)}:${pad(s % 60)}`
}
