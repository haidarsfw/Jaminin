import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { useDemo } from '@/demo/store'
import { jamTerdekat, promoJam, promoLabel, slotsFor, type Slot } from '@/demo/rules'
import { addDays, clockLabel, wibDate } from '@/demo/time'
import type { Tenant } from '@/demo/types'
import { bezier, GERAK, LEMBAR } from '@/lib/gerak'
import { bunyi } from '@/lib/sound'
import { AngkaGulir, Button, buttonClass, Dialog, Notice, Tabs, TandaPromo, useNow } from './ui'

export function useSlots(tenant: Tenant, date: string, maxPrep: number): Slot[] {
  const state = useDemo()
  const now = useNow(5_000)
  return slotsFor(tenant, state.orders, date, maxPrep, now)
}

// Roda menampilkan lima baris: dua di atas, baris terpilih di tengah, dua di bawah. Baris setinggi h-11 (rem), jadi
// ikut membesar di iPad dan laptop; tingginya dibaca dari jarak atas kolom, yang selalu dua baris.
const tinggiBaris = (el: HTMLElement) => parseFloat(getComputedStyle(el).paddingTop) / 2 || 44
const MENIT = Array.from({ length: 12 }, (_, i) => i * 5)
const dua = (n: number) => String(n).padStart(2, '0')
const gerakDikurangi = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Jam ambil di checkout: ringkasan jam terpilih, lalu lembar berisi roda jam saat Ganti jam diketuk (pilihan Haidar,
// 7 Desember 2026). Jam terdekat sudah terpilih sejak awal; pilihan dari roda baru berlaku setelah tombol Pakai.
export function SlotPicker({
  tenant,
  maxPrep,
  date,
  value,
  onPick,
}: {
  tenant: Tenant
  maxPrep: number
  date: string
  value: number | null
  onPick: (date: string, minutes: number) => void
}) {
  const now = useNow(5_000)
  const today = wibDate(now)
  const slot = useSlots(tenant, date, maxPrep).find((s) => s.minutes === value)
  const [buka, setBuka] = useState(false)
  const [draf, setDraf] = useState<{ date: string; minutes: number | null }>({ date, minutes: value })
  const drafSlots = useSlots(tenant, draf.date, maxPrep)
  const drafMenit = jamTerdekat(drafSlots, draf.minutes)
  const hari = date === today ? 'Hari ini' : 'Besok'

  if (tenant.paused) return <Notice tone="warn">{tenant.name} sedang tutup sementara dan belum menerima pesanan baru.</Notice>

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={
          value === null
            ? `${hari} belum ada jam ambil. Pilih jam`
            : `${hari} ${clockLabel(value)}, sisa ${slot?.remaining ?? 0} dari ${slot?.quota ?? 0} pesanan${slot?.promo ? `, promo ${slot.promo}` : ''}. Ganti jam`
        }
        onClick={() => {
          setDraf({ date, minutes: value })
          setBuka(true)
        }}
        className="flex w-full items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3 text-left transition-transform duration-(--gerak-kilat) ease-(--kurva-pegas) active:scale-[0.98]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-muted">{hari}</span>
          {value === null ? (
            <span className="block py-1 text-lg font-bold">Belum ada jam ambil</span>
          ) : (
            <span className="tabular block font-display text-3xl leading-tight font-extrabold">
              <AngkaGulir teks={clockLabel(value)} nilai={value + (date === today ? 0 : 1440)} />
            </span>
          )}
          {slot && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
              Sisa {slot.remaining} dari {slot.quota} pesanan
              {slot.promo && <TandaPromo>{slot.promo}</TandaPromo>}
            </span>
          )}
        </span>
        <span aria-hidden="true" className={`${buttonClass('secondary', false, true)} pointer-events-none`}>
          {value === null ? 'Pilih jam' : 'Ganti jam'}
        </span>
      </button>
      <Dialog open={buka} onClose={() => setBuka(false)} title="Pilih jam ambil">
        <RodaJam
          tenant={tenant}
          maxPrep={maxPrep}
          date={draf.date}
          onDateChange={(d) => setDraf({ date: d, minutes: null })}
          value={drafMenit}
          onChange={(m) => setDraf((x) => ({ ...x, minutes: m }))}
          promo
        />
        <Button
          variant="primary"
          full
          large
          className="mt-5"
          disabled={drafMenit === null}
          onClick={() => {
            if (drafMenit === null) return
            onPick(draf.date, drafMenit)
            setBuka(false)
          }}
        >
          {drafMenit === null ? 'Tidak ada jam tersisa' : `Pakai ${draf.date === today ? 'jam' : 'besok'} ${clockLabel(drafMenit)}`}
        </Button>
      </Dialog>
    </>
  )
}

// Pilihan hari lalu roda jam dua kolom (jam | menit), seperti roda jam alarm iPhone. Dipakai di lembar checkout dan
// di dialog Geser jam ambil.
export function RodaJam({
  tenant,
  maxPrep,
  date,
  onDateChange,
  value,
  onChange,
  exclude,
  promo = false,
}: {
  tenant: Tenant
  maxPrep: number
  date: string
  onDateChange: (d: string) => void
  value: number | null
  onChange: (minutes: number) => void
  // Jam ambil pesanan yang sedang digeser: ditandai "sekarang" dan tidak bisa dipilih.
  exclude?: { date: string; minutes: number }
  // Tampilkan promo jam sepi. Hanya di checkout: pesanan yang digeser tetap memakai promo saat dibuat.
  promo?: boolean
}) {
  const now = useNow(5_000)
  const today = wibDate(now)
  const visible = useSlots(tenant, date, maxPrep).filter((s) => s.status !== 'lewat')
  const kecuali = exclude?.date === date ? exclude.minutes : undefined
  const ada = visible.some((s) => s.status === 'tersedia' && s.minutes !== kecuali)
  const paused = visible.length > 0 && visible.every((s) => s.status === 'tutup')

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex justify-center">
        <Tabs
          label="Hari ambil"
          value={date}
          onChange={onDateChange}
          items={[
            { value: today, label: 'Hari ini' },
            { value: addDays(today, 1), label: 'Besok' },
          ]}
        />
      </div>
      {promo && tenant.promo?.active && !paused && (
        <p className="text-center text-sm text-muted">
          <TandaPromo>{promoLabel(tenant.promo)}</TandaPromo> untuk jam {promoJam(tenant.promo)}
        </p>
      )}
      {paused ? (
        <Notice tone="warn">{tenant.name} sedang tutup sementara dan belum menerima pesanan baru.</Notice>
      ) : !ada ? (
        <Notice tone="warn">Tidak ada jam ambil yang tersisa {date === today ? 'hari ini. Coba pilih besok.' : 'besok.'}</Notice>
      ) : (
        <div key={date} className="roda-muncul">
          <Roda slots={promo ? visible : visible.map(({ promo: _, ...s }) => s)} value={value} onChange={onChange} kecuali={kecuali} />
        </div>
      )}
    </div>
  )
}

function Roda({ slots, value, onChange, kecuali }: { slots: Slot[]; value: number | null; onChange: (m: number) => void; kecuali?: number }) {
  const id = useId()
  const jamRef = useRef<HTMLDivElement>(null)
  const menitRef = useRef<HTMLDivElement>(null)
  const peta = new Map(slots.map((s) => [s.minutes, s]))
  const bisa = (m: number) => peta.get(m)?.status === 'tersedia' && m !== kecuali
  const daftarJam = [...new Set(slots.map((s) => Math.floor(s.minutes / 60)))]
  const kunciJam = daftarJam.join(',')
  const acuan = value ?? slots.find((s) => bisa(s.minutes))?.minutes ?? slots[0]?.minutes ?? 0
  const jamAcuan = Math.floor(acuan / 60)
  // Jam di garis tengah selagi kolom jam digulir, supaya kolom menit langsung menunjukkan kuota jam itu.
  const [jamLive, setJamLive] = useState(jamAcuan)
  const jam = daftarJam.includes(jamLive) ? jamLive : jamAcuan
  // Kalimat di bawah roda saat jam yang dituju tidak bisa dipakai dan roda memindahkannya (D2, disetujui Haidar).
  const [catatan, setCatatan] = useState('')
  const alasan = (mm: number) => (mm === kecuali ? 'sudah jam ambil sekarang' : peta.get(mm)?.status === 'penuh' ? 'penuh' : 'tidak tersedia')
  const pindah = (dari: string, ke: number | undefined) => setCatatan(ke === undefined ? '' : `${dari}, dipindah ke ${clockLabel(ke)}.`)
  // Gulir yang berhenti di jam terpilih (termasuk luncuran roda sendiri) tidak menghapus catatan.
  const pilih = (mm: number) => {
    if (mm === value) return
    setCatatan('')
    onChange(mm)
  }
  const dariPindahJam = useRef(false)

  // Menit terdekat yang bisa dipilih di jam h: menit yang sama dulu, lalu sesudahnya, lalu sebelumnya.
  const menitDiJam = (h: number, menit: number) =>
    [...MENIT.filter((m) => m >= menit), ...MENIT.filter((m) => m < menit).reverse()].map((m) => h * 60 + m).find(bisa)
  // Jam terdekat yang masih punya menit kosong, sesudahnya lebih dulu.
  const jamTerdekatDari = (i: number) => {
    for (let d = 1; d < daftarJam.length; d++) {
      for (const j of [i + d, i - d]) {
        const h = daftarJam[j]
        if (h !== undefined && MENIT.some((m) => bisa(h * 60 + m))) return j
      }
    }
    return -1
  }

  // Jam h tidak punya menit kosong: roda jam meluncur ke jam terdekat yang masih ada.
  function pindahJam(i: number) {
    const j = jamTerdekatDari(i)
    if (j < 0) return
    pindah(`Jam ${dua(daftarJam[i])} penuh`, menitDiJam(daftarJam[j], acuan % 60))
    dariPindahJam.current = true
    if (jamRef.current) geserKe(jamRef.current, j)
  }

  function selesaiJam(i: number) {
    const h = daftarJam[i]
    if (h === undefined) return
    const pilihan = menitDiJam(h, acuan % 60)
    if (pilihan === undefined) return pindahJam(i)
    if (pilihan === value) return
    if (dariPindahJam.current) {
      dariPindahJam.current = false
      return onChange(pilihan)
    }
    const dituju = h * 60 + (acuan % 60)
    if (pilihan !== dituju && peta.has(dituju)) pindah(`${clockLabel(dituju)} ${alasan(dituju)}`, pilihan)
    else setCatatan('')
    onChange(pilihan)
  }

  function selesaiMenit(i: number) {
    const mm = jam * 60 + MENIT[i]
    if (bisa(mm)) return pilih(mm)
    // Menit penuh atau kosong: roda meluncur ke menit terdekat yang masih bisa dipilih.
    const pilihan = menitDiJam(jam, MENIT[i])
    if (pilihan === undefined) return pindahJam(daftarJam.indexOf(jam))
    if (menitRef.current) geserKe(menitRef.current, (pilihan % 60) / 5)
    pindah(`${clockLabel(mm)} ${alasan(mm)}`, pilihan)
    if (pilihan !== value) onChange(pilihan)
  }

  // Baris yang diketuk langsung terpilih; roda meluncur ke sana tanpa menunggu gulir berhenti.
  function ketukJam(k: number) {
    if (jamRef.current) geserKe(jamRef.current, k)
    selesaiJam(k)
  }

  function ketukMenit(k: number) {
    const mm = jam * 60 + MENIT[k]
    const pilihan = bisa(mm) ? mm : menitDiJam(jam, MENIT[k])
    if (pilihan === undefined) return selesaiMenit(k)
    if (menitRef.current) geserKe(menitRef.current, (pilihan % 60) / 5)
    if (pilihan === mm) return pilih(mm)
    pindah(`${clockLabel(mm)} ${alasan(mm)}`, pilihan)
    if (pilihan !== value) onChange(pilihan)
  }

  useKolom(jamRef, kunciJam, (i) => setJamLive(daftarJam[i] ?? jamAcuan), selesaiJam)
  useKolom(menitRef, '', () => {}, selesaiMenit)

  // Roda mengikuti jam terpilih. Pertama kali dan saat daftar jam berubah langsung ke tempatnya, sesudahnya meluncur.
  // Lembar bisa belum tampil saat roda dipasang, jadi penempatan pertama menunggu kolomnya punya ukuran.
  const lalu = useRef({ kunci: '', siap: false })
  const selaraskan = useEffectEvent(() => {
    const je = jamRef.current
    const me = menitRef.current
    if (!je || !me || je.clientHeight === 0) return
    const awal = !lalu.current.siap
    const instanJam = awal || lalu.current.kunci !== kunciJam
    lalu.current = { kunci: kunciJam, siap: true }
    luncurkan(je, daftarJam.indexOf(jamAcuan), instanJam)
    luncurkan(me, (acuan % 60) / 5, awal)
  })
  useLayoutEffect(() => selaraskan(), [acuan, kunciJam])
  useEffect(() => {
    const je = jamRef.current
    if (!je) return
    const ro = new ResizeObserver(() => {
      if (!lalu.current.siap) selaraskan()
    })
    ro.observe(je)
    return () => ro.disconnect()
  }, [])

  const indeksJam = daftarJam.indexOf(jam)
  const indeksMenit = jam === jamAcuan ? (acuan % 60) / 5 : -1

  return (
    <>
    {/* Di HP 320 px kolom menit sedikit lebih lebar supaya keterangan "sisa 3 pesanan" tidak terpotong. */}
    <div className="relative mx-auto grid max-w-[20rem] grid-cols-[1fr_auto_1fr] max-[22.5rem]:grid-cols-[3fr_auto_4fr] [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]">
      <div aria-hidden="true" className="jam-lembut pointer-events-none absolute inset-x-0 top-22 h-11 rounded-2xl" />
      <div
        ref={jamRef}
        role="listbox"
        aria-label="Jam"
        tabIndex={0}
        aria-activedescendant={indeksJam >= 0 ? `${id}-j${daftarJam[indeksJam]}` : undefined}
        onKeyDown={(e) => tombolKolom(e, daftarJam.length)}
        data-tanpa-tarik=""
        style={{ touchAction: 'pan-y' }}
        className="no-scrollbar relative h-55 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl py-22 -outline-offset-2"
      >
        {daftarJam.map((h, k) => {
          const adaBuka = MENIT.some((m) => bisa(h * 60 + m))
          return (
            <div
              key={h}
              id={`${id}-j${h}`}
              role="option"
              aria-selected={h === jamAcuan}
              aria-label={adaBuka ? dua(h) : `${dua(h)}, penuh`}
              onClick={() => ketukJam(k)}
              className={`tabular flex h-11 origin-right cursor-pointer snap-center items-center justify-end pr-1 font-display text-[1.75rem] leading-none font-extrabold ${
                adaBuka ? 'text-ink' : 'text-muted line-through decoration-2'
              }`}
            >
              {dua(h)}
            </div>
          )
        })}
      </div>
      <div aria-hidden="true" className="relative flex h-55 items-center font-display text-[1.75rem] leading-none font-extrabold">
        .
      </div>
      <div
        ref={menitRef}
        role="listbox"
        aria-label="Menit"
        tabIndex={0}
        aria-activedescendant={indeksMenit >= 0 ? `${id}-m${MENIT[indeksMenit]}` : undefined}
        onKeyDown={(e) => tombolKolom(e, MENIT.length)}
        data-tanpa-tarik=""
        style={{ touchAction: 'pan-y' }}
        className="no-scrollbar relative h-55 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl py-22 -outline-offset-2"
      >
        {MENIT.map((m, k) => {
          const mm = jam * 60 + m
          const s = peta.get(mm)
          const keadaan = !s ? 'kosong' : mm === kecuali ? 'sekarang' : s.status === 'tersedia' ? 'ada' : 'penuh'
          const promo = keadaan === 'ada' ? s?.promo : undefined
          // Dengan tanda promo, keterangan dipendekkan supaya muat di kolom menit HP 320 px.
          const keterangan = keadaan === 'ada' ? `sisa ${s?.remaining}${promo ? '' : ' pesanan'}` : keadaan === 'penuh' ? 'penuh' : keadaan === 'sekarang' ? 'sekarang' : ''
          return (
            <div
              key={m}
              id={`${id}-m${m}`}
              role="option"
              aria-selected={mm === value}
              aria-label={`${clockLabel(mm)}, ${keadaan === 'kosong' ? 'tidak tersedia' : keadaan === 'sekarang' ? 'jam sekarang' : keadaan === 'ada' ? `sisa ${s?.remaining} pesanan${promo ? `, promo ${promo}` : ''}` : keterangan}`}
              onClick={() => ketukMenit(k)}
              className="flex h-11 origin-left cursor-pointer snap-center items-center gap-2 pl-1"
            >
              <span
                className={`tabular font-display text-[1.75rem] leading-none font-extrabold ${
                  keadaan === 'ada' ? 'text-ink' : keadaan === 'penuh' ? 'text-muted line-through decoration-2' : keadaan === 'sekarang' ? 'text-muted' : 'text-muted/50'
                }`}
              >
                {dua(m)}
              </span>
              {promo && <TandaPromo>{promo}</TandaPromo>}
              {keterangan && <span className="text-xs font-semibold whitespace-nowrap text-muted">{keterangan}</span>}
            </div>
          )
        })}
      </div>
    </div>
    <p aria-live="polite" className="mt-2 min-h-5 text-center text-sm font-semibold text-muted">
      {catatan}
    </p>
    </>
  )
}

// Baris makin kecil dan pudar menjauhi garis tengah. Hanya posisi gulir yang dibaca, jadi aman dipanggil tiap bingkai.
function lukisKolom(el: HTMLElement) {
  const atas = el.scrollTop
  const tinggi = tinggiBaris(el)
  const baris = el.children
  for (let k = 0; k < baris.length; k++) {
    const d = Math.min(Math.abs(k * tinggi - atas) / tinggi, 2.6)
    const r = baris[k] as HTMLElement
    r.style.opacity = String(1 - d * 0.3)
    r.style.transform = `scale(${1 - d * 0.08})`
  }
}

// Luncuran roda sendiri (jam penuh dipindah, baris diketuk, jam terpilih berubah): 200 sampai 320 ms tergantung jauhnya,
// dengan kurva lembar yang langsung melaju lalu melambat tanpa memantul. Gulir halus bawaan browser bisa hampir satu
// detik di Safari, jadi pembeli menunggu terlalu lama (Haidar, 13 Desember). Selama meluncur, magnet baris dimatikan
// supaya browser tidak menarik roda ke baris di tengah jalan; di akhir roda tepat di baris tujuan.
const kurvaLuncur = bezier(LEMBAR)
const luncuran = new WeakMap<HTMLElement, number>()

function hentikanLuncur(el: HTMLElement) {
  const id = luncuran.get(el)
  if (id === undefined) return
  cancelAnimationFrame(id)
  luncuran.delete(el)
  el.style.removeProperty('scroll-snap-type')
  delete el.dataset.luncur
}

function luncur(el: HTMLElement, top: number) {
  hentikanLuncur(el)
  if (gerakDikurangi()) {
    el.scrollTo({ top, behavior: 'instant' })
    return
  }
  const awal = el.scrollTop
  const jarak = top - awal
  const lama = Math.min(GERAK.sedang, GERAK.cepat + (Math.abs(jarak) / tinggiBaris(el)) * 30)
  let mulai = -1
  el.style.scrollSnapType = 'none'
  el.dataset.luncur = ''
  const langkah = (t: number) => {
    // Bingkai pertama sudah bergerak satu langkah, jadi tidak ada jeda diam sebelum roda meluncur.
    if (mulai < 0) mulai = t - 1000 / 60
    const p = Math.min((t - mulai) / lama, 1)
    el.scrollTop = awal + jarak * kurvaLuncur(p)
    if (p < 1) {
      luncuran.set(el, requestAnimationFrame(langkah))
      return
    }
    luncuran.delete(el)
    el.style.removeProperty('scroll-snap-type')
    delete el.dataset.luncur
    el.dispatchEvent(new Event('luncurselesai'))
  }
  luncuran.set(el, requestAnimationFrame(langkah))
}

// Meluncur ke baris i. data-tuju menahan scrollend dari gulir sebelumnya supaya tidak memotong luncuran ini.
function geserKe(el: HTMLElement, i: number) {
  const top = i * tinggiBaris(el)
  if (Math.abs(el.scrollTop - top) < 2) return
  el.dataset.aktif = ''
  el.dataset.tuju = String(i)
  luncur(el, top)
}

// Penempatan dari jam terpilih. Kolom yang sedang digulir pembeli dibiarkan.
function luncurkan(el: HTMLElement, i: number, instan: boolean) {
  if (i < 0 || el.dataset.aktif !== undefined) return
  const top = i * tinggiBaris(el)
  if (Math.abs(el.scrollTop - top) < 2) return
  el.dataset.tuju = String(i)
  if (instan) {
    hentikanLuncur(el)
    el.scrollTo({ top, behavior: 'instant' })
  } else luncur(el, top)
}

function tombolKolom(e: KeyboardEvent<HTMLDivElement>, jumlah: number) {
  const i = Math.round(e.currentTarget.scrollTop / tinggiBaris(e.currentTarget))
  const ke = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? jumlah - 1 : null
  if (ke === null) return
  e.preventDefault()
  geserKe(e.currentTarget, Math.max(0, Math.min(jumlah - 1, ke)))
}

// Satu kolom roda: melukis baris tiap bingkai, berdetak tiap baris yang lewat garis tengah selagi digulir pembeli,
// dan memanggil onSelesai setelah gulir berhenti. Safari belum punya scrollend, jadi jeda 150 ms jadi cadangan.
function useKolom(ref: RefObject<HTMLDivElement | null>, kunci: string, onIndeks: (i: number) => void, onSelesai: (i: number) => void) {
  const indeks = useEffectEvent(onIndeks)
  const selesai = useEffectEvent(onSelesai)
  useLayoutEffect(() => {
    if (ref.current) lukisKolom(ref.current)
  }, [ref, kunci])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let bingkai = 0
    let jeda = 0
    let jari = false
    const batas = (i: number) => Math.max(0, Math.min(el.children.length - 1, i))
    const tengah = () => batas(Math.round(el.scrollTop / tinggiBaris(el)))
    let terakhir = tengah()
    const lukis = () => {
      bingkai = 0
      lukisKolom(el)
      const i = tengah()
      if (i === terakhir) return
      terakhir = i
      if (el.dataset.aktif !== undefined) bunyi.roda()
      indeks(i)
    }
    const tuntas = (dariScrollend: boolean) => {
      window.clearTimeout(jeda)
      if (jari) return
      const i = tengah()
      if (dariScrollend && el.dataset.tuju !== undefined && Number(el.dataset.tuju) !== i) return
      delete el.dataset.aktif
      delete el.dataset.tuju
      selesai(i)
    }
    // Selama luncuran roda sendiri, scroll dan scrollend dari tiap bingkai tidak dihitung sebagai gulir berhenti;
    // luncuranlah yang memberi tahu lewat luncurselesai.
    const meluncur = () => el.dataset.luncur !== undefined
    const akhir = () => {
      if (!meluncur()) tuntas(true)
    }
    const selesaiLuncur = () => tuntas(false)
    const tunda = () => {
      window.clearTimeout(jeda)
      if (!meluncur()) jeda = window.setTimeout(tuntas, 150, false)
    }
    const gulir = () => {
      if (!bingkai) bingkai = requestAnimationFrame(lukis)
      tunda()
    }
    const sentuh = () => {
      hentikanLuncur(el)
      jari = true
      el.dataset.aktif = ''
      delete el.dataset.tuju
    }
    const lepas = () => {
      jari = false
      tunda()
    }
    const putar = () => {
      hentikanLuncur(el)
      el.dataset.aktif = ''
      tunda()
    }
    lukisKolom(el)
    el.addEventListener('scroll', gulir, { passive: true })
    el.addEventListener('scrollend', akhir)
    el.addEventListener('luncurselesai', selesaiLuncur)
    el.addEventListener('touchstart', sentuh, { passive: true })
    el.addEventListener('touchend', lepas)
    el.addEventListener('touchcancel', lepas)
    el.addEventListener('wheel', putar, { passive: true })
    return () => {
      cancelAnimationFrame(bingkai)
      window.clearTimeout(jeda)
      el.removeEventListener('scroll', gulir)
      el.removeEventListener('scrollend', akhir)
      el.removeEventListener('luncurselesai', selesaiLuncur)
      el.removeEventListener('touchstart', sentuh)
      hentikanLuncur(el)
      el.removeEventListener('touchend', lepas)
      el.removeEventListener('touchcancel', lepas)
      el.removeEventListener('wheel', putar)
    }
  }, [ref])
}
