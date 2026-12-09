import { describe, expect, it } from 'vitest'
import { unzipSync, strFromU8 } from 'fflate'
import { bisaGeser, buatLaporan, geser, hariContoh, kunciAwal } from '../../src/demo/laporan'
import { freshState } from '../../src/demo/seed'
import { orderMoney } from '../../src/demo/rules'
import { wibDate, wibToMs } from '../../src/demo/time'
import { buatXlsx } from '../../src/lib/xlsx'

const NOW = wibToMs('2026-12-09', 13 * 60)
const today = wibDate(NOW)

describe('laporan penjual', () => {
  const state = freshState(NOW)
  const tenant = state.tenants.find((t) => t.slug === 'mama-bento')!
  const sumber = { orders: state.orders, tenant, today }

  it('harian bulan berjalan sama dengan pesanan selesai demo', () => {
    const kemarin = '2026-12-08'
    const lap = buatLaporan('harian', kemarin, sumber)
    const done = state.orders.filter((o) => o.tenantId === tenant.id && o.pickupDate === kemarin && o.status === 'selesai')
    expect(lap.contoh).toBe(false)
    expect(lap.done).toBe(done.length)
    expect(lap.net).toBe(done.reduce((s, o) => s + orderMoney(o).sellerGets, 0))
    expect(lap.sales - lap.fee - lap.charged).toBe(lap.net)
  })

  it('bulan sebelumnya memakai data contoh yang tetap dan Minggu tutup', () => {
    const a = buatLaporan('bulanan', '2026-11', sumber)
    const b = buatLaporan('bulanan', '2026-11', sumber)
    expect(a.contoh).toBe(true)
    expect(a.demo).toBe(false)
    expect(a.net).toBe(b.net)
    expect(a.net).toBeGreaterThan(0)
    expect(a.sales - a.fee - a.charged).toBe(a.net)
    // 1 November 2026 hari Minggu.
    expect(a.batang[0].done + a.batang[0].cancelled).toBe(0)
    expect(hariContoh(tenant, '2026-11-02').done).toBeGreaterThan(0)
  })

  it('tahun berjalan mencampur contoh dan demo, bulan depan kosong', () => {
    const lap = buatLaporan('tahunan', '2026', sumber)
    expect(lap.batang).toHaveLength(12)
    expect(lap.contoh && lap.demo).toBe(true)
    expect(lap.batang[11].contoh).toBe(false)
    expect(lap.batang[10].contoh).toBe(true)
    expect(lap.net).toBe(lap.batang.reduce((s, b) => s + b.net, 0))
    expect(lap.menu.length).toBeGreaterThan(0)
    expect(lap.menu.length).toBeLessThanOrEqual(5)
  })

  it('navigasi periode dibatasi tahun lalu sampai sekarang', () => {
    expect(kunciAwal('bulanan', today)).toBe('2026-12')
    expect(geser('bulanan', '2026-01', -1)).toBe('2025-12')
    expect(bisaGeser('harian', today, 1, today)).toBe(false)
    expect(bisaGeser('tahunan', '2025', -1, today)).toBe(false)
    expect(bisaGeser('bulanan', '2025-01', -1, today)).toBe(false)
    expect(bisaGeser('bulanan', '2025-02', -1, today)).toBe(true)
  })
})

describe('xlsx', () => {
  it('berkas berisi lembar, teks yang di-escape, dan angka', () => {
    const files = unzipSync(buatXlsx([{ name: 'Rincian', rows: [['Menu & minuman', 12000], [null, -1000]], bold: [0] }]))
    expect(Object.keys(files)).toContain('xl/worksheets/sheet1.xml')
    const sheet = strFromU8(files['xl/worksheets/sheet1.xml'])
    expect(sheet).toContain('Menu &amp; minuman')
    expect(sheet).toContain('<v>12000</v>')
    expect(sheet).toContain('<c r="B2" s="2"><v>-1000</v></c>')
    expect(strFromU8(files['xl/workbook.xml'])).toContain('name="Rincian"')
  })
})
