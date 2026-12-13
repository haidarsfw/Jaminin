import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, type KeyboardEvent } from 'react'
import { Icon } from '@/components/icons'
import { Button, Card, EmptyState, Notice, Tabs, useNow } from '@/components/ui'
import { bisaGeser, buatLaporan, geser, kunciAwal, namaPeriode, type Batang, type Laporan, type Periode } from '@/demo/laporan'
import { useDemo } from '@/demo/store'
import { dayLabel, wibDate } from '@/demo/time'
import { useActiveTenant } from '@/features/seller'
import { errorMessage } from '@/lib/errors'
import { rupiah } from '@/lib/format'

export const Route = createFileRoute('/penjual/laporan')({
  component: LaporanPage,
})

const PERIODE: { value: Periode; label: string }[] = [
  { value: 'harian', label: 'Harian' },
  { value: 'bulanan', label: 'Bulanan' },
  { value: 'tahunan', label: 'Tahunan' },
]

// Laporan penjual (I10). Menggantikan Setoran (pilihan Haidar, 9 Desember 2026): Harian memuat setoran hari itu,
// Bulanan dan Tahunan merangkum per hari dan per bulan. Unduh PDF dan Excel untuk periode yang sedang dibuka.
function LaporanPage() {
  const state = useDemo()
  const tenant = useActiveTenant()
  const today = wibDate(useNow(30_000))
  const [periode, setPeriode] = useState<Periode>('harian')
  const [kunci, setKunci] = useState(() => kunciAwal('harian', today))

  const lap = useMemo(() => (tenant ? buatLaporan(periode, kunci, { orders: state.orders, tenant, today }) : null), [periode, kunci, state.orders, tenant, today])
  if (!tenant || !lap) return <EmptyState title="Belum ada tenant" />

  function pilihPeriode(p: Periode) {
    setPeriode(p)
    setKunci(kunciAwal(p, today))
  }
  // Ketuk batang hari di Bulanan membuka Harian hari itu; batang bulan di Tahunan membuka Bulanan bulan itu.
  function dalami(b: Batang) {
    if (b.nanti || periode === 'harian') return
    setPeriode(periode === 'bulanan' ? 'harian' : 'bulanan')
    setKunci(b.key)
  }

  const ada = lap.done + lap.cancelled > 0
  return (
    <div className="space-y-4 md:space-y-5">
      <div>
        <h1 className="text-2xl leading-tight font-bold">Laporan</h1>
        <p className="mt-1 text-sm text-muted">Penjualan dan setoran {tenant.name}. Transfer ke rekening penjual disimulasikan.</p>
      </div>
      <div className="md:max-w-md">
        <Tabs label="Periode laporan" value={periode} onChange={pilihPeriode} items={PERIODE} penuh />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <NavPeriode periode={periode} kunci={kunci} today={today} onGeser={setKunci} />
        <Unduh lap={lap} tenant={tenant.name} slug={tenant.slug} today={today} disabled={!ada} />
      </div>
      {lap.contoh && (
        <Notice>
          {lap.demo
            ? 'Bulan berjalan dihitung dari pesanan demo. Bulan sebelumnya memakai data contoh (batang bergaris).'
            : 'Data contoh. Jaminin baru berjalan bulan ini, jadi angka bulan dan tahun sebelumnya hanya contoh.'}
        </Notice>
      )}
      {!ada ? (
        <EmptyState title="Belum ada pesanan" body={kunci === kunciAwal(periode, today) ? 'Pesanan masuk ke laporan setelah diambil pembeli.' : 'Tidak ada pesanan di periode ini.'} ikon="ringkasan" />
      ) : (
        <>
          <Ringkasan lap={lap} today={today} />
          <Grafik lap={lap} today={today} onPilih={dalami} />
          <div className="grid gap-4 md:gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
            <MenuTerlaris lap={lap} />
            <Rincian key={`${periode}-${kunci}`} lap={lap} today={today} onPilih={dalami} />
          </div>
        </>
      )}
    </div>
  )
}

function NavPeriode({ periode, kunci, today, onGeser }: { periode: Periode; kunci: string; today: string; onGeser: (k: string) => void }) {
  const sekarang = kunci === kunciAwal(periode, today)
  const label = periode === 'harian' ? (sekarang ? 'Hari ini' : dayLabel(kunci, today)) : namaPeriode(periode, kunci)
  const tombol = (arah: -1 | 1) => {
    const bisa = bisaGeser(periode, kunci, arah, today)
    return (
      <button
        type="button"
        onClick={() => onGeser(geser(periode, kunci, arah))}
        disabled={!bisa}
        aria-label={arah === -1 ? 'Periode sebelumnya' : 'Periode berikutnya'}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface-2 disabled:opacity-30">
        <Icon name="kanan" size={20} className={arah === -1 ? 'rotate-180' : ''} />
      </button>
    )
  }
  return (
    <div className="flex min-w-0 items-center gap-1">
      {tombol(-1)}
      <p aria-live="polite" className="min-w-[9.5rem] text-center font-semibold">
        <span className="block">{label}</span>
        {periode === 'harian' && <span className="block text-xs font-normal text-muted">{label.includes(',') ? kunci.slice(0, 4) : namaPeriode('harian', kunci)}</span>}
      </p>
      {tombol(1)}
    </div>
  )
}

function Unduh({ lap, tenant, slug, today, disabled }: { lap: Laporan; tenant: string; slug: string; today: string; disabled: boolean }) {
  const [sibuk, setSibuk] = useState<'pdf' | 'xlsx' | null>(null)
  const [error, setError] = useState<string | null>(null)
  async function unduh(jenis: 'pdf' | 'xlsx') {
    setSibuk(jenis)
    setError(null)
    try {
      const ekspor = await import('@/lib/eksporLaporan')
      const isi = { lap, tenant, slug, today, dibuat: Date.now() }
      if (jenis === 'pdf') await ekspor.unduhPdf(isi)
      else await ekspor.unduhExcel(isi)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSibuk(null)
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2 md:ml-auto">
      <Button small icon={<Icon name="unduh" size={18} />} onClick={() => unduh('pdf')} busy={sibuk === 'pdf'} busyText="Membuat PDF" disabled={disabled || sibuk !== null}>
        Unduh PDF
      </Button>
      <Button small icon={<Icon name="unduh" size={18} />} onClick={() => unduh('xlsx')} busy={sibuk === 'xlsx'} busyText="Membuat Excel" disabled={disabled || sibuk !== null}>
        Unduh Excel
      </Button>
      {error && <Notice tone="error" className="basis-full">{error}</Notice>}
    </div>
  )
}

function Ringkasan({ lap, today }: { lap: Laporan; today: string }) {
  const hariIni = lap.periode === 'harian' && lap.kunci === today
  const judul = lap.periode === 'harian' ? (hariIni ? 'Setoran hari ini, masih berjalan' : 'Setoran terkirim (simulasi)') : `Diterima bersih, ${namaPeriode(lap.periode, lap.kunci)}`
  return (
    <dl className="grid gap-3 md:gap-4 lg:grid-cols-2">
      <div className="kartu @container rounded-3xl bg-brand bg-(image:--brand-shade) p-5 text-on-brand md:p-6">
        <dt className="text-sm font-semibold text-on-brand-muted">{judul}</dt>
        {/* Ukuran mengikuti lebar kartu, supaya angka tahunan (Rp139.477.000) tidak keluar kartu di laptop 1280 px. */}
        <dd className="tabular mt-2 text-[clamp(1.75rem,11.5cqi,3rem)] leading-none font-extrabold">{rupiah(lap.net)}</dd>
        <dd className="mt-2 text-sm text-on-brand-muted">
          {lap.done} pesanan selesai{lap.cancelled > 0 ? `, ${lap.cancelled} batal tanpa potongan` : ''}
        </dd>
      </div>
      <div className="kartu rounded-3xl bg-surface p-5 text-sm md:p-6">
        <div className="space-y-2">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Penjualan</dt>
            <dd className="tabular font-semibold whitespace-nowrap">{rupiah(lap.sales)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Potongan Jaminin (Rp1.000 x {lap.done})</dt>
            <dd className="tabular whitespace-nowrap">-{rupiah(lap.fee)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Uang kembali dibebankan ke tenant</dt>
            <dd className="tabular whitespace-nowrap">{lap.charged > 0 ? `-${rupiah(lap.charged)}` : rupiah(0)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-line pt-2">
            <dt className="text-base font-semibold">Diterima penjual</dt>
            <dd className="tabular text-xl font-extrabold">{rupiah(lap.net)}</dd>
          </div>
        </div>
      </div>
    </dl>
  )
}

// Angka sumbu ringkas: 600 rb, 1,2 jt.
function ringkas(n: number): string {
  if (n === 0) return '0'
  if (n < 1_000_000) return `${Math.round(n / 1000)} rb`
  return `${(n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0).replace('.', ',').replace(/,0$/, '')} jt`
}

function batasAtas(max: number): number {
  if (max <= 0) return 1
  const besaran = 10 ** Math.floor(Math.log10(max))
  return ([1, 2, 2.5, 5, 10].map((k) => k * besaran).find((v) => v >= max) ?? max) as number
}

function labelBatang(lap: Laporan, b: Batang, today: string): string {
  if (lap.periode === 'harian') return `Jam ${b.label}.00 sampai ${b.label}.59`
  if (lap.periode === 'bulanan') return dayLabel(b.key, today)
  return namaPeriode('bulanan', b.key)
}

// Satu deret, satu warna (aksen). Batang data contoh bergaris kalau bercampur dengan pesanan demo.
// Arahkan atau ketuk batang untuk melihat angkanya; panah kiri dan kanan berpindah batang dari keyboard.
function Grafik({ lap, today, onPilih }: { lap: Laporan; today: string; onPilih: (b: Batang) => void }) {
  const [aktif, setAktif] = useState<number | null>(null)
  const data = lap.batang
  const atas = batasAtas(Math.max(...data.map((b) => b.sales)))
  const puncak = data.reduce((p, b, i) => (b.sales > data[p].sales ? i : p), 0)
  const campur = lap.contoh && lap.demo
  const bisaDalami = lap.periode !== 'harian'
  const judul = lap.periode === 'harian' ? 'Penjualan per jam ambil' : lap.periode === 'bulanan' ? 'Penjualan per hari' : 'Penjualan per bulan'
  const b = aktif === null ? null : data[aktif]

  function tekan(e: KeyboardEvent) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const arah = e.key === 'ArrowRight' ? 1 : -1
      setAktif((i) => (i === null ? (arah === 1 ? 0 : data.length - 1) : Math.min(data.length - 1, Math.max(0, i + arah))))
    } else if (e.key === 'Enter' && b && bisaDalami) onPilih(b)
    else if (e.key === 'Escape') setAktif(null)
  }

  // Label sumbu bawah di layar sempit: jam genap, atau tanggal 1, 5, 10 dan seterusnya. Layar lebar menampilkan semua.
  // Di kartu sempit (HP 320 px) label bulan berselang satu, supaya Agu dan Sep tidak saling menimpa.
  const tampilLabel = (i: number) => (lap.periode === 'tahunan' ? i % 2 === 0 : lap.periode === 'harian' ? Number(data[i].label) % 2 === 0 : i === 0 || (i + 1) % 5 === 0)
  const labelLengkap = lap.periode === 'tahunan' ? '@md:visible' : '@xl:visible'
  return (
    <Card as="section" className="@container">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">{judul}</h2>
        {campur && (
          <p className="flex items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-accent" /> Pesanan demo
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="batang-contoh size-2.5 rounded-[3px] bg-accent" /> Data contoh
            </span>
          </p>
        )}
      </div>
      {/* Angka batang yang dipilih tampil di baris ini (pola Apple Health), supaya tidak menimpa judul atau batang lain. */}
      <div aria-live="polite" className="mt-1 min-h-11">
        {b ? (
          <>
            <p className="tabular font-bold">{rupiah(b.sales)}</p>
            <p className="text-xs text-muted">
              {labelBatang(lap, b, today)} · {b.done} pesanan{b.contoh && campur ? ' · data contoh' : ''}
            </p>
          </>
        ) : (
          <p className="pt-0.5 text-sm text-muted">{bisaDalami ? 'Ketuk batang untuk melihat angkanya, ketuk lagi untuk rinciannya.' : 'Ketuk batang untuk melihat angkanya. Dihitung dari jam ambil.'}</p>
        )}
      </div>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${judul}. Panah kiri dan kanan untuk berpindah batang${bisaDalami ? ', Enter untuk membuka rinciannya' : ''}.`}
        onKeyDown={tekan}
        onBlur={() => setAktif(null)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setAktif(null)}
        className="relative mt-1 rounded-xl pt-4 pb-1 outline-offset-2"
      >
        <div className="relative mr-2 ml-11 h-40 @md:h-48">
          {[0, 0.5, 1].map((t) => (
            <div key={t} aria-hidden="true" className="absolute inset-x-0 border-t border-line-soft" style={{ bottom: `${t * 100}%` }}>
              <span className="tabular absolute -left-11 w-9.5 -translate-y-1/2 text-right text-xs leading-none whitespace-nowrap text-muted">{ringkas(atas * t)}</span>
            </div>
          ))}
          <div className="absolute inset-0 grid items-end" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
            {data.map((d, i) => (
              <div
                key={d.key}
                aria-hidden="true"
                onPointerEnter={(e) => e.pointerType === 'mouse' && setAktif(i)}
                onClick={() => (aktif === i && bisaDalami ? onPilih(d) : setAktif(i))}
                className={`relative flex h-full items-end justify-center ${bisaDalami && !d.nanti ? 'cursor-pointer' : ''}`}
              >
                {d.sales > 0 && (
                  <span
                    className={`block w-[min(64%,1.5rem)] rounded-t-[4px] bg-accent transition-opacity duration-(--gerak-kilat) ${aktif !== null && aktif !== i ? 'opacity-30' : ''} ${campur && d.contoh ? 'batang-contoh' : ''}`}
                    style={{ height: `${(d.sales / atas) * 100}%` }}
                  />
                )}
                {i === puncak && d.sales > 0 && aktif === null && (
                  <span className="tabular absolute left-1/2 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-ink" style={{ bottom: `calc(${(d.sales / atas) * 100}% + 4px)` }}>
                    {ringkas(d.sales)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="mt-1.5 mr-2 ml-11 grid" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
          {data.map((d, i) => (
            <span key={d.key} className={`tabular text-center text-xs text-muted ${tampilLabel(i) ? '' : `invisible ${labelLengkap}`}`}>
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}

function MenuTerlaris({ lap }: { lap: Laporan }) {
  const teratas = lap.menu[0]?.qty ?? 1
  return (
    <Card as="section">
      <h2 className="text-lg font-bold">Menu terlaris</h2>
      {lap.menu.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Belum ada menu terjual.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {lap.menu.map((m, i) => (
            <li key={m.name} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-baseline gap-x-2">
              <span className="tabular text-sm font-bold text-muted">{i + 1}</span>
              <span className="min-w-0 font-semibold leading-snug break-words">{m.name}</span>
              <span className="tabular text-sm font-semibold whitespace-nowrap">{m.qty} porsi</span>
              <span aria-hidden="true" className="col-start-2 mt-1.5 h-1 rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${(m.qty / teratas) * 100}%` }} />
              </span>
              <span className="tabular col-start-3 text-xs text-muted">{rupiah(m.sales)}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

const RINCIAN_AWAL = 8

function Rincian({ lap, today, onPilih }: { lap: Laporan; today: string; onPilih: (b: Batang) => void }) {
  const [semua, setSemua] = useState(false)
  const ada = lap.batang.filter((b) => b.done + b.cancelled > 0).reverse()
  const baris = semua ? ada : ada.slice(0, RINCIAN_AWAL)
  const kolom = lap.periode === 'harian' ? 'Jam' : lap.periode === 'bulanan' ? 'Hari' : 'Bulan'
  const nama = (b: Batang) => (lap.periode === 'harian' ? `${b.label}.00` : labelBatang(lap, b, today))
  const status = (b: Batang) => (lap.periode === 'bulanan' ? (b.key === today ? 'Berjalan' : 'Terkirim') : null)
  return (
    <Card as="section" className="@container">
      <h2 className="text-lg font-bold">Rincian per {kolom.toLowerCase()}</h2>
      <ul className="mt-2 divide-y divide-line-soft @[34rem]:hidden">
        {baris.map((b) => (
          <li key={b.key} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-semibold">{nama(b)}</p>
              <p className="text-sm text-muted">
                {b.done} selesai{b.cancelled > 0 ? `, ${b.cancelled} batal` : ''}
                {status(b) ? ` · ${status(b)}` : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="tabular font-bold whitespace-nowrap">{rupiah(b.net)}</p>
              <p className="tabular text-sm whitespace-nowrap text-muted">dari {rupiah(b.sales)}</p>
            </div>
          </li>
        ))}
      </ul>
      <table className="mt-2 hidden w-full text-left text-sm @[34rem]:table">
        <thead className="text-muted">
          <tr className="border-b border-line-soft">
            <th scope="col" className="py-2 pr-3 font-semibold">{kolom}</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Pesanan</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Penjualan</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Potongan</th>
            <th scope="col" className="py-2 pl-3 text-right font-semibold">Diterima</th>
          </tr>
        </thead>
        <tbody className="tabular divide-y divide-line-soft">
          {baris.map((b) => (
            <tr key={b.key}>
              <th scope="row" className="py-3 pr-3 font-semibold whitespace-nowrap">
                {lap.periode === 'harian' ? (
                  nama(b)
                ) : (
                  <button type="button" onClick={() => onPilih(b)} className="font-semibold underline-offset-4 hover:underline">
                    {nama(b)}
                  </button>
                )}
                {status(b) && <span className="block text-xs font-normal text-muted">{status(b)}</span>}
              </th>
              <td className="px-3 py-3 text-right">
                {b.done}
                {b.cancelled > 0 && <span className="block text-xs text-muted">{b.cancelled} batal</span>}
              </td>
              <td className="px-3 py-3 text-right whitespace-nowrap">{rupiah(b.sales)}</td>
              <td className="px-3 py-3 text-right whitespace-nowrap">-{rupiah(b.fee + b.charged)}</td>
              <td className="py-3 pl-3 text-right font-bold whitespace-nowrap">{rupiah(b.net)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {ada.length > RINCIAN_AWAL && (
        <Button small className="mt-3" onClick={() => setSemua((v) => !v)} aria-expanded={semua}>
          {semua ? 'Tampilkan lebih sedikit' : `Tampilkan semua ${ada.length} ${kolom.toLowerCase()}`}
        </Button>
      )}
    </Card>
  )
}
