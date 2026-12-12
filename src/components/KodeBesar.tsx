// Kode ambil diperbesar untuk ditunjukkan ke penjual. Potongan tiket berisi QR seolah terlepas dari tiket lalu
// membesar menjadi kartu penuh layar; saat ditutup, kartu mengecil kembali ke tempat asalnya di tiket.
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, type RefObject } from 'react'
import { LogoMark, Wordmark } from './Brand'
import { Icon } from './icons'
import { GERAK, kubik, KURVA_PEGAS, PUDAR } from '@/lib/gerak'
import { bunyi } from '@/lib/sound'
import { pasangTarikTutup } from '@/lib/tarik'

type Props = {
  nilai: string
  kode: string
  baris: string
  jam: string
  tempat: string
  sumber: RefObject<HTMLElement | null>
  onClose: () => void
}

// Bentuk kartu saat menempel di tiket: geser dan skala yang menempelkan kotak QR kartu ke kotak QR di tiket, dan
// potongan yang hanya menyisakan kuning seluas potongan tiket di sekeliling QR. Null kalau tiketnya tidak terlihat.
function bentukTiket(sumber: HTMLElement | null, kartu: HTMLElement, qr: HTMLElement) {
  const a = sumber?.getBoundingClientRect()
  const sel = sumber?.parentElement?.getBoundingClientRect()
  if (!a || !sel || a.width === 0 || a.bottom < 0 || a.top > window.innerHeight) return null
  const k = kartu.getBoundingClientRect()
  const b = qr.getBoundingClientRect()
  const s = a.width / b.width
  const potong = [
    b.top - k.top - (a.top - sel.top) / s,
    k.right - b.right - (sel.right - a.right) / s,
    k.bottom - b.bottom - (sel.bottom - a.bottom) / s,
    b.left - k.left - (a.left - sel.left) / s,
  ].map((x) => `${Math.max(0, x)}px`)
  return {
    transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${s})`,
    clipPath: `inset(${potong.join(' ')} round ${24 / s}px)`,
  }
}

const UTUH = 'inset(0px round 32px)'

const tanpaGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Ukuran kartu harus diukur tanpa transform animasi yang sedang berjalan.
function hentikan(...el: HTMLElement[]) {
  for (const x of el) for (const a of x.getAnimations({ subtree: true })) a.cancel()
}

export function KodeBesar({ nilai, kode, baris, jam, tempat, sumber, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const kartuRef = useRef<HTMLDivElement>(null)
  const qrRef = useRef<HTMLDivElement>(null)
  const tombolRef = useRef<HTMLButtonElement>(null)
  const judulId = useId()
  const menutup = useRef(false)

  // Kartu membesar dari QR di tiket. Titik pusat skala diletakkan di tengah QR, jadi QR-nya yang tepat menempel.
  useLayoutEffect(() => {
    const el = ref.current
    const kartu = kartuRef.current
    const qr = qrRef.current
    const tombol = tombolRef.current
    if (!el || !kartu || !qr || !tombol) return
    if (!el.open) el.showModal()
    hentikan(kartu, tombol)
    const k = kartu.getBoundingClientRect()
    const q = qr.getBoundingClientRect()
    kartu.style.transformOrigin = `${q.left + q.width / 2 - k.left}px ${q.top + q.height / 2 - k.top}px`
    const dari = tanpaGerak() ? null : bentukTiket(sumber.current, kartu, qr)
    if (dari) kartu.animate([dari, { transform: 'none', clipPath: UTUH }], { duration: GERAK.sedang, easing: KURVA_PEGAS })
    else kartu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: GERAK.cepat, easing: kubik(PUDAR) })
    const muncul = { duration: GERAK.cepat, delay: dari ? GERAK.kilat : 0, easing: kubik(PUDAR), fill: 'backwards' } as const
    for (const t of kartu.querySelectorAll('[data-pudar]')) t.animate([{ opacity: 0 }, { opacity: 1 }], muncul)
    tombol.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], muncul)
    return () => hentikan(kartu, tombol)
    // sumber hanya dibaca saat dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Kartu kembali ke tiket dari posisinya sekarang (termasuk posisi jari kalau ditarik), lalu induk melepasnya.
  // fill forwards menahan kartu di tiket sampai dilepas, supaya tidak sempat melompat ke tengah.
  function tutup() {
    const el = ref.current
    const kartu = kartuRef.current
    const qr = qrRef.current
    const tombol = tombolRef.current
    if (menutup.current || !el || !kartu || !qr || !tombol) return
    menutup.current = true
    el.dataset.tutup = ''
    bunyi.kodeTutup()
    // Kalau ditutup saat masih membesar, gerak kembali dimulai dari bentuk yang sedang tampil.
    const gaya = getComputedStyle(kartu)
    const kini = { transform: gaya.transform, clipPath: gaya.clipPath === 'none' ? UTUH : gaya.clipPath }
    hentikan(kartu, tombol)
    const ke = tanpaGerak() ? null : bentukTiket(sumber.current, kartu, qr)
    const pudar = { duration: GERAK.kilat, easing: kubik(PUDAR), fill: 'forwards' } as const
    for (const t of kartu.querySelectorAll('[data-pudar]')) t.animate([{ opacity: 0 }], pudar)
    tombol.animate([{ opacity: 0 }], pudar)
    const gerak = ke
      ? kartu.animate([kini, ke], { duration: GERAK.cepat, easing: KURVA_PEGAS, fill: 'forwards' })
      : kartu.animate([{ opacity: 0 }], pudar)
    gerak.finished.then(onClose, onClose)
  }

  const tutupDariTarikan = useEffectEvent(() => tutup())
  useEffect(() => {
    const el = ref.current
    if (!el) return
    return pasangTarikTutup(el, tutupDariTarikan).copot
  }, [])

  // Layar tetap menyala selama kode ditunjukkan. Ditolak (hemat baterai, browser lama) tidak apa-apa.
  useEffect(() => {
    let kunci: WakeLockSentinel | null = null
    let lepas = false
    navigator.wakeLock?.request('screen').then(
      (k) => {
        if (lepas) void k.release().catch(() => undefined)
        else kunci = k
      },
      () => undefined,
    )
    return () => {
      lepas = true
      void kunci?.release().catch(() => undefined)
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={judulId}
      className="kode-besar m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0"
      onCancel={(e) => {
        e.preventDefault()
        tutup()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget || e.target === e.currentTarget.firstElementChild) tutup()
      }}
    >
      <div className="safe-top safe-bottom flex h-full flex-col items-center justify-center gap-5 px-4">
        <div ref={kartuRef} className="tiket-tegak tiket-tebal w-full max-w-[22rem] overflow-hidden rounded-[2rem] text-center text-on-kuning">
          {/* Tiket yang sama diputar tegak, jadi pita jaminin di sisi kiri tiket menjadi pita di atas kartu. */}
          <div aria-hidden="true" className="tiket-pita flex h-9 items-center justify-center gap-1.5 rounded-t-[2rem]">
            <LogoMark size={18} />
            <Wordmark className="text-[0.9375rem] leading-none" />
          </div>
          <div className="px-5 pt-4 pb-4">
            <p data-pudar className="truncate text-sm font-semibold text-on-kuning/75">
              {tempat}
            </p>
            <h2 id={judulId} data-pudar className="mt-1 font-display text-2xl leading-tight font-extrabold">
              Tunjukkan ke penjual
            </h2>
          </div>
          <div className="px-5 pt-5 pb-6">
            <div ref={qrRef} className="tiket-qr mx-auto w-fit rounded-2xl bg-white p-3">
              <QRCodeSVG value={nilai} size={240} level="L" aria-label={`QR kode ambil ${kode}`} className="size-[min(62vw,15rem,38dvh)]" />
            </div>
            <p data-pudar data-testid="kode-besar" className="tiket-tinta tabular mt-5 font-display text-[2.75rem] leading-none font-extrabold tracking-[0.12em] min-[380px]:text-5xl">
              {kode}
            </p>
            <p data-pudar className="mt-3 font-semibold">
              {baris}
            </p>
            <p data-pudar className="text-sm text-on-kuning/75">
              {jam}
            </p>
          </div>
        </div>
        <button
          ref={tombolRef}
          type="button"
          onClick={tutup}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-surface px-6 font-semibold text-ink shadow-raised transition-transform active:scale-[0.97]"
        >
          <Icon name="tutup" size={20} />
          Tutup
        </button>
      </div>
    </dialog>
  )
}
