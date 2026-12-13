// Unduh laporan penjual (I10) sebagai PDF (jsPDF + jspdf-autotable) dan Excel (penulis xlsx kecil di lib/xlsx).
// Modul ini dimuat saat tombol Unduh diketuk, supaya pustaka PDF tidak membebani pemuatan awal.
import { jsPDF } from 'jspdf'
import { autoTable, type CellHookData } from 'jspdf-autotable'
import { namaPeriode, type Batang, type Laporan } from '@/demo/laporan'
import { clockFromMs, longDateLabel, wibDate } from '@/demo/time'
import { rupiah } from '@/lib/format'
import { buatXlsx, type Sel } from '@/lib/xlsx'

export type IsiEkspor = { lap: Laporan; tenant: string; slug: string; today: string; dibuat: number }

const JENIS = { harian: 'Harian', bulanan: 'Bulanan', tahunan: 'Tahunan' } as const

function judulPeriode(lap: Laporan): string {
  return lap.periode === 'harian' ? longDateLabel(lap.kunci) : namaPeriode(lap.periode, lap.kunci)
}

// Berkas unduhan bisa dibuka hari lain, jadi baris hari memakai tanggal tetap, bukan "Hari ini" atau "Kemarin".
function namaBaris(lap: Laporan, b: Batang): string {
  if (lap.periode === 'harian') return `${b.label}.00 sampai ${b.label}.59`
  if (lap.periode === 'bulanan') return longDateLabel(b.key).replace(/ \d{4}$/, '')
  return namaPeriode('bulanan', b.key)
}

function catatanContoh(lap: Laporan): string | null {
  if (!lap.contoh) return null
  return lap.demo
    ? 'Bulan berjalan dihitung dari pesanan demo. Bulan sebelumnya memakai data contoh.'
    : 'Data contoh. Jaminin baru berjalan bulan ini, jadi angka bulan dan tahun sebelumnya hanya contoh.'
}

const barisAktif = (lap: Laporan) => lap.batang.filter((b) => b.done + b.cancelled > 0)
const namaBerkas = (isi: IsiEkspor, ext: string) => `laporan-${isi.slug}-${isi.lap.periode}-${isi.lap.kunci}.${ext}`
const dibuatPada = (ms: number) => `${longDateLabel(wibDate(ms))}, ${clockFromMs(ms)} WIB`
// Kolom angka rata kanan juga di kepala dan baris Jumlah, bukan hanya di isi tabel.
const rataKanan = (dari: number) => (d: CellHookData) => {
  if (d.column.index >= dari) d.cell.styles.halign = 'right'
}
const kolomPertama = (lap: Laporan) => (lap.periode === 'harian' ? 'Jam ambil' : lap.periode === 'bulanan' ? 'Hari' : 'Bulan')

export async function unduhPdf(isi: IsiEkspor): Promise<void> {
  const { lap } = isi
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const kiri = 16
  const tinta: [number, number, number] = [39, 50, 63]
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(...tinta)
  doc.text(`Laporan ${JENIS[lap.periode].toLowerCase()} ${isi.tenant}`, kiri, 22)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text(judulPeriode(lap), kiri, 29)
  doc.setFontSize(9)
  doc.setTextColor(91, 102, 115)
  doc.text(`Dibuat ${dibuatPada(isi.dibuat)} dari Jaminin. Prototipe: pembayaran dan setoran disimulasikan.`, kiri, 35)
  let y = 41
  const catatan = catatanContoh(lap)
  if (catatan) {
    doc.text(catatan, kiri, y)
    y += 6
  }

  const gaya = {
    theme: 'grid' as const,
    margin: { left: kiri, right: kiri },
    styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 2.4, lineColor: 220, lineWidth: 0.2, textColor: 30 },
    headStyles: { fillColor: tinta, textColor: 255, fontStyle: 'bold' as const },
  }

  autoTable(doc, {
    ...gaya,
    startY: y,
    head: [['Ringkasan', 'Jumlah']],
    body: [
      ['Penjualan', rupiah(lap.sales)],
      ['Pesanan selesai', String(lap.done)],
      ['Pesanan batal (tanpa potongan)', String(lap.cancelled)],
      ['Potongan Jaminin (Rp1.000 per pesanan selesai)', `-${rupiah(lap.fee)}`],
      ['Uang kembali dibebankan ke tenant', lap.charged > 0 ? `-${rupiah(lap.charged)}` : rupiah(0)],
      [{ content: 'Diterima penjual', styles: { fontStyle: 'bold' } }, { content: rupiah(lap.net), styles: { fontStyle: 'bold' } }],
    ],
    columnStyles: { 1: { cellWidth: 45 } },
    didParseCell: rataKanan(1),
  })

  const rincian = barisAktif(lap)
  autoTable(doc, {
    ...gaya,
    startY: (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8,
    head: [[kolomPertama(lap), 'Selesai', 'Batal', 'Penjualan', 'Potongan', 'Uang kembali', 'Diterima']],
    body: rincian.map((b) => [namaBaris(lap, b), String(b.done), String(b.cancelled), rupiah(b.sales), `-${rupiah(b.fee)}`, b.charged > 0 ? `-${rupiah(b.charged)}` : '0', rupiah(b.net)]),
    foot: [['Jumlah', String(lap.done), String(lap.cancelled), rupiah(lap.sales), `-${rupiah(lap.fee)}`, lap.charged > 0 ? `-${rupiah(lap.charged)}` : '0', rupiah(lap.net)]],
    footStyles: { fillColor: [238, 241, 245], textColor: 30, fontStyle: 'bold' },
    didParseCell: rataKanan(1),
  })

  if (lap.menu.length > 0) {
    autoTable(doc, {
      ...gaya,
      startY: (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8,
      head: [['No', 'Menu terlaris', 'Porsi', 'Penjualan']],
      body: lap.menu.map((m, i) => [String(i + 1), m.name, String(m.qty), rupiah(m.sales)]),
      columnStyles: { 0: { cellWidth: 12 } },
      didParseCell: rataKanan(2),
    })
  }

  const halaman = doc.getNumberOfPages()
  for (let i = 1; i <= halaman; i += 1) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(122, 133, 145)
    doc.text(`Jaminin · ${isi.tenant} · halaman ${i} dari ${halaman}`, kiri, 287)
  }
  doc.save(namaBerkas(isi, 'pdf'))
}

export async function unduhExcel(isi: IsiEkspor): Promise<void> {
  const { lap } = isi
  const catatan = catatanContoh(lap)
  const ringkasan: Sel[][] = [
    [`Laporan ${JENIS[lap.periode].toLowerCase()} ${isi.tenant}`],
    [judulPeriode(lap)],
    [`Dibuat ${dibuatPada(isi.dibuat)} dari Jaminin. Prototipe: pembayaran dan setoran disimulasikan.`],
    ...(catatan ? [[catatan]] : []),
    [],
    ['Ringkasan', 'Jumlah'],
    ['Penjualan (Rp)', lap.sales],
    ['Pesanan selesai', lap.done],
    ['Pesanan batal (tanpa potongan)', lap.cancelled],
    ['Potongan Jaminin (Rp)', -lap.fee],
    ['Uang kembali dibebankan ke tenant (Rp)', -lap.charged],
    ['Diterima penjual (Rp)', lap.net],
  ]
  const kepala = ringkasan.findIndex((r) => r[0] === 'Ringkasan')
  const rincian = barisAktif(lap)
  const bytes = buatXlsx([
    { name: 'Ringkasan', rows: ringkasan, widths: [44, 16], bold: [0, kepala, ringkasan.length - 1] },
    {
      name: 'Rincian',
      rows: [
        [kolomPertama(lap), 'Selesai', 'Batal', 'Penjualan (Rp)', 'Potongan (Rp)', 'Uang kembali (Rp)', 'Diterima (Rp)', 'Data'],
        ...rincian.map((b): Sel[] => [namaBaris(lap, b), b.done, b.cancelled, b.sales, -b.fee, -b.charged, b.net, b.contoh ? 'Contoh' : 'Pesanan demo']),
        ['Jumlah', lap.done, lap.cancelled, lap.sales, -lap.fee, -lap.charged, lap.net, null],
      ],
      widths: [26, 10, 8, 16, 15, 18, 16, 14],
      bold: [0, rincian.length + 1],
    },
    {
      name: 'Menu terlaris',
      rows: [['No', 'Menu', 'Porsi', 'Penjualan (Rp)'], ...lap.menu.map((m, i): Sel[] => [i + 1, m.name, m.qty, m.sales])],
      widths: [6, 32, 10, 16],
      bold: [0],
    },
  ])
  const blob = new Blob([bytes as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = namaBerkas(isi, 'xlsx')
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
