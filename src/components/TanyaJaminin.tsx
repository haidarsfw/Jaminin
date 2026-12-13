import { Link } from '@tanstack/react-router'
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useDemo } from '@/demo/store'
import type { DemoState } from '@/demo/types'
import { rupiah } from '@/lib/format'
import { katalogTanya, TANYA_CATATAN, TANYA_MAKS, TANYA_TIDAK_TERSEDIA, tanyaJaminin, type HasilTanya } from '@/lib/tanya'
import { WA_TANYA } from '@/lib/bantuan'
import { detik, GERAK, KELUAR, pegas } from '@/lib/gerak'
import { bunyi } from '@/lib/sound'
import { LogoMark } from './Brand'
import { Icon } from './icons'
import { Gelembung, KotakKetik, TitikMengetik } from './Obrolan'
import { TombolWa } from './TombolWa'
import { Dialog, FoodPhoto, Notice, useMedia, useNow } from './ui'

// Contoh pertanyaan, sesuai dua permintaan dosen: menu sesuai jam dan rentang harga (I6), dan pertanyaan umum.
const CONTOH = ['Makan berat di bawah Rp20.000', 'Minuman dingin yang paling cepat diambil', 'Bagaimana cara membatalkan pesanan?']

// Percakapan disimpan di luar komponen, supaya jawaban terakhir masih ada setelah pembeli membuka menu yang disarankan
// lalu kembali, atau berpindah tab di HP. Jawaban yang datang saat halaman sudah ditinggal tetap tersimpan.
// Riwayat menyimpan beberapa tanya-jawab terakhir supaya terasa seperti percakapan (butir 105); tiap pertanyaan tetap
// dijawab sendiri-sendiri dari daftar menu saat itu.
const RIWAYAT_MAKS = 8
type Giliran = { id: number; tanya: string; hasil: HasilTanya | null; gagal: boolean }
type Percakapan = { riwayat: Giliran[]; memuat: boolean }
let percakapan: Percakapan = { riwayat: [], memuat: false }
let nomorGiliran = 0
const pendengar = new Set<() => void>()
const dengar = (f: () => void) => {
  pendengar.add(f)
  return () => void pendengar.delete(f)
}
const ambil = () => percakapan
function ubah(p: Partial<Percakapan>) {
  percakapan = { ...percakapan, ...p }
  pendengar.forEach((f) => f())
}
const ubahGiliran = (id: number, g: Partial<Giliran>) => percakapan.riwayat.map((x) => (x.id === id ? { ...x, ...g } : x))

async function kirim(isi: string, state: DemoState, now: number) {
  const q = isi.trim()
  if (!q || percakapan.memuat) return
  const id = ++nomorGiliran
  ubah({ riwayat: [...percakapan.riwayat, { id, tanya: q, hasil: null, gagal: false }].slice(-RIWAYAT_MAKS), memuat: true })
  bunyi.kirim()
  try {
    const hasil = await tanyaJaminin(q, state, now)
    ubah({ riwayat: ubahGiliran(id, { hasil }), memuat: false })
    bunyi.terima()
  } catch {
    ubah({ riwayat: ubahGiliran(id, { gagal: true }), memuat: false })
    bunyi.gagal()
  }
}

// Lembar Tanya Jaminin dibuka dari mana saja (tab Tanya di menu bawah HP, pil di pojok iPad dan laptop), jadi status
// bukanya disimpan di luar komponen. Lembarnya sendiri dipasang sekali di AppShell.
let tanyaBuka = false
const pendengarBuka = new Set<() => void>()
const dengarBuka = (f: () => void) => {
  pendengarBuka.add(f)
  return () => void pendengarBuka.delete(f)
}
const ambilBuka = () => tanyaBuka
function aturBuka(v: boolean) {
  if (tanyaBuka === v) return
  tanyaBuka = v
  pendengarBuka.forEach((f) => f())
}
export const bukaTanya = () => aturBuka(true)
const tutupTanya = () => aturBuka(false)

export const useTanyaBuka = () => useSyncExternalStore(dengarBuka, ambilBuka)

// Laptop dikenali dari penunjuk halus (tetikus atau trackpad), iPad dari layar sentuh, bukan dari lebar layar saja,
// karena iPad mendatar selebar laptop kecil.
const LAPTOP = '(min-width: 48rem) and (hover: hover) and (pointer: fine)'
export const useTanyaLaptop = () => useMedia(LAPTOP)

const tombolCs = <TombolWa teks={WA_TANYA} label="Chat CS" kecil />

// Draf tampilan: satu tempat untuk bertanya ke AI dan menghubungi tim Jaminin lewat WhatsApp (pilihan Haidar,
// 9 Desember: di atas halaman, bukan tab terpisah; tombol CS kecil di kepala, kotak ketik paling bawah).
// HP: lembar bawah yang bisa diperbesar menjadi satu layar. iPad: panel menempel di atas ikon pojok. Laptop: panel kanan
// setinggi layar, dibuka dari menu samping. Panel tidak memakai latar gelap, supaya halaman tetap bisa dipakai (side
// sheet standar Material 3). Tertutup sendiri saat pindah halaman.
export function LembarTanya({ halaman, naik }: { halaman: string; naik: boolean }) {
  const buka = useTanyaBuka()
  const lebar = useMedia('(min-width: 48rem)')
  const laptop = useTanyaLaptop()
  const [penuh, setPenuh] = useState(false)
  if (!buka && penuh) setPenuh(false)
  useEffect(() => tutupTanya(), [halaman])
  if (lebar) return <PanelTanya buka={buka} gaya={laptop ? 'samping' : 'pojok'} naik={naik} />

  // Lembar bergeser naik dari tepi atasnya yang lama sampai memenuhi layar, dan turun lagi saat dikecilkan.
  const ubahPenuh = (e: React.MouseEvent<HTMLButtonElement>) => {
    const d = e.currentTarget.closest('dialog')
    const atasLama = d?.getBoundingClientRect().top ?? 0
    flushSync(() => setPenuh(!penuh))
    if (!d || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const atasBaru = d.getBoundingClientRect().top
    d.animate([{ transform: `translateY(${atasLama - atasBaru}px)` }, { transform: 'none' }], { duration: GERAK.sedang, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }
  const aksi = (
    <>
      {tombolCs}
      <button type="button" onClick={ubahPenuh} aria-label={penuh ? 'Kecilkan Tanya Jaminin' : 'Perbesar Tanya Jaminin'} className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
        <Icon name={penuh ? 'perkecil' : 'perbesar'} size={20} />
      </button>
    </>
  )
  return (
    <Dialog open={buka} onClose={tutupTanya} title="Tanya Jaminin" aksi={aksi} full={penuh}>
      <PercakapanTanya tetap={penuh} />
    </Dialog>
  )
}

function PanelTanya({ buka, gaya, naik }: { buka: boolean; gaya: 'samping' | 'pojok'; naik: boolean }) {
  const judulId = useId()
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!buka) return
    const asal = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const fokus = requestAnimationFrame(() => panel.current?.querySelector('input')?.focus({ preventScroll: true }))
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && tutupTanya()
    window.addEventListener('keydown', esc)
    return () => {
      cancelAnimationFrame(fokus)
      window.removeEventListener('keydown', esc)
      asal?.focus({ preventScroll: true })
    }
  }, [buka])
  const tempat =
    gaya === 'samping'
      ? 'top-3 right-3 bottom-3 w-[min(25rem,calc(100vw-9rem))]'
      : `right-6 w-[min(24rem,calc(100vw-9rem))] ${naik ? 'bottom-[10.5rem] h-[min(38rem,calc(100dvh-12rem))]' : 'bottom-[6.25rem] h-[min(38rem,calc(100dvh-8rem))]'}`
  const sembunyi = gaya === 'samping' ? { opacity: 0, x: 32 } : { opacity: 0, scale: 0.92, y: 12 }
  return (
    <AnimatePresence>
      {buka && (
        <m.section
          ref={panel}
          role="dialog"
          aria-labelledby={judulId}
          initial={sembunyi}
          animate={{ opacity: 1, x: 0, scale: 1, y: 0 }}
          exit={{ ...sembunyi, transition: { duration: detik(GERAK.cepat), ease: KELUAR } }}
          transition={{ duration: detik(GERAK.sedang), ease: pegas }}
          className={`fixed z-[33] flex flex-col overflow-hidden rounded-[1.75rem] border border-line-soft bg-surface text-ink shadow-float ${gaya === 'samping' ? 'origin-right' : 'origin-bottom-right'} ${tempat}`}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 pt-3 pr-3 pb-1 pl-5">
            <h2 id={judulId} className="text-lg font-bold">
              Tanya Jaminin
            </h2>
            <div className="flex items-center gap-1">
              {tombolCs}
              <button type="button" onClick={tutupTanya} aria-label="Tutup" className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
                <Icon name="tutup" size={22} />
              </button>
            </div>
          </div>
          <PercakapanTanya tetap />
        </m.section>
      )}
    </AnimatePresence>
  )
}

// Ikon di pojok kanan bawah Beranda, hanya iPad (laptop memakai item Tanya di menu samping). Berganti menjadi tombol
// tutup saat panel terbuka, dan naik ke atas bilah keranjang kalau keranjang tampil.
export function TombolTanya({ naik }: { naik: boolean }) {
  const buka = useTanyaBuka()
  const laptop = useTanyaLaptop()
  if (laptop) return null
  return (
    <button
      type="button"
      onClick={buka ? tutupTanya : bukaTanya}
      aria-haspopup="dialog"
      aria-expanded={buka}
      aria-label={buka ? 'Tutup Tanya Jaminin' : 'Tanya Jaminin'}
      title="Tanya Jaminin"
      className={`fixed right-6 z-[32] hidden size-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-raised transition-[bottom,scale] duration-(--gerak-sedang) ease-(--kurva-pegas) active:scale-95 md:flex ${naik ? 'bottom-[6.25rem]' : 'bottom-6'}`}
    >
      <Icon name={buka ? 'tutup' : 'obrolan'} size={26} />
    </button>
  )
}

function PercakapanTanya({ tetap = false }: { tetap?: boolean }) {
  const state = useDemo()
  const now = useNow(15_000)
  const { riwayat, memuat } = useSyncExternalStore(dengar, ambil)
  const [teks, setTeks] = useState('')
  const idTeks = useId()
  const tanya = (isi: string) => {
    if (!isi.trim() || memuat) return
    setTeks('')
    void kirim(isi, state, now)
  }
  // Giliran yang sudah ada saat lembar dibuka tampil diam; hanya yang baru masuk dengan gerak.
  const [lamaSampai] = useState(nomorGiliran)

  // Kartu menu memakai data Jaminin saat ini, bukan teks AI, jadi harga dan jam ambil selalu benar.
  const katalog = riwayat.some((g) => g.hasil) ? katalogTanya(state, now) : []
  const saranDari = (hasil: HasilTanya) =>
    hasil.menu
      .map((id) => {
        const tenant = state.tenants.find((t) => t.items.some((i) => i.id === id))
        const item = tenant?.items.find((i) => i.id === id)
        const info = katalog.find((k) => k.id === id)
        return tenant && item && info ? { tenant, item, jam: info.jam } : null
      })
      .filter((x) => x !== null)

  // Di panel, percakapan bergulir sendiri dan kotak ketik tetap di bawah; jawaban baru digulir ke pandangan.
  const gulir = useRef<HTMLDivElement>(null)
  const terakhir = riwayat.at(-1)
  useEffect(() => {
    if (tetap) gulir.current?.scrollTo({ top: gulir.current.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }, [tetap, riwayat.length, terakhir?.hasil, terakhir?.gagal, memuat])

  const asisten = (isi: ReactNode, baru: boolean) => (
    <div className="flex items-end gap-2">
      <LogoMark size={28} />
      <div className="min-w-0 flex-1">
        <Gelembung milikku={false} awal akhir baru={baru}>
          {isi}
        </Gelembung>
      </div>
    </div>
  )

  return (
    <div className={tetap ? 'flex min-h-0 flex-1 flex-col' : 'contents'}>
      <div ref={gulir} aria-live="polite" className={`flex flex-col gap-4 ${tetap ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain bg-canvas px-4 pt-4 pb-4 sm:px-5' : 'pb-1'}`}>
        {asisten(
          <>
            <span className="sr-only">Tanya Jaminin: </span>
            Tulis kebutuhanmu, misalnya batas harga, jam ambil, atau jenis makanan. Jawabannya dibuat AI DeepSeek dari daftar menu Jaminin saat ini.
          </>,
          false,
        )}
        {riwayat.length === 0 && (
          // Baris selebar kolom jawaban dengan panah, seperti baris Ingatkan di detail pesanan, supaya contoh yang panjang
          // dan pendek tetap rata kiri dan kanan (foto Haidar, 13 Desember).
          <div role="group" aria-label="Contoh pertanyaan" className="flex flex-col gap-2 pl-9">
            {CONTOH.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => tanya(c)}
                className="kartu flex min-h-12 w-full items-center gap-3 rounded-2xl bg-surface px-3 py-2.5 text-left text-sm font-semibold text-pretty transition-[scale,background-color] duration-(--gerak-kilat) hover:bg-surface-2 active:scale-[0.98]"
              >
                <Icon name="tanya" size={20} className="shrink-0 text-muted" />
                <span className="min-w-0 flex-1">{c}</span>
                <Icon name="kanan" size={18} className="shrink-0 text-muted" />
              </button>
            ))}
          </div>
        )}
        {riwayat.map((g) => {
          const baru = g.id > lamaSampai
          const saran = g.hasil ? saranDari(g.hasil) : []
          return (
            <div key={g.id} className="flex flex-col gap-3">
              <div className="flex max-w-[85%] flex-col items-end self-end">
                <Gelembung milikku awal akhir baru={baru}>
                  <span className="sr-only">Pertanyaanmu: </span>
                  {g.tanya}
                </Gelembung>
              </div>
              {!g.hasil && !g.gagal && memuat && g.id === terakhir?.id && asisten(<TitikMengetik label="Mencari jawaban" />, true)}
              {g.gagal && (
                <div className="pl-9">
                  <Notice tone="warn" title={TANYA_TIDAK_TERSEDIA}>
                    Kamu tetap bisa mencari menu sendiri di Beranda.
                  </Notice>
                </div>
              )}
              {g.hasil && (
                <div className="@container flex flex-col gap-3">
                  {asisten(
                    <>
                      <span className="sr-only">Jawaban Tanya Jaminin: </span>
                      {g.hasil.jawaban}
                    </>,
                    baru,
                  )}
                  {saran.length > 0 && (
                    <ul aria-label="Menu yang disarankan" className={`grid gap-2 pl-9 @[36rem]:grid-cols-2 ${baru ? 'saran-masuk' : ''}`}>
                      {saran.map(({ tenant, item, jam }) => (
                        <li key={item.id}>
                          <Link
                            to="/tenant/$slug"
                            params={{ slug: tenant.slug }}
                            search={{ menu: item.id }}
                            onClick={tutupTanya}
                            className="kartu flex h-full gap-3 rounded-3xl bg-surface p-3 transition-[background-color,scale] duration-(--gerak-kilat) hover:bg-surface-2 active:scale-[0.98]"
                          >
                            <FoodPhoto src={item.photo} kecil className="size-16" />
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="block font-semibold">{item.name}</span>
                              <span className="block text-sm text-muted">{tenant.name}</span>
                              <span className="tabular mt-auto block text-sm">
                                {rupiah(item.price)}
                                {jam && <span className="text-muted"> · siap {jam.replace(/^hari ini /, '')}</span>}
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className={tetap ? 'shrink-0 border-t border-line-soft bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5' : 'mt-4'}>
        <KotakKetik
          id={idTeks}
          label="Pertanyaan untuk Tanya Jaminin"
          value={teks}
          onChange={setTeks}
          onSubmit={() => tanya(teks)}
          placeholder={riwayat.length ? 'Tanya lagi' : 'Contoh: nasi pedas, ambil 12.15'}
          maks={TANYA_MAKS}
          bisaKirim={!!teks.trim() && !memuat}
          labelKirim="Kirim pertanyaan"
        />
        <div className="relative mt-2 px-12 text-center text-xs text-muted">
          <p>{TANYA_CATATAN}</p>
          {teks.length > TANYA_MAKS - 50 && (
            <p className="tabular absolute top-0 right-1">
              {teks.length}/{TANYA_MAKS}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
