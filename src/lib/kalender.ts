import { isAppleMobile } from './install'

export type AcaraKalender = {
  uid: string
  judul: string
  mulaiMs: number
  menit: number
  lokasi: string
  catatan: string
  // Alarm kalender sekian menit sebelum acara; 0 berarti tanpa alarm.
  ingatMenit: number
}

// Waktu UTC berformat iCalendar (20261208T040500Z), jadi zona waktu HP pembeli tidak menggeser jam ambil.
function waktuUtc(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

// Koma, titik koma, garis miring terbalik, dan baris baru wajib di-escape di nilai teks (RFC 5545 bagian 3.3.11).
function teks(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

export function buatIcs(a: AcaraKalender, sekarangMs = Date.now()): string {
  const baris = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jaminin//Demo//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${a.uid}@jaminin`,
    `DTSTAMP:${waktuUtc(sekarangMs)}`,
    `DTSTART:${waktuUtc(a.mulaiMs)}`,
    `DTEND:${waktuUtc(a.mulaiMs + a.menit * 60_000)}`,
    `SUMMARY:${teks(a.judul)}`,
    `LOCATION:${teks(a.lokasi)}`,
    `DESCRIPTION:${teks(a.catatan)}`,
    ...(a.ingatMenit > 0 ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${teks(a.judul)}`, `TRIGGER:-PT${a.ingatMenit}M`, 'END:VALARM'] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return baris.join('\r\n') + '\r\n'
}

// iPhone dan iPad membuka berkas kalender lewat navigasi di halaman yang sama (cara pustaka add-to-calendar-button),
// lalu menawarkan Tambah ke Kalender. Perangkat lain mengunduh berkasnya dan membukanya dengan aplikasi kalender.
export function simpanKeKalender(ics: string, namaBerkas: string): void {
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  if (isAppleMobile()) {
    window.location.assign(url)
  } else {
    const a = document.createElement('a')
    a.href = url
    a.download = namaBerkas
    document.body.append(a)
    a.click()
    a.remove()
  }
  // Dilepas belakangan: Safari masih membaca berkasnya sesaat setelah navigasi.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
