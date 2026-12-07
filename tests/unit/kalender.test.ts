import { describe, expect, it } from 'vitest'
import { buatIcs } from '../../src/lib/kalender'

const acara = {
  uid: 'pesanan-1',
  judul: 'Ambil pesanan Mama Bento #010',
  mulaiMs: Date.parse('2026-12-08T11:05:00+07:00'),
  menit: 10,
  lokasi: 'Mama Bento, Kantin BINUS @Bekasi, kios 3',
  catatan: 'Kode ambil 86YF; tunjukkan ke penjual',
  ingatMenit: 5,
}

describe('berkas kalender', () => {
  it('memakai jam UTC dari jam ambil WIB', () => {
    const ics = buatIcs(acara, Date.parse('2026-12-08T10:40:00+07:00'))
    expect(ics).toContain('DTSTART:20261208T040500Z')
    expect(ics).toContain('DTEND:20261208T041500Z')
    expect(ics).toContain('DTSTAMP:20261208T034000Z')
  })

  it('memakai baris CRLF dan escape koma serta titik koma', () => {
    const ics = buatIcs(acara)
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('LOCATION:Mama Bento\\, Kantin BINUS @Bekasi\\, kios 3')
    expect(ics).toContain('DESCRIPTION:Kode ambil 86YF\\; tunjukkan ke penjual')
  })

  it('memasang alarm sesuai pengingat dan tidak memasangnya saat pengingat mati', () => {
    expect(buatIcs(acara)).toContain('TRIGGER:-PT5M')
    expect(buatIcs({ ...acara, ingatMenit: 0 })).not.toContain('BEGIN:VALARM')
  })
})
